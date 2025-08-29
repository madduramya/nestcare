import { 
  IsEmail, 
  IsNotEmpty, 
  IsNumber, 
  MinLength, 
  Min,
  IsString,
  IsDefined,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Match } from 'src/decorators/match.decorator';

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @IsNotEmpty()
  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  @Match('password', { message: 'Passwords do not match' })
  confirmPassword: string;

  @IsNotEmpty()
  @Type(() => Number) // ensures phone is converted to number before validation
  @IsNumber({}, { message: 'Phone must be a valid number' })
  @Min(1000000000, { message: 'Phone must be at least 10 digits' })
  phone: number;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}

export class ChangePasswordDto {
  @IsString()
  @MinLength(8)
  currentPassword: string;

  @IsString()
  @MinLength(8)
  newPassword: string;
}

