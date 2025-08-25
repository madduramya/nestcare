import { IsNotEmpty, MinLength, Validate } from 'class-validator';
import { Match } from 'src/decorators/match.decorators';

export class ResetPasswordDto {
  @IsNotEmpty()
  token: string;

  @IsNotEmpty()
  @MinLength(6)
  newPassword: string;

  @IsNotEmpty()
  @Match('newPassword') // custom validator
  confirmPassword: string;
}
