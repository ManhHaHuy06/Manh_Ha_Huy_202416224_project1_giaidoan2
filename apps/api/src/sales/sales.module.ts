import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CartService } from './cart.service';
import { CheckoutService } from './checkout.service';
import { OrdersController } from './orders.controller';
import { PromotionModule } from '../promotion/promotion.module';
import { SalesController } from './sales.controller';

@Module({
  imports: [AuthModule, PromotionModule],
  controllers: [SalesController, OrdersController],
  providers: [CartService, CheckoutService],
})
export class SalesModule {}
