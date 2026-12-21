import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { PlacementTestController } from './placement-test.controller';
import { PlacementTestService } from './placement-test.service';

@Module({
  imports: [DatabaseModule],
  controllers: [PlacementTestController],
  providers: [PlacementTestService],
  exports: [PlacementTestService],
})
export class PlacementTestModule {}
