import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query, BadRequestException, UploadedFile, UseInterceptors} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { randomUUID } from 'node:crypto';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { diskStorage } from 'multer';

const IMAGE_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};




@Controller('me/books')
export class MeBooksController {
  constructor(private readonly books: BooksService, private readonly config: ConfigService) {}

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
  @Post('photo')
@UseInterceptors(
  FileInterceptor('file', {
    storage: diskStorage({
      destination: 'uploads',
      filename: (_req, file, cb) => cb(null, `${randomUUID()}${IMAGE_EXT[file.mimetype]}`),
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => cb(null, file.mimetype in IMAGE_EXT),
  }),
)
uploadPhoto(@UploadedFile() file?: Express.Multer.File) {
  if (!file) throw new BadRequestException('Image (jpeg, png, webp, up to 5 MB) is required');
  const base = this.config.get<string>('PUBLIC_URL') ?? 'http://localhost:8000';
  return { url: `${base}/uploads/${file.filename}` };
}
}