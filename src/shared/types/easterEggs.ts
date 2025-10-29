/**
 * Easter Eggs Type Definitions
 * 
 * This file contains all TypeScript interfaces, types, and enums
 * for the Easter Eggs system in Emoji Parliament.
 */

// ============================================================================
// Core Easter Egg Types
// ============================================================================

export type EasterEggType = 
  | 'input'           // User input triggered (Konami, clicks, typing)
  | 'time'            // Time-based triggers
  | 'behavior'        // Behavioral pattern triggers
  | 'random'          // Random/rare content
  | 'seasonal'        // Seasonal transformations
  | 'achievement';    // Achievement unlocks

export type TriggerType =
  | 'konami_code'     // Konami code sequence
  | 'rapid_clicks'    // Rapid clicking pattern
  | 'secret_word'     // Secret word typing
  | 'time_of_day'     // Specific time triggers
  | 'special_date'    // Date-based triggers
  | 'voting_pattern'  // Voting behavior patterns
  | 'milestone'       // Achievement milestones
  | 'random_chance';  // Random probability

export type SpecialLawCategory =
  | 'konami'          // God Mode laws
  | 'overload'        // Parliament Overload
  | 'morning'         // Coffee/breakfast themed
  | 'lunch'           // Food themed
  | 'evening'         // Happy hour themed
  | 'night'           // Night owl themed
  | 'midnight'        // Spooky themed
  | 'seasonal'        // Season-specific
  | 'holiday'         // Holiday-specific
  | 'meme'            // Meme references
  | 'developer'       // Developer tributes
  | 'achievement';    // Achievement rewards

// ============================================================================
// Easter Egg Trigger System
// ============================================================================

export interface EasterEggTrigger {
  id: string;
  type: TriggerType;
  condition: TriggerCondition;
  cooldown?: number;          // Cooldown in milliseconds
  enabled: boolean;
  priority: number;           // Higher priority triggers checked first
  description?: string;       // For debugging/documentation
}

export interface TriggerCondition {
  // Input-based conditions
  keySequence?: string[];     // For Konami code
  clickTarget?: string;       // Element to track clicks on
  clickCount?: number;        // Required number of clicks
  clickTimeWindow?: number;   // Time window for rapid clicks (ms)
  secretWords?: string[];     // Words to detect

  // Time-based conditions
  timeRange?: TimeRange;      // Time of day range
  specificDates?: Date[];     // Specific dates
  seasonalPeriod?: Season;    // Seasonal periods

  // Behavior-based conditions
  votingPattern?: VotingPattern;
  achievementType?: AchievementType;
  statisticThreshold?: StatisticThreshold;

  // Random conditions
  probability?: number;       // 0-1 probability for random triggers
}

export interface TimeRange {
  startHour: number;         // 0-23
  endHour: number;           // 0-23
  category: TimeCategory;
}

export type TimeCategory = 'morning' | 'lunch' | 'evening' | 'night' | 'midnight';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

// ============================================================================
// Easter Egg Content System
// ============================================================================

export interface EasterEggContent {
  id: string;
  type: EasterEggContentType;
  data: EasterEggContentData;
  rarity: ContentRarity;
  duration?: number;          // Duration in milliseconds
  visualEffects?: VisualEffect[];
  audioEffects?: AudioEffect[];
  metadata?: ContentMetadata;
}

export type EasterEggContentType =
  | 'law'                    // Special law injection
  | 'effect'                 // Visual/audio effects
  | 'achievement'            // Achievement unlock
  | 'transformation'         // UI transformation
  | 'notification';          // Special notifications

export type ContentRarity = 'common' | 'rare' | 'legendary';

export interface EasterEggContentData {
  // Law-specific data
  specialLaws?: SpecialLaw[];
  lawCategory?: SpecialLawCategory;

  // Effect-specific data
  effectCombination?: string[];
  transformationType?: TransformationType;

