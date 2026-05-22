export type AppScreen = 'LOBBY' | 'GARAGE' | 'UPGRADES' | 'RANKINGS' | 'ACTIVE_RACE' | 'GAME_OVER';

export interface ColorPreset {
  name: string;
  hex: string;
  glowColor: string;
  underglow: string;
}

export interface SpoilerModel {
  id: string;
  name: string;
  cost: number;
  unlocked: boolean;
  handlingBoost: number;
  downforceBoost: number;
}

export interface PartUpgrade {
  id: string;
  name: string;
  description: string;
  currentLevel: number;
  maxLevel: number;
  baseCost: number;
  statMultiplier: number;
  statAffected: 'speed' | 'acceleration' | 'handling' | 'grip' | 'braking';
  iconName: string;
}

export interface CarStats {
  paintPreset: ColorPreset;
  glossIntensity: number; // 0-100
  selectedSpoilerId: string;
  spoilerModels: SpoilerModel[];
  partUpgrades: PartUpgrade[];
}

export interface LeaderboardEntry {
  rank: number;
  userName: string;
  bestTime: string; // MM:SS.ms
  score: number;
  isPlayer?: boolean;
}

export interface PlayerProfile {
  userName: string;
  rankTitle: string; // e.g. "GOLD III", "CARBON I", "PLATINUM II"
  credits: number;
  gems: number;
  level: number;
  xp: number;
  xpNeededForNextLevel: number;
}

export interface RaceTelemetry {
  speedKmh: number;
  currentGear: number;
  durabilityPercentage: number;
  energyPercentage: number;
  nitroPercentage: number;
  isNitroActive: boolean;
  lapNumber: number;
  lapTimes: string[];
  totalScore: number;
  position: number;
  engineTempCelsius: number;
  drsActive: boolean;
  sectorClearedMessage: string;
}

// Global Static Data Configuration
export const COLOR_PRESETS: ColorPreset[] = [
  { name: 'Cyan Dawn', hex: '#00dbe9', glowColor: 'rgba(0, 219, 233, 0.8)', underglow: 'rgba(0, 219, 233, 0.4)' },
  { name: 'Acid Magenta', hex: '#fe00fe', glowColor: 'rgba(254, 0, 254, 0.8)', underglow: 'rgba(254, 0, 254, 0.4)' },
  { name: 'Neon Lime', hex: '#c3f400', glowColor: 'rgba(195, 244, 0, 0.8)', underglow: 'rgba(195, 244, 0, 0.4)' },
  { name: 'Sunset Rose', hex: '#ffb4ab', glowColor: 'rgba(255, 180, 171, 0.8)', underglow: 'rgba(255, 180, 171, 0.4)' },
  { name: 'Carbon Black', hex: '#1b1b1f', glowColor: 'rgba(116, 148, 149, 0.8)', underglow: 'rgba(116, 148, 149, 0.2)' },
  { name: 'Cyber Blue', hex: '#007df4', glowColor: 'rgba(0, 125, 244, 0.8)', underglow: 'rgba(0, 125, 244, 0.4)' },
  { name: 'Noxious Purple', hex: '#ffabf3', glowColor: 'rgba(255, 171, 243, 0.8)', underglow: 'rgba(255, 171, 243, 0.4)' },
  { name: 'Teal Void', hex: '#006970', glowColor: 'rgba(0, 105, 112, 0.8)', underglow: 'rgba(0, 105, 112, 0.4)' },
];

export const INITIAL_SPOILERS: SpoilerModel[] = [
  { id: 'stock', name: 'STOCK WING', cost: 0, unlocked: true, handlingBoost: 0, downforceBoost: 0 },
  { id: 'vortex-gtr', name: 'VORTEX-GTR II', cost: 15000, unlocked: false, handlingBoost: 12, downforceBoost: 15 },
  { id: 'neo-wing', name: 'NEO-WING PRO', cost: 35000, unlocked: false, handlingBoost: 22, downforceBoost: 28 },
  { id: 'shadow-chassis', name: 'SHADOW-TRACKER X', cost: 75000, unlocked: false, handlingBoost: 35, downforceBoost: 40 },
];

export const INITIAL_UPGRADES: PartUpgrade[] = [
  {
    id: 'engine',
    name: 'TITANIUM ENGINE BLOCK',
    description: 'Increases combustion chamber thresholds, pushing peak speed capacity.',
    currentLevel: 1,
    maxLevel: 5,
    baseCost: 8000,
    statMultiplier: 1.15,
    statAffected: 'speed',
    iconName: 'database',
  },
  {
    id: 'turbo',
    name: 'PLASMA ACCELERATOR',
    description: 'Sub-molecular hyper-charger that delivers severe initial torque response.',
    currentLevel: 1,
    maxLevel: 5,
    baseCost: 9500,
    statMultiplier: 1.18,
    statAffected: 'acceleration',
    iconName: 'zap',
  },
  {
    id: 'chassis',
    name: 'GRAVITY DRIFT GRIP',
    description: 'Electromagnetic tyre threads optimizing lateral G-forces and response speed.',
    currentLevel: 1,
    maxLevel: 5,
    baseCost: 7500,
    statMultiplier: 1.12,
    statAffected: 'handling',
    iconName: 'activity',
  },
  {
    id: 'brakes',
    name: 'MAGNETIC ABS PAD',
    description: 'Friction-less inductive brake pads offering reliable stopping in slick conditions.',
    currentLevel: 1,
    maxLevel: 5,
    baseCost: 5000,
    statMultiplier: 1.14,
    statAffected: 'braking',
    iconName: 'rotate-ccw',
  },
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, userName: 'SYNTH_CHASER', bestTime: '01:21.15', score: 261800 },
  { rank: 2, userName: 'CYBER_VIPER', bestTime: '01:23.42', score: 252440 },
  { rank: 3, userName: 'NIGHT_STALKER', bestTime: '01:24.40', score: 248500, isPlayer: true },
  { rank: 4, userName: 'GRID_RUNNER', bestTime: '01:25.08', score: 239100 },
  { rank: 5, userName: 'REZZO_V', bestTime: '01:26.55', score: 228400 },
  { rank: 6, userName: 'VALLEY_GIRL', bestTime: '01:28.12', score: 215400 },
  { rank: 7, userName: 'KRONOS_9', bestTime: '01:31.25', score: 198000 },
  { rank: 8, userName: 'ZENITH_DRIVE', bestTime: '01:34.90', score: 182700 },
  { rank: 9, userName: 'VORTEX_NEO', bestTime: '01:38.20', score: 171500 },
];
