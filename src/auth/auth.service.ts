import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
  Logger
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { OTPService } from 'src/otp/otp.service';
import { ConfigService } from '@nestjs/config';
import { OTPType } from 'src/otp/type/otpType';
import { EmailService } from 'src/email/email.service';
import { InjectRepository } from '@nestjs/typeorm';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly otpService: OTPService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  private readonly logger = new Logger('AuthService');

  async register(
  firstName: string,
  lastName: string,
  email: string,
  phone: number | undefined,
  password: string,
): Promise<{ message: string; userId: number }> {
  try {
    email = email.trim().toLowerCase();

    const existing = await this.userRepo.findOne({ where: { email } });
    if (existing) throw new ConflictException('User already exists');

    if (phone === undefined) {
      throw new BadRequestException('Phone number is required');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // create entity (sync) — convert phone to string for DB
    const user = this.userRepo.create({
      firstName,
      lastName,
      email,
      phone: String(phone),
      password: hashedPassword,
      // accountStatus: 'unverified', // if your entity has this with default, can omit
    });

    // persist to DB to get an id
    const saved = await this.userRepo.save(user);

    // optional: send verification OTP
    await this.emailVerification(saved, OTPType.OTP);

    return {
      message: 'User registered successfully',
      userId: saved.id,
    };
  } catch (err) {
    if (err instanceof ConflictException || err instanceof BadRequestException) {
      throw err;
    }
    throw new InternalServerErrorException(
      'Something went wrong during registration',
    );
  }
}

  async login(emailRaw: string, passwordRaw: string) {
  const email = (emailRaw ?? '').toString().trim().toLowerCase();
  const password = (passwordRaw ?? '').toString();

  if (!email || !password) {
    throw new BadRequestException('Email and password are required');
  }

  const user = await this.findByEmail(email); // ✅ use your service helper
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new UnauthorizedException('Invalid credentials');

  const payload = { sub: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName };
  const accessToken = this.jwtService.sign(payload);
  return { message: 'Login successful', accessToken };
}


  async emailVerification(user: User, otpType: OTPType) {
    const token = await this.otpService.generateToken(user, otpType);
    if (otpType === OTPType.OTP) {
    const emailDto = {
      recipients: [user.email],
      subject: "OTP for verification",
      html: `Your otp code is: <strong>${token}</strong>.
      <br />Provide this otp to verify there account`,
    };

    //send otp via email
    return await this.emailService.sendEmail(emailDto);
    }
    else if(otpType === OTPType.RESET_LINK) {
      const resetLink = `${this.configService.get('RESET_PASSWORD_URL')}?token=${token}`;
      const emailDto = {
        recipients: [user.email],
        subject: 'Password Reset Link',
        html: `Click the given link to reset your password: 
        <p><a href="${resetLink}">Reset Password</p>`,
      };

      return await this.emailService.sendEmail(emailDto);
    }
  }

  async verifyToken(userId: number, token: string) {
    await this.otpService.validateOTP(userId, token);

    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if(!user) {
      throw new UnauthorizedException('User not found');
    }

    user.accountStatus = 'verified';
    return await this.userRepo.save(user);
  }

  //find by email
  async findByEmail(email: string): Promise<User> {
  const user = await this.userRepo.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

// src/auth/auth.service.ts
  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
  try {
    // validateResetPassword should throw on invalid/expired token
    // and ideally CONSUME the token (single-use). If it doesn't, expose a separate consume call.
    const userId = await this.otpService.validateResetPassword(token);

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new BadRequestException('User not found');

    const rounds = Number(this.configService.get('BCRYPT_ROUNDS') ?? 10);
    user.password = await bcrypt.hash(newPassword, rounds);

    await this.userRepo.save(user);

    // Optional: if your OTP service did NOT consume the token above, do it now:
    // await this.otpService.consumeResetPassword(token).catch(() => { /* noop */ });

    // Optional: revoke refresh tokens / active sessions here

    // Optional: send a "password changed" notification email (security notice)
    const base = this.configService.get<string>('FRONTEND_BASE_URL') ?? 'http://localhost:3000';

// This guarantees we point to the root of the frontend, even if FRONTEND_BASE_URL accidentally has a path
const resetUrl = new URL(`/reset-password/${encodeURIComponent(token)}`, base).toString();

await this.emailService.sendEmail({
  recipients: [user.email],
  subject: 'Reset your password',
  html: `
    <p>You requested a password reset.</p>
    <p>This link expires in 15 minutes.</p>
    <p><a href="${resetUrl}">Click here to reset your password</a></p>
  `,
});

    return { message: 'Password reset successfully' };
  } catch (err: any) {
    // If your otpService throws custom errors for expired/invalid, let them surface as 400s
    if (err instanceof BadRequestException) throw err;

    // Otherwise, log and hide details
    this.logger.error(`resetPassword failed: ${err?.message ?? err}`, err?.stack);
    throw new InternalServerErrorException('Unable to reset password at the moment');
  }
}

}
