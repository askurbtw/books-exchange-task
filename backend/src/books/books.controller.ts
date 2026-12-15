import { Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/enums.js';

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
  @Delete(':id')
@Roles(Role.ADMIN)
@HttpCode(204)
async remove(@Param('id', ParseUUIDPipe) id: string) {
  await this.books.remove(id);
}
}