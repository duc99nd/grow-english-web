import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { ExamsController } from './exams.controller';
import { ExamsService } from './exams.service';
import { ToeicController } from './toeic.controller';
import { ToeicService } from './toeic.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ExamsController, ToeicController],
  providers: [ExamsService, ToeicService],
  exports: [ExamsService, ToeicService],
})
export class ExamsModule {}
