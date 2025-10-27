import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

type TtlString = `${number}${'s'|'m'|'h'|'d'}`;

@Injectable()
export class AuthService {
  constructor(private users: UsersService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const user = await this.users.create({
      email: dto.email,
      nombreUsuario: dto.nombreUsuario,
      password: dto.password,
    });
    const accessToken = await this.emitToken(user.id, user.email, user.nombreUsuario, user.rol);
    return {
      message: 'Usuario registrado',
      user: { id: user.id, email: user.email, nombreUsuario: user.nombreUsuario, rol: user.rol },
      accessToken,
    };
  }

  async login(dto: LoginDto) {
    const esEmail = dto.identidad.includes('@');
    const user = esEmail
      ? await this.users.findByEmail(dto.identidad)
      : await this.users.findByNombreUsuario(dto.identidad);

    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    const ok = await bcrypt.compare(dto.password, user.hashContrasena);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    const accessToken = await this.emitToken(user.id, user.email, user.nombreUsuario, user.rol);
    return {
      message: 'Login exitoso',
      user: { id: user.id, email: user.email, nombreUsuario: user.nombreUsuario, rol: user.rol },
      accessToken,
    };
  }

  private emitToken(sub: string, email: string, nombreUsuario: string, rol: string) {
    const payload = { sub, email, nombreUsuario, rol, type: 'access' } as const;

    const secret = (process.env.JWT_ACCESS_SECRET ?? 'dev_secret') as string;
    const ttl = (process.env.JWT_ACCESS_TTL ?? '15m') as TtlString;

    return this.jwt.signAsync(payload, { secret, expiresIn: ttl });
  }
}
