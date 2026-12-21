import { PrismaClient } from '@english-learning/database';
import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import type { CreateWordlistDto, UpdateWordlistDto } from '../dto/wordlist.dto';

@Injectable()
export class WordlistService {
  constructor(@Inject(PrismaClient) private prisma: PrismaClient) {}

  async create(userId: string, dto: CreateWordlistDto) {
    const shareCode = dto.isPublic ? uuidv7().substring(0, 8) : undefined;

    return this.prisma.userWordlist.create({
      data: {
        userId,
        name: dto.name,
        isPublic: dto.isPublic || false,
        shareCode,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.userWordlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });
  }

  async findOne(userId: string, id: string) {
    const wordlist = await this.prisma.userWordlist.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            entry: true,
          },
          orderBy: { addedAt: 'desc' },
        },
      },
    });

    if (!wordlist) {
      throw new NotFoundException('Wordlist not found');
    }

    if (wordlist.userId !== userId && !wordlist.isPublic) {
      if (!wordlist.isPublic && wordlist.userId !== userId) {
        throw new ForbiddenException('Access denied');
      }
    }

    return wordlist;
  }

  async update(userId: string, id: string, dto: UpdateWordlistDto) {
    const wordlist = await this.prisma.userWordlist.findUnique({
      where: { id },
    });

    if (!wordlist) throw new NotFoundException('Wordlist not found');
    if (wordlist.userId !== userId) throw new ForbiddenException('Access denied');

    let shareCode = wordlist.shareCode;
    if (dto.isPublic && !shareCode) {
      shareCode = uuidv7().substring(0, 8);
    }

    return this.prisma.userWordlist.update({
      where: { id },
      data: {
        ...dto,
        shareCode: dto.isPublic === false ? null : shareCode,
      },
    });
  }

  async delete(userId: string, id: string) {
    const wordlist = await this.prisma.userWordlist.findUnique({ where: { id } });
    if (!wordlist) throw new NotFoundException('Wordlist not found');
    if (wordlist.userId !== userId) throw new ForbiddenException('Access denied');

    return this.prisma.userWordlist.delete({ where: { id } });
  }

  async addItem(userId: string, listId: string, entryId: string) {
    const wordlist = await this.prisma.userWordlist.findUnique({ where: { id: listId } });
    if (!wordlist) throw new NotFoundException('Wordlist not found');
    if (wordlist.userId !== userId) throw new ForbiddenException('Access denied');

    return this.prisma.userWordlistItem.create({
      data: {
        wordlistId: listId,
        entryId,
      },
    });
  }

  async removeItem(userId: string, listId: string, entryId: string) {
    const wordlist = await this.prisma.userWordlist.findUnique({ where: { id: listId } });
    if (!wordlist) throw new NotFoundException('Wordlist not found');
    if (wordlist.userId !== userId) throw new ForbiddenException('Access denied');

    return this.prisma.userWordlistItem.delete({
      where: {
        wordlistId_entryId: {
          wordlistId: listId,
          entryId,
        },
      },
    });
  }
}