  // Achievement-specific data
  achievementId?: string;
  achievementData?: Achievement;

  // Notification-specific data
  message?: string;
  icon?: string;
  style?: NotificationStyle;
}

// ============================================================================
// Special Laws
// ============================================================================

export interface SpecialLaw {
  id: string;
  title: string;
  description: string;
  emoji: string;
  category: SpecialLawCategory;
  effects: string[];          // Effect IDs to apply
  rarity: ContentRarity;
  metadata?: {
    isEasterEgg: true;
    triggerSource: string;
    unlockCondition?: string;
  };
}

// ============================================================================
// Achievement System
// ============================================================================

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedAt?: Date;
  rarity: ContentRarity;
  rewards?: AchievementReward[];
}

export type AchievementCategory =
  | 'voting'                 // Voting-related achievements
  | 'participation'          // Participation milestones
  | 'discovery'              // Easter Egg discoveries
  | 'collection'             // Collection achievements
  | 'skill'                  // Skill-based achievements
  | 'social'                 // Social achievements
  | 'seasonal';              // Seasonal achievements

export type AchievementType =
  | 'alphabetical_voting'    // Vote alphabetically
  | 'democracy_veteran'      // 100 voting rounds
  | 'effect_collector'       // Experience all effects
  | 'tie_breaker'            // Deciding votes
  | 'easter_egg_hunter'      // Find Easter Eggs
  | 'seasonal_participant'   // Participate in seasons
  | 'meme_lord'              // Interact with meme content
  | 'night_owl'              // Late night participation
  | 'early_bird';            // Early morning participation

export interface AchievementReward {
  type: 'content' | 'unlock' | 'cosmetic';
  data: any;
}

export interface AchievementProgress {
  [achievementId: string]: {
    current: number;
    max: number;
    percentage: number;
    recentProgress?: number;
  };
}

// ============================================================================
// Behavioral Tracking
// ============================================================================

export interface VotingPattern {
  type: 'alphabetical' | 'reverse_alphabetical' | 'emoji_based' | 'random';
  consecutiveRounds: number;
  requiredRounds: number;
}

export interface StatisticThreshold {
  statistic: UserStatistic;
  threshold: number;
  comparison: 'greater_than' | 'less_than' | 'equal_to';
}

export type UserStatistic =
  | 'total_votes'
  | 'rounds_participated'
  | 'effects_experienced'
  | 'deciding_votes'
  | 'consecutive_sessions'
  | 'easter_eggs_found';

// ============================================================================
// Visual and Audio Effects
// ============================================================================

export interface VisualEffect {
  type: VisualEffectType;
  duration: number;
  intensity: number;
  target?: string;            // CSS selector for target element
  properties: EffectProperties;
}

export type VisualEffectType =
  | 'shake'                  // Screen shake
  | 'confetti'               // Confetti explosion
  | 'glow'                   // Glowing effect
  | 'rainbow'                // Rainbow colors
  | 'snow'                   // Falling snow
  | 'leaves'                 // Falling leaves
  | 'petals'                 // Cherry blossom petals
  | 'sparkles'               // Sparkle effects
  | 'pulse'                  // Pulsing animation
  | 'zoom'                   // Zoom effect
  | 'fade'                   // Fade transition
  | 'slide';                 // Slide animation

export interface AudioEffect {
  type: AudioEffectType;
  volume: number;
  duration?: number;
  loop?: boolean;
}

export type AudioEffectType =
  | 'chime'                  // Achievement chime
  | 'fanfare'                // Victory fanfare
  | 'whoosh'                 // Whoosh sound
  | 'pop'                    // Pop sound
  | 'ding'                   // Notification ding
  | 'applause'               // Applause
  | 'drumroll';              // Drumroll

export interface EffectProperties {
  [key: string]: any;        // Flexible properties for different effects
}

// ============================================================================
// Transformations
// ============================================================================

