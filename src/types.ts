// Global Type Definitions for GreenMind AI Carbon Tracker

export type ActiveTab =
  | 'onboarding'
  | 'dashboard'
  | 'tracking'
  | 'insights'
  | 'goals'
  | 'community'
  | 'analytics'
  | 'rewards'
  | 'settings';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  ecoPoints: number;
  greenScore: number; // calculated scale of 0-100 indicating sustainability
  streakDays: number;
  rankName: string; // "Eco-Novice", "Carbon Reducer", "Green Champion", etc.
  joinedAt: string;
}

export type ActivityCategory = 'transportation' | 'electricity' | 'water' | 'food' | 'waste';

export interface ActivityLog {
  id: string; // unique ID
  userId: string;
  category: ActivityCategory;
  value: number; // numerical measure (e.g. km driven, kWh, liters, meals, kg waste)
  unit: string;  // e.g. "km", "kWh", "liters", "servings", "kg"
  co2InKg: number; // carbon offset calculation output
  description: string;
  timestamp: string; // ISO String
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: ActivityCategory | 'general';
  type: 'weekly' | 'monthly';
  targetValue: number;
  currentValue: number;
  unit: string;
  pointsValue: number;
  completed: boolean;
  imageUrl?: string;
}

export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  iconName: string; // Lucide icon alias
  unlocked: boolean;
  unlockedAt?: string;
  category: 'points' | 'streak' | 'category' | 'ai';
}

export interface AIRecommendation {
  id: string;
  title: string;
  explanation: string;
  category: ActivityCategory;
  impactLevel: 'High' | 'Medium' | 'Low';
  actionableStep: string;
  co2ReductionEst: number; // in kg CO2 per month
  implemented: boolean;
}

export interface CarbonPrediction {
  nextMonthCo2: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  confidenceScore: number; // 0-100
  summary: string;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  greenScore: number;
  ecoPoints: number;
  rank: number;
  avatarSeed: string; // seed for unique color background avatar
}

export interface WeeklySustainabilityReport {
  weekStarting: string;
  overallPerformance: string;
  totalEmissionsKg: number;
  lastWeekEmissionsKg: number;
  percentageChange: number; // positive is increase, negative is decrease
  breakdown: Record<ActivityCategory, number>;
  insights: string[];
}
