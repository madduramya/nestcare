import { IsNotEmpty, IsString, Length } from 'class-validator';
export class VerifyOtpDto {
  @IsString() @IsNotEmpty()
  emailOrPhone: string;

  @IsString() @Length(6, 6)
  otp: string;
}
