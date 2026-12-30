import { BadRequestException, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { AuthUser, CurrentUser, Public } from '../common/decorators';
import { PrismaService } from '../prisma/prisma.service';

@Controller('gamification')
export class GamificationController {
  constructor(
    private readonly gamification: GamificationService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('dashboard')
  dashboard(@CurrentUser() user: AuthUser) {
    return this.gamification.dashboard(user.id);
  }

  @Post('missions/:id/claim')
  claimMission(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.gamification.claimMission(user.id, id);
  }

  @Post('quests/:id/claim')
  claimQuest(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.gamification.claimQuest(user.id, id);
  }

  @Public()
  @Get('public-stats')
  publicStats() {
    return this.gamification.publicStats();
  }

  @Public()
  @Get('leaderboard')
  async leaderboard(@Query('scope') scope = 'global', @Query('college') college: string, @CurrentUser() user?: AuthUser) {
    const allowed = ['global', 'weekly', 'friends', 'college'];
    const s = allowed.includes(scope) ? scope : 'global';
    if ((s === 'friends' || s === 'college') && !user) {
      throw new BadRequestException('Sign in to view this leaderboard');
    }
    let targetCollege = college;
    if (s === 'college') {
      const me = await this.prisma.user.findUnique({ where: { id: user.id }, select: { college: true } });
      targetCollege = me?.college || 'Independent';
    }
    return this.gamification.leaderboard(s, user?.id, targetCollege);
  }
}
