/**
 * Skills Progress Store
 *
 * Zustand store for managing user progress across all skill lessons.
 * Persists to localStorage for offline access.
 */

import type {
  SkillType,
  SkillsProgressState,
  SpeakingRecording,
  UserSkillProgress,
  WritingDraft,
} from '@/types/skills';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SkillsStore extends SkillsProgressState {
  // Progress methods
  getProgress: (lessonId: string) => UserSkillProgress | undefined;
  setProgress: (lessonId: string, progress: Partial<UserSkillProgress>) => void;
  updateProgress: (lessonId: string, updates: Partial<UserSkillProgress>) => void;
  completeLesson: (lessonId: string, score: number, answers: Record<string, string>) => void;

  // Writing draft methods
  saveDraft: (lessonId: string, text: string) => void;
  getDraft: (lessonId: string) => WritingDraft | undefined;
  clearDraft: (lessonId: string) => void;

  // Speaking recording methods
  saveRecording: (lessonId: string, recording: Partial<SpeakingRecording>) => void;
  getRecording: (lessonId: string) => SpeakingRecording | undefined;

  // Stats & analytics
  getSkillStats: (skillType: SkillType) => {
    total: number;
    completed: number;
    inProgress: number;
    averageScore: number;
    totalTimeSpent: number;
  };

  // Utility
  clearAll: () => void;
}

export const useSkillsStore = create<SkillsStore>()(
  persist(
    (set, get) => ({
      // Initial state
      progress: {},
      drafts: {},
      recordings: {},

      // Get progress for a specific lesson
      getProgress: (lessonId: string) => {
        return get().progress[lessonId];
      },

      // Set progress (creates or replaces)
      setProgress: (lessonId: string, progress: Partial<UserSkillProgress>) => {
        set((state) => {
          const existing = state.progress[lessonId];
          const newProgress: UserSkillProgress = {
            ...existing,
            ...progress,
            lessonId,
            skillType: progress.skillType ?? existing?.skillType ?? 'listening',
            status: progress.status ?? existing?.status ?? 'NOT_STARTED',
            timeSpent: progress.timeSpent ?? existing?.timeSpent ?? 0,
            attempts: progress.attempts ?? existing?.attempts ?? 0,
            lastAccessedAt: new Date().toISOString(),
          };

          return {
            progress: {
              ...state.progress,
              [lessonId]: newProgress,
            },
          };
        });
      },

      // Update progress (merges with existing)
      updateProgress: (lessonId: string, updates: Partial<UserSkillProgress>) => {
        set((state) => {
          const existing = state.progress[lessonId];
          if (!existing) {
            // If no existing progress, create new
            return state;
          }

          return {
            progress: {
              ...state.progress,
              [lessonId]: {
                ...existing,
                ...updates,
                lastAccessedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      // Complete a lesson
      completeLesson: (lessonId: string, score: number, answers: Record<string, string>) => {
        set((state) => {
          const existing = state.progress[lessonId];
          if (!existing) return state;

          return {
            progress: {
              ...state.progress,
              [lessonId]: {
                ...existing,
                status: 'COMPLETED',
                score,
                answers,
                completedAt: new Date().toISOString(),
                lastAccessedAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      // Save writing draft
      saveDraft: (lessonId: string, text: string) => {
        set((state) => ({
          drafts: {
            ...state.drafts,
            [lessonId]: {
              lessonId,
              text,
              wordCount: text.trim().split(/\s+/).length,
              savedAt: new Date().toISOString(),
            },
          },
        }));
      },

      // Get writing draft
      getDraft: (lessonId: string) => {
        return get().drafts[lessonId];
      },

      // Clear writing draft
      clearDraft: (lessonId: string) => {
        set((state) => {
          const { [lessonId]: _, ...restDrafts } = state.drafts;
          return { drafts: restDrafts };
        });
      },

      // Save speaking recording metadata
      saveRecording: (lessonId: string, recording: Partial<SpeakingRecording>) => {
        set((state) => {
          const existing = state.recordings[lessonId];
          return {
            recordings: {
              ...state.recordings,
              [lessonId]: {
                ...existing,
                ...recording,
                lessonId,
                phraseIndex: recording.phraseIndex ?? existing?.phraseIndex ?? 0,
                attempts: recording.attempts ?? (existing?.attempts ?? 0) + 1,
                selfScore: recording.selfScore ?? existing?.selfScore,
                lastAttemptAt: new Date().toISOString(),
              },
            },
          };
        });
      },

      // Get speaking recording
      getRecording: (lessonId: string) => {
        return get().recordings[lessonId];
      },

      // Get stats for a skill type
      getSkillStats: (skillType: SkillType) => {
        const allProgress = Object.values(get().progress);
        const skillProgress = allProgress.filter((p) => p.skillType === skillType);

        const completed = skillProgress.filter((p) => p.status === 'COMPLETED');
        const inProgress = skillProgress.filter((p) => p.status === 'IN_PROGRESS');

        const totalScore = completed.reduce((sum, p) => sum + (p.score || 0), 0);
        const averageScore = completed.length > 0 ? totalScore / completed.length : 0;

        const totalTimeSpent = skillProgress.reduce((sum, p) => sum + p.timeSpent, 0);

        return {
          total: skillProgress.length,
          completed: completed.length,
          inProgress: inProgress.length,
          averageScore: Math.round(averageScore),
          totalTimeSpent,
        };
      },

      // Clear all data (for testing or reset)
      clearAll: () => {
        set({
          progress: {},
          drafts: {},
          recordings: {},
        });
      },
    }),
    {
      name: 'skills-progress-storage', // localStorage key
      version: 1,
    }
  )
);

// Utility hooks for common use cases
export const useProgress = (lessonId: string) => {
  const progress = useSkillsStore((state) => state.getProgress(lessonId));
  const setProgress = useSkillsStore((state) => state.setProgress);
  const updateProgress = useSkillsStore((state) => state.updateProgress);
  const completeLesson = useSkillsStore((state) => state.completeLesson);

  return {
    progress,
    setProgress: (p: Partial<UserSkillProgress>) => setProgress(lessonId, p),
    updateProgress: (p: Partial<UserSkillProgress>) => updateProgress(lessonId, p),
    completeLesson: (score: number, answers: Record<string, string>) =>
      completeLesson(lessonId, score, answers),
  };
};

export const useWritingDraft = (lessonId: string) => {
  const draft = useSkillsStore((state) => state.getDraft(lessonId));
  const saveDraft = useSkillsStore((state) => state.saveDraft);
  const clearDraft = useSkillsStore((state) => state.clearDraft);

  return {
    draft,
    saveDraft: (text: string) => saveDraft(lessonId, text),
    clearDraft: () => clearDraft(lessonId),
  };
};

export const useSpeakingRecording = (lessonId: string) => {
  const recording = useSkillsStore((state) => state.getRecording(lessonId));
  const saveRecording = useSkillsStore((state) => state.saveRecording);

  return {
    recording,
    saveRecording: (r: Partial<SpeakingRecording>) => saveRecording(lessonId, r),
  };
};
