import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { CommentsController, CommentsDirectController } from './comments.controller';
import { CommentsService } from './comments.service';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { LessonProgressService } from './lesson-progress.service';
import { VideoService } from './video.service';

@Module({
  imports: [DatabaseModule],
  controllers: [CoursesController, CommentsController, CommentsDirectController],
  providers: [CoursesService, VideoService, LessonProgressService, CommentsService],
  exports: [CoursesService],
})
export class CoursesModule {}
