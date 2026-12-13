import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { acceptablePassword, canonicalIdentifier, hashPassword } from '../auth/policy';
import { AddressInput, employeeRoles, ProfileInput, Registration, StaffCreate, StaffInput, StatusInput } from './dto';

const addressFields = `id, recipient_name AS "recipientName", recipient_phone AS "recipientPhone",
  ward, detail, is_default AS "isDefault"`;
const staffFields = `id, name, identifier AS username, role, status`;

@Injectable()
export class MembershipService {
  constructor(private readonly db: DataSource, private readonly auth: AuthService) {}

  private async save<T>(action: () => Promise<T>): Promise<T> {
    try {
      return await action();
    } catch (error) {
      if (error instanceof QueryFailedError) {
        if (error.driverError.code === '23505') throw new ConflictException('Định danh đã được sử dụng.');
        if (error.driverError.constraint === 'staff_open_work_guard') {
          throw new ConflictException('Cần bàn giao hoặc hoàn tất công việc đang phụ trách.');
        }
      }
      throw error;
    }
  }

  private password(value: string) {
    if (!acceptablePassword(value)) {
      throw new BadRequestException('Mật khẩu cần từ 15 đến 64 ký tự và không thuộc danh sách mật khẩu bị chặn.');
    }
    return hashPassword(value);
  }

  async register(input: Registration) {
    const mobile = canonicalIdentifier('customer', input.mobile);
    if (!mobile) throw new BadRequestException('Số điện thoại di động không hợp lệ.');
    const hash = await this.password(input.password);
    return this.save(() => this.db.transaction(async manager => {
      const [account] = await manager.query(
        "INSERT INTO accounts(name,role,portal,identifier,password_hash) VALUES($1,'CUSTOMER','customer',$2,$3) RETURNING id",
        [input.name,mobile,hash],
      );
      const [profile] = await manager.query(
        'SELECT member_code AS "memberCode" FROM member_profiles WHERE account_id=$1', [account.id],
      );
      return profile;
    }));
  }

  private async customer(token?: string) {
    const account = await this.auth.me(token);
    if (account.role !== 'CUSTOMER') throw new ForbiddenException('Chỉ hội viên được dùng hồ sơ cá nhân.');
    return account;
  }

  async ownProfile(token?: string) {
    const { id } = await this.customer(token);
    const [profile] = await this.db.query(
      `SELECT a.name, a.identifier AS mobile, m.member_code AS "memberCode",
       m.email, m.birth_date::text AS "birthDate", (l.balance - l.held)::float8 AS "availablePoints"
       FROM accounts a JOIN member_profiles m ON m.account_id=a.id
       JOIN loyalty_accounts l ON l.account_id=a.id WHERE a.id=$1`, [id],
    );
    return profile;
  }

  changeProfile(token: string | undefined, input: ProfileInput) {
    return this.auth.authorizedTransaction(token, 'CUSTOMER', async (manager,id) => {
      await manager.query('UPDATE accounts SET name=$2 WHERE id=$1',[id,input.name]);
      await manager.query(
        'UPDATE member_profiles SET email=$2,birth_date=$3 WHERE account_id=$1',
        [id,input.email ?? null,input.birthDate ?? null],
      );
    });
  }

  async addresses(token?: string) {
    const { id } = await this.customer(token);
    return this.db.query(`SELECT ${addressFields} FROM member_addresses WHERE account_id=$1 ORDER BY is_default DESC,id`,[id]);
  }

  private async requireAddress(manager: EntityManager, owner: string, id: string) {
    const [address] = await manager.query('SELECT id FROM member_addresses WHERE account_id=$1 AND id=$2',[owner,id]);
    if (!address) throw new NotFoundException('Không tìm thấy địa chỉ.');
  }

  saveAddress(token: string | undefined, input: AddressInput, id?: string) {
    if (!/^\+?\d{7,15}$/.test(input.recipientPhone)) {
      throw new BadRequestException('Số điện thoại người nhận không hợp lệ.');
    }
    return this.auth.authorizedTransaction(token,'CUSTOMER',async (manager,owner) => {
      if (id) await this.requireAddress(manager,owner,id);
      if (input.isDefault) await manager.query('UPDATE member_addresses SET is_default=false WHERE account_id=$1 AND is_default',[owner]);
      const values = [owner,input.recipientName,input.recipientPhone,input.ward,input.detail,input.isDefault];
      if (!id) {
        const [address] = await manager.query(
          'INSERT INTO member_addresses(account_id,recipient_name,recipient_phone,ward,detail,is_default) VALUES($1,$2,$3,$4,$5,$6) RETURNING id',
          values,
        );
        return address;
      }
      await manager.query(
        'UPDATE member_addresses SET recipient_name=$2,recipient_phone=$3,ward=$4,detail=$5,is_default=$6 WHERE account_id=$1 AND id=$7',
        [...values,id],
      );
      return { id };
    });
  }

