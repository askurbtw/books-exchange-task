import { Module } from '@nestjs/common';
import { BooksModule } from '../books/books.module.js';
import { MailModule } from '../mail/mail.module.js';
import { UsersModule } from '../users/users.module.js';
import { ExchangeController } from './exchange.controller.js';
import { ExchangeService } from './exchange.service.js';

@Module({
  imports: [BooksModule, UsersModule, MailModule],
  controllers: [ExchangeController],
  providers: [ExchangeService],
})
export class ExchangeModule {}