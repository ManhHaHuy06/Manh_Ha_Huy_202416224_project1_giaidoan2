import { Injectable, UnauthorizedException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { DataSource, EntityManager } from 'typeorm';
import { verify } from 'argon2';
import { acceptablePassword, canonicalIdentifier, digest, hashPassword, Role } from './policy';
import { AccountView, LoginInput, PasswordInput } from './types';

type Account = AccountView & { password_hash: string; status: string; auth_version: number };
type Bucket = { scope_key: string; failures: Date[]; restricted_until: Date | null };
type LoginResult =
  | { kind: 'ok'; account: AccountView; token: string }
  | { kind: 'denied' }
  | { kind: 'limited'; retryAfter: number };
const restrictionMs = 15 * 60_000;

export function accountView(account: AccountView): AccountView {
  return { id: account.id, name: account.name, role: account.role };
}

@Injectable()
export class AuthService {
  private readonly dummyHash = hashPassword(randomBytes(32).toString('hex'));

  constructor(private readonly db: DataSource) {}

  async login(input: LoginInput, ip: string): Promise<LoginResult> {
    const canonical = canonicalIdentifier(input.portal, input.identifier);
    const scopedIdentity = digest(JSON.stringify([input.portal, canonical ?? input.identifier.trim().toLowerCase()]));
    const keys = [scopedIdentity, digest(JSON.stringify([scopedIdentity, ip]))].sort();
    return this.db.transaction(async manager => {
      await manager.query(
        'INSERT INTO login_buckets(scope_key) SELECT unnest($1::text[]) ON CONFLICT DO NOTHING', [keys],
      );
      const buckets: Bucket[] = await manager.query(
        'SELECT * FROM login_buckets WHERE scope_key = ANY($1::text[]) ORDER BY scope_key FOR UPDATE', [keys],
      );
      const now = new Date();
      const until = Math.max(0, ...buckets.map(bucket => bucket.restricted_until?.getTime() ?? 0));
      if (until > now.getTime()) {
        return { kind: 'limited', retryAfter: Math.ceil((until - now.getTime()) / 1000) };
      }

      const [account]: Account[] = canonical ? await manager.query(
        'SELECT * FROM accounts WHERE portal = $1 AND identifier = $2 FOR UPDATE', [input.portal, canonical],
      ) : [];
      const valid = await verify(account?.password_hash ?? await this.dummyHash, input.password);
      if (!valid || !account || account.status !== 'ACTIVE') {
        for (const bucket of buckets) {
          const failures = bucket.failures
            .filter(timestamp => timestamp.getTime() > now.getTime() - restrictionMs)
            .concat(now);
          const restrictedUntil = failures.length >= 5 ? new Date(now.getTime() + restrictionMs) : null;
          await manager.query(
            'UPDATE login_buckets SET failures = $2, restricted_until = $3 WHERE scope_key = $1',
            [bucket.scope_key, failures, restrictedUntil],
          );
        }
        await this.audit(manager, account?.id, 'login', false);
        return { kind: 'denied' };
      }

      await manager.query(
        "UPDATE login_buckets SET failures = '{}', restricted_until = NULL WHERE scope_key = ANY($1::text[])",
        [keys],
      );
      const token = randomBytes(32).toString('base64url');
      await manager.query(
        'INSERT INTO auth_sessions(token_digest, account_id, auth_version) VALUES ($1, $2, $3)',
        [digest(token), account.id, account.auth_version],
      );
      await this.audit(manager, account.id, 'login', true);
      return { kind: 'ok', account: accountView(account), token };
    });
  }

  private async accountFor(manager: EntityManager, token: string | undefined, lock = false): Promise<Account> {
    if (!token) throw new UnauthorizedException('Vui lòng đăng nhập.');
    const [account]: Account[] = await manager.query(
      `SELECT a.* FROM auth_sessions s JOIN accounts a ON a.id = s.account_id
       WHERE s.token_digest = $1 AND a.status = 'ACTIVE' AND a.auth_version = s.auth_version
       AND s.created_at > clock_timestamp() - interval '8 hours'
       AND s.last_activity_at > clock_timestamp() - interval '30 minutes'
       ${lock ? 'FOR UPDATE OF a' : ''}`,
      [digest(token)],
    );
    if (!account) throw new UnauthorizedException('Phiên không còn hiệu lực. Vui lòng đăng nhập.');
    return account;
  }

  async me(token?: string): Promise<AccountView> {
    return accountView(await this.accountFor(this.db.manager, token));
  }

  async landing(token: string | undefined, role: string): Promise<AccountView> {
    const account = await this.me(token);
    if (account.role !== role) throw new ForbiddenException('Bạn không có quyền truy cập khu vực này.');
    return account;
  }

  async ownAccount(token: string | undefined, id: string): Promise<AccountView> {
    const account = await this.me(token);
    if (account.id !== id) throw new ForbiddenException('Bạn không có quyền truy cập tài khoản này.');
    return account;
  }

  authorizedTransaction<T>(
    token: string | undefined, role: Role, action: (manager: EntityManager, actor: string) => Promise<T>,
  ): Promise<T> {
    return this.db.transaction(async manager => {
      await this.accountFor(manager, token, true);
      const account = await this.accountFor(manager, token);
      if (account.role !== role) throw new ForbiddenException('Bạn không có quyền thực hiện thao tác.');
      return action(manager, account.id);
    });
  }

  async activity(token: string | undefined): Promise<void> {
    await this.db.transaction(async manager => {
      await this.accountFor(manager, token, true);
      await manager.query('UPDATE auth_sessions SET last_activity_at = clock_timestamp() WHERE token_digest = $1', [digest(token!)]);
    });
  }

  async logout(token?: string): Promise<void> {
    if (!token) return;
    await this.db.transaction(async manager => {
      const [account] = await manager.query(
        `SELECT a.id FROM auth_sessions s JOIN accounts a ON a.id = s.account_id
         WHERE s.token_digest = $1 FOR UPDATE OF a`, [digest(token)],
      );
      if (!account) return;
      const [, deleted] = await manager.query(
        'DELETE FROM auth_sessions WHERE token_digest = $1', [digest(token)],
      );
      if (deleted) await this.audit(manager, account.id, 'logout', true);
    });
  }

  async changePassword(token: string | undefined, input: PasswordInput): Promise<void> {
    const changed = await this.db.transaction(async manager => {
      // Lock the account before re-reading the session in a fresh statement.
      await this.accountFor(manager, token, true);
      const account = await this.accountFor(manager, token);
      if (!await verify(account.password_hash, input.currentPassword) || !acceptablePassword(input.newPassword)) {
        await this.audit(manager, account.id, 'password_change', false);
        return false;
      }
      await manager.query('UPDATE accounts SET password_hash = $2, auth_version = auth_version + 1 WHERE id = $1',
        [account.id, await hashPassword(input.newPassword)]);
      await manager.query('DELETE FROM auth_sessions WHERE account_id = $1', [account.id]);
      await this.audit(manager, account.id, 'password_change', true);
      return true;
    });
    if (!changed) throw new BadRequestException('Mật khẩu hiện tại hoặc mật khẩu mới không hợp lệ.');
  }

  private async audit(manager: EntityManager, accountId: string | undefined, action: string, succeeded: boolean) {
    await manager.query('INSERT INTO auth_audit(account_id, action, succeeded) VALUES ($1, $2, $3)',
      [accountId ?? null, action, succeeded]);
  }
}
