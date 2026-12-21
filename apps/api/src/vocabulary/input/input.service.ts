// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { PrismaClient } from '@english-learning/database';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { YoutubeTranscript } from 'youtube-transcript';
// biome-ignore lint/style/useImportType: NestJS DI requires value imports
import { AiService } from '../../ai/ai.service';

interface SaveVocabularyPayload {
  source: {
    title: string;
    type: 'ARTICLE' | 'YOUTUBE' | 'TEXT';
    url: string;
    content: string;
    videoId?: string;
  };
  difficulty: string;
  vocabulary: {
    word: string;
    type: string;
    level: string;
    example: string;
    definition: string;
    translation: string;
  }[];
}

@Injectable()
export class InputService {
  private readonly logger = new Logger(InputService.name);

  constructor(
    private readonly aiService: AiService,
    private readonly prisma: PrismaClient
  ) {}

  async analyze(url: string, type: 'ARTICLE' | 'YOUTUBE' | 'TEXT', rawText?: string) {
    let content = '';
    let title = '';
    let videoId = '';

    try {
      if (type === 'ARTICLE') {
        const article = await this.fetchArticle(url);
        content = article.content;
        title = article.title;
      } else if (type === 'YOUTUBE') {
        const youtube = await this.fetchYoutube(url);
        content = youtube.transcript;
        title = youtube.title; // YouTube title fetching might need API or scraper, usually transcript doesn't give title easily without API Key. We'll try to scrape title or just use "YouTube Video".
        videoId = youtube.videoId;
      } else if (type === 'TEXT') {
        content = rawText || '';
        title = 'Pasted Text';
      }

      if (!content) {
        throw new Error('No content could be extracted');
      }

      // Analyze with AI
      const analysis = await this.aiService.analyzeContent(content);

      return {
        ...analysis,
        source: {
          url,
          title,
          content, // Return content for display
          type,
          videoId,
        },
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      // biome-ignore lint/suspicious/noExplicitAny: Error object may have stack from various sources
      const errorStack = error instanceof Error ? error.stack : (error as any)?.stack;
      this.logger.error(`Analysis failed: ${errorMessage}`, errorStack);
      throw error;
    }
  }

  private async fetchArticle(url: string) {
    const { data } = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GrowEnglish/1.0)',
      },
    });
    const $ = cheerio.load(data);

    // Remove scripts, styles
    $('script').remove();
    $('style').remove();
    $('nav').remove();
    $('header').remove();
    $('footer').remove();

    const title = $('title').text() || $('h1').first().text() || 'Untitled Article';

    // Heuristic text extraction (paragraphs)
    // A proper readability library is better, but this is MVP
    const paragraphs = $('p')
      .map((_, el) => $(el).text())
      .get()
      .filter((t) => t.length > 50);
    const content = paragraphs.join('\n\n');

    return { title, content };
  }

  private async fetchYoutube(url: string) {
    // Extract ID
    const videoId = this.extractYoutubeId(url);
    if (!videoId) throw new Error('Invalid YouTube URL');

    try {
      const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
      const transcript = transcriptItems.map((item) => item.text).join(' ');

      // Attempt generic title fetch? Or just return ID as title for now
      // Without YouTube Data API, checking title is getting HTML.
      // We can try fetching the page title.
      let title = `YouTube Video (${videoId})`;
      try {
        const { data } = await axios.get(`https://www.youtube.com/watch?v=${videoId}`);
        const $ = cheerio.load(data);
        const pageTitle = $('title').text().replace(' - YouTube', '');
        if (pageTitle) title = pageTitle;
      } catch (_e) {
        // Ignore title fetch error
      }

      return { title, transcript, videoId };
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Unknown error';
      throw new Error(`Failed to fetch transcript: ${errorMessage}`);
    }
  }

  private extractYoutubeId(url: string) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  }

  async save(data: SaveVocabularyPayload, userId: string) {
    // Save ContentSource
    const contentSource = await this.prisma.contentSource.create({
      data: {
        title: data.source.title,
        type: data.source.type === 'YOUTUBE' ? 'VIDEO' : 'ARTICLE',
        url: data.source.url,
        textContent: data.source.content,
        videoId: data.source.videoId,
        // biome-ignore lint/suspicious/noExplicitAny: difficulty from AI analysis needs cast to Prisma enum
        difficulty: data.difficulty as any,
        tags: [], // Add tags if AI extracts them
      },
    });

    // Save Vocabulary and Contexts
    const results = [];
    for (const item of data.vocabulary) {
      // Create/Find vocabulary entry
      const entry = await this.prisma.vocabularyEntry.upsert({
        where: {
          normalizedWord_partOfSpeech: {
            normalizedWord: item.word.toLowerCase().trim(),
            partOfSpeech: item.type,
          },
        },
        update: {}, // Don't overwrite existing
        create: {
          word: item.word,
          normalizedWord: item.word.toLowerCase().trim(),
          partOfSpeech: item.type,
          // biome-ignore lint/suspicious/noExplicitAny: level from AI analysis needs cast to EnglishLevel enum
          level: (item.level || 'B1') as any, // Default
          // biome-ignore lint/suspicious/noExplicitAny: Prisma create input type is strict, but fields are correct
        } as any,
      });

      // Saving Context
      await this.prisma.vocabularyContext.create({
        data: {
          entryId: entry.id,
          type: 'SENTENCE',
          sentence: item.example,
          definition: item.definition,
          sourceId: contentSource.id,
          translations: {
            create: {
              locale: 'VI',
              sentence: item.translation, // Or we can optimize this mapping
              definition: item.translation,
            },
          },
        },
      });

      // Also add to user progress
      await this.prisma.userWordProgress.create({
        data: {
          userId,
          entryId: entry.id,
          nextReviewAt: new Date(),
          box: 1,
        },
      });

      results.push(entry);
    }

    return { contentSource, savedWords: results.length };
  }
}
