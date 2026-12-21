import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../common/types';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { SpeakingService } from './speaking.service';

@ApiTags('speaking')
@Controller('speaking')
@UseGuards(JwtAuthGuard)
export class SpeakingController {
  constructor(private readonly speakingService: SpeakingService) {}

  @Get('token')
  async getToken(@Req() req: AuthenticatedRequest) {
    return this.speakingService.getToken(req.user.id);
  }
}
