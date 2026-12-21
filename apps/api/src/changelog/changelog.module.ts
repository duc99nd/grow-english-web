import { DatabaseModule } from '@/database/database.module';
import { Module } from '@nestjs/common';
import { AdminChangelogController } from './admin-changelog.controller';
import { ChangelogController } from './changelog.controller';
import { ChangelogService } from './changelog.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ChangelogController, AdminChangelogController],
  providers: [ChangelogService],
  exports: [ChangelogService],
})
export class ChangelogModule {}
