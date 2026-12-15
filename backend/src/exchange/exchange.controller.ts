import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/auth.types.js';
import { CreateExchangeRequestDto } from './dto/create-exchange-request.dto.js';
import { ExchangeService } from './exchange.service.js';

@Controller('exchange')
export class ExchangeController {
  constructor(private readonly exchange: ExchangeService) {}

  @Post('requests')
@HttpCode(204)
async create(@CurrentUser() user: AuthUser, @Body() dto: CreateExchangeRequestDto) {
  await this.exchange.request(user.id, dto.bookId, dto.offeredBookIds);
}
}