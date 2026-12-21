import { prisma } from '@english-learning/database';
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';

interface CreateCommentDto {
  content: string;
  parentId?: string;
}

@Injectable()
export class CommentsService {
  /**
   * Get comments for a lesson (paginated, threaded)
   */
  async getLessonComments(lessonId: string, limit = 20, cursor?: string) {
    // Check if lesson exists
    const lesson = await prisma.courseLesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const comments = await prisma.lessonComment.findMany({
      where: {
        lessonId,
        parentId: null, // Get top-level comments
      },
      take: limit + 1, // Get one extra to check for next page
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        _count: {
          select: { replies: true, reactions: true },
        },
        replies: {
          take: 3, // Preview 3 replies
          orderBy: { createdAt: 'asc' },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    let nextCursor: string | undefined = undefined;
    if (comments.length > limit) {
      const nextItem = comments.pop();
      nextCursor = nextItem?.id;
    }

    return {
      items: comments,
      nextCursor,
    };
  }

  /**
   * Get replies for a comment
   */
  async getReplies(commentId: string, limit = 20, cursor?: string) {
    return prisma.lessonComment.findMany({
      where: { parentId: commentId },
      take: limit,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: 'asc' }, // Oldest first for replies
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });
  }

  /**
   * Add a new comment or reply
   */
  async addComment(lessonId: string, userId: string, dto: CreateCommentDto) {
    // Check access provided by guard/controller usually, but double check lesson exists
    const lesson = await prisma.courseLesson.findUnique({
      where: { id: lessonId },
      select: { id: true },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    if (dto.parentId) {
      const parent = await prisma.lessonComment.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent comment not found');
      }
      if (parent.lessonId !== lessonId) {
        throw new ForbiddenException('Parent comment belongs to a different lesson');
      }
    }

    return prisma.lessonComment.create({
      data: {
        content: dto.content,
        userId,
        lessonId,
        parentId: dto.parentId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });
  }

  /**
   * Delete a comment
   */
  async deleteComment(commentId: string, userId: string, isAdmin = false) {
    const comment = await prisma.lessonComment.findUnique({
      where: { id: commentId },
      select: { userId: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId && !isAdmin) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    return prisma.lessonComment.delete({
      where: { id: commentId },
    });
  }

  /**
   * Toggle reaction on a comment
   */
  async toggleReaction(commentId: string, userId: string, type = 'LIKE') {
    const existing = await prisma.commentReaction.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    if (existing) {
      if (existing.type === type) {
        // Remove reaction
        await prisma.commentReaction.delete({
          where: { id: existing.id },
        });
        return { added: false };
      }
      // Change reaction type
      await prisma.commentReaction.update({
        where: { id: existing.id },
        data: { type },
      });
      return { added: true, updated: true };
    }

    // Add reaction
    await prisma.commentReaction.create({
      data: {
        userId,
        commentId,
        type,
      },
    });
    return { added: true };
  }
}
