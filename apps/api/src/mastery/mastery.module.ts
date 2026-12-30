import { Module } from '@nestjs/common';
import { JudgeModule } from '../judge/judge.module';
import { GamificationModule } from '../gamification/gamification.module';
import { MasteryController } from './mastery.controller';
import { MasteryService } from './mastery.service';
import { MasteryExamService } from './mastery-exam.service';
import { MasteryAiService } from './mastery-ai.service';
import { MasteryAdminService } from './mastery-admin.service';

@Module({
  imports: [JudgeModule, GamificationModule],
  controllers: [MasteryController],
  providers: [MasteryService, MasteryExamService, MasteryAiService, MasteryAdminService],
  exports: [MasteryService],
})
export class MasteryModule {}
