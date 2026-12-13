import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { CheckoutService, PaymentMethod } from './checkout.service';
import { OrderService } from './order.service';
import { PaymentService } from './payment.service';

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
  @Max(Number.MAX_SAFE_INTEGER)
  points = 0;
}

class AttemptRequest {
  @IsBoolean()
  simulateFailure = false;
}

@ApiTags('Sales')
@ApiCookieAuth()
@Controller('sales/orders')
export class OrdersController {
  constructor(private readonly checkout: CheckoutService, private readonly orders: OrderService, private readonly payments: PaymentService) {}

  @Get()
  list(@Req() req: Request) {
    return this.orders.list(readSession(req));
  }

  @Get(':id')
  detail(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.orders.detail(readSession(req), id);
  }

  @Post(':id/cancel')
  cancel(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    checkCsrf(req);
    return this.orders.cancel(readSession(req), id);
  }

  @Post(':id/payment-attempts')
  pay(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: AttemptRequest) {
    checkCsrf(req);
    return this.payments.start(readSession(req), id, input.simulateFailure);
  }

  @Post()
  create(@Req() req: Request, @Body() input: CheckoutRequest) {
    checkCsrf(req);
    return this.checkout.create(readSession(req), input);
  }
}
