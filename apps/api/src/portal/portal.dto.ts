import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class PortalSetupDto {
  @IsString() @MinLength(8) @MaxLength(256) setupSecret!: string;
  @IsString() @MinLength(8) @MaxLength(128) pin!: string;
  @IsOptional() @IsString() @MaxLength(80) name?: string;
}

export class PortalLoginDto {
  @IsString() @MinLength(1) @MaxLength(128) pin!: string;
}

export class PortalChangePinDto {
  @IsString() @MinLength(1) @MaxLength(128) currentPin!: string;
  @IsString() @MinLength(8) @MaxLength(128) newPin!: string;
}

export class PortalCreateAdminDto {
  @IsString() @MinLength(2) @MaxLength(80) name!: string;
  @IsString() @MinLength(8) @MaxLength(128) pin!: string;
}

export class PortalResetPinDto {
  @IsString() @MinLength(8) @MaxLength(128) pin!: string;
}

export class PortalAdminActiveDto {
  @IsBoolean() active!: boolean;
}

export class PortalSuspendDto {
  @IsOptional() @IsString() @MaxLength(300) reason?: string;
}

export class PortalSettingsDto {
  @IsOptional() @IsBoolean() registrationOpen?: boolean;
  @IsOptional() @IsBoolean() arenaEnabled?: boolean;
}
