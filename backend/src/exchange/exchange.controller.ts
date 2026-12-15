import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CreateExchangeRequestDto } from './dto/create-exchange-request.dto.js';
import { ExchangeService } from './exchange.service.js';
import { MarkReadDto } from './dto/mark-read.dto.js';

@Controller('exchange')
export class ExchangeController {
  constructor(private readonly exchange: ExchangeService) {}
@Get('requests/incoming')
incoming(@CurrentUser() user: AuthUser) {
  return this.exchange.listIncoming(user.id);
}

@Get('requests/incoming/unread-count')
unreadCount(@CurrentUser() user: AuthUser) {
  return this.exchange.unreadCount(user.id);
}

@Post('requests/incoming/read')
@HttpCode(204)
async markRead(@CurrentUser() user: AuthUser, @Body() dto: MarkReadDto) {
  await this.exchange.markRead(user.id, dto.ids);
}
  @Post('requests')
@HttpCode(204)
async create(@CurrentUser() user: AuthUser, @Body() dto: CreateExchangeRequestDto) {
  await this.exchange.request(user.id, dto.bookId, dto.offeredBookIds);
}
}