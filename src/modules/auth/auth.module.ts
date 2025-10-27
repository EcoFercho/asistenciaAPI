import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      // Defaults para evitar errores de tipado
      secret: (process.env.JWT_ACCESS_SECRET ?? 'dev_secret') as string,
      signOptions: {
        expiresIn: ((process.env.JWT_ACCESS_TTL ?? '15m') as `${number}${'s'|'m'|'h'|'d'}`),
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
