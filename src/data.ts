import { ActivityLog, Challenge, AchievementBadge, LeaderboardEntry } from './types';

export const INITIAL_ACTIVITIES: ActivityLog[] = [
  {
    id: 'act-1',
    userId: 'user-default',
    category: 'transportation',
    value: 15,
    unit: 'km',
    co2InKg: 3.1, // ~0.21 kg per km for average petrol car
    description: 'Daily commute by single-passenger petrol vehicle',
    timestamp: new Date(Date.now() - 36 * 3600 * 1000).toISOString(), // 36h ago
  },
  {
    id: 'act-2',
    userId: 'user-default',
    category: 'electricity',
    value: 8,
    unit: 'kWh',
    co2InKg: 3.8, // ~0.47 kg per kWh in electrical grid
    description: 'Daily cooling and appliance electricity consumed at home',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), // 24h ago
  },
  {
    id: 'act-3',
    userId: 'user-default',
    category: 'water',
    value: 120,
    unit: 'liters',
    co2InKg: 0.36, // water pumping footprint
    description: 'Shower and garden maintenance watering logs',
    timestamp: new Date(Date.now() - 16 * 3600 * 1000).toISOString(), // 16h ago
  },
  {
    id: 'act-4',
    userId: 'user-default',
    category: 'food',
    value: 2,
    unit: 'meals',
    co2InKg: 1.2, // plant-based meals have very low CO2 compared to beef (1.2 vs 7.2kg)
    description: 'Enjoyed locally-sourced organic vegetarian menus',
    timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(), // 8h ago
  },
  {
    id: 'act-5',
    userId: 'user-default',
    category: 'waste',
    value: 1.5,
    unit: 'kg',
    co2InKg: 0.75, // landfill methane equivalent
    description: 'Standard household trash garbage bags discarded',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // 2h ago
  }
];

export const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'chal-1',
    title: 'Zero Transit Week',
    description: 'Avoid solitary car trips for 3 days; choose walking, biking, or public routing.',
    category: 'transportation',
    type: 'weekly',
    targetValue: 3,
    currentValue: 1,
    unit: 'days',
    pointsValue: 150,
    completed: false
  },
  {
    id: 'chal-2',
    title: 'Vegetarian Streak',
    description: 'Eat 6 consecutive plant-based meals to bypass livestock methane emissions.',
    category: 'food',
    type: 'weekly',
    targetValue: 6,
    currentValue: 4,
    unit: 'meals',
    pointsValue: 100,
    completed: false
  },
  {
    id: 'chal-3',
    title: 'Off-Grid Appliance hour',
    description: 'Unplug stand-by appliances and maintain high eco-awareness for 5 cumulative hours.',
    category: 'electricity',
    type: 'weekly',
    targetValue: 5,
    currentValue: 5,
    unit: 'hours',
    pointsValue: 120,
    completed: true
  },
  {
    id: 'chal-4',
    title: 'The Great Decarbonizer',
    description: 'Achieve a cumulative individual carbon offset of 50 kg in absolute savings.',
    category: 'general',
    type: 'monthly',
    targetValue: 50,
    currentValue: 34.5,
    unit: 'kg CO₂',
    pointsValue: 400,
    completed: false
  },
  {
    id: 'chal-5',
    title: 'Hydro-Guardian status',
    description: 'Reduce domestic greywater usage by capping showering durations under 5 minutes.',
    category: 'water',
    type: 'monthly',
    targetValue: 10,
    currentValue: 8,
    unit: 'showers',
    pointsValue: 200,
    completed: false
  },
  {
    id: 'chal-6',
    title: 'Zero Waste Warrior',
    description: 'Commit to zero single-use plastic disposal for 15 full days of recycled routines.',
    category: 'waste',
    type: 'monthly',
    targetValue: 15,
    currentValue: 7,
    unit: 'days',
    pointsValue: 350,
    completed: false
  }
];

export const INITIAL_BADGES: AchievementBadge[] = [
  {
    id: 'badge-1',
    name: 'Leaflet Pioneer',
    description: 'Awarded for taking your first carbon tracking audit and initializing your profile.',
    iconName: 'Leaf',
    unlocked: true,
    unlockedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    category: 'points'
  },
  {
    id: 'badge-2',
    name: 'Eco Warrior',
    description: 'Amass over 250 eco points through consecutive tracking logs.',
    iconName: 'Award',
    unlocked: true,
    unlockedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    category: 'points'
  },
  {
    id: 'badge-3',
    name: 'Methane Dodger',
    description: 'Log 5 organic, vegetarian, or zero-waste meals in food tracker.',
    iconName: 'Apple',
    unlocked: false,
    category: 'category'
  },
  {
    id: 'badge-4',
    name: 'Carbon Centurion',
    description: 'Amass over 1,000 total eco points to attain legendary green status.',
    iconName: 'ShieldAlert',
    unlocked: false,
    category: 'points'
  },
  {
    id: 'badge-5',
    name: 'Conserver Champion',
    description: 'Unlock consecutive 5-day sustainability streaks on user dashboard.',
    iconName: 'Zap',
    unlocked: true,
    unlockedAt: new Date().toISOString(),
    category: 'streak'
  },
  {
    id: 'badge-6',
    name: 'AI Climate Scholar',
    description: 'Request real-time personalized AI Recommendations from our server-side engine.',
    iconName: 'Sparkles',
    unlocked: false,
    category: 'ai'
  }
];

export const LEADERBOARD_ENTRIES: LeaderboardEntry[] = [
  {
    userId: 'lead-1',
    displayName: 'Aria Silverwood',
    greenScore: 94,
    ecoPoints: 1250,
    rank: 1,
    avatarSeed: 'aria'
  },
  {
    userId: 'lead-2',
    displayName: 'Liam Greenway',
    greenScore: 89,
    ecoPoints: 980,
    rank: 2,
    avatarSeed: 'liam'
  },
  {
    userId: 'lead-3',
    displayName: 'Mei Carbonzero',
    greenScore: 87,
    ecoPoints: 840,
    rank: 3,
    avatarSeed: 'mei'
  },
  {
    userId: 'user-default', // Highlight current user dynamically
    displayName: 'Kowshikh V',
    greenScore: 78,
    ecoPoints: 340,
    rank: 4,
    avatarSeed: 'k'
  },
  {
    userId: 'lead-5',
    displayName: 'Elena Thorne',
    greenScore: 72,
    ecoPoints: 290,
    rank: 5,
    avatarSeed: 'elena'
  },
  {
    userId: 'lead-6',
    displayName: 'Marcus Solar',
    greenScore: 68,
    ecoPoints: 210,
    rank: 6,
    avatarSeed: 'marcus'
  }
];
