import { IsNotEmpty } from 'class-validator';

export class LoginDto {
  /** Puede ser email o nombreUsuario */
  @IsNotEmpty()
  identidad: string;

  @IsNotEmpty()
  password: string;
}
