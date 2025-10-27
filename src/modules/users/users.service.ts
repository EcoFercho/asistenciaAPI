import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../infra/prisma.service';
import * as bcrypt from 'bcrypt';

export type CrearUsuarioInput = {
  email: string;
  nombreUsuario: string;
  password: string;
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create({ email, nombreUsuario, password }: CrearUsuarioInput) {
    const [byEmail, byUser] = await Promise.all([
      this.prisma.usuario.findUnique({ where: { email } }),
      this.prisma.usuario.findUnique({ where: { nombreUsuario } }),
    ]);
    if (byEmail) throw new ConflictException('Email ya registrado');
    if (byUser) throw new ConflictException('Nombre de usuario ya registrado');

    const hashContrasena = await bcrypt.hash(password, 10);
    return this.prisma.usuario.create({
      data: { email, nombreUsuario, hashContrasena, rol: 'user' },
    });
  }

  findByEmail(email: string) {
    return this.prisma.usuario.findUnique({ where: { email } });
  }

  findByNombreUsuario(nombreUsuario: string) {
    return this.prisma.usuario.findUnique({ where: { nombreUsuario } });
  }
}
