import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { ListBooksQueryDto } from './dto/list-books-query.dto.js';

@Controller('books')
export class BooksController {
  constructor(private readonly books: BooksService) {}

  @Get()
  list(@Query() query: ListBooksQueryDto) {
    return this.books.findPage(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.books.findOne(id);
  }
}