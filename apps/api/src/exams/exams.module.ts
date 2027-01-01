import { Module } from '@nestjs/common';
import { JudgeModule } from '../judge/judge.module';
import { ExamsController, CertificatesController, VerifyController } from './exams.controller';
import { ExamsService } from './exams.service';
import { CertificatesService } from './certificates.service';
import { ExamAdminService } from './exam-admin.service';

@Module({
  imports: [JudgeModule],
  controllers: [ExamsController, CertificatesController, VerifyController],
  providers: [ExamsService, CertificatesService, ExamAdminService],
  exports: [ExamsService, CertificatesService, ExamAdminService],
})
export class ExamsModule {}
