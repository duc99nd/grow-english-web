import { ActivityService } from '@/common/activity.service';
import { CacheService } from '@/common/cache.service';
import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { InputModule } from './input/input.module';
import { LearningPathController } from './learning-path.controller';
import { LearningPathService } from './learning-path.service';
import { VocabularyController } from './vocabulary.controller';
import { VocabularyService } from './vocabulary.service';

@Module({
  imports: [DatabaseModule, InputModule],
  controllers: [VocabularyController, LearningPathController],
  providers: [VocabularyService, LearningPathService, CacheService, ActivityService],

  exports: [VocabularyService, LearningPathService],
})
export class VocabularyModule {}
