import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface LookupHistoryItem {
  id: string;
  type: 'lookup' | 'translate';
  query: string;
  result: string;
  timestamp: Date;
}

interface WidgetPosition {
  x: number;
  y: number;
}

interface WidgetSettings {
  audioEnabled: boolean;
  autoPlayAudio: boolean;
}

interface QuickLookupStore {
  // UI State
  isOpen: boolean;
  activeTab: 'dictionary' | 'translate';
  position: WidgetPosition | null;

  // Data
  history: LookupHistoryItem[];
  savedWords: string[];

  // Settings
  settings: WidgetSettings;

  // Actions
  toggle: () => void;
  open: () => void;
  close: () => void;
  setActiveTab: (tab: 'dictionary' | 'translate') => void;
  setPosition: (position: WidgetPosition) => void;

  // History Management
  addToHistory: (item: Omit<LookupHistoryItem, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;

  // Saved Words
  saveWord: (word: string) => void;
  unsaveWord: (word: string) => void;

  // Settings
  updateSettings: (settings: Partial<WidgetSettings>) => void;
  toggleAudio: () => void;
}

export const useQuickLookupStore = create<QuickLookupStore>()(
  persist(
    (set, _get) => ({
      // Initial state
      isOpen: false,
      activeTab: 'dictionary',
      position: null, // null = use default position
      history: [],
      savedWords: [],
      settings: {
        audioEnabled: true,
        autoPlayAudio: false,
      },

      // UI Actions
      toggle: () => set((state) => ({ isOpen: !state.isOpen })),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setPosition: (position) => set({ position }),

      // History Management
      addToHistory: (item) => {
        const newItem: LookupHistoryItem = {
          ...item,
          id: `${Date.now()}-${Math.random()}`,
          timestamp: new Date(),
        };

        set((state) => ({
          history: [newItem, ...state.history].slice(0, 50), // Keep last 50
        }));
      },

      clearHistory: () => set({ history: [] }),

      // Saved Words
      saveWord: (word) => {
        set((state) => {
          if (state.savedWords.includes(word)) return state;
          return { savedWords: [...state.savedWords, word] };
        });
      },

      unsaveWord: (word) => {
        set((state) => ({
          savedWords: state.savedWords.filter((w) => w !== word),
        }));
      },

      // Settings
      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        }));
      },

      toggleAudio: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            audioEnabled: !state.settings.audioEnabled,
          },
        }));
      },
    }),
    {
      name: 'quick-lookup-storage',
      // Only persist certain fields
      partialize: (state) => ({
        position: state.position,
        history: state.history,
        savedWords: state.savedWords,
        settings: state.settings,
        activeTab: state.activeTab,
      }),
    }
  )
);
