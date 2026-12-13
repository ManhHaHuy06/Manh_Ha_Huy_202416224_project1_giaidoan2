import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { DeliveryService } from './delivery.service';

class ReasonInput {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  reason!: string;
}

class FailInput extends ReasonInput {
  @IsBoolean()
  stockReturned!: boolean;
}

class CompleteInput {
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  codReceived?: number;
}

@ApiTags('Delivery')
@ApiCookieAuth()
@Controller('delivery')
export class DeliveryController {
  constructor(private readonly delivery: DeliveryService) {}

  @Get('queue')
  queue(@Req() req: Request) { return this.delivery.queue(readSession(req)); }

  @Get('assigned')
  assigned(@Req() req: Request) { return this.delivery.assigned(readSession(req)); }

  @Get('history')
  history(@Req() req: Request) { return this.delivery.history(readSession(req)); }

  @Post('orders/:id/claim')
  claim(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    checkCsrf(req);
    return this.delivery.claim(readSession(req), id);
  }

  @Post('assignments/:id/start')
  start(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    checkCsrf(req);
    return this.delivery.start(readSession(req), id);
  }

  @Post('assignments/:id/return')
  returnOrder(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: ReasonInput) {
    checkCsrf(req);
    return this.delivery.returnOrder(readSession(req), id, input.reason);
  }

  @Post('assignments/:id/complete')
  complete(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: CompleteInput) {
    checkCsrf(req);
    return this.delivery.complete(readSession(req), id, input.codReceived);
  }

  @Post('assignments/:id/fail')
  fail(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: FailInput) {
    checkCsrf(req);
    return this.delivery.fail(readSession(req), id, input.reason, input.stockReturned);
  }
}
