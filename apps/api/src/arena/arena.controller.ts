import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CurrentUser, AuthUser } from '../common/decorators';
import { ArenaService } from './arena.service';
import { RunArenaDto, SubmitArenaDto } from './arena.dto';

@Controller('arena')
export class ArenaController {
  constructor(private readonly arena: ArenaService) {}

  @Get('mastery')
  mastery(@CurrentUser() user: AuthUser) {
    return this.arena.mastery(user.id);
  }

  @Get('catalog')
  catalog(@CurrentUser() user: AuthUser) {
    return this.arena.catalog(user.id);
  }

  @Get('submissions')
  submissions(@CurrentUser() user: AuthUser, @Query('slug') slug?: string) {
    return this.arena.submissions(user.id, slug);
  }

  @Get('problems/:slug')
  problem(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.arena.getProblem(user.id, slug);
  }

  @Post('problems/:slug/run')
  run(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: RunArenaDto) {
    return this.arena.run(user.id, slug, dto);
  }

  @Post('problems/:slug/submit')
  submit(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() dto: SubmitArenaDto) {
    return this.arena.submit(user.id, slug, dto);
  }
}
