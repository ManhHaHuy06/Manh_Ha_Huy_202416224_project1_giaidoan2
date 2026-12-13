import { setTimeout as delay } from 'node:timers/promises';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { OrderService } from './sales/order.service';
import { PaymentService } from './sales/payment.service';

import { PosPayments } from './pos/pos-payments';

import { SupportDispatcher } from './support/support-dispatcher';

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const db = app.get(DataSource);
  const orders = app.get(OrderService);
  const payments = app.get(PaymentService);
  const pos = app.get(PosPayments);
  const support = app.get(SupportDispatcher);
  let running = true;
  const stop = () => { running = false; };
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  try {
    while (running) {
      await pos.tick();
      const due = await db.query(
        `SELECT id FROM sales_orders WHERE channel = 'ONLINE' AND status = 'PENDING_PAYMENT' AND deadline <= clock_timestamp()
         ORDER BY deadline,id LIMIT 100`,
      );
      for (const { id } of due) await orders.expire(id);
      const attempts = await db.query(
        "SELECT id,order_id FROM sales_attempts WHERE outcome = 'PENDING' ORDER BY created_at,id LIMIT 100",
      );
      for (const attempt of attempts) await payments.resolve(attempt.order_id, attempt.id);
      const refunds = await db.query(
        `SELECT a.order_id,r.attempt_id FROM sales_refunds r JOIN sales_attempts a ON a.id = r.attempt_id
         WHERE r.status IN ('PENDING','FAILED') AND r.next_run_at <= clock_timestamp()
         ORDER BY r.next_run_at,r.attempt_id LIMIT 100`,
      );
      for (const refund of refunds) await payments.refund(refund.order_id, refund.attempt_id);
      await support.drain();
      if (running) await delay(1000);
    }
  } finally {
    await app.close();
    if (db.isInitialized) await db.destroy();
  }
}

void run().catch(() => {
  console.error('Không thể xử lý hàng chờ giao dịch.');
  process.exitCode = 1;
});
