import { Module } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { BooksController } from './books.controller.js';
import { MeBooksController } from './me-books.controller.js';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [BooksController, MeBooksController],
  providers: [BooksService, ConfigService],
  exports: [BooksService],
})
export class BooksModule {}