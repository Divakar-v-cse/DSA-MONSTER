import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { RoomsService } from './rooms.service';
import { RoomGateway } from './room.gateway';
import { AuthUser, CurrentUser } from '../common/decorators';

class CreateRoomDto {
  @IsString()
  @MinLength(2)
  problemSlug: string;

  @IsOptional()
  @IsIn(['SOLO_RACE', 'TEAM_BATTLE'])
  mode?: 'SOLO_RACE' | 'TEAM_BATTLE';

  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(8)
  maxPlayers?: number;

  @IsOptional()
  @IsInt()
  @Min(300)
  @Max(3600)
  durationSec?: number;
}

class JoinRoomDto {
  @IsString()
  @MinLength(4)
  @MaxLength(12)
  code: string;
}

@Controller('rooms')
export class RoomsController {
  constructor(
    private readonly rooms: RoomsService,
    private readonly gateway: RoomGateway,
  ) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.rooms.listOpen(user.id);
  }

  @Post()
  async create(@CurrentUser() user: AuthUser, @Body() dto: CreateRoomDto) {
    const state = await this.rooms.create(user.id, dto);
    await this.gateway.broadcast(state.room.code);
    return state;
  }

  @Post('join')
  async join(@CurrentUser() user: AuthUser, @Body() dto: JoinRoomDto) {
    const state = await this.rooms.join(user.id, dto.code);
    await this.gateway.broadcast(state.room.code);
    return state;
  }

  @Get(':code')
  state(@CurrentUser() user: AuthUser, @Param('code') code: string) {
    return this.rooms.state(code, user.id);
  }

  @Post(':code/start')
  async start(@CurrentUser() user: AuthUser, @Param('code') code: string) {
    const state = await this.rooms.start(user.id, code);
    await this.gateway.broadcast(code);
    return state;
  }

  @Post(':code/finish')
  async finish(@CurrentUser() user: AuthUser, @Param('code') code: string) {
    const state = await this.rooms.finish(user.id, code);
    await this.gateway.broadcast(code);
    return state;
  }

  @Post(':code/leave')
  async leave(@CurrentUser() user: AuthUser, @Param('code') code: string) {
    const result = await this.rooms.leave(user.id, code);
    if (!result.deleted) await this.gateway.broadcast(code);
    return result;
  }
}
