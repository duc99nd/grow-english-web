import { PrismaClient } from '@english-learning/database';
import { Module } from '@nestjs/common';
import { QuizArenaController } from './quiz-arena.controller';
import { QuizArenaGateway } from './quiz-arena.gateway';
import { MatchmakingService } from './services/matchmaking.service';
import { QuestionService } from './services/question.service';
import { RoomManagerService } from './services/room-manager.service';
import { ScoringService } from './services/scoring.service';

@Module({
  controllers: [QuizArenaController],
  providers: [
    QuizArenaGateway,
    RoomManagerService,
    QuestionService,
    ScoringService,
    MatchmakingService,
    {
      provide: PrismaClient,
      useFactory: () => new PrismaClient(),
    },
  ],
  exports: [RoomManagerService, QuestionService, ScoringService, MatchmakingService],
})
export class QuizArenaModule {}
