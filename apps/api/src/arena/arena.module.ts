import { Module } from '@nestjs/common';
import { JudgeModule } from '../judge/judge.module';
import { GamificationModule } from '../gamification/gamification.module';
import { ArenaController } from './arena.controller';
import { ArenaService } from './arena.service';

@Module({
  imports: [JudgeModule, GamificationModule],
  controllers: [ArenaController],
  providers: [ArenaService],
  exports: [ArenaService],
})
export class ArenaModule {}
