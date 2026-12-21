import type { AuthenticatedRequest } from '@/common/types';
import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { AiService, LocalCoreMessage } from './ai.service';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chat(
    @Body() body: { messages: LocalCoreMessage[] },
    @Req() req: AuthenticatedRequest,
    @Res() res: Response
  ) {
    const result = await this.aiService.chat(body.messages, req.user.id);

    // Check if result is a Vercel AI SDK stream (dynamic typing from AI SDK)
    // biome-ignore lint/suspicious/noExplicitAny: Vercel AI SDK returns dynamic StreamData type that doesn't export proper interface
    if (result && typeof (result as any).pipeDataStreamToResponse === 'function') {
      // biome-ignore lint/suspicious/noExplicitAny: Vercel AI SDK stream method
      (result as any).pipeDataStreamToResponse(res);
    } else {
      // Fallback for mock/simple responses
      res.json(result);
    }
  }

  @Post('explain')
  async explain(@Body() body: { context: string; error: string }) {
    return this.aiService.explainError(body.context, body.error);
  }
}