export type TransformationType =
  | 'seasonal_theme'         // Seasonal UI transformation
  | 'color_scheme'           // Color scheme changes
  | 'font_style'             // Font transformations
  | 'layout_modification'    // Layout changes
  | 'particle_system'        // Particle effects
  | 'background_change';     // Background modifications

export interface UITransformation {
  type: TransformationType;
  properties: TransformationProperties;
  duration: number;
  reversible: boolean;
}

export interface TransformationProperties {
  // Color transformations
  colorScheme?: ColorScheme;
  
  // Layout transformations
  layoutChanges?: LayoutChange[];
  
  // Particle systems
  particleConfig?: ParticleConfig;
  
  // Background changes
  backgroundConfig?: BackgroundConfig;
}

export interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}

export interface LayoutChange {
  selector: string;
  properties: { [key: string]: string };
}

export interface ParticleConfig {
  count: number;
  type: 'snow' | 'leaves' | 'petals' | 'sparkles';
  speed: number;
  size: { min: number; max: number };
  opacity: { min: number; max: number };
}

export interface BackgroundConfig {
  type: 'gradient' | 'image' | 'pattern';
  config: any;
}

// ============================================================================
// Notifications
// ============================================================================

export type NotificationStyle =
  | 'achievement'            // Achievement unlock style
  | 'easter_egg'             // Easter Egg discovery style
  | 'seasonal'               // Seasonal notification style
  | 'warning'                // Warning style
  | 'celebration';           // Celebration style

export interface EasterEggNotification {
  id: string;
  type: NotificationStyle;
  title: string;
  message: string;
  icon?: string;
  duration: number;
  actions?: NotificationAction[];
  metadata?: {
    achievementId?: string;
    easterEggId?: string;
    timestamp: Date;
  };
}

export interface NotificationAction {
  label: string;
  action: () => void;
  style?: 'primary' | 'secondary' | 'dismiss';
}

// ============================================================================
// Active Easter Egg State
// ============================================================================

export interface ActiveEasterEgg {
  id: string;
  type: EasterEggType;
  content: EasterEggContent;
  activatedAt: Date;
  expiresAt?: Date;
  source: string;            // What triggered this Easter Egg
  metadata?: {
    userTriggered: boolean;
    triggerData?: any;
  };
}

// ============================================================================
// Configuration and Management
// ============================================================================

export interface EasterEggConfig {
  enabled: boolean;
  categories: {
    [key in EasterEggType]: {
      enabled: boolean;
      probability?: number;
      cooldown?: number;
    };
  };
  debugging: {
    enabled: boolean;
    logActivations: boolean;
    showTriggerHints: boolean;
  };
  performance: {
    maxActiveEasterEggs: number;
    backgroundCheckInterval: number;
    maxStoredAchievements: number;
  };
}

export interface EasterEggState {
  activeEasterEggs: ActiveEasterEgg[];
  achievements: Achievement[];
  userStatistics: UserStatistics;
  lastActivation: { [triggerId: string]: Date };
  sessionData: SessionData;
}

export interface UserStatistics {
  totalVotes: number;
  roundsParticipated: number;
  effectsExperienced: string[];
  decidingVotes: number;
  consecutiveSessions: number;
  easterEggsFound: string[];
  achievementsUnlocked: string[];
  firstPlayDate: Date;
  lastPlayDate: Date;
}

export interface SessionData {
  startTime: Date;
  votingPattern: string[];
  effectsThisSession: string[];
  achievementsThisSession: string[];
  easterEggsThisSession: string[];
}

// ============================================================================
// Content Metadata
// ============================================================================

export interface ContentMetadata {
  createdAt: Date;
  version: string;
  author?: string;
  tags?: string[];
  difficulty?: 'easy' | 'medium' | 'hard';
  seasonalRelevance?: Season[];
  holidayRelevance?: string[];
}

// ============================================================================
// Export all types for easy importing
// ============================================================================

export * from './easterEggs';
