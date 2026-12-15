import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, type Book } from '../generated/prisma/client.js';
import type { Paginated } from '../common/pagination.types.js';
import type { CreateBookDto } from './dto/create-book.dto.js';
import type { ListBooksQueryDto } from './dto/list-books-query.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findPage(
    query: ListBooksQueryDto,
    ownerId?: string,
  ): Promise<Paginated<Book>> {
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
  async findOne(id: string) {
  const book = await this.prisma.book.findUnique({
    where: { id },
    include: { owner: { select: { id: true, name: true } } },
  });
  if (!book) throw new NotFoundException('Book not found');
  return book;
}
  findAllByOwner(ownerId: string): Promise<Pick<Book, 'id' | 'name' | 'author'>[]> {
  return this.prisma.book.findMany({
    where: { ownerId },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    select: { id: true, name: true, author: true },
  });
}

findOwnedByIds(ownerId: string, ids: string[]): Promise<Pick<Book, 'id' | 'name' | 'author'>[]> {
  return this.prisma.book.findMany({
    where: { ownerId, id: { in: ids } },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    select: { id: true, name: true, author: true },
  });
}
  create(ownerId: string, dto: CreateBookDto): Promise<Book> {
    return this.prisma.book.create({ data: { ...dto, ownerId } });
  }

  async removeOwn(id: string, ownerId: string): Promise<void> {
    const { count } = await this.prisma.book.deleteMany({
      where: { id, ownerId },
    });
    if (count === 0) throw new NotFoundException('Book not found');
  }
  async updateOwn(id: string, ownerId: string, dto: UpdateBookDto): Promise<Book> {
  const { count } = await this.prisma.book.updateMany({ where: { id, ownerId }, data: { ...dto } });
  if (count === 0) throw new NotFoundException('Book not found');
  return this.findOne(id);
}

async remove(id: string): Promise<void> {
  const { count } = await this.prisma.book.deleteMany({ where: { id } });
  if (count === 0) throw new NotFoundException('Book not found');
}
}