  deleteAddress(token: string | undefined, id: string) {
    return this.auth.authorizedTransaction(token,'CUSTOMER',async (manager,owner) => {
      await this.requireAddress(manager,owner,id);
      await manager.query('DELETE FROM member_addresses WHERE account_id=$1 AND id=$2',[owner,id]);
    });
  }

  async search(token: string | undefined, query: string) {
    const { role } = await this.auth.me(token);
    if (!['SUPPORT_STAFF','SUPPORT_MANAGER','CASHIER'].includes(role)) {
      throw new ForbiddenException('Bạn không có quyền tra cứu hội viên.');
    }
    if (!query) return [];
    const phone = canonicalIdentifier('customer',query) ?? query;
    return this.db.query(
      `SELECT a.id, a.name, p.member_code AS "memberCode", (l.balance - l.held)::float8 AS "availablePoints"
       ${role === 'CASHIER' ? '' : ', a.identifier AS mobile, a.status'}
       FROM member_profiles p JOIN accounts a ON a.id=p.account_id
       JOIN loyalty_accounts l ON l.account_id=p.account_id
       WHERE strpos(lower(a.name),lower($1))>0 OR strpos(lower(p.member_code),lower($1))>0
         OR strpos(a.identifier,$2)>0
       ORDER BY a.name,p.member_code LIMIT 30`, [query,phone],
    );
  }

  async staff(token?: string) {
    await this.auth.landing(token,'SUPPORT_MANAGER');
    return this.db.query(
      'SELECT id,name,identifier AS username,role,status FROM accounts WHERE role=ANY($1::text[]) ORDER BY name,id',
      [employeeRoles],
    );
  }

  private username(value: string) {
    const normalized = canonicalIdentifier('staff', value);
    if (!normalized) throw new BadRequestException('Tên đăng nhập nội bộ không hợp lệ.');
    return normalized;
  }

  createStaff(token: string | undefined, input: StaffCreate) {
    return this.save(() => this.auth.authorizedTransaction(token,'SUPPORT_MANAGER',async manager => {
      const [row] = await manager.query(
        "INSERT INTO accounts(name,role,portal,identifier,password_hash) VALUES($1,$2,'staff',$3,$4) RETURNING id",
        [input.name,input.role,this.username(input.username),await this.password(input.password)],
      );
      return row;
    }));
  }

  private async editable(manager: EntityManager, id: string, roles: readonly string[]) {
    const [record] = await manager.query(
      'SELECT role,status FROM accounts WHERE id=$1 AND role=ANY($2::text[]) FOR UPDATE',[id,roles],
    );
    if (!record) throw new NotFoundException('Không tìm thấy tài khoản.');
    return record as { role: string; status: string };
  }

  updateStaff(token: string | undefined, id: string, input: StaffInput) {
    return this.save(() => this.auth.authorizedTransaction(token,'SUPPORT_MANAGER',async manager => {
      const current = await this.editable(manager,id,employeeRoles);
      const changedRole = current.role !== input.role;
      await manager.query(
        'UPDATE accounts SET name=$2,identifier=$3,role=$4,auth_version=auth_version+$5 WHERE id=$1',
        [id,input.name,this.username(input.username),input.role,changedRole ? 1 : 0],
      );
      if (changedRole) await manager.query('DELETE FROM auth_sessions WHERE account_id=$1',[id]);
    }));
  }

  changeStatus(token: string | undefined, id: string, input: StatusInput, target: 'member'|'staff') {
    return this.save(() => this.auth.authorizedTransaction(token,'SUPPORT_MANAGER',async (manager,actor) => {
      const { status } = await this.editable(manager,id,target === 'member' ? ['CUSTOMER'] : employeeRoles);
      if (status === input.status) return;
      await manager.query('UPDATE accounts SET status=$2 WHERE id=$1',[id,input.status]);
      await manager.query(
        'INSERT INTO account_status_history(target_id,actor_id,previous_status,new_status,reason) VALUES($1,$2,$3,$4,$5)',
        [id,actor,status,input.status,input.reason],
      );
    }));
  }
}
