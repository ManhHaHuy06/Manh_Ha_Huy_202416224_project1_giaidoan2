import { Transform } from 'class-transformer';
import { IsBoolean, IsDateString, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
export const wards = ['Hoàng Mai', 'Hai Bà Trưng', 'Đống Đa'] as const;
export const employeeRoles = ['SUPPORT_STAFF', 'DELIVERY_STAFF', 'CASHIER', 'INVENTORY_STAFF'] as const;
export type EmployeeRole = typeof employeeRoles[number];

class NameInput {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120)
  name!: string;
}

export class Registration extends NameInput {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(32)
  mobile!: string;

  @IsString() @MaxLength(128)
  password!: string;
}

export class ProfileInput extends NameInput {
  @Transform(trim) @IsOptional() @IsEmail() @MaxLength(254)
  email?: string | null;

  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({ strict: true })
  birthDate?: string | null;
}

export class AddressInput {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120)
  recipientName!: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(32)
  recipientPhone!: string;

  @IsIn(wards)
  ward!: typeof wards[number];

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(300)
  detail!: string;

  @IsBoolean()
  isDefault!: boolean;
}

export class MemberSearch {
  @Transform(trim) @IsString() @MaxLength(120)
  q!: string;
}

export class StaffInput extends NameInput {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(64)
  username!: string;

  @IsIn(employeeRoles)
  role!: EmployeeRole;
}

export class StaffCreate extends StaffInput {
  @IsString() @MaxLength(128)
  password!: string;
}

export class StatusInput {
  @IsIn(['ACTIVE', 'LOCKED'])
  status!: 'ACTIVE' | 'LOCKED';

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(500)
  reason!: string;
}
