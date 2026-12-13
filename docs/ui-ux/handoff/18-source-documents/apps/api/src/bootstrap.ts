import { DataSource } from 'typeorm';
import { createDatabase } from './database';
import { required } from './config';
import { acceptablePassword, canonicalIdentifier, hashPassword, Role } from './auth/policy';

export async function bootstrapManager(db: DataSource, input: {
  identifier: string; name: string; password: string;
}): Promise<boolean> {
  return db.transaction(async manager => {
    // Coordinate first-account creation without requiring a pre-existing manager row.
    await manager.query("SELECT pg_advisory_xact_lock(hashtext('crm.bootstrap.manager'))");
    const existing = await manager.query("SELECT id FROM accounts WHERE role = 'SUPPORT_MANAGER'");
    if (existing.length) return false;
    const identifier = canonicalIdentifier('staff', input.identifier);
    if (!identifier || !input.name.trim() || !acceptablePassword(input.password)) {
      throw new Error('Thông tin quản lý đầu tiên không hợp lệ.');
    }
    await manager.query(
      "INSERT INTO accounts(name, role, portal, identifier, password_hash) VALUES ($1,'SUPPORT_MANAGER','staff',$2,$3)",
      [input.name.trim(), identifier, await hashPassword(input.password)],
    );
    return true;
  });
}

const demo: Array<[Role, string, string]> = [
  ['CUSTOMER', '+84300000001', 'Hội viên demo'],
  ['SUPPORT_STAFF', 'support.demo', 'Nhân viên CSKH demo'],
  ['DELIVERY_STAFF', 'delivery.demo', 'Nhân viên giao hàng demo'],
  ['CASHIER', 'cashier.demo', 'Thu ngân demo'],
  ['INVENTORY_STAFF', 'inventory.demo', 'Nhân viên hàng hóa demo'],
];

export async function seedDemo(db: DataSource, password: string): Promise<void> {
  if (!acceptablePassword(password)) throw new Error('Mật khẩu demo không hợp lệ.');
  const passwordHash = await hashPassword(password);
  await bootstrapManager(db, { name: 'Quản lý demo', identifier: 'manager.demo', password });
  await db.transaction(async manager => {
    for (const [role, identifier, name] of demo) {
      await manager.query(
        'INSERT INTO accounts(name, role, portal, identifier, password_hash) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (portal,identifier) DO NOTHING',
        [name, role, role === 'CUSTOMER' ? 'customer' : 'staff', identifier, passwordHash],
      );
    }
  });
}

if (require.main === module) {
  void (async () => {
    const mode = process.argv[2];
    const db = await createDatabase(required('DATABASE_URL')).initialize();
    try {
      if (mode === 'manager') {
        const created = await bootstrapManager(db, {
          name: required('BOOTSTRAP_MANAGER_NAME'),
          identifier: required('BOOTSTRAP_MANAGER_USERNAME'),
          password: required('BOOTSTRAP_MANAGER_PASSWORD'),
        });
        console.log(created ? 'Đã tạo quản lý đầu tiên.' : 'Quản lý đã tồn tại, giữ nguyên tài khoản.');
      } else if (mode === 'seed' && process.env.ENABLE_DEMO_SEED === 'true') {
        await seedDemo(db, required('DEMO_PASSWORD'));
        console.log('Đã chuẩn bị dữ liệu demo.');
      } else {
        throw new Error('Lệnh vận hành chưa được bật.');
      }
    } finally {
      await db.destroy();
    }
  })().catch(() => {
    console.error('Không thể khởi tạo dữ liệu. Kiểm tra cấu hình và trạng thái cơ sở dữ liệu.');
    process.exitCode = 1;
  });
}
