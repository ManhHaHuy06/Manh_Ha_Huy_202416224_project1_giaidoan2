import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database.module';
import { PromotionModule } from '../promotion/promotion.module';
import { SalesModule } from '../sales/sales.module';
import { PosPayments } from './pos-payments';
import { PosController } from './pos.controller';
import { PosService } from './pos.service';

@Module({
  imports: [AuthModule, DatabaseModule, PromotionModule, SalesModule],
  providers: [PosService, PosPayments],
  controllers: [PosController],
})
export class PosModule {}
