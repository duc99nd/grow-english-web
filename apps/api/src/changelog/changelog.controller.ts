import type { ChangelogType } from '@english-learning/database';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ChangelogService } from './changelog.service';

const VALID_CHANGELOG_TYPES = [
  'FEATURE',
  'IMPROVEMENT',
  'FIX',
  'BREAKING',
  'DEPRECATED',
  'SECURITY',
];

@ApiTags('Changelog')
@Controller('changelog')
export class ChangelogController {
  constructor(private readonly changelogService: ChangelogService) {}

  @Get()
  @ApiOperation({ summary: 'Get published changelog entries' })
  @ApiQuery({ name: 'type', required: false, enum: VALID_CHANGELOG_TYPES })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'page', required: false })
  findAll(
    @Query('type') type?: string,
    @Query('limit') limit?: string,
    @Query('page') page?: string
  ) {
    const validType =
      type && VALID_CHANGELOG_TYPES.includes(type) ? (type as ChangelogType) : undefined;
    return this.changelogService.findAll({
      type: validType,
      limit: limit ? Number.parseInt(limit, 10) : undefined,
      page: page ? Number.parseInt(page, 10) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single changelog entry' })
  findOne(@Param('id') id: string) {
    return this.changelogService.findOne(id);
  }
}
