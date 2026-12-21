import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '@/common/types';
import { BadRequestException, Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { ShopItemType } from '@prisma/client';
// biome-ignore lint/style/useImportType: NestJS DI
import { ShopService } from './shop.service';

class PurchaseItemDto {
  itemType!: ShopItemType;
}

@ApiTags('shop')
@Controller('shop')
@UseGuards(JwtAuthGuard)
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Get('items')
  @ApiOperation({ summary: 'Get all available shop items' })
  getShopItems() {
    return this.shopService.getShopItems();
  }

  @Get('inventory')
  @ApiOperation({ summary: 'Get user inventory' })
  async getInventory(@Req() req: AuthenticatedRequest) {
    return this.shopService.getUserInventory(req.user.id);
  }

  @Post('purchase')
  @ApiOperation({ summary: 'Purchase an item with seeds' })
  async purchaseItem(@Req() req: AuthenticatedRequest, @Body() body: PurchaseItemDto) {
    try {
      return await this.shopService.purchaseItem(req.user.id, body.itemType);
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }

  @Post('activate')
  @ApiOperation({ summary: 'Activate an item from inventory' })
  async activateItem(@Req() req: AuthenticatedRequest, @Body() body: PurchaseItemDto) {
    try {
      return await this.shopService.activateItem(req.user.id, body.itemType);
    } catch (error) {
      throw new BadRequestException((error as Error).message);
    }
  }
}
