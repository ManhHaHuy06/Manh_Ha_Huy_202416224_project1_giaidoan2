import { Body, Controller, Post, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { CheckoutService, PaymentMethod } from './checkout.service';

class CheckoutRequest {
  @IsUUID()
  addressId!: string;

  @IsIn(['COD', 'PREPAID'])
  method!: PaymentMethod;

  @IsOptional()
  @IsUUID()
  promotionId?: string;

  @IsInt()
  @Min(0)
  @Max(2147483647)
  points = 0;
}

@ApiTags('Sales')
@ApiCookieAuth()
@Controller('sales/orders')
export class OrdersController {
  constructor(private readonly checkout: CheckoutService) {}

  @Post()
  create(@Req() req: Request, @Body() input: CheckoutRequest) {
    checkCsrf(req);
    return this.checkout.create(readSession(req), input);
  }
}
