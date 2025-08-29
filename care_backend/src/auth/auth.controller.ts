import {
  Controller,
  Post,
  Body,
  BadRequestException,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { Response } from 'express';
import { NotFoundException } from '@nestjs/common';
import { RequestTokenDto } from './dto/requestToken.dto';
import { OTPType } from 'src/otp/type/otpType';
import { ResetPasswordDto } from './dto/reset-password.dto';


@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    try {
      return await this.authService.register(dto.firstName, dto.lastName, dto.email, dto.phone, dto.password);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Registration failed:', error);
      throw new BadRequestException(error.message);
    }
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { accessToken } = await this.authService.login(dto.email, dto.password);
    return { message: 'Login successful' };
  }

  @Post('request-otp')
  async requestOTP(@Body() dto: RequestTokenDto) {
    const {email} = dto;

    const user = await this.authService.findByEmail(email);

    if(!user) {
      throw new NotFoundException('User not Found');
    }
    // send otp
    await this.authService.emailVerification(user, OTPType.OTP);
    return { message: 'OTP sent successfully.Please check email' };
  }


  @Post('forgot-password')
  async forgotPassword(@Body() forgotDto: RequestTokenDto) {
    const {email} = forgotDto;
    const user = await this.authService.findByEmail(email);

    if(!user) {
      throw new NotFoundException('User not Found');
    }
    await this.authService.emailVerification(user, OTPType.RESET_LINK);
    return { 
      message: 'Password reset link has been sent. Please check your mail.',
    };
  }

  @Post('reset-password')
  reset(@Body() dto: ResetPasswordDto) {
  return this.authService.resetPassword(dto.token, dto.newPassword);
}

}
