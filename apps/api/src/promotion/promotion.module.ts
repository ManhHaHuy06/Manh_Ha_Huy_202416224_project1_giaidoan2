import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database.module';
import { PromotionController } from './promotion.controller';
import { PromotionService } from './promotion.service';

@Module({
  imports:[AuthModule,DatabaseModule],
  controllers:[PromotionController],
  providers:[PromotionService],
  exports:[PromotionService],
})
export class PromotionModule {}
