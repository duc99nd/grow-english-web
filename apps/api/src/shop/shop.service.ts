import { PrismaClient } from '@english-learning/database';
import { Inject, Injectable } from '@nestjs/common';
import type { ShopItemType } from '@prisma/client';

// Shop item configurations
const SHOP_ITEMS: Record<ShopItemType, { cost: number; name: string; duration?: number }> = {
  STREAK_FREEZE: { cost: 200, name: 'Streak Freeze' },
  DOUBLE_XP: { cost: 150, name: 'Double XP', duration: 60 * 60 * 1000 }, // 1 hour
  HINT_PACK: { cost: 100, name: 'Hint Pack' },
  TIME_BONUS: { cost: 75, name: 'Time Bonus' },
};

@Injectable()
export class ShopService {
  constructor(@Inject(PrismaClient) private readonly prisma: PrismaClient) {}

  getShopItems() {
    return Object.entries(SHOP_ITEMS).map(([type, config]) => ({
      itemType: type,
      ...config,
    }));
  }

  async getUserInventory(userId: string) {
    const items = await this.prisma.userInventory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return items.map((item) => ({
      ...item,
      isActive: item.activatedAt != null && (!item.expiresAt || item.expiresAt > new Date()),
    }));
  }

  async purchaseItem(userId: string, itemType: ShopItemType) {
    const shopItem = SHOP_ITEMS[itemType];
    if (!shopItem) {
      throw new Error('Invalid item type');
    }

    // Get user's current seeds
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { seeds: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    if (user.seeds < shopItem.cost) {
      throw new Error('Not enough seeds');
    }

    // Transaction: deduct seeds, add to inventory, record transaction
    const [inventory] = await this.prisma.$transaction([
      // Add or update inventory
      this.prisma.userInventory.upsert({
        where: { userId_itemType: { userId, itemType } },
        update: {
          quantity: { increment: 1 },
        },
        create: {
          userId,
          itemType,
          quantity: 1,
        },
      }),
      // Deduct seeds from user
      this.prisma.user.update({
        where: { id: userId },
        data: { seeds: { decrement: shopItem.cost } },
      }),
      // Record transaction
      this.prisma.seedTransaction.create({
        data: {
          userId,
          amount: -shopItem.cost,
          type: 'SPEND_SHOP',
          reason: `Purchased ${shopItem.name}`,
          referenceType: 'shop_purchase',
          referenceId: itemType,
          balanceAfter: user.seeds - shopItem.cost,
        },
      }),
    ]);

    return {
      success: true,
      item: inventory,
      newBalance: user.seeds - shopItem.cost,
    };
  }

  async activateItem(userId: string, itemType: ShopItemType) {
    const inventory = await this.prisma.userInventory.findUnique({
      where: { userId_itemType: { userId, itemType } },
    });

    if (!inventory || inventory.quantity < 1) {
      throw new Error('Item not in inventory');
    }

    const shopItem = SHOP_ITEMS[itemType];
    const expiresAt = shopItem.duration ? new Date(Date.now() + shopItem.duration) : undefined;

    // Activate item and decrement quantity
    const updated = await this.prisma.userInventory.update({
      where: { userId_itemType: { userId, itemType } },
      data: {
        quantity: { decrement: 1 },
        activatedAt: new Date(),
        expiresAt,
      },
    });

    return {
      success: true,
      item: updated,
      expiresAt,
    };
  }
}
