import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { RateLimitModule } from './ratelimit/ratelimit.module';
import { JobsModule } from './jobs/jobs.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { LearningModule } from './learning/learning.module';
import { ProblemsModule } from './problems/problems.module';
import { JudgeModule } from './judge/judge.module';
import { GamificationModule } from './gamification/gamification.module';
import { MentorModule } from './mentor/mentor.module';
import { TracksModule } from './tracks/tracks.module';
import { MasteryModule } from './mastery/mastery.module';
import { ArenaModule } from './arena/arena.module';
import { SocialModule } from './social/social.module';
import { AdminModule } from './admin/admin.module';
import { PortalModule } from './portal/portal.module';
import { ExamsModule } from './exams/exams.module';
import { JwtAuthGuard, RolesGuard } from './common/guards';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    PrismaModule,
    RedisModule,
    RateLimitModule,
    JobsModule,
    AuthModule,
    UsersModule,
    LearningModule,
    ProblemsModule,
    JudgeModule,
    GamificationModule,
    MentorModule,
    TracksModule,
    MasteryModule,
    ArenaModule,
    SocialModule,
    AdminModule,
    PortalModule,
    ExamsModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
