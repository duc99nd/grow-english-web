import { AdminGuard } from '@/auth/guards/admin.guard';
import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { ExercisesController } from './exercises.controller';
import { ExercisesService } from './exercises.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ExercisesController],
  providers: [ExercisesService, AdminGuard],
  exports: [ExercisesService],
})
export class ExercisesModule {}
