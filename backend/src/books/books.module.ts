import { Module } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { BooksController } from './books.controller.js';
import { MeBooksController } from './me-books.controller.js';

@Module({
  controllers: [BooksController, MeBooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}