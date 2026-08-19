// Manages all user progress data — points, level, badges, streaks, quiz scores
// Reads from Supabase and exposes helper functions for updating progress
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Tables } from '../integrations/supabase/types';
import { supabase } from '../integrations/supabase/client';
import { useAuth } from './useAuth';

/** Clean app-level representation of a user's learning progress */
export interface UserProgress {
  name: string;
  totalPoints: number;
  completedModules: number[];
  quizScores: Record<number, number>;
  earnedBadges: string[];
  currentDifficulty: Record<number, 'easy' | 'medium' | 'hard'>;
  consecutivePasses: number;
  level: number;
  streak: number;
  lastActiveDate: string | null;
}

/** Response shape returned after submitting a quiz to Supabase */
export interface SubmitQuizResponse {
  score: number;
  total: number;
  percentage: number;
  pointsAwarded: number;
  nextDifficulty: 'easy' | 'medium' | 'hard';
  feedbackMessage: string;
  newBadges: string[];
}

// Level thresholds — user reaches next level when points exceed this value
const LEVEL_THRESHOLDS = [0, 30, 60, 100, 140, 190, 250, 320, 400, 500, 999999];

/** Default empty progress shown before data loads */
const defaultProgress: UserProgress = {
  name: 'Eco Learner',
  totalPoints: 0,
  completedModules: [],
  quizScores: {},
  earnedBadges: [],
  currentDifficulty: {},
  consecutivePasses: 0,
  level: 1,
  streak: 0,
  lastActiveDate: null,
};

/** Parse JSON object keys from strings to numbers (Supabase stores keys as strings) */
function parseNumericKeys<T>(obj: Record<string, T> | null | undefined): Record<number, T> {
  if (!obj || typeof obj !== 'object') return {};
  const result: Record<number, T> = {};
  for (const [key, value] of Object.entries(obj)) {
    result[Number(key)] = value;
  }
  return result;
}

/** Maps raw Supabase database rows to the cleaner UserProgress interface */
function mapRow(
  profileRow: Tables<'profiles'> | null,
  progressRow: Tables<'user_progress'> | null,
): UserProgress {
  if (!progressRow) return { ...defaultProgress, name: profileRow?.display_name ?? 'Eco Learner' };

  const quizScores = parseNumericKeys(progressRow.quiz_scores as Record<string, number>);
  const currentDifficulty = parseNumericKeys(
    progressRow.current_difficulty as Record<string, 'easy' | 'medium' | 'hard'>,
  );

  return {
    name: profileRow?.display_name ?? 'Eco Learner',
    totalPoints: progressRow.total_points,
    completedModules: progressRow.completed_modules ?? [],
    quizScores,
    earnedBadges: progressRow.earned_badges ?? [],
    currentDifficulty,
    consecutivePasses: progressRow.consecutive_passes,
    level: progressRow.level,
    streak: progressRow.streak_count,
    lastActiveDate: progressRow.last_active_date,
  };
}

/** Parse the JSON returned by submit_quiz_result RPC into a typed response */
function parseQuizResponse(data: unknown, fallbackCorrect: number, fallbackTotal: number): SubmitQuizResponse {
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    score: Number(row.score ?? fallbackCorrect),
    total: Number(row.total ?? fallbackTotal),
    percentage: Number(row.percentage ?? 0),
    pointsAwarded: Number(row.pointsAwarded ?? row.points_awarded ?? 0),
    nextDifficulty: (row.nextDifficulty ?? row.next_difficulty ?? 'easy') as 'easy' | 'medium' | 'hard',
    feedbackMessage: String(row.feedbackMessage ?? row.feedback_message ?? 'Quiz submitted!'),
    newBadges: (row.newBadges ?? row.new_badges ?? []) as string[],
  };
}

interface UserProgressContextType {
  progress: UserProgress;
  loaded: boolean;
  refresh: () => Promise<void>;
  submitQuiz: (moduleId: number, correct: number, total: number) => Promise<SubmitQuizResponse>;
  setName: (name: string) => Promise<void>;
  resetProgress: () => Promise<void>;
  callStreak: () => Promise<void>;
}

const UserProgressContext = createContext<UserProgressContextType | undefined>(undefined);

/** Provider that loads and manages user progress for the logged-in user */
export function UserProgressProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<UserProgress>(defaultProgress);
  const [loaded, setLoaded] = useState(false);

  /** Fetch fresh profile + progress data from Supabase */
  const refresh = useCallback(async () => {
    if (!user) {
      setProgress(defaultProgress);
      setLoaded(true);
      return;
    }

    try {
      const [profileRes, progressRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('user_progress').select('*').eq('user_id', user.id).maybeSingle(),
      ]);

      setProgress(mapRow(profileRes.data, progressRes.data));
    } catch {
      // Keep existing progress on network error
    } finally {
      setLoaded(true);
    }
  }, [user]);

  // Reload progress whenever the logged-in user changes
  useEffect(() => {
    setLoaded(false);
    refresh();
  }, [refresh]);

  /** Submit quiz results via RPC, complete daily missions, then refresh local state */
  const submitQuiz = async (moduleId: number, correct: number, total: number): Promise<SubmitQuizResponse> => {
    try {
      const { data, error } = await supabase.rpc('submit_quiz_result', {
        p_module_id: moduleId,
        p_correct: correct,
        p_total: total,
      });

      if (error) throw new Error(error.message);

      const result = parseQuizResponse(data, correct, total);

      // Mission 1: complete any quiz today
      await supabase.rpc('complete_mission', { p_mission_number: 1 }).then(() => {}, () => {});

      // Mission 2: score above 70% on a quiz
      if (result.percentage > 70) {
        await supabase.rpc('complete_mission', { p_mission_number: 2 }).then(() => {}, () => {});
      }

      await refresh();
      return result;
    } catch (err: any) {
      throw new Error(err?.message || 'Network error. Please check your connection and try saving again.');
    }
  };

  /** Update the user's display name in the profiles table */
  const setName = async (name: string) => {
    if (!user) return;
    try {
      await supabase.from('profiles').update({ display_name: name }).eq('user_id', user.id);
      await refresh();
    } catch {
      // Update local state fallback
      setProgress((prev) => ({ ...prev, name }));
    }
  };

  /** Reset all progress for the current user (used from profile settings) */
  const resetProgress = async () => {
    try {
      await supabase.rpc('reset_user_progress');
      await refresh();
    } catch {
      setProgress(defaultProgress);
    }
  };

  /** Update daily streak count on the server */
  const callStreak = async () => {
    try {
      await supabase.rpc('update_daily_streak');
      await refresh();
    } catch {
      // Ignore network errors for streak heartbeat
    }
  };

  return (
    <UserProgressContext.Provider
      value={{ progress, loaded, refresh, submitQuiz, setName, resetProgress, callStreak }}
    >
      {children}
    </UserProgressContext.Provider>
  );
}

/** Hook to read and update the current user's learning progress */
export function useUserProgress() {
  const context = useContext(UserProgressContext);
  if (!context) {
    throw new Error('useUserProgress must be used within a UserProgressProvider');
  }
  return context;
}

// Exported for screens that need level threshold calculations
export { LEVEL_THRESHOLDS };
