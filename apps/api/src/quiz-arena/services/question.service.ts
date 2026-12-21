import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable, Logger } from '@nestjs/common';

interface QuestionData {
  word: string;
  questionType: 'meaning' | 'spelling' | 'reverse' | 'fill_blank';
  questionText: string;
  options: string[];
  correctAnswer: number;
  imageUrl?: string;
  audioUrl?: string;
}

@Injectable()
export class QuestionService {
  private readonly logger = new Logger(QuestionService.name);

  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  /**
   * Generate questions for a quiz room from vocabulary
   */
  async generateQuestions(_roomId: string, count: number): Promise<QuestionData[]> {
    // Fetch vocabulary contexts with definitions
    const contexts = await this.prisma.vocabularyContext.findMany({
      take: count * 3, // Get more than needed to allow shuffling
      where: {
        definition: { not: null },
      },
      include: {
        entry: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (contexts.length < count) {
      this.logger.warn(`Not enough vocabulary for ${count} questions, found ${contexts.length}`);
    }

    // Shuffle and take required count
    const shuffled = contexts.sort(() => Math.random() - 0.5).slice(0, count);
    const questions: QuestionData[] = [];

    for (const ctx of shuffled) {
      // Randomly choose question type
      const types: QuestionData['questionType'][] = ['meaning', 'reverse', 'spelling'];
      const questionType = types[Math.floor(Math.random() * types.length)];

      const wordData = {
        word: ctx.entry.word,
        definition: ctx.definition || '',
        example: ctx.sentence,
      };

      const allWords = contexts.map((c) => ({
        word: c.entry.word,
        definition: c.definition || '',
      }));

      const question = this.createQuestion(wordData, questionType, allWords);
      questions.push(question);
    }

    return questions;
  }

  /**
   * Create a single question based on word and type
   */
  private createQuestion(
    word: { word: string; definition: string; example?: string | null },
    type: QuestionData['questionType'],
    allVocab: { word: string; definition: string }[]
  ): QuestionData {
    switch (type) {
      case 'meaning':
        return this.createMeaningQuestion(word, allVocab);
      case 'reverse':
        return this.createReverseQuestion(word, allVocab);
      case 'spelling':
        return this.createSpellingQuestion(word);
      case 'fill_blank':
        return this.createFillBlankQuestion(word, allVocab);
      default:
        return this.createMeaningQuestion(word, allVocab);
    }
  }

  /**
   * What does [word] mean?
   */
  private createMeaningQuestion(
    word: { word: string; definition: string },
    allVocab: { word: string; definition: string }[]
  ): QuestionData {
    const wrongOptions = allVocab
      .filter((v) => v.word !== word.word && v.definition)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((v) => v.definition);

    const options = [word.definition, ...wrongOptions].sort(() => Math.random() - 0.5);
    const correctAnswer = options.indexOf(word.definition);

    return {
      word: word.word,
      questionType: 'meaning',
      questionText: `What does "${word.word}" mean?`,
      options,
      correctAnswer,
    };
  }

  /**
   * Which word means [definition]?
   */
  private createReverseQuestion(
    word: { word: string; definition: string },
    allVocab: { word: string; definition: string }[]
  ): QuestionData {
    const wrongOptions = allVocab
      .filter((v) => v.word !== word.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((v) => v.word);

    const options = [word.word, ...wrongOptions].sort(() => Math.random() - 0.5);
    const correctAnswer = options.indexOf(word.word);

    return {
      word: word.word,
      questionType: 'reverse',
      questionText: `Which word means "${word.definition}"?`,
      options,
      correctAnswer,
    };
  }

  /**
   * Spelling question - scrambled letters
   */
  private createSpellingQuestion(word: { word: string; definition: string }): QuestionData {
    // Create wrong spellings by swapping/changing letters
    const correctWord = word.word.toLowerCase();
    const wrongOptions = this.generateWrongSpellings(correctWord);

    const options = [correctWord, ...wrongOptions].sort(() => Math.random() - 0.5);
    const correctAnswer = options.indexOf(correctWord);

    return {
      word: word.word,
      questionType: 'spelling',
      questionText: `How do you spell the word that means "${word.definition}"?`,
      options,
      correctAnswer,
    };
  }

  /**
   * Fill in the blank
   */
  private createFillBlankQuestion(
    word: { word: string; definition: string; example?: string | null },
    allVocab: { word: string; definition: string }[]
  ): QuestionData {
    // Use example if available, otherwise create a simple sentence
    let sentence = word.example || `The word _____ means: ${word.definition}`;
    sentence = sentence.replace(new RegExp(word.word, 'gi'), '_____');

    const wrongOptions = allVocab
      .filter((v) => v.word !== word.word)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((v) => v.word);

    const options = [word.word, ...wrongOptions].sort(() => Math.random() - 0.5);
    const correctAnswer = options.indexOf(word.word);

    return {
      word: word.word,
      questionType: 'fill_blank',
      questionText: sentence,
      options,
      correctAnswer,
    };
  }

  /**
   * Generate wrong spellings of a word
   */
  private generateWrongSpellings(word: string): string[] {
    const result: string[] = [];

    // Swap two adjacent letters
    if (word.length > 2) {
      const idx = Math.floor(Math.random() * (word.length - 1));
      const swapped = word.slice(0, idx) + word[idx + 1] + word[idx] + word.slice(idx + 2);
      if (swapped !== word) result.push(swapped);
    }

    // Double a letter
    if (word.length > 3) {
      const idx = Math.floor(Math.random() * word.length);
      const doubled = word.slice(0, idx) + word[idx] + word.slice(idx);
      if (doubled !== word) result.push(doubled);
    }

    // Remove a letter
    if (word.length > 4) {
      const idx = Math.floor(Math.random() * word.length);
      const removed = word.slice(0, idx) + word.slice(idx + 1);
      if (removed !== word) result.push(removed);
    }

    // Ensure we have 3 wrong options
    while (result.length < 3) {
      // Add a random letter
      const chars = 'abcdefghijklmnopqrstuvwxyz';
      const randomChar = chars[Math.floor(Math.random() * chars.length)];
      const idx = Math.floor(Math.random() * (word.length + 1));
      const modified = word.slice(0, idx) + randomChar + word.slice(idx);
      if (!result.includes(modified) && modified !== word) {
        result.push(modified);
      }
    }

    return result.slice(0, 3);
  }

  /**
   * Save generated questions to database
   */
  async saveQuestionsToRoom(roomId: string, questions: QuestionData[]): Promise<void> {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await this.prisma.quizRoomQuestion.create({
        data: {
          roomId,
          questionIndex: i,
          word: q.word,
          questionType: q.questionType,
          questionText: q.questionText,
          options: q.options,
          correctAnswer: q.correctAnswer,
          imageUrl: q.imageUrl,
          audioUrl: q.audioUrl,
        },
      });
    }

    this.logger.log(`Saved ${questions.length} questions to room ${roomId}`);
  }
}
