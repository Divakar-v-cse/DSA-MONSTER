import { Module } from '@nestjs/common';
import { JudgeModule } from '../judge/judge.module';
import { GamificationModule } from '../gamification/gamification.module';
import { TracksController } from './tracks.controller';
import { TracksService } from './tracks.service';

@Module({
  imports: [JudgeModule, GamificationModule],
  controllers: [TracksController],
  providers: [TracksService],
  exports: [TracksService],
})
export class TracksModule {}
