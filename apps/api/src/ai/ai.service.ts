import { createOpenAI } from '@ai-sdk/openai';
import { Injectable, Logger } from '@nestjs/common';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { ConfigService } from '@nestjs/config';
import { generateObject, streamText } from 'ai';
import { z } from 'zod';

// Local definition to bypass missing export in 'ai' module
export interface LocalCoreMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
}

export const AnalysisSchema = z.object({
  summary: z.string().describe('A concise summary of the content in English'),
  summaryVi: z.string().describe('A concise summary of the content in Vietnamese'),
  difficulty: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).describe('CEFR Level'),
  vocabulary: z
    .array(
      z.object({
        word: z.string(),
        definition: z.string().describe('English definition in context'),
        translation: z.string().describe('Vietnamese meaning in context'),
        type: z.string().describe('Part of speech'),
        example: z.string().describe('Example sentence from the text or generated'),
        level: z.string().describe('CEFR level of the word'),
      })
    )
    .describe('List of 10-15 key vocabulary words from the text'),
});

export const ErrorExplanationSchema = z.object({
  explanation: z.string().describe('Clear explanation of why this is an error, in English'),
  explanationVi: z.string().describe('Explanation in Vietnamese for learners'),
  correction: z.string().describe('The corrected version of the text'),
  grammarRule: z
    .string()
    .describe('The grammar rule that applies (e.g., "Subject-Verb Agreement")'),
  example: z.string().describe('An additional correct example using the same grammar rule'),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).describe('CEFR level of this grammar point'),
});

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly configService: ConfigService) {}

  private getOpenAIProvider() {
    const apiKey = this.configService.get('OPENAI_API_KEY');
    const baseURL = this.configService.get('AI_BASE_URL');

    if (!apiKey) return null;

    return createOpenAI({
      apiKey,
      baseURL: baseURL || undefined,
    });
  }

  // Return any to avoid TS error: "cannot be named"
  async chat(messages: LocalCoreMessage[], userId: string): Promise<unknown> {
    this.logger.log(`Chat request from ${userId}`);
    const openai = this.getOpenAIProvider();

    if (openai) {
      const modelName = this.configService.get('AI_MODEL_NAME') || 'gpt-4o-mini';

      const result = await streamText({
        model: openai(modelName),
        // biome-ignore lint/suspicious/noExplicitAny: LocalCoreMessage is our simplified type, AI SDK expects CoreMessage which has different structure
        messages: messages as any,
        system:
          'You are Seedy, a helpful and friendly English tutor for Grow English users. You help them learn vocabulary and grammar. Answer in English, but explain in Vietnamese if asked or if the user constructs sentences incorrectly.',
      });

      return result;
    }

    // Mock response if no API key
    return {
      id: 'mock-1',
      role: 'assistant',
      content:
        "I am Seedy (Mock Mode). I can't connect to OpenAI right now because the server is missing the API Key. Please configure OPENAI_API_KEY to chat with me for real!",
      createdAt: new Date(),
    };
  }

  async explainError(context: string, error: string) {
    const openai = this.getOpenAIProvider();

    if (!openai) {
      // Fallback when no API key — provide a basic response
      this.logger.warn('OPENAI_API_KEY not configured, returning basic error explanation');
      return {
        explanation: `The error "${error}" was found in the phrase "${context}".`,
        explanationVi: `Lỗi "${error}" được tìm thấy trong câu "${context}".`,
        correction: context,
        grammarRule: 'Unknown',
        example: '',
        level: 'B1' as const,
      };
    }

    const modelName = this.configService.get('AI_MODEL_NAME') || 'gpt-4o-mini';

    const { object } = await generateObject({
      model: openai(modelName),
      schema: ErrorExplanationSchema,
      prompt: `You are an English grammar teacher helping Vietnamese learners.

Analyze this writing error:
- Original text: "${context}"
- Error highlighted: "${error}"

Explain:
1. Why this is wrong (in English and Vietnamese)
2. The corrected version
3. Which grammar rule applies
4. Give one more correct example using the same rule
5. What CEFR level this grammar point is`,
    });

    return object;
  }

  async analyzeContent(text: string) {
    const openai = this.getOpenAIProvider();
    if (!openai) {
      throw new Error('OPENAI_API_KEY not configured');
    }

    const modelName = this.configService.get('AI_MODEL_NAME') || 'gpt-4o-mini';

    // Truncate text if too long (approx 20k chars)
    const truncatedText = text.slice(0, 20000);

    const { object } = await generateObject({
      model: openai(modelName),
      schema: AnalysisSchema,
      prompt: `Analyze the following text for an English learner. Extract key vocabulary, determine difficulty, and summarize.\n\nText:\n${truncatedText}`,
    });

    return object;
  }
}
