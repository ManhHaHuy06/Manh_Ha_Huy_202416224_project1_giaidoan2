import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsDateString, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';

export type Channel = 'ONLINE' | 'POS';
const maxInteger = 2_147_483_647;
const trim = ({value}: {value: unknown}) => typeof value === 'string' ? value.trim() : value;

export class CampaignInput {
  @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(160)
  name!: string;
  @IsBoolean()
  active!: boolean;
  @IsIn(['FIXED','PERCENT'])
  kind!: 'FIXED'|'PERCENT';
  @IsInt() @Min(1) @Max(maxInteger)
  value!: number;
  @IsOptional() @IsInt() @Min(1) @Max(maxInteger)
  cap?: number | null;
  @IsInt() @Min(0) @Max(maxInteger)
  minimum!: number;
  @IsIn(['ONLINE','POS','BOTH'])
  channel!: Channel|'BOTH';
  @IsDateString({strict:true}) @Matches(/(?:Z|[+-]\d{2}:\d{2})$/)
  startsAt!: string;
  @IsDateString({strict:true}) @Matches(/(?:Z|[+-]\d{2}:\d{2})$/)
  endsAt!: string;
  @IsInt() @Min(1) @Max(maxInteger)
  memberLimit!: number;
}

class PreviewLine {
  @IsUUID('4')
  productId!: string;
  @IsInt() @Min(1) @Max(10000)
  quantity!: number;
}

export class PreviewInput {
  @IsOptional() @IsUUID('4')
  memberId?: string | null;

  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(50) @ValidateNested({each:true}) @Type(() => PreviewLine)
  lines!: PreviewLine[];
}
