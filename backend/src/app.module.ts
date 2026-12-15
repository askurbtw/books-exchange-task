import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersService } from './users/users.service.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { BooksModule } from './books/books.module.js';
import { ExchangeService } from './exchange/exchange.service.js';
import { ExchangeController } from './exchange/exchange.controller.js';
import { ExchangeModule } from './exchange/exchange.module.js';
import { MailService } from './mail/mail.service.js';
import { MailModule } from './mail/mail.module.js';
import { ConfigService } from '@nestjs/config';


@Module({
  imports: [PrismaModule, UsersModule, AuthModule, BooksModule, ExchangeModule, MailModule],
  controllers: [AppController, ExchangeController],
  providers: [AppService, PrismaService, UsersService, ExchangeService, MailService, ConfigService],
})
export class AppModule {}

