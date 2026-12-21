import { Injectable } from '@nestjs/common';
import type { TranslateDto } from './dto/translate.dto';

// Response interfaces
export interface DictionaryMeaning {
  partOfSpeech: string;
  definitions: Array<{
    definition: string;
    example?: string;
    synonyms?: string[];
  }>;
}

export interface DictionaryResult {
  word: string;
  phonetic?: string;
  phonetics: Array<{
    text?: string;
    audio?: string;
  }>;
  meanings: DictionaryMeaning[];
  sourceUrls?: string[];
}

export interface TranslationResult {
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  detectedLang?: string;
}

@Injectable()
export class TranslationService {
  private readonly DICTIONARY_API = 'https://api.dictionaryapi.dev/api/v2/entries';
  private readonly MYMEMORY_API = 'https://api.mymemory.translated.net/get';

  // In-memory cache (5 minutes TTL)
  private cache = new Map<string, { data: unknown; expiry: number }>();

  /**
   * Look up word definition using Free Dictionary API
   * Only supports English words
   */
  async lookupWord(word: string): Promise<DictionaryResult | null> {
    const cacheKey = `dict:${word.toLowerCase()}`;

    // Check cache
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached as DictionaryResult;

    try {
      const response = await fetch(`${this.DICTIONARY_API}/en/${encodeURIComponent(word)}`);

      if (!response.ok) {
        if (response.status === 404) {
          return null; // Word not found
        }
        throw new Error(`Dictionary API error: ${response.status}`);
      }

      const data = await response.json();
      const result = data[0] as DictionaryResult;

      // Cache for 5 minutes
      this.setCache(cacheKey, result, 5 * 60 * 1000);

      return result;
    } catch (error) {
      console.error('Error fetching dictionary:', error);
      throw error;
    }
  }

  /**
   * Translate text using MyMemory API
   * Supports EN ⇄ VI bi-directional translation
   */
  async translate(dto: TranslateDto): Promise<TranslationResult> {
    const { text, sourceLang, targetLang } = dto;
    const cacheKey = `trans:${sourceLang}-${targetLang}:${text}`;

    // Check cache
    const cached = this.getFromCache(cacheKey);
    if (cached) return cached as TranslationResult;

    try {
      const langPair = `${sourceLang}|${targetLang}`;
      const url = new URL(this.MYMEMORY_API);
      url.searchParams.set('q', text);
      url.searchParams.set('langpair', langPair);

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`MyMemory API error: ${response.status}`);
      }

      const data = await response.json();

      const result: TranslationResult = {
        originalText: text,
        translatedText: data.responseData.translatedText,
        sourceLang,
        targetLang,
        detectedLang: data.responseData.match || undefined,
      };

      // Cache for 5 minutes
      this.setCache(cacheKey, result, 5 * 60 * 1000);

      return result;
    } catch (error) {
      console.error('Error translating:', error);
      throw error;
    }
  }

  /**
   * Get pronunciation audio URL for a word
   * Returns the first available audio URL from Free Dictionary API
   */
  async getPronunciation(word: string): Promise<string | null> {
    const result = await this.lookupWord(word);

    if (!result || !result.phonetics) {
      return null;
    }

    // Find first phonetic with audio
    const phoneticWithAudio = result.phonetics.find((p) => p.audio);
    return phoneticWithAudio?.audio || null;
  }

  // Cache helpers
  private getFromCache(key: string): unknown | null {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  private setCache(key: string, data: unknown, ttlMs: number): void {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttlMs,
    });
  }

  // Clear expired cache entries periodically
  clearExpiredCache(): void {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now > item.expiry) {
        this.cache.delete(key);
      }
    }
  }
}
