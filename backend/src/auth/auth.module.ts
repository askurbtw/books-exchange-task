// auth/auth.module.ts
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [JwtModule.register({}), UsersModule],
  controllers: [AuthController],
  providers: [
    ConfigService,
    AuthService,
    { provide: APP_GUARD, useClass: JwtAuthGuard }, // спочатку автентифікація
    { provide: APP_GUARD, useClass: RolesGuard },   // потім ролі
  ],
})
export class AuthModule {}