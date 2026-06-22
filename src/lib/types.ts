export interface Task {
  id: string;
  name: string;
  description: string;
  starValue: number;
  recoveryName: string;
  recoveryDescription: string;
  recoveryStarValue: number;
  isDefault: boolean;
  active: boolean;
  sortOrder: number;
  createdAt: string;
  reminderEnabled: boolean;
  reminderTime: string;
  reminderFrequency: TaskReminderFrequency;
  reminderDays: number[];
}

export interface DailyEntry {
  id?: number;
  date: string;
  taskId: string;
  completed: boolean;
  completedAt?: string;
  isRecovery: boolean;
  starsEarned: number;
}

export type ReminderFrequency =
  | "once_daily"
  | "twice_daily"
  | "every_2h"
  | "every_4h"
  | "every_6h";

export type TaskReminderFrequency =
  | "once"
  | "daily"
  | "weekdays"
  | "weekends"
  | "custom";

export interface AppSettings {
  id: number;
  notificationsEnabled: boolean;
  reminderTime: string;
  reminderFrequency: ReminderFrequency;
  recoveryModeActive: boolean;
  recoveryModeDate: string;
  initialized: boolean;
}

export interface DayStats {
  date: string;
  stars: number;
  maxStars: number;
  completedTasks: number;
  totalTasks: number;
}

export interface WeeklyReview {
  weekStart: string;
  weekEnd: string;
  totalStars: number;
  maxStars: number;
  rating: "Excellent" | "Good" | "Needs Improvement" | "Recovery Needed";
  bestDay: DayStats | null;
  worstDay: DayStats | null;
  days: DayStats[];
}

export interface MonthlyAnalytics {
  month: string;
  monthlyStars: number;
  maxPossibleStars: number;
  completionPercentage: number;
  consistencyScore: number;
  consistencyRating: string;
  bestWeek: { label: string; stars: number };
  worstWeek: { label: string; stars: number };
  mostMissedTask: { name: string; missed: number } | null;
  mostCompletedTask: { name: string; completed: number } | null;
  trend: { date: string; stars: number }[];
}

export interface IdentityStats {
  daysTracked: number;
  currentStreak: number;
  bestStreak: number;
  monthlyStars: number;
  consistencyScore: number;
  consistencyRating: string;
  tasksCompleted: number;
  recoveryDaysUsed: number;
}

export type ConsistencyRating =
  | "Elite"
  | "Strong"
  | "Building Momentum"
  | "Improving"
  | "Recovery Phase";
