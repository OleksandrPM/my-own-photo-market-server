import {
  IsEmail,
  IsOptional,
  IsString,
  IsStrongPassword,
  MinLength,
} from 'class-validator';

export class CreateProfileDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsOptional()
  username?: string | null;

  @IsString()
  @IsStrongPassword()
  @MinLength(8)
  password!: string;
}
