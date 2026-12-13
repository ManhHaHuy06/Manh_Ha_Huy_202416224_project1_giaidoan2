import { Controller, Get, Module, Query, Req, BadRequestException } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';
import { Request } from 'express';
import { AuthModule } from '../auth/auth.module';
import { AuthService } from '../auth/auth.service';
import { readSession } from '../auth/browser-security';
import { operationsSql } from './operations.sql';

class ReportQuery {
  @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/)
  start!: string;

  @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/)
  end!: string;

  @IsOptional() @IsIn(['ALL','ONLINE','POS'])
  channel: 'ALL' | 'ONLINE' | 'POS' = 'ALL';
}

function validDate(input: string) {
  const value = new Date(input + 'T00:00:00Z');
  return !input.startsWith('0000') && Number.isFinite(value.getTime()) && value.toISOString().slice(0,10) === input;
}

@ApiTags('Reports')
@ApiCookieAuth()
@Controller('reports')
class ReportsController {
  constructor(private readonly auth: AuthService) {}

  @Get('operations')
  operations(@Req() req: Request,@Query() query: ReportQuery) {
    return this.auth.authorizedTransaction(readSession(req), 'SUPPORT_MANAGER', async manager => {
      if (!validDate(query.start) || !validDate(query.end) || query.start >= query.end) {
        throw new BadRequestException('Kỳ báo cáo không hợp lệ.');
      }
      const [report] = await manager.query(operationsSql, [query.start,query.end,query.channel]);
      return report.metrics;
    });
  }
}

@Module({ imports: [AuthModule], controllers: [ReportsController] })
export class ReportsModule {}
