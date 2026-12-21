import { type Prisma, PrismaClient, type ReactionType } from '@english-learning/database';
import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EventsGateway } from '../events/events.gateway';
import { NotificationsService } from '../notifications/notifications.service';

interface FindAllPostsParams {
  skip?: number;
  take?: number;
  categoryId?: string;
  search?: string;
  userId?: string; // For filtering user's own posts
  includeHiddenDrafts?: boolean; // For admin or user viewing their own posts
}

@Injectable()
export class CommunityService {
  constructor(
    @Inject(PrismaClient) private readonly prisma: PrismaClient,
    @Inject(EventsGateway) private readonly eventsGateway: EventsGateway,
    @Inject(NotificationsService) private readonly notificationsService: NotificationsService
  ) {}

  // ============================================
  // Post Management
  // ============================================

  async findAll(params: FindAllPostsParams) {
    const { skip = 0, take = 20, categoryId, search, includeHiddenDrafts = false } = params;

    const where: Prisma.CommunityPostWhereInput = {};

    // Only show non-hidden posts for public view
    if (!includeHiddenDrafts) {
      where.isHidden = false;
    }

    if (categoryId && categoryId !== 'all') {
      where.categoryId = categoryId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [posts, total] = await Promise.all([
      this.prisma.communityPost.findMany({
        where,
        skip,
        take,
        orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
        include: {
          author: {
            select: {
              id: true,
              name: true,
              image: true,
              level: true,
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              color: true,
              icon: true,
            },
          },
          _count: {
            select: {
              comments: true,
              reactions: true,
            },
          },
        },
      }),
      this.prisma.communityPost.count({ where }),
    ]);

    return {
      posts,
      total,
      hasMore: skip + posts.length < total,
    };
  }

  async findOne(id: string) {
    const post = await this.prisma.communityPost.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            level: true,
            bio: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
            nameVi: true,
            slug: true,
            color: true,
            icon: true,
          },
        },
        _count: {
          select: {
            comments: true,
            reactions: true,
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Increment views
    await this.prisma.communityPost.update({
      where: { id },
      data: { views: { increment: 1 } },
    });

    return post;
  }

  async create(data: Prisma.CommunityPostCreateInput) {
    const post = await this.prisma.communityPost.create({
      data,
      include: {
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    // Notify admins about new pending post
    this.eventsGateway.emitToAdmins('admin:community:pending_post', {
      postId: post.id,
      title: post.title,
      author: post.author.name,
    });

    return post;
  }

  async update(postId: string, userId: string, data: Prisma.CommunityPostUpdateInput) {
    // Check ownership
    const post = await this.prisma.communityPost.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own posts');
    }

    return this.prisma.communityPost.update({
      where: { id: postId },
      data,
    });
  }

  async delete(postId: string, userId: string) {
    // Check ownership
    const post = await this.prisma.communityPost.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    // Soft delete by hiding
    await this.prisma.communityPost.update({
      where: { id: postId },
      data: { isHidden: true },
    });

    return { success: true, message: 'Post deleted successfully' };
  }

  async findUserPosts(userId: string, params: { skip?: number; take?: number }) {
    const { skip = 0, take = 20 } = params;

    const [posts, total] = await Promise.all([
      this.prisma.communityPost.findMany({
        where: { authorId: userId, isHidden: false },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          category: {
            select: { name: true, slug: true },
          },
          _count: {
            select: { comments: true, reactions: true },
          },
        },
      }),
      this.prisma.communityPost.count({
        where: { authorId: userId, isHidden: false },
      }),
    ]);

    return { posts, total };
  }

  // ============================================
  // Comment Management
  // ============================================

  async createComment(
    postId: string,
    userId: string,
    data: { content: string; parentId?: string }
  ) {
    // Get post and check if it exists
    const post = await this.prisma.communityPost.findUnique({
      where: { id: postId },
      select: {
        id: true,
        title: true,
        authorId: true,
        author: { select: { name: true } },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Get commenter info
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, image: true, level: true },
    });

    // Create comment
    const comment = await this.prisma.communityComment.create({
      data: {
        content: data.content,
        post: { connect: { id: postId } },
        author: { connect: { id: userId } },
        ...(data.parentId && { parent: { connect: { id: data.parentId } } }),
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            level: true,
          },
        },
      },
    });

    // Increment comment count
    await this.prisma.communityPost.update({
      where: { id: postId },
      data: { commentCount: { increment: 1 } },
    });

    // Notify post author if commenter is not the author
    if (post.authorId !== userId) {
      await this.notificationsService.create({
        userId: post.authorId,
        title: 'New comment on your post',
        message: `${user?.name || 'Someone'} commented on "${post.title}"`,
        type: 'info',
        link: `/community/${postId}`,
      });

      // Emit real-time event
      this.eventsGateway.emitToUser(post.authorId, 'community:comment', {
        postId,
        comment,
        postTitle: post.title,
      });
    }

    // If it's a reply, notify the parent comment author
    if (data.parentId) {
      const parentComment = await this.prisma.communityComment.findUnique({
        where: { id: data.parentId },
        select: { authorId: true },
      });

      if (parentComment && parentComment.authorId !== userId) {
        await this.notificationsService.create({
          userId: parentComment.authorId,
          title: 'New reply to your comment',
          message: `${user?.name || 'Someone'} replied to your comment`,
          type: 'info',
          link: `/community/${postId}`,
        });
      }
    }

    return comment;
  }

