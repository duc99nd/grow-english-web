import { Module } from '@nestjs/common';
import { CacheModule } from '../common/cache/cache.module';
import { DatabaseModule } from '../database/database.module';
import { DailyChallengeService } from './daily-challenge.service';
import { GamificationController } from './gamification.controller';
import { GamificationService } from './gamification.service';

@Module({
  imports: [DatabaseModule, CacheModule],
  controllers: [GamificationController],
  providers: [GamificationService, DailyChallengeService],
  exports: [GamificationService, DailyChallengeService],
})
export class GamificationModule {}
