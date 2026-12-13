import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { PromotionService } from '../promotion/promotion.service';
import { CartService } from './cart.service';

export type PaymentMethod = 'COD' | 'PREPAID';

interface CheckoutInput {
  addressId: string;
  method: PaymentMethod;
  promotionId?: string;
  points: number;
}

interface CheckoutLine {
  id: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  active: boolean;
  on_hand: number;
  held: number;
}

const deliveryFee = 15000;

@Injectable()
export class CheckoutService {
  constructor(
    private readonly auth: AuthService,
    private readonly cart: CartService,
    private readonly promotions: PromotionService,
  ) {}

  create(token: string | undefined, input: CheckoutInput) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager, actor) => {
      const cartId = await this.cart.lockCart(manager, actor);
      const lines: CheckoutLine[] = await manager.query(
        `SELECT p.id, p.name, p.unit, p.price, (p.active AND c.active) AS active, p.on_hand, p.held, l.quantity
         FROM sales_cart_lines l JOIN inventory_products p ON p.id = l.product_id JOIN catalog_categories c ON c.id = p.category_id
         WHERE l.cart_id = $1 ORDER BY p.id FOR UPDATE OF p`, [cartId],
      );
      if (lines.length === 0) throw new BadRequestException('Giỏ hàng trống.');
      if (lines.some(line => !line.active || line.on_hand - line.held < line.quantity)) {
        throw new ConflictException('Sản phẩm không còn đủ tồn khả dụng.');
      }
      const [recipient] = await manager.query(
        `SELECT recipient_name AS name, recipient_phone AS phone, ward, detail
         FROM member_addresses WHERE id = $1 AND account_id = $2`, [input.addressId, actor],
      );
      if (!recipient) throw new NotFoundException('Không tìm thấy địa chỉ giao hàng.');

      const amount = lines.reduce((sum, line) => sum + BigInt(line.price) * BigInt(line.quantity), 0n);
      if (amount > BigInt(Number.MAX_SAFE_INTEGER - deliveryFee)) {
        throw new BadRequestException('Tiền hàng vượt giới hạn.');
      }
      const subtotal = Number(amount);
      const orderRef = randomUUID();
      const promotion = input.promotionId
        ? await this.promotions.hold(manager, {
            campaignId: input.promotionId, orderRef, memberId: actor, channel: 'ONLINE', subtotal,
          })
        : null;
      const discount = promotion?.discount ?? 0;
      const points = input.points;
      if (points > 0) {
        const [loyalty] = await manager.query(
          'SELECT balance, held FROM loyalty_accounts WHERE account_id = $1 FOR UPDATE', [actor],
        );
        if (!loyalty || points < 100 || points > Math.floor((subtotal - discount) / 500) ||
            BigInt(points) > BigInt(loyalty.balance) - BigInt(loyalty.held)) {
          throw new ConflictException('Không đủ điểm khả dụng hoặc vượt giới hạn dùng điểm.');
        }
        await manager.query('UPDATE loyalty_accounts SET held = held + $2 WHERE account_id = $1', [actor, points]);
      }

      const merchandiseTotal = subtotal - discount - points * 100;
      const total = merchandiseTotal + deliveryFee;
      const prepaid = input.method === 'PREPAID';
      const status = prepaid ? 'PENDING_PAYMENT' : 'READY_FOR_DELIVERY';
      const paymentStatus = prepaid ? 'PENDING' : 'UNPAID';
      const [order] = await manager.query(
        `INSERT INTO sales_orders(id, account_id, method, status, payment_status, recipient, subtotal,
          promotion_discount, points, merchandise_total, shipping_fee, total, promotion_id, created_at, deadline)
         SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,created,
           CASE WHEN $3 = 'PREPAID' THEN created + interval '15 minutes' END
         FROM (SELECT clock_timestamp() AS created) AS ts
         RETURNING id, deadline`,
        [orderRef, actor, input.method, status, paymentStatus, recipient, subtotal, discount,
          points, merchandiseTotal, deliveryFee, total, input.promotionId ?? null],
      );
      for (const line of lines) {
        await manager.query('UPDATE inventory_products SET held = held + $2 WHERE id = $1', [line.id, line.quantity]);
        await manager.query(
          `INSERT INTO sales_order_lines(order_id, product_id, name, unit, price, quantity)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [orderRef, line.id, line.name, line.unit, line.price, line.quantity],
        );
      }
      await manager.query(
        "INSERT INTO sales_order_history(order_id,actor_id,action,status) VALUES ($1,$2,'CHECKOUT',$3)",
        [orderRef, actor, status],
      );
      await manager.query('DELETE FROM sales_cart_lines WHERE cart_id = $1', [cartId]);
      return { ...order, status, paymentStatus, subtotal, discount, points, merchandiseTotal, deliveryFee, total };
    });
  }
}
