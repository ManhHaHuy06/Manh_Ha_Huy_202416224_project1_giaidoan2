import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { CampaignInput, PreviewInput } from './dto';
import { PromotionService } from './promotion.service';

@ApiTags('Promotion')
@ApiCookieAuth()
@Controller('promotions')
export class PromotionController {
  constructor(private readonly promotion: PromotionService) {}

  @Get()
  list(@Req() req:Request) { return this.promotion.list(readSession(req)); }

  @Post()
  create(@Req() req:Request,@Body() input:CampaignInput) {
    checkCsrf(req);
    return this.promotion.save(readSession(req),input);
  }

  @Patch(':id')
  update(@Req() req:Request,@Param('id',ParseUUIDPipe) id:string,@Body() input:CampaignInput) {
    checkCsrf(req);
    return this.promotion.save(readSession(req),input,id);
  }

  @Post('preview')
  @HttpCode(200)
  preview(@Req() req:Request,@Body() input:PreviewInput) {
    checkCsrf(req);
    return this.promotion.preview(readSession(req),input);
  }
}
