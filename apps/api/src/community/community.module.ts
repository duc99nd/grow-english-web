import { DatabaseModule } from '@/database/database.module';
import { EventsModule } from '@/events/events.module';
import { NotificationsModule } from '@/notifications/notifications.module';
import { Module, forwardRef } from '@nestjs/common';
import { CommunityCategoryService } from './community-category.service';
import { CommunityController } from './community.controller';
import { CommunityService } from './community.service';

@Module({
  imports: [DatabaseModule, EventsModule, forwardRef(() => NotificationsModule)],
  controllers: [CommunityController],
  providers: [CommunityService, CommunityCategoryService],
  exports: [CommunityService, CommunityCategoryService],
})
export class CommunityModule {}
