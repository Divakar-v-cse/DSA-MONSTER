import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { UsersService } from './users.service';
import { AuthUser, CurrentUser } from '../common/decorators';

class UpdateProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9_]{3,20}$/, { message: 'Username must be 3–20 characters: letters, numbers or underscore' })
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  college?: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  bio?: string;
}

class ItemDto {
  @IsString()
  @MinLength(3)
  itemKey: string;
}

class SkillDto {
  @IsString()
  @MinLength(2)
  skillKey: string;
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Patch('me')
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.users.updateProfile(user.id, dto);
  }

  @Get('store')
  store(@CurrentUser() user: AuthUser) {
    return this.users.store(user.id);
  }

  @Post('store/buy')
  buy(@CurrentUser() user: AuthUser, @Body() dto: ItemDto) {
    return this.users.buy(user.id, dto.itemKey);
  }

  @Post('store/equip')
  equip(@CurrentUser() user: AuthUser, @Body() dto: ItemDto) {
    return this.users.equip(user.id, dto.itemKey);
  }

  @Get('skills')
  skills(@CurrentUser() user: AuthUser) {
    return this.users.skills(user.id);
  }

  @Post('skills/unlock')
  unlock(@CurrentUser() user: AuthUser, @Body() dto: SkillDto) {
    return this.users.unlockSkill(user.id, dto.skillKey);
  }
}
