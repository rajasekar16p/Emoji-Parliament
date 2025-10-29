// ===== TYPE EXPORTS =====
export type {
  // Core game types
  Law,
  EffectConfig,
  ActiveEffect,
  GameState,
  Participant,
  
  // API types
  GameStateResponse,
  VoteRequest,
  VoteResponse,
  StartRoundResponse,
  LeaderboardResponse,
  ErrorResponse,
} from './types/api';

export type {
  // Easter Egg types
  EasterEggType,
  TriggerType,
  SpecialLawCategory,
  EasterEggTrigger,
  EasterEggContent,
  EasterEggContentType,
  ContentRarity,
  SpecialLaw,
  Achievement,
  AchievementCategory,
  AchievementType,
  VotingPattern,
  UserStatistic,
  VisualEffect,
  AudioEffect,
  TransformationType,
  UITransformation,
  NotificationStyle,
  EasterEggNotification,
  ActiveEasterEgg,
  EasterEggConfig,
  EasterEggState,
  UserStatistics,
  SessionData,
  TimeCategory,
  Season,
} from './types/easterEggs';

// ===== CONSTANT EXPORTS =====
export {
  REDIS_KEYS,
  DATA_PATTERNS,
  REDIS_OPERATIONS,
  EXPIRATION_TIMES,
} from './constants/redis';

export {
  EASTER_EGG_CONFIG,
  SPECIAL_LAWS,
  ACHIEVEMENTS,
  VISUAL_EFFECTS,
  STORAGE_KEYS,
  DEFAULT_EASTER_EGG_CONFIG,
  ERROR_MESSAGES,
  DEBUG_MESSAGES,
} from './constants/easterEggs';

// ===== CONFIGURATION EXPORTS =====
export {
  GAME_CONFIG,
  EFFECT_CONFIGS,
  PREDEFINED_LAWS,
  LAW_SELECTION,
} from './config/game';

export {
  EasterEggConfigManager,
  EASTER_EGG_TRIGGERS,
  EASTER_EGG_CONTENT,
  TRIGGER_CONTENT_MAPPING,
  validateEasterEggConfig,
  validateTrigger,
  validateContent,
  getTriggerById,
  getContentById,
  getContentForTrigger,
  getTriggersForCategory,
  defaultEasterEggConfig,
} from './config/easterEggs';

// ===== UTILITY EXPORTS =====
export {
  GameUtils,
  EffectUtils,
  VoteUtils,
  TimeUtils,
  ParticipantUtils,
} from './utils/game';
