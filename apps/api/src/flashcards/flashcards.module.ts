import { ActivityService } from '@/common/activity.service';
import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { FlashcardsController } from './flashcards.controller';
import { FlashcardsService } from './flashcards.service';

@Module({
  imports: [DatabaseModule],
  controllers: [FlashcardsController],
  providers: [FlashcardsService, ActivityService],
  exports: [FlashcardsService],
})
export class FlashcardsModule {}
