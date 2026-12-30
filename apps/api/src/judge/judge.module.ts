import { Module } from '@nestjs/common';
import { JudgeController } from './judge.controller';
import { JudgeService } from './judge.service';
import { GamificationModule } from '../gamification/gamification.module';
import { SocialModule } from '../social/social.module';

@Module({
  imports: [GamificationModule, SocialModule],
  controllers: [JudgeController],
  providers: [JudgeService],
  exports: [JudgeService],
})
export class JudgeModule {}
