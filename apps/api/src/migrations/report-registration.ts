import { MigrationInterface, QueryRunner } from 'typeorm';

export class ReportRegistration1766534400000 implements MigrationInterface {
  async up(q: QueryRunner): Promise<void> {
    await q.query(`
      ALTER TABLE member_profiles ADD COLUMN registered_at timestamptz,
        ADD COLUMN first_observed_at timestamptz NOT NULL DEFAULT statement_timestamp();
      ALTER TABLE member_profiles ALTER COLUMN registered_at SET DEFAULT clock_timestamp();
    `);
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query('ALTER TABLE member_profiles DROP COLUMN registered_at, DROP COLUMN first_observed_at');
  }
}
