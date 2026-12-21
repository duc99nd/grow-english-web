import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { LanguageToolService } from './languagetool.service';
import { WritingController } from './writing.controller';
import { WritingService } from './writing.service';

@Module({
  imports: [DatabaseModule],
  controllers: [WritingController],
  providers: [WritingService, LanguageToolService],
  exports: [WritingService],
})
export class WritingModule {}
