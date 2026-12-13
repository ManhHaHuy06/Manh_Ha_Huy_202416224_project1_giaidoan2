import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsUUID, Max, Min, ValidateNested } from 'class-validator';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { PosPayments } from './pos-payments';
import { PosInput, PosService } from './pos.service';

class PosLine {
  @IsUUID()
  productId!: string;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  quantity!: number;
}

class PosRequest implements PosInput {
  @IsOptional()
  @IsUUID()
  requestId?: string;

  @IsOptional()
  @IsUUID()
  saleId?: string;

  @IsOptional()
  @IsUUID()
  memberId?: string;

  @IsOptional()
  @IsUUID()
  promotionId?: string;

  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  points = 0;

  @IsBoolean()
  consent = false;

  @IsIn(['CASH', 'TRANSFER'])
  method!: 'CASH' | 'TRANSFER';

  @IsOptional()
  @IsIn(['SUCCESS', 'FAILURE', 'WAIT'])
  simulation?: 'SUCCESS' | 'FAILURE' | 'WAIT';

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => PosLine)
  lines!: PosLine[];
}

class CashRequest {
  @IsInt()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  received!: number;
}

class SimulationRequest {
  @IsBoolean()
  success!: boolean;
}

@ApiTags('POS')
@ApiCookieAuth()
@Controller('pos')
export class PosController {
  constructor(private readonly pos: PosService, private readonly payments: PosPayments) {}

  @Get('attempts')
  attempts(@Req() req: Request) { return this.pos.list(readSession(req)); }

  @Get('attempts/:id')
  attempt(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.pos.detail(readSession(req), id);
  }

  @Post('attempts')
  start(@Req() req: Request, @Body() input: PosRequest) {
    checkCsrf(req);
    return this.pos.create(readSession(req), input);
  }

  @Post('attempts/:id/cash')
  cash(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: CashRequest) {
    checkCsrf(req);
    return this.payments.cash(readSession(req), id, input.received);
  }

  @Post('attempts/:id/simulate')
  simulate(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: SimulationRequest) {
    checkCsrf(req);
    return this.payments.simulate(readSession(req), id, input.success);
  }

  @Get('invoices')
  invoices(@Req() req: Request) { return this.pos.list(readSession(req), true); }

  @Get('invoices/:id')
  invoice(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.pos.detail(readSession(req), id, true);
  }
}
