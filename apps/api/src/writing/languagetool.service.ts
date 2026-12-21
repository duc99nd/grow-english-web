import { Injectable, Logger } from '@nestjs/common';
import { type LanguageToolResponse, LanguageVariant } from './dto/writing.dto';

@Injectable()
export class LanguageToolService {
  private readonly logger = new Logger(LanguageToolService.name);
  private readonly languageToolUrl: string;

  constructor() {
    this.languageToolUrl = process.env.LANGUAGETOOL_URL || 'http://localhost:8010';
  }

  async checkText(
    text: string,
    language: LanguageVariant = LanguageVariant.EN_US
  ): Promise<LanguageToolResponse> {
    try {
      const startTime = Date.now();

      const formData = new URLSearchParams();
      formData.append('text', text);
      formData.append('language', language);
      formData.append('enabledOnly', 'false');

      const response = await fetch(`${this.languageToolUrl}/v2/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: formData.toString(),
      });

      if (!response.ok) {
        throw new Error(`LanguageTool API error: ${response.status} ${response.statusText}`);
      }

      const data: LanguageToolResponse = await response.json();

      const duration = Date.now() - startTime;
      this.logger.log(
        `LanguageTool check completed in ${duration}ms, found ${data.matches.length} issues`
      );

      return data;
    } catch (error) {
      this.logger.error('Failed to check text with LanguageTool:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.languageToolUrl}/v2/languages`, {
        method: 'GET',
      });
      return response.ok;
    } catch (error) {
      this.logger.error('LanguageTool health check failed:', error);
      return false;
    }
  }
}
