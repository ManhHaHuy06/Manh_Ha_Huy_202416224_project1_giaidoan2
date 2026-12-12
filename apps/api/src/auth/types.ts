import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';
import { Portal, Role } from './policy';

export class LoginInput {
  @ApiProperty({ enum: ['customer', 'staff'] })
  @IsIn(['customer', 'staff'])
  portal!: Portal;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  identifier!: string;

  @ApiProperty({ writeOnly: true })
  @IsString()
  @MinLength(1)
  @MaxLength(256)
  password!: string;
}

export class PasswordInput {
  @ApiProperty({ writeOnly: true })
  @IsString()
  @MinLength(1)
  @MaxLength(256)
  currentPassword!: string;

  @ApiProperty({ writeOnly: true })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  newPassword!: string;
}

export type AccountView = { id: string; name: string; role: Role };
