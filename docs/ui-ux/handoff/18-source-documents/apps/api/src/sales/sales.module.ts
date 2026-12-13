import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database.module';
import { AuthModule } from '../auth/auth.module';
import { CartService } from './cart.service';
import { LoyaltyService } from './loyalty.service';
import { LoyaltyController } from './loyalty.controller';
import { PaymentService } from './payment.service';
import { OrderService } from './order.service';
import { CheckoutService } from './checkout.service';
import { OrdersController } from './orders.controller';
import { PromotionModule } from '../promotion/promotion.module';
import { SalesController } from './sales.controller';

@Module({
  imports: [DatabaseModule, AuthModule, PromotionModule],
  controllers: [SalesController, OrdersController, LoyaltyController],
  providers: [CartService, CheckoutService, OrderService, PaymentService, LoyaltyService],
  exports: [OrderService, LoyaltyService],
})
export class SalesModule {}
