import type { AuthenticatedRequest } from '@/common/types';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CommentsService } from './comments.service';

@ApiTags('comments')
@Controller('courses/:slug/lessons/:lessonId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get comments for a lesson' })
  async getComments(
    @Param('lessonId') lessonId: string,
    @Query('cursor') cursor?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 20
  ) {
    return this.commentsService.getLessonComments(lessonId, limit, cursor);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a comment (Auth required)' })
  async addComment(
    @Param('lessonId') lessonId: string,
    @Req() req: AuthenticatedRequest,
    @Body() body: { content: string; parentId?: string }
  ) {
    return this.commentsService.addComment(lessonId, req.user.id, body);
  }
}

@ApiTags('comments')
@Controller('comments')
export class CommentsDirectController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get(':id/replies')
  @ApiOperation({ summary: 'Get replies for a comment' })
  async getReplies(
    @Param('id') commentId: string,
    @Query('cursor') cursor?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 10
  ) {
    return this.commentsService.getReplies(commentId, limit, cursor);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a comment (Auth required)' })
  async deleteComment(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    const isAdmin = req.user.type === 'ADMIN';
    return this.commentsService.deleteComment(id, req.user.id, isAdmin);
  }

  @Post(':id/react')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Toggle reaction on a comment' })
  async toggleReaction(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.commentsService.toggleReaction(id, req.user.id);
  }
}
