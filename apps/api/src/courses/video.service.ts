import { prisma } from '@english-learning/database';
import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

interface SignedVideoUrlOptions {
  expiresInSeconds?: number;
  enableWatermark?: boolean;
}

@Injectable()
export class VideoService {
  private readonly logger = new Logger(VideoService.name);
  private readonly cloudinaryConfigured: boolean;

  constructor(private readonly configService: ConfigService) {
    const cloudName = this.configService.get('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get('CLOUDINARY_API_SECRET');

    this.cloudinaryConfigured = !!(cloudName && apiKey && apiSecret);

    if (this.cloudinaryConfigured) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
    } else {
      this.logger.warn('Cloudinary not configured, video features may be limited');
    }
  }

  /**
   * Check if a user has access to a lesson (enrolled in course or lesson is free)
   */
  async verifyAccess(lessonId: string, userId: string): Promise<boolean> {
    const lesson = await prisma.courseLesson.findUnique({
      where: { id: lessonId },
      include: {
        course: {
          include: {
            courseEnrollments: {
              where: { userId },
            },
          },
        },
      },
    });

    if (!lesson) {
      return false;
    }

    // Free lessons are accessible to everyone
    if (lesson.isFree) {
      return true;
    }

    // Check if user is enrolled in the course
    return lesson.course.courseEnrollments.length > 0;
  }

  /**
   * Generate a signed URL for secure video playback
   * URL expires after specified time and includes optional watermark
   */
  async generateSignedUrl(
    lessonId: string,
    userId: string,
    options: SignedVideoUrlOptions = {}
  ): Promise<{ url: string; expiresAt: number }> {
    const { expiresInSeconds = 7200, enableWatermark = true } = options;

    // Verify access first
    const hasAccess = await this.verifyAccess(lessonId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this lesson');
    }

    const lesson = await prisma.courseLesson.findUnique({
      where: { id: lessonId },
      select: { videoPublicId: true, videoUrl: true },
    });

    if (!lesson) {
      throw new ForbiddenException('Lesson not found');
    }

    // If we have a Cloudinary public ID, generate a signed URL
    if (lesson.videoPublicId && this.cloudinaryConfigured) {
      const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;

      // Build transformations
      const transformations: Record<string, unknown>[] = [
        { streaming_profile: 'hd' }, // HLS streaming
      ];

      // Add watermark with userId for tracking leaks
      if (enableWatermark) {
        // Get user info for watermark
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true },
        });

        if (user) {
          // Truncated email for privacy but still traceable
          const watermarkText = `${user.email.substring(0, 10)}...`;
          transformations.push({
            overlay: {
              font_family: 'Arial',
              font_size: 14,
              text: watermarkText,
            },
            gravity: 'north_east',
            x: 10,
            y: 10,
            opacity: 30,
            color: 'white',
          });
        }
      }

      const signedUrl = cloudinary.url(lesson.videoPublicId, {
        resource_type: 'video',
        type: 'authenticated',
        sign_url: true,
        expires_at: expiresAt,
        transformation: transformations,
      });

      return {
        url: signedUrl,
        expiresAt: expiresAt * 1000, // Convert to milliseconds
      };
    }

    // Fallback to regular video URL (less secure)
    if (lesson.videoUrl) {
      this.logger.warn(`Using unsecured video URL for lesson ${lessonId}`);
      return {
        url: lesson.videoUrl,
        expiresAt: Date.now() + expiresInSeconds * 1000,
      };
    }

    throw new ForbiddenException('No video available for this lesson');
  }

  /**
   * Get HLS streaming manifest URL for adaptive bitrate
   */
  async getStreamingManifest(
    lessonId: string,
    userId: string
  ): Promise<{ manifestUrl: string; expiresAt: number }> {
    const hasAccess = await this.verifyAccess(lessonId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this lesson');
    }

    const lesson = await prisma.courseLesson.findUnique({
      where: { id: lessonId },
      select: { videoPublicId: true },
    });

    if (!lesson?.videoPublicId || !this.cloudinaryConfigured) {
      throw new ForbiddenException('HLS streaming not available for this lesson');
    }

    const expiresAt = Math.floor(Date.now() / 1000) + 7200;

    // Generate HLS manifest URL with signing
    const manifestUrl = cloudinary.url(lesson.videoPublicId, {
      resource_type: 'video',
      type: 'authenticated',
      sign_url: true,
      expires_at: expiresAt,
      format: 'm3u8', // HLS manifest
      streaming_profile: 'hd',
    });

    return {
      manifestUrl,
      expiresAt: expiresAt * 1000,
    };
  }

  /**
   * Generate signature for direct upload to Cloudinary (Admin only)
   */
  generateUploadSignature(folder = 'english-learning'): {
    signature: string;
    timestamp: number;
    cloudName: string;
    apiKey: string;
    folder: string;
  } {
    if (!this.cloudinaryConfigured) {
      throw new ForbiddenException('Cloudinary not configured');
    }

    const timestamp = Math.round(new Date().getTime() / 1000);
    const apiSecret = this.configService.get('CLOUDINARY_API_SECRET');
    const cloudName = this.configService.get('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get('CLOUDINARY_API_KEY');

    // Params to sign
    const params = {
      timestamp,
      folder,
      // eager: 'w_400,h_300,c_pad|w_260,h_200,c_crop', // Optional: generate thumbnails eagerly
    };

    const signature = cloudinary.utils.api_sign_request(params, apiSecret);

    return {
      signature,
      timestamp,
      cloudName,
      apiKey,
      folder,
    };
  }
}
