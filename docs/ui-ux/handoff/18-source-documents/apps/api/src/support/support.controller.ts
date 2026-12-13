import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { SupportService } from './support.service';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

class TicketRequest {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(160)
  subject!: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(80)
  category!: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(4000)
  message!: string;

  @IsOptional() @IsUUID()
  orderId?: string;
}

class TextRequest {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(4000)
  text!: string;
}

class AvailabilityRequest {
  @IsBoolean()
  available!: boolean;
}

class TransferRequest {
  @IsUUID()
  recipientId!: string;
}

@ApiTags('Support')
@ApiCookieAuth()
@Controller('support')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Get('tickets')
  tickets(@Req() req: Request) { return this.support.list(readSession(req)); }

  @Get('tickets/:id')
  ticket(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    return this.support.detail(readSession(req), id);
  }

  @Post('tickets')
  create(@Req() req: Request, @Body() input: TicketRequest) {
    checkCsrf(req);
    return this.support.create(readSession(req), input);
  }

  @Post('tickets/:id/messages')
  send(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: TextRequest) {
    checkCsrf(req);
    return this.support.send(readSession(req), id, input.text);
  }

  @Post('tickets/:id/wait')
  wait(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    checkCsrf(req);
    return this.support.transition(readSession(req), id, 'wait');
  }

  @Post('tickets/:id/resolve')
  resolve(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: TextRequest) {
    checkCsrf(req);
    return this.support.transition(readSession(req), id, 'resolve', input.text);
  }

  @Post('tickets/:id/reopen')
  reopen(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    checkCsrf(req);
    return this.support.transition(readSession(req), id, 'reopen');
  }

  @Post('tickets/:id/close')
  close(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string) {
    checkCsrf(req);
    return this.support.transition(readSession(req), id, 'close');
  }

  @Get('availability')
  availability(@Req() req: Request) { return this.support.availability(readSession(req)); }

  @Patch('availability')
  setAvailability(@Req() req: Request, @Body() input: AvailabilityRequest) {
    checkCsrf(req);
    return this.support.setAvailability(readSession(req), input.available);
  }

  @Get('recipients')
  recipients(@Req() req: Request) { return this.support.recipients(readSession(req)); }

  @Post('tickets/:id/transfer')
  transfer(@Req() req: Request, @Param('id', ParseUUIDPipe) id: string, @Body() input: TransferRequest) {
    checkCsrf(req);
    return this.support.transfer(readSession(req), id, input.recipientId);
  }
}
