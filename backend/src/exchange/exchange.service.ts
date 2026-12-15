import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { BooksService } from '../books/books.service.js';
import { MailService } from '../mail/mail.service.js';
import { UsersService } from '../users/users.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

@Injectable()
export class ExchangeService {
  private readonly logger = new Logger(ExchangeService.name);

  constructor(
    private readonly books: BooksService,
    private readonly users: UsersService,
    private readonly mail: MailService,
    private readonly prisma: PrismaService,
  ) {}

  async request(
    senderId: string,
    bookId: string,
    offeredBookIds: string[],
  ): Promise<void> {
    const book = await this.books.findOne(bookId);

    if (book.ownerId === senderId) {
      throw new ForbiddenException(
        'You cannot request an exchange for your own book',
      );
    }

    const [sender, owner, offered] = await Promise.all([
      this.users.findById(senderId),
      this.users.findById(book.ownerId),
      this.books.findOwnedByIds(senderId, offeredBookIds),
    ]);
    if (!sender) throw new UnauthorizedException();
    if (!owner) throw new NotFoundException('Book not found');
    if (offered.length !== offeredBookIds.length) {
      throw new BadRequestException('You can only offer your own books');
    }

    try {
      await this.prisma.exchangeRequest.create({
        data: {
          bookId,
          requesterId: senderId,
          ownerId: book.ownerId,
          offeredBooks: { create: offered.map((b) => ({ bookId: b.id })) },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Exchange for this book is already requested',
        );
      }
      throw error;
    }

    const subject = `Запит на обмін книги «${book.name}»`;
    const lines = offered.map((b) => `${b.name} — ${b.author}`);

    const text = [
      `Привіт, ${owner.name}!`,
      '',
      `${sender.name} (${sender.email}) хоче обмінятися на вашу книгу «${book.name}» (${book.author}).`,
      '',
      'Книги, які пропонує для обміну:',
      ...lines.map((l) => `- ${l}`),
      '',
      'Щоб відповісти, просто дайте відповідь на цей лист.',
    ].join('\n');

    const html = `
      <p>Привіт, ${escapeHtml(owner.name)}!</p>
      <p><b>${escapeHtml(sender.name)}</b> (${escapeHtml(sender.email)}) хоче обмінятися
      на вашу книгу «${escapeHtml(book.name)}» (${escapeHtml(book.author)}).</p>
      <p>Книги, які пропонує для обміну:</p>
      <ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
      <p>Щоб відповісти, просто дайте відповідь на цей лист.</p>
    `;

    try {
      await this.mail.send({
        to: owner.email,
        replyTo: sender.email,
        subject,
        text,
        html,
      });
    } catch (error) {
      this.logger.error('Failed to send exchange request email', error);
      throw new ServiceUnavailableException(
        'Could not send the email, try again later',
      );
    }
  }
  async unreadCount(ownerId: string) {
    const count = await this.prisma.exchangeRequest.count({
      where: { ownerId, readAt: null },
    });
    return { count };
  }
  listIncoming(ownerId: string) {
    return this.prisma.exchangeRequest.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        createdAt: true,
        readAt: true,
        book: { select: { id: true, name: true, author: true } },
        requester: { select: { id: true, name: true, email: true } },
        offeredBooks: {
          select: { book: { select: { id: true, name: true, author: true } } },
        },
      },
    });
  }

  async markRead(ownerId: string, ids: string[]): Promise<void> {
    await this.prisma.exchangeRequest.updateMany({
      where: { ownerId, id: { in: ids }, readAt: null },
      data: { readAt: new Date() },
    });
  }
}
