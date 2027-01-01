import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name: string;

  @IsString()
  @Matches(/^[a-zA-Z0-9_]{3,20}$/, { message: 'Username must be 3–20 characters: letters, numbers or underscore' })
  username: string;

  @IsEmail({}, { message: 'Enter a valid email address' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password needs an uppercase letter, a lowercase letter and a number',
  })
  password: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  college?: string;
}

export class LoginDto {
  @IsString()
  @MinLength(3)
  identifier: string;

  @IsString()
  @MinLength(1)
  password: string;
}


export class VerifyEmailConfirmDto {
  @IsString()
  @MinLength(32)
  @MaxLength(128)
  token: string;
}

export class ForgotPasswordDto {
  @IsEmail({}, { message: 'Enter a valid email address' })
  email: string;
}

export class ResetPasswordDto {
  @IsString()
  @MinLength(32)
  @MaxLength(128)
  token: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(72)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, { message: 'Password needs an uppercase letter, a lowercase letter and a number' })
  password: string;
}
