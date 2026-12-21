import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Inject,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { TranslateDto } from './dto/translate.dto';
import { TranslationService } from './translation.service';

@ApiTags('translation')
@Controller('translation')
export class TranslationController {
  constructor(
    @Inject(TranslationService) private readonly translationService: TranslationService
  ) {}

  @Get('lookup/:word')
  @ApiOperation({ summary: 'Look up word definition (English only)' })
  @ApiQuery({ name: 'withAudio', required: false, type: Boolean })
  async lookupWord(@Param('word') word: string, @Query('withAudio') withAudio?: string) {
    try {
      const result = await this.translationService.lookupWord(word);

      if (!result) {
        throw new HttpException('Word not found', HttpStatus.NOT_FOUND);
      }

      // If withAudio=false, remove audio URLs to reduce response size
      if (withAudio === 'false') {
        return {
          ...result,
          phonetics: result.phonetics.map((p) => ({ text: p.text })),
        };
      }

      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Failed to lookup word', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('translate')
  @ApiOperation({ summary: 'Translate text (EN ⇄ VI)' })
  async translate(@Body() dto: TranslateDto) {
    try {
      // Prevent translating to same language
      if (dto.sourceLang === dto.targetLang) {
        throw new HttpException(
          'Source and target languages must be different',
          HttpStatus.BAD_REQUEST
        );
      }

      return await this.translationService.translate(dto);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Failed to translate text', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('pronunciation/:word')
  @ApiOperation({ summary: 'Get pronunciation audio URL for a word' })
  async getPronunciation(@Param('word') word: string) {
    try {
      const audioUrl = await this.translationService.getPronunciation(word);

      if (!audioUrl) {
        throw new HttpException('Pronunciation not available for this word', HttpStatus.NOT_FOUND);
      }

      return { word, audioUrl };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException('Failed to get pronunciation', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
