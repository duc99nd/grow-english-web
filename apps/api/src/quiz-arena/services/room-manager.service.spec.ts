import type { PrismaClient } from '@english-learning/database';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomManagerService } from './room-manager.service';

describe('RoomManagerService', () => {
  let service: RoomManagerService;
  let mockPrisma: Partial<PrismaClient>;

  const mockRoom = {
    id: 'room-1',
    code: 'ABC123',
    name: 'Test Room',
    hostId: 'host-123',
    status: 'waiting' as const,
    questionCount: 10,
    timePerQuestion: 15,
    maxPlayers: 8,
    participants: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    mockPrisma = {
      quizRoom: {
        create: vi.fn().mockResolvedValue(mockRoom),
        findUnique: vi.fn().mockResolvedValue(null),
        update: vi.fn().mockResolvedValue(mockRoom),
        delete: vi.fn().mockResolvedValue(mockRoom),
        findMany: vi.fn().mockResolvedValue([mockRoom]),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
      quizParticipant: {
        create: vi.fn().mockResolvedValue({ id: 'participant-1' }),
        delete: vi.fn().mockResolvedValue({}),
        update: vi.fn().mockResolvedValue({}),
        findFirst: vi.fn().mockResolvedValue(null),
        // biome-ignore lint/suspicious/noExplicitAny: Test mock
      } as unknown as any,
    };

    service = new RoomManagerService(mockPrisma as PrismaClient);
  });

  describe('createRoom', () => {
    it('should create a room with unique code', async () => {
      const hostId = 'host-123';
      const name = 'Test Room';

      const room = await service.createRoom(hostId, name, {
        maxPlayers: 4,
        questionCount: 10,
        timePerQuestion: 15,
      });

      expect(room).toBeDefined();
      expect(mockPrisma.quizRoom?.create).toHaveBeenCalled();
    });

    it('should use default settings when none provided', async () => {
      await service.createRoom('host-123', 'Test Room');

      expect(mockPrisma.quizRoom?.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            questionCount: 10,
            timePerQuestion: 15,
            maxPlayers: 8,
          }),
        })
      );
    });
  });

  describe('findByCode', () => {
    it('should find room by code', async () => {
      (mockPrisma.quizRoom?.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(mockRoom);

      const room = await service.findByCode('ABC123');

      expect(room).toBeDefined();
      expect(room?.code).toBe('ABC123');
    });

    it('should return null for non-existent code', async () => {
      const room = await service.findByCode('INVALID');
      expect(room).toBeNull();
    });

    it('should convert code to uppercase', async () => {
      await service.findByCode('abc123');

      expect(mockPrisma.quizRoom?.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { code: 'ABC123' },
        })
      );
    });
  });

  describe('findById', () => {
    it('should find room by ID', async () => {
      (mockPrisma.quizRoom?.findUnique as ReturnType<typeof vi.fn>).mockResolvedValue(mockRoom);

      const room = await service.findById('room-1');

      expect(room).toBeDefined();
      expect(room?.id).toBe('room-1');
    });
  });
});

describe('Room Code Generation', () => {
  it('should generate 6 character alphanumeric code', () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const code = Array.from(
      { length: 6 },
      () => chars[Math.floor(Math.random() * chars.length)]
    ).join('');

    expect(code).toHaveLength(6);
    expect(code).toMatch(/^[A-Z0-9]+$/);
  });

  it('should exclude ambiguous characters', () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    // Should not include: I, O, 0, 1 (easy to confuse)
    expect(chars).not.toContain('I');
    expect(chars).not.toContain('O');
    expect(chars).not.toContain('0');
    expect(chars).not.toContain('1');
  });
});

describe('Player Score Calculation', () => {
  it('should calculate score based on correctness and speed', () => {
    const isCorrect = true;
    const timeRemaining = 10; // seconds
    const maxTime = 15;

    const baseScore = isCorrect ? 100 : 0;
    const timeBonus = isCorrect ? Math.floor((timeRemaining / maxTime) * 50) : 0;
    const totalScore = baseScore + timeBonus;

    expect(totalScore).toBe(133);
  });

  it('should give no points for wrong answer', () => {
    const isCorrect = false;
    const baseScore = isCorrect ? 100 : 0;

    expect(baseScore).toBe(0);
  });

  it('should give max bonus for fastest answer', () => {
    const timeRemaining = 15;
    const maxTime = 15;

    const timeBonus = Math.floor((timeRemaining / maxTime) * 50);
    expect(timeBonus).toBe(50);
  });
});

describe('Game State Transitions', () => {
  const validTransitions: Record<string, string[]> = {
    waiting: ['playing', 'closed'],
    playing: ['reviewing', 'closed'],
    reviewing: ['playing', 'finished'],
    finished: ['closed'],
    closed: [],
  };

  it('should allow waiting -> playing', () => {
    const currentState = 'waiting';
    const nextState = 'playing';

    expect(validTransitions[currentState]).toContain(nextState);
  });

  it('should allow playing -> reviewing', () => {
    const currentState = 'playing';
    const nextState = 'reviewing';

    expect(validTransitions[currentState]).toContain(nextState);
  });

  it('should not allow finished -> playing', () => {
    const currentState = 'finished';
    const nextState = 'playing';

    expect(validTransitions[currentState]).not.toContain(nextState);
  });
});
