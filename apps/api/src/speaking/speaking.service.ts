import { Injectable, Logger } from '@nestjs/common';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class SpeakingService {
  private readonly logger = new Logger(SpeakingService.name);

  constructor(private readonly configService: ConfigService) {}

  async getToken(userId: string) {
    const speechKey = this.configService.get('AZURE_SPEECH_KEY');
    const speechRegion = this.configService.get('AZURE_SPEECH_REGION');

    if (!speechKey || !speechRegion) {
      this.logger.warn(`Azure Speech keys missing for user ${userId}. Returning mock/error.`);
      // Return null or specific error code so frontend knows to use fallback/mock
      return { token: null, region: null, error: 'Azure keys not configured' };
    }

    try {
      const { data } = await axios.post(
        `https://${speechRegion}.api.cognitive.microsoft.com/sts/v1.0/issuetoken`,
        null,
        {
          headers: {
            'Ocp-Apim-Subscription-Key': speechKey,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      return { token: data, region: speechRegion };
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to get Azure Speech token: ${msg}`);
      throw new Error('Failed to issue speech token');
    }
  }
}
