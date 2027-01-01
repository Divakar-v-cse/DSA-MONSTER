import { Module } from '@nestjs/common';
import { JudgeModule } from '../judge/judge.module';
import { ExamsController, CertificatesController, VerifyController } from './exams.controller';
import { ExamsService } from './exams.service';
import { CertificatesService } from './certificates.service';

@Module({
  imports: [JudgeModule],
  controllers: [ExamsController, CertificatesController, VerifyController],
  providers: [ExamsService, CertificatesService],
  exports: [ExamsService, CertificatesService],
})
export class ExamsModule {}
