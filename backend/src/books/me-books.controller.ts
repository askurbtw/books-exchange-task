import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Controller('me/books')
export class MeBooksController {
  constructor(private readonly books: BooksService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: ListBooksQueryDto) {
    return this.books.findPage(query, user.id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateBookDto) {
    return this.books.create(user.id, dto);
  }
  @Get('all')
listAll(@CurrentUser() user: AuthUser) {
  return this.books.findAllByOwner(user.id);
}
@Patch(':id')
update(
  @CurrentUser() user: AuthUser,
  @Param('id', ParseUUIDPipe) id: string,
  @Body() dto: UpdateBookDto,
) {
  return this.books.updateOwn(id, user.id, dto);
}

  @Delete(':id')
  @HttpCode(204)
  async remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    await this.books.removeOwn(id, user.id);
  }
}