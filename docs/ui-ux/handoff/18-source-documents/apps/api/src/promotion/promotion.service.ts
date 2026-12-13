import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager, QueryFailedError } from 'typeorm';
import { AuthService } from '../auth/auth.service';
import { CampaignInput, Channel, PreviewInput } from './dto';

type Campaign = Omit<CampaignInput,'startsAt'|'endsAt'|'cap'> & { id:string; startsAt:Date; endsAt:Date; cap:number|null };
type Hold = { campaignId:string; memberId:string; orderRef:string; subtotal:number; channel:Channel };
type ExistingHold = { campaign_id:string; member_id:string; subtotal:string; channel:Channel; state:string; snapshot:DiscountSnapshot };
type DiscountSnapshot = { campaignId:string; name:string; kind:Campaign['kind']; value:number; cap:number|null; discount:number };
const fields = 'id,name,active,kind,value,cap,minimum,channel,starts_at AS "startsAt",ends_at AS "endsAt",member_limit AS "memberLimit"';

export function discountFor(kind: Campaign['kind'], value: number, cap: number|null, subtotal: number) {
  const discount = kind === 'FIXED' ? value : Math.min(
    cap ?? 0, Number(BigInt(subtotal) * BigInt(value) / 10000n),
  );
  return Math.min(subtotal,discount);
}

function eligible(campaign: Campaign, subtotal: number, channel: Channel, now: Date) {
  return campaign.active && now >= campaign.startsAt && now < campaign.endsAt &&
    (campaign.channel === 'BOTH' || campaign.channel === channel) && subtotal >= campaign.minimum;
}

function benefit(campaign: Campaign, subtotal: number): DiscountSnapshot {
  return {campaignId:campaign.id,name:campaign.name,kind:campaign.kind,value:campaign.value,
    cap:campaign.cap,discount:discountFor(campaign.kind,campaign.value,campaign.cap,subtotal)};
}

@Injectable()
export class PromotionService {
  constructor(private readonly db:DataSource,private readonly auth:AuthService) {}

  async list(token?:string) {
    await this.auth.landing(token,'SUPPORT_MANAGER');
    return this.db.query('SELECT '+fields+' FROM promotions ORDER BY name,id');
  }

