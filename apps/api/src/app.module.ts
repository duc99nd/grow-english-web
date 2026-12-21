import type { IncomingMessage } from 'node:http';
import { type MiddlewareConsumer, Module, type NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { AdminModule } from './admin/admin.module';
import { AiModule } from './ai/ai.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { BlogModule } from './blog/blog.module';
import { ChangelogModule } from './changelog/changelog.module';
import { CacheModule } from './common/cache/cache.module';
import { CommonModule } from './common/common.module';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import { AuditMiddleware } from './common/middleware/audit.middleware';
import { CsrfMiddleware } from './common/middleware/csrf.middleware';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { QueueModule } from './common/queue/queue.module';
import { ThrottlerRedisStorage } from './common/rate-limit/throttler-redis.storage';
import { REDIS_CLIENT, RedisModule } from './common/redis/redis.module';
import { CommunityModule } from './community/community.module';
import { AppConfigModule } from './config/config.module';
import { CoursesModule } from './courses/courses.module';
import { DatabaseModule } from './database/database.module';
import { EventsModule } from './events/events.module';
import { ExamsModule } from './exams/exams.module';
import { ExercisesModule } from './exercises/exercises.module';
import { FlashcardsModule } from './flashcards/flashcards.module';
import { GamesModule } from './games/games.module';
import { GamificationModule } from './gamification/gamification.module';
import { GrammarModule } from './grammar/grammar.module';
import { HealthModule } from './health/health.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PlacementTestModule } from './placement-test/placement-test.module';
import { ProgressModule } from './progress/progress.module';
import { PushModule } from './push/push.module';
import { QuestsModule } from './quests/quests.module';
import { QuizArenaModule } from './quiz-arena/quiz-arena.module';
import { ShopModule } from './shop/shop.module';
import { SkillsModule } from './skills/skills.module';
import { SpeakingModule } from './speaking/speaking.module';
import { StorageModule } from './storage/storage.module';
import { TranslationModule } from './translation/translation.module';
import { UsersModule } from './users/users.module';
import { VocabularyModule } from './vocabulary/vocabulary.module';
import { WritingModule } from './writing/writing.module';

@Module({
  imports: [
    AppConfigModule,
    RedisModule,
    // Rate limiting with Redis Sliding Window storage
    ThrottlerModule.forRootAsync({
      imports: [RedisModule],
      inject: [REDIS_CLIENT],
      useFactory: (redis: typeof import('ioredis').default.prototype) => {
        const storage = new ThrottlerRedisStorage(redis);
        return {
          throttlers: [
            { name: 'short', ttl: 1000, limit: 5 }, // 5 requests/second
            { name: 'medium', ttl: 10000, limit: 30 }, // 30 requests/10 seconds
            { name: 'long', ttl: 60000, limit: 150 }, // 150 requests/minute
          ],
          storage,
        };
      },
    }),
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        pinoHttp: {
          level: config.get('NODE_ENV') !== 'production' ? 'info' : 'info',
          transport:
            config.get('NODE_ENV') !== 'production' ? { target: 'pino-pretty' } : undefined,
          autoLogging: false,
          serializers: {
            req: (req: IncomingMessage) => ({
              id: req.id,
              method: req.method,
              url: req.url,
            }),
          },
        },
      }),
    }),

    CommonModule,
    CacheModule,
    QueueModule,
    HealthModule,
    EventsModule,
    DatabaseModule,
    UsersModule,
    AuthModule,
    CoursesModule,
    BlogModule,
    CommunityModule,
    GrammarModule,
    FlashcardsModule,
    VocabularyModule,
    ExamsModule,
    StorageModule,
    TranslationModule,
    WritingModule,
    AnalyticsModule,
    NotificationsModule,
    ProgressModule,
    PushModule,
    AdminModule,
    ExercisesModule,
    PlacementTestModule,
    GamificationModule,
    AiModule,
    SkillsModule,
    SpeakingModule,
    ChangelogModule,
    GamesModule,
    ShopModule,
    QuestsModule,
    QuizArenaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    ThrottlerRedisStorage,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply logging and audit for all routes
    consumer
      .apply(LoggerMiddleware, AuditMiddleware)
      .forRoutes({ path: '{*path}', method: RequestMethod.ALL });

    // Apply CSRF for state-changing routes, excluding public/stateless endpoints
    consumer
      .apply(CsrfMiddleware)
      .exclude(
        'health',
        'health/(.*)',
        'api/docs',
        'api/docs/(.*)',
        'common/csrf-token',
        'common/captcha-info',
        'changelog',
        'changelog/(.*)'
      )
      .forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}
