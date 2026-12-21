import { Module } from '@nestjs/common';
import { AiModule } from '../../ai/ai.module';
import { DatabaseModule } from '../../database/database.module';
import { InputController } from './input.controller';
import { InputService } from './input.service';

@Module({
  imports: [AiModule, DatabaseModule],
  controllers: [InputController],
  providers: [InputService],
  exports: [InputService],
})
export class InputModule {}