  save(token: string | undefined, input: CampaignInput, id?: string) {
    return this.auth.authorizedTransaction(token,'SUPPORT_MANAGER', async (manager,actor) => {
      if (new Date(input.endsAt) <= new Date(input.startsAt) ||
        (input.kind === 'PERCENT' && (!input.cap || input.value > 10000)) ||
        (input.kind === 'FIXED' && input.cap != null)) {
        throw new BadRequestException('Kiểm tra thời gian, giá trị và mức trần giảm.');
      }
      const values = [input.name,input.active,input.kind,input.value,input.cap ?? null,
        input.minimum,input.channel,input.startsAt,input.endsAt,input.memberLimit];
      let campaignId = id;
      if (id) {
        await this.lockCampaign(manager,id);
        const [tooMany] = await manager.query(
          `SELECT member_id FROM promotion_usage WHERE campaign_id=$1 AND state IN ('HELD','USED')
           GROUP BY member_id HAVING COUNT(*) > $2 LIMIT 1`,[id,input.memberLimit],
        );
        if (tooMany) throw new ConflictException('Giới hạn mới thấp hơn lượt đã dùng và đang giữ.');
        await manager.query(
          `UPDATE promotions SET name=$1,active=$2,kind=$3,value=$4,cap=$5,minimum=$6,
           channel=$7,starts_at=$8,ends_at=$9,member_limit=$10 WHERE id=$11`,[...values,id],
        );
      } else {
        const [row] = await manager.query(
          `INSERT INTO promotions(name,active,kind,value,cap,minimum,channel,starts_at,ends_at,member_limit)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,values,
        );
        campaignId = row.id;
      }
      await manager.query('INSERT INTO promotion_audit(campaign_id,actor_id,action) VALUES($1,$2,$3)',
        [campaignId,actor,id ? 'UPDATE' : 'CREATE']);
      return {id:campaignId};
    });
  }

  async preview(token: string | undefined, input: PreviewInput) {
    const actor = await this.auth.me(token);
    if (actor.role !== 'CUSTOMER' && actor.role !== 'CASHIER') {
      throw new ForbiddenException('Bạn không có quyền kiểm tra ưu đãi.');
    }
    if (actor.role === 'CUSTOMER' && input.memberId && input.memberId !== actor.id) {
      throw new ForbiddenException('Chỉ được kiểm tra ưu đãi của chính mình.');
    }
    const ids = [...new Set(input.lines.map(line => line.productId))];
    const rows: Array<{id:string;price:number}> = await this.db.query(
      `SELECT p.id,p.price FROM inventory_products p JOIN catalog_categories c ON p.category_id=c.id
       WHERE p.id=ANY($1::uuid[]) AND p.active AND c.active`,[ids],
    );
    if (rows.length !== ids.length) throw new BadRequestException('Có sản phẩm không còn bán.');
    const prices = new Map(rows.map(row => [row.id,row.price]));
    const subtotal = input.lines.reduce((total,line) => total + prices.get(line.productId)! * line.quantity,0);
    const member = actor.role === 'CUSTOMER' ? actor.id : input.memberId;
    const channel = actor.role === 'CUSTOMER' ? 'ONLINE' : 'POS';
    return this.previewPriced(this.db.manager, member ?? undefined, channel, subtotal);
  }

  async previewPriced(manager: EntityManager, member: string | undefined, channel: Channel, subtotal: number) {
    if (!Number.isSafeInteger(subtotal) || subtotal < 0) throw new BadRequestException('Giá trị tiền hàng không hợp lệ.');
    if (!member || !await this.activeMember(manager,member)) return {subtotal,offers:[]};

    const rowsToCheck: Array<Campaign & {committed:number}> = await manager.query(
      `SELECT ${fields},
       (SELECT count(*)::int FROM promotion_usage u WHERE u.campaign_id=p.id
        AND u.member_id=$1 AND u.state IN ('HELD','USED')) AS committed
       FROM promotions p WHERE active AND starts_at <= clock_timestamp() AND ends_at > clock_timestamp()
       AND channel IN ($2,'BOTH') AND minimum <= $3::bigint ORDER BY name,id`,[member,channel,subtotal],
    );
    return {subtotal,offers:rowsToCheck.filter(row => row.committed < row.memberLimit).map(row => benefit(row,subtotal))};
  }

  private async activeMember(manager: EntityManager,id:string) {
    const [account] = await manager.query(
      "SELECT a.id FROM accounts a JOIN member_profiles p ON p.account_id=a.id WHERE a.id=$1 AND a.status='ACTIVE' AND a.role='CUSTOMER'",[id],
    );
    return Boolean(account);
  }

  private async lockCampaign(manager:EntityManager,id:string):Promise<Campaign> {
    const [record] = await manager.query('SELECT '+fields+' FROM promotions WHERE id=$1 FOR UPDATE',[id]);
    if (!record) throw new NotFoundException('Không tìm thấy chương trình.');
    return record;
  }

  async hold(manager: EntityManager, input: Hold): Promise<DiscountSnapshot> {
    if (!Number.isSafeInteger(input.subtotal) || input.subtotal < 0) {
      throw new BadRequestException('Giá trị tiền hàng không hợp lệ.');
    }
    const campaign = await this.lockCampaign(manager,input.campaignId);
    const [existing]: ExistingHold[] = await manager.query('SELECT * FROM promotion_usage WHERE order_ref=$1',[input.orderRef]);
    if (existing) {
      if (existing.campaign_id !== input.campaignId || existing.member_id !== input.memberId ||
          Number(existing.subtotal) !== input.subtotal || existing.channel !== input.channel || existing.state === 'RELEASED') {
        throw new ConflictException('Đơn đã có quyết định ưu đãi.');
      }
      return existing.snapshot;
    }
    const [{ now }] = await manager.query('SELECT clock_timestamp() AS now');
    if (!eligible(campaign,input.subtotal,input.channel,now) || !await this.activeMember(manager,input.memberId)) {
      throw new ConflictException('Không đủ điều kiện ưu đãi.');
    }
    const [{ committed }] = await manager.query(
      "SELECT count(*)::int AS committed FROM promotion_usage WHERE campaign_id=$1 AND member_id=$2 AND state IN ('HELD','USED')",
      [input.campaignId,input.memberId],
    );
    if (committed >= campaign.memberLimit) throw new ConflictException('Hội viên đã hết lượt ưu đãi.');
    const snapshot = benefit(campaign,input.subtotal);
    try {
      await manager.query(
        `INSERT INTO promotion_usage(order_ref,campaign_id,member_id,channel,state,subtotal,discount,snapshot)
         VALUES($1,$2,$3,$4,'HELD',$5,$6,$7)`,
        [input.orderRef,input.campaignId,input.memberId,input.channel,input.subtotal,snapshot.discount,snapshot],
      );
    } catch(error) {
      if (error instanceof QueryFailedError && error.driverError.code === '23505') {
        throw new ConflictException('Đơn đã có quyết định ưu đãi.');
      }
      throw error;
    }
    return snapshot;
  }

  async transition(manager:EntityManager, orderRef:string, next:'USED'|'RELEASED'):Promise<void> {
    const [row] = await manager.query('SELECT campaign_id FROM promotion_usage WHERE order_ref=$1',[orderRef]);
    if (!row) return;
    await this.lockCampaign(manager,row.campaign_id);
    const [current] = await manager.query('SELECT state FROM promotion_usage WHERE order_ref=$1',[orderRef]);
    if (current.state === next) return;
    if (current.state !== 'HELD') throw new ConflictException('Lượt ưu đãi đã kết thúc.');
    await manager.query('UPDATE promotion_usage SET state=$2 WHERE order_ref=$1',[orderRef,next]);
  }
}
