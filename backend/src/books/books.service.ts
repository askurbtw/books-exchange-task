import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, type Book } from '../generated/prisma/client.js';
import type { Paginated } from '../common/pagination.types.js';
import type { CreateBookDto } from './dto/create-book.dto.js';
import type { ListBooksQueryDto } from './dto/list-books-query.dto.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findPage(query: ListBooksQueryDto, ownerId?: string): Promise<Paginated<Book>> {
    const { page, limit, search, sort } = query;

    const where: Prisma.BookWhereInput = {
      ...(ownerId && { ownerId }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { author: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        orderBy: [{ name: sort }, { id: 'asc' }], 
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.book.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  create(ownerId: string, dto: CreateBookDto): Promise<Book> {
    return this.prisma.book.create({ data: { ...dto, ownerId } });
  }

  async removeOwn(id: string, ownerId: string): Promise<void> {
    const { count } = await this.prisma.book.deleteMany({ where: { id, ownerId } });
    if (count === 0) throw new NotFoundException('Book not found');
  }
}