import { AdminGuard } from '@/auth/guards/admin.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChangelogService } from './changelog.service';

const VALID_CHANGELOG_TYPES = [
  'FEATURE',
  'IMPROVEMENT',
  'FIX',
  'BREAKING',
  'DEPRECATED',
  'SECURITY',
];

interface CreateChangelogDto {
  version: string;
  title: string;
  content: string;
  type?: string;
  publish?: boolean;
}

interface UpdateChangelogDto {
  version?: string;
  title?: string;
  content?: string;
  type?: string;
}

@ApiTags('Admin - Changelog')
@Controller('admin/changelog')
@UseGuards(AdminGuard)
@ApiBearerAuth()
export class AdminChangelogController {
  constructor(private readonly changelogService: ChangelogService) {}

  @Get()
  @ApiOperation({ summary: 'Get all changelog entries (including drafts)' })
  findAll(
    @Query('type') type?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string,
    @Query('status') status?: 'published' | 'draft' | 'all'
  ) {
    return this.changelogService.findAllAdmin({
      type: type && VALID_CHANGELOG_TYPES.includes(type) ? type : undefined,
      limit: limit ? Number.parseInt(limit, 10) : undefined,
      page: page ? Number.parseInt(page, 10) : undefined,
      status,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single changelog entry' })
  findOne(@Param('id') id: string) {
    return this.changelogService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create new changelog entry' })
  async create(@Body() dto: CreateChangelogDto) {
    return this.changelogService.create({
      version: dto.version,
      title: dto.title,
      content: dto.content,
      type: dto.type,
      publishedAt: dto.publish ? new Date() : null,
    });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update changelog entry' })
  async update(@Param('id') id: string, @Body() dto: UpdateChangelogDto) {
    return this.changelogService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete changelog entry' })
  async delete(@Param('id') id: string) {
    return this.changelogService.delete(id);
  }

  @Patch(':id/publish')
  @ApiOperation({ summary: 'Publish changelog entry' })
  async publish(@Param('id') id: string) {
    return this.changelogService.publish(id);
  }

  @Patch(':id/unpublish')
  @ApiOperation({ summary: 'Unpublish changelog entry' })
  async unpublish(@Param('id') id: string) {
    return this.changelogService.unpublish(id);
  }
}
