import { Controller, Get, Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DatabaseModule } from './database.module';
import { AuthModule } from './auth/auth.module';
import { MembershipModule } from './membership/membership.module';
import { PromotionModule } from './promotion/promotion.module';
import { InventoryModule } from './inventory/inventory.module';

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
  imports: [DatabaseModule, AuthModule, InventoryModule, MembershipModule, PromotionModule],
  controllers: [HealthController],
})
export class AppModule {}