  async updateComment(commentId: string, userId: string, data: { content: string }) {
    // Check ownership
    const comment = await this.prisma.communityComment.findUnique({
      where: { id: commentId },
      select: { authorId: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    return this.prisma.communityComment.update({
      where: { id: commentId },
      data: { content: data.content },
    });
  }

  async deleteComment(commentId: string, userId: string) {
    // Check ownership
    const comment = await this.prisma.communityComment.findUnique({
      where: { id: commentId },
      select: { authorId: true, postId: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    // Delete comment and decrement count
    await this.prisma.$transaction([
      this.prisma.communityComment.delete({
        where: { id: commentId },
      }),
      this.prisma.communityPost.update({
        where: { id: comment.postId },
        data: { commentCount: { decrement: 1 } },
      }),
    ]);

    return { success: true, message: 'Comment deleted successfully' };
  }

  async findPostComments(postId: string, params: { skip?: number; take?: number }) {
    const { skip = 0, take = 50 } = params;

    const comments = await this.prisma.communityComment.findMany({
      where: {
        postId,
        parentId: null, // Only top-level comments, replies will be nested
      },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            image: true,
            level: true,
          },
        },
        replies: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true,
                level: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return comments;
  }

  // ============================================
  // Engagement (Reactions & Bookmarks)
  // ============================================

  async addReaction(postId: string, userId: string, type: ReactionType) {
    // Check if post exists
    const post = await this.prisma.communityPost.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    // Upsert reaction (toggle if exists)
    const reaction = await this.prisma.postReaction.upsert({
      where: {
        postId_userId_type: {
          postId,
          userId,
          type,
        },
      },
      create: {
        post: { connect: { id: postId } },
        user: { connect: { id: userId } },
        type,
      },
      update: {},
    });

    return reaction;
  }

  async removeReaction(postId: string, userId: string, type: ReactionType) {
    await this.prisma.postReaction.deleteMany({
      where: {
        postId,
        userId,
        type,
      },
    });

    return { success: true };
  }

  async getPostReactions(postId: string) {
    const reactions = await this.prisma.postReaction.groupBy({
      by: ['type'],
      where: { postId },
      _count: { type: true },
    });

    return reactions.map((r) => ({
      type: r.type,
      count: r._count.type,
    }));
  }

  async addBookmark(postId: string, userId: string) {
    const post = await this.prisma.communityPost.findUnique({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const bookmark = await this.prisma.postBookmark.upsert({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
      create: {
        post: { connect: { id: postId } },
        user: { connect: { id: userId } },
      },
      update: {},
    });

    return bookmark;
  }

  async removeBookmark(postId: string, userId: string) {
    await this.prisma.postBookmark.deleteMany({
      where: {
        postId,
        userId,
      },
    });

    return { success: true };
  }

  async getUserBookmarks(userId: string, params: { skip?: number; take?: number }) {
    const { skip = 0, take = 20 } = params;

    const bookmarks = await this.prisma.postBookmark.findMany({
      where: { userId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                image: true,
                level: true,
              },
            },
            category: {
              select: {
                name: true,
                slug: true,
                color: true,
              },
            },
            _count: {
              select: {
                comments: true,
                reactions: true,
              },
            },
          },
        },
      },
    });

    return bookmarks.map((b) => b.post);
  }
}
