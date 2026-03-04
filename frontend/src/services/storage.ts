import { Situation } from '../types';

// Local storage service for persisting user data
const STORAGE_KEYS = {
  COMPLETED_SITUATIONS: 'completed_situations',
  USER_PROGRESS: 'user_progress',
  LAST_SITUATION: 'last_situation',
  CUSTOM_SITUATIONS: 'custom_situations',
};

export interface CompletedSituation {
  situationId: number | string;
  completedAt: string;
  conversationId?: number | string;
}

export interface UserProgress {
  totalConversations: number;
  totalCorrections: number;
  uniqueSituations: number;
  lastUpdated: string;
}

export const storage = {
  // Completed situations
  getCompletedSituations: (): CompletedSituation[] => {
    const data = localStorage.getItem(STORAGE_KEYS.COMPLETED_SITUATIONS);
    return data ? JSON.parse(data) : [];
  },

  addCompletedSituation: (situationId: number | string, conversationId?: number | string): void => {
    const completed = storage.getCompletedSituations();
    completed.push({
      situationId,
      completedAt: new Date().toISOString(),
      conversationId,
    });
    localStorage.setItem(STORAGE_KEYS.COMPLETED_SITUATIONS, JSON.stringify(completed));
  },

  isCompleted: (situationId: number | string): boolean => {
    const completed = storage.getCompletedSituations();
    return completed.some((c) => c.situationId === situationId);
  },

  // User progress
  getUserProgress: (): UserProgress | null => {
    const data = localStorage.getItem(STORAGE_KEYS.USER_PROGRESS);
    return data ? JSON.parse(data) : null;
  },

  updateUserProgress: (progress: Partial<UserProgress>): void => {
    const current = storage.getUserProgress() || {
      totalConversations: 0,
      totalCorrections: 0,
      uniqueSituations: 0,
      lastUpdated: new Date().toISOString(),
    };
    const updated = {
      ...current,
      ...progress,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.USER_PROGRESS, JSON.stringify(updated));
  },

  // Last situation
  getLastSituation: (): number | null => {
    const data = localStorage.getItem(STORAGE_KEYS.LAST_SITUATION);
    return data ? parseInt(data, 10) : null;
  },

  setLastSituation: (situationId: number): void => {
    localStorage.setItem(STORAGE_KEYS.LAST_SITUATION, situationId.toString());
  },

  // Custom situations
  getCustomSituations: (): Situation[] => {
    const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_SITUATIONS);
    return data ? JSON.parse(data) : [];
  },

  addCustomSituation: (situation: Situation): void => {
    const customSituations = storage.getCustomSituations();
    customSituations.push(situation);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_SITUATIONS, JSON.stringify(customSituations));
  },

  removeCustomSituation: (situationId: string | number): void => {
    const customSituations = storage.getCustomSituations();
    const filtered = customSituations.filter((s) => s.id !== situationId);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_SITUATIONS, JSON.stringify(filtered));
  },

  // Clear all data
  clearAll: (): void => {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  },
};
