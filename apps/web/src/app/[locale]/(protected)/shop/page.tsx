'use client';

import { SeedsDisplay } from '@/components/gamification/SeedsDisplay';
import { useGamificationStats } from '@/hooks/use-gamification';
import { useInventory, usePurchaseItem, useShopItems } from '@/hooks/use-shop';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
  useToast,
} from '@english-learning/ui';
import { Clock, Gift, Shield, Sparkles, Star, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';

// Icon mapping
const ITEM_ICONS: Record<string, { icon: typeof Shield; color: string; bgColor: string }> = {
  STREAK_FREEZE: { icon: Shield, color: 'text-blue-500', bgColor: 'bg-blue-500/10' },
  DOUBLE_XP: { icon: Zap, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10' },
  HINT_PACK: { icon: Sparkles, color: 'text-purple-500', bgColor: 'bg-purple-500/10' },
  TIME_BONUS: { icon: Clock, color: 'text-green-500', bgColor: 'bg-green-500/10' },
};

const getItemNameKey = (itemType: string) => {
  const map: Record<string, string> = {
    STREAK_FREEZE: 'streakFreeze',
    DOUBLE_XP: 'doubleXP',
    HINT_PACK: 'hintPack',
    TIME_BONUS: 'timeBonus',
  };
  return `items.${map[itemType] || 'streakFreeze'}`;
};

const getItemDescKey = (itemType: string) => {
  const map: Record<string, string> = {
    STREAK_FREEZE: 'streakFreezeDesc',
    DOUBLE_XP: 'doubleXPDesc',
    HINT_PACK: 'hintPackDesc',
    TIME_BONUS: 'timeBonusDesc',
  };
  return `items.${map[itemType] || 'streakFreezeDesc'}`;
};

interface ShopItemCardProps {
  item: { itemType: string; cost: number };
  stats: { seeds: number } | undefined;
  owned: number;
  isPending: boolean;
  onPurchase: (itemType: string, cost: number) => void;
  t: ReturnType<typeof useTranslations>;
}

function ShopItemCard({ item, stats, owned, isPending, onPurchase, t }: ShopItemCardProps) {
  const iconConfig = ITEM_ICONS[item.itemType] || ITEM_ICONS.STREAK_FREEZE;
  const IconComponent = iconConfig.icon;
  const canAfford = stats && stats.seeds >= item.cost;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div
            className={`w-12 h-12 rounded-lg ${iconConfig.bgColor} flex items-center justify-center`}
          >
            <IconComponent className={`w-6 h-6 ${iconConfig.color}`} />
          </div>
          <div className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full">
            <Star className="w-4 h-4 text-primary" />
            <span className="font-bold text-primary">{item.cost}</span>
          </div>
        </div>
        <CardTitle className="text-lg mt-3">{t(getItemNameKey(item.itemType))}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">{t(getItemDescKey(item.itemType))}</p>
        <div className="flex items-center justify-between">
          <Button
            className="flex-1 mr-2"
            variant={canAfford ? 'default' : 'outline'}
            disabled={!canAfford || isPending}
            onClick={() => onPurchase(item.itemType, item.cost)}
          >
            {isPending ? '...' : t('buy')}
          </Button>
          {owned > 0 && <span className="text-sm text-muted-foreground">Owned: {owned}</span>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function ShopPage() {
  const t = useTranslations('shop');
  const { toast } = useToast();
  const { data: stats } = useGamificationStats();
  const { data: shopItems, isLoading: itemsLoading } = useShopItems();
  const { data: inventory } = useInventory();
  const purchaseMutation = usePurchaseItem();

  const handlePurchase = async (itemType: string, cost: number) => {
    if (!stats || stats.seeds < cost) {
      toast({
        title: t('notEnoughSeeds'),
        description: t('playMoreGames'),
        variant: 'destructive',
      });
      return;
    }

    try {
      await purchaseMutation.mutateAsync(itemType);
      toast({
        title: t('purchaseSuccess'),
        description: t('itemAdded'),
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: (error as Error).message,
        variant: 'destructive',
      });
    }
  };

  const getOwnedQuantity = (itemType: string) => {
    const item = inventory?.find((i) => i.itemType === itemType);
    return item?.quantity || 0;
  };

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-4">
          <Gift className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground mb-4">{t('description')}</p>

        {/* Current Seeds */}
        <div className="inline-flex items-center gap-2 bg-primary/5 px-4 py-2 rounded-full">
          <span className="text-muted-foreground">{t('yourSeeds')}:</span>
          <SeedsDisplay seeds={stats?.seeds || 0} />
        </div>
      </div>

      {/* Loading state */}
      {itemsLoading && (
        <div className="grid sm:grid-cols-2 gap-4">
          {['shop-sk-1', 'shop-sk-2', 'shop-sk-3', 'shop-sk-4'].map((id) => (
            <Skeleton key={id} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* Shop Items */}
      {shopItems && (
        <div className="grid sm:grid-cols-2 gap-4">
          {shopItems.map((item) => (
            <ShopItemCard
              key={item.itemType}
              item={item}
              stats={stats}
              owned={getOwnedQuantity(item.itemType)}
              isPending={purchaseMutation.isPending}
              onPurchase={handlePurchase}
              t={t}
            />
          ))}
        </div>
      )}

      {/* How to Earn */}
      <div className="mt-12 text-center">
        <h2 className="text-xl font-semibold mb-4">{t('howToEarn')}</h2>
        <div className="flex flex-wrap justify-center gap-4">
          <div className="bg-muted/50 px-4 py-2 rounded-lg text-sm">
            🎮 {t('earnMethods.games')}
          </div>
          <div className="bg-muted/50 px-4 py-2 rounded-lg text-sm">
            🔥 {t('earnMethods.streaks')}
          </div>
          <div className="bg-muted/50 px-4 py-2 rounded-lg text-sm">
            ✅ {t('earnMethods.quests')}
          </div>
        </div>
      </div>
    </div>
  );
}
