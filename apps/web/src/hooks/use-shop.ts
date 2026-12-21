'use client';

import { apiFetch } from '@/lib/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Types
interface ShopItem {
  itemType: string;
  cost: number;
  name: string;
  duration?: number;
}

interface InventoryItem {
  id: string;
  userId: string;
  itemType: string;
  quantity: number;
  expiresAt: string | null;
  activatedAt: string | null;
  isActive: boolean;
}

interface PurchaseResult {
  success: boolean;
  item: InventoryItem;
  newBalance: number;
}

// Get all shop items available for purchase
export function useShopItems() {
  return useQuery({
    queryKey: ['shopItems'],
    queryFn: async (): Promise<ShopItem[]> => {
      return apiFetch<ShopItem[]>('/shop/items');
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - items rarely change
  });
}

// Get user's inventory
export function useInventory() {
  return useQuery({
    queryKey: ['inventory'],
    queryFn: async (): Promise<InventoryItem[]> => {
      return apiFetch<InventoryItem[]>('/shop/inventory');
    },
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Purchase an item
export function usePurchaseItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemType: string): Promise<PurchaseResult> => {
      return apiFetch<PurchaseResult>('/shop/purchase', {
        method: 'POST',
        body: JSON.stringify({ itemType }),
      });
    },
    onSuccess: () => {
      // Invalidate inventory and user data (seeds balance)
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['gamificationStats'] });
    },
  });
}

// Activate an item from inventory
export function useActivateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (itemType: string): Promise<{ success: boolean; expiresAt?: string }> => {
      return apiFetch('/shop/activate', {
        method: 'POST',
        body: JSON.stringify({ itemType }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
    },
  });
}
