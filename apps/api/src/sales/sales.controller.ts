import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { CartService } from './cart.service';

class CartLineInput {
  @IsInt()
  @Min(1)
  @Max(2147483647)
  quantity!: number;
}

@ApiTags('Sales')
@ApiCookieAuth()
@Controller('sales/cart')
export class SalesController {
  constructor(private readonly cart: CartService) {}

  @Get()
  get(@Req() req: Request) {
    return this.cart.get(readSession(req));
  }

  @Get('offers')
  offers(@Req() req: Request) {
    return this.cart.offers(readSession(req));
  }

  @Post('items/:productId')
  add(@Req() req: Request, @Param('productId', ParseUUIDPipe) productId: string, @Body() input: CartLineInput) {
    checkCsrf(req);
    return this.cart.update(readSession(req), productId, input.quantity, true);
  }

  @Put('items/:productId')
  set(@Req() req: Request, @Param('productId', ParseUUIDPipe) productId: string, @Body() input: CartLineInput) {
    checkCsrf(req);
    return this.cart.update(readSession(req), productId, input.quantity);
  }

  @Delete('items/:productId')
  remove(@Req() req: Request, @Param('productId', ParseUUIDPipe) productId: string) {
    checkCsrf(req);
    return this.cart.update(readSession(req), productId, null);
  }
}
