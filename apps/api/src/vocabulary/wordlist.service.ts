import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class WordlistService {
  constructor(@Inject(PrismaClient) private prisma: PrismaClient) {}

  async createWordlist(userId: string, name: string) {
    return this.prisma.userWordlist.create({
      data: {
        userId,
        name,
      },
    });
  }

  async getUserWordlists(userId: string) {
    return this.prisma.userWordlist.findMany({
      where: { userId },
      include: {
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addWordToList(userId: string, wordlistId: string, entryId: string) {
    // Verify wordlist belongs to user
    const wordlist = await this.prisma.userWordlist.findFirst({
      where: { id: wordlistId, userId },
    });

    if (!wordlist) {
      throw new Error('Wordlist not found or unauthorized');
    }

    return this.prisma.userWordlistItem.create({
      data: {
        wordlistId,
        entryId,
      },
    });
  }

  async removeWordFromList(userId: string, wordlistId: string, entryId: string) {
    const wordlist = await this.prisma.userWordlist.findFirst({
      where: { id: wordlistId, userId },
    });

    if (!wordlist) {
      throw new Error('Wordlist not found or unauthorized');
    }

    return this.prisma.userWordlistItem.deleteMany({
      where: {
        wordlistId,
        entryId,
      },
    });
  }

  async getWordlistWithWords(userId: string, wordlistId: string) {
    const wordlist = await this.prisma.userWordlist.findFirst({
      where: { id: wordlistId, userId },
      include: {
        items: {
          include: {
            entry: true,
          },
        },
      },
    });

    if (!wordlist) {
      throw new Error('Wordlist not found or unauthorized');
    }

    return wordlist;
  }

  async deleteWordlist(userId: string, wordlistId: string) {
    const wordlist = await this.prisma.userWordlist.findFirst({
      where: { id: wordlistId, userId },
    });

    if (!wordlist) {
      throw new Error('Wordlist not found or unauthorized');
    }

    return this.prisma.userWordlist.delete({
      where: { id: wordlistId },
    });
  }

  // Phase 8: Social Features
  private generateCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async shareWordlist(userId: string, wordlistId: string) {
    const wordlist = await this.prisma.userWordlist.findFirst({
      where: { id: wordlistId, userId },
    });

    if (!wordlist) {
      throw new Error('Wordlist not found or unauthorized');
    }

    // Generate unique share code if not exists
    let shareCode = wordlist.shareCode;
    if (!shareCode) {
      shareCode = this.generateCode();
      await this.prisma.userWordlist.update({
        where: { id: wordlistId },
        data: { shareCode, isPublic: true },
      });
    }

    return { shareCode, shareUrl: `/vocabulary/shared/${shareCode}` };
  }

  async getSharedWordlist(shareCode: string) {
    const wordlist = await this.prisma.userWordlist.findFirst({
      where: { shareCode, isPublic: true },
      include: {
        user: { select: { id: true, name: true } },
        items: {
          include: { entry: true },
        },
      },
    });

    if (!wordlist) {
      throw new Error('Shared wordlist not found');
    }

    return wordlist;
  }

  async exportWordlist(userId: string, wordlistId: string) {
    const wordlist = await this.getWordlistWithWords(userId, wordlistId);

    return {
      name: wordlist.name,
      exportedAt: new Date().toISOString(),
      wordCount: wordlist.items.length,
      words: wordlist.items.map((item) => ({
        word: item.entry.word,
        pronunciation: item.entry.pronunciation,
        partOfSpeech: item.entry.partOfSpeech,
        level: item.entry.level,
      })),
    };
  }

  async getPublicWordlists(limit = 20) {
    return this.prisma.userWordlist.findMany({
      where: { isPublic: true },
      include: {
        user: { select: { id: true, name: true } },
        _count: { select: { items: true } },
      },
      orderBy: { cloneCount: 'desc' },
      take: limit,
    });
  }

  async cloneWordlist(userId: string, shareCode: string) {
    const original = await this.getSharedWordlist(shareCode);

    // Increment clone count
    await this.prisma.userWordlist.update({
      where: { id: original.id },
      data: { cloneCount: { increment: 1 } },
    });

    // Create new wordlist for user
    const cloned = await this.prisma.userWordlist.create({
      data: {
        userId,
        name: `${original.name} (Copy)`,
      },
    });

    // Copy items
    if (original.items.length > 0) {
      await this.prisma.userWordlistItem.createMany({
        data: original.items.map((item) => ({
          wordlistId: cloned.id,
          entryId: item.entryId,
        })),
      });
    }

    return cloned;
  }
}
