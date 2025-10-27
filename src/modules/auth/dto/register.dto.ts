import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  nombreUsuario: string;

  @IsNotEmpty()
  @MinLength(8)
  password: string;
}
