import { Body, Controller, Get, Param, ParseEnumPipe, ParseUUIDPipe, Post, Query, Req } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Request } from 'express';
import { checkCsrf, readSession } from '../auth/browser-security';
import { ReviewKind, ReviewService } from './review.service';

class ReviewRequest {
  @IsInt()
  @Min(1)
  @Max(5)
  stars!: number;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  comment?: string;
}

class ReviewPage {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  offset = 0;
}

@ApiTags('Reviews')
@ApiCookieAuth()
@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviews: ReviewService) {}

  @Get('own/:kind/:id')
  own(@Req() req: Request, @Param('kind',new ParseEnumPipe(ReviewKind)) kind: ReviewKind, @Param('id',ParseUUIDPipe) id: string) {
    return this.reviews.own(readSession(req),kind,id);
  }

  @Post('own/:kind/:id')
  create(
    @Req() req: Request, @Param('kind',new ParseEnumPipe(ReviewKind)) kind: ReviewKind,
    @Param('id',ParseUUIDPipe) id: string, @Body() input: ReviewRequest,
  ) {
    checkCsrf(req);
    return this.reviews.create(readSession(req),kind,id,input.stars,input.comment);
  }

  @Get('internal/:kind')
  list(@Req() req: Request, @Param('kind',new ParseEnumPipe(ReviewKind)) kind: ReviewKind, @Query() page: ReviewPage) {
    return this.reviews.internal(readSession(req),kind,page.offset);
  }

  @Get('internal/:kind/:id')
  read(@Req() req: Request, @Param('kind',new ParseEnumPipe(ReviewKind)) kind: ReviewKind, @Param('id',ParseUUIDPipe) id: string) {
    return this.reviews.internal(readSession(req),kind,0,id);
  }
}
