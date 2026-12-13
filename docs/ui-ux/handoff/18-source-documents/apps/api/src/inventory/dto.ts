import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Max, MaxLength, Min } from 'class-validator';
import { Transform } from 'class-transformer';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;
const intMax = 2_147_483_647;

export class CategoryUpdate {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(120)
  name!: string;

  @IsBoolean()
  active!: boolean;
}

export class CategoryCreate extends CategoryUpdate {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(64)
  code!: string;
}

export class PriceInput {
  @IsInt() @Min(0) @Max(intMax)
  price!: number;
}

export class ProductInput extends PriceInput {
  @IsUUID('4')
  categoryId!: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(64)
  sku!: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(64)
  barcode!: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(180)
  name!: string;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(40)
  unit!: string;

  @IsInt() @Min(0) @Max(intMax)
  threshold!: number;

  @IsBoolean()
  active!: boolean;
}

export class MovementInput {
  @IsIn(['REPLENISH', 'ADJUST'])
  kind!: 'REPLENISH' | 'ADJUST';

  @IsInt() @Min(-intMax) @Max(intMax)
  delta!: number;

  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(500)
  reason!: string;
}

export class CatalogFilter {
  @IsOptional() @Transform(trim) @IsString() @MaxLength(120)
  q?: string;

  @IsOptional() @IsUUID('4')
  categoryId?: string;
}
