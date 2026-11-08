import {
  IsEmail,
  IsOptional,
  IsString,
  IsStrongPassword,
  MinLength,
} from 'class-validator';

export class UpdateProfileDto {
  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  username?: string | null;

  @IsString()
  @IsStrongPassword()
  @MinLength(8)
  @IsOptional()
  password?: string;
}
