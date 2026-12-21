import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../../common/types';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { InputService } from './input.service';

@ApiTags('vocabulary-input')
@Controller('vocabulary/input')
@UseGuards(JwtAuthGuard)
export class InputController {
  constructor(private readonly inputService: InputService) {}

  @Post('analyze')
  async analyze(
    @Body() body: { url: string; type: 'ARTICLE' | 'YOUTUBE' | 'TEXT'; text?: string }
  ) {
    return this.inputService.analyze(body.url, body.type, body.text);
  }

  @Post('save')
  // biome-ignore lint/suspicious/noExplicitAny: Request body from client can have varying structure depending on input type (article/youtube/text)
  async save(@Body() body: any, @Req() req: AuthenticatedRequest) {
    return this.inputService.save(body, req.user.id);
  }
}
