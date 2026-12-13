import { Controller, Get, Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DatabaseModule } from './database.module';
import { AuthModule } from './auth/auth.module';
import { MembershipModule } from './membership/membership.module';
import { PromotionModule } from './promotion/promotion.module';
import { InventoryModule } from './inventory/inventory.module';

import { SalesModule } from './sales/sales.module';

import { DeliveryModule } from './delivery/delivery.module';

import { PosModule } from './pos/pos.module';

import { SupportModule } from './support/support.module';

import { ReviewModule } from './reviews/review.module';

import { ReportsModule } from './reports/reports.module';

@Controller('health')
class HealthController {
  constructor(private readonly db: DataSource) {}

  @Get()
  async health() {
    await this.db.query('SELECT 1');
    return { status: 'ok' };
  }
}

@Module({
  imports: [DatabaseModule, AuthModule, InventoryModule, MembershipModule, PromotionModule, SalesModule, DeliveryModule, PosModule, SupportModule, ReviewModule, ReportsModule],
  controllers: [HealthController],
})
export class AppModule {}
