import { Controller, Get, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { readSession } from '../auth/browser-security';
import { LoyaltyService } from './loyalty.service';

@ApiTags('Sales')
@ApiCookieAuth()
@Controller('sales/loyalty')
export class LoyaltyController {
  constructor(private readonly loyalty: LoyaltyService) {}

  @Get()
  get(@Req() req: Request) {
    return this.loyalty.get(readSession(req));
  }
}
