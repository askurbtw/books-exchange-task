import { Module } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { MeBooksController } from './me-books.controller.js';

@Module({
  controllers: [MeBooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule {}