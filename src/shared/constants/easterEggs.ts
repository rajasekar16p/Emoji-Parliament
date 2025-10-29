/**
 * Easter Eggs Constants and Enums
 * 
 * This file contains all constants, enums, and configuration values
 * for the Easter Eggs system.
 */

// ============================================================================
// Easter Egg Configuration Constants
// ============================================================================

export const EASTER_EGG_CONFIG = {
  // Input Detection
  KONAMI_CODE: ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'],
  RAPID_CLICK_COUNT: 10,
  RAPID_CLICK_TIME_WINDOW: 3000, // 3 seconds
  SECRET_WORDS: ['KIRO', 'PARLIAMENT', 'DEMOCRACY', 'EMOJI'],
  INPUT_SEQUENCE_TIMEOUT: 10000, // 10 seconds

  // Time-Based Triggers
  TIME_CATEGORIES: {
    MORNING: { start: 6, end: 10 },
    LUNCH: { start: 12, end: 14 },
    EVENING: { start: 18, end: 20 },
    NIGHT: { start: 22, end: 2 },
    MIDNIGHT: { start: 0, end: 0 }
  },

  // Behavioral Patterns
  ALPHABETICAL_VOTING_ROUNDS: 3,
  DEMOCRACY_VETERAN_THRESHOLD: 100,
  TIE_BREAKER_THRESHOLD: 10,

  // Content Probabilities
  MEME_LAW_PROBABILITY: 0.01, // 1%
  RARE_CONTENT_PROBABILITY: 0.05, // 5%
  LEGENDARY_CONTENT_PROBABILITY: 0.001, // 0.1%

  // Performance Settings
  MAX_ACTIVE_EASTER_EGGS: 5,
  BACKGROUND_CHECK_INTERVAL: 5000, // 5 seconds
  MAX_STORED_ACHIEVEMENTS: 1000,
  ACHIEVEMENT_NOTIFICATION_DURATION: 5000, // 5 seconds

  // Cooldowns (in milliseconds)
  COOLDOWNS: {
    KONAMI_CODE: 30000, // 30 seconds
    RAPID_CLICKS: 60000, // 1 minute
    SECRET_WORD: 120000, // 2 minutes
    TIME_BASED: 300000, // 5 minutes
    BEHAVIORAL: 600000, // 10 minutes
  }
} as const;

// ============================================================================
// Special Law Definitions
// ============================================================================

export const SPECIAL_LAWS = {
  // Konami Code Laws (God Mode)
  KONAMI: [
    {
      id: 'god_mode_1',
      title: 'Divine Intervention Act',
      description: 'All citizens must bow to the almighty Konami Code. Triple effects for everyone!',
      emoji: '⚡',
      effects: ['confetti', 'rainbow', 'shake']
    },
    {
      id: 'god_mode_2',
      title: 'Cheat Code Legitimacy Law',
      description: 'Using cheat codes is now a constitutional right. Everyone gets superpowers!',
      emoji: '🎮',
      effects: ['glow', 'sparkles', 'zoom']
    }
  ],

  // Parliament Overload Laws
  OVERLOAD: [
    {
      id: 'overload_1',
      title: 'Excessive Clicking Regulation',
      description: 'Citizens who click too fast must take a mandatory coffee break.',
      emoji: '☕',
      effects: ['shake', 'confetti']
    },
    {
      id: 'overload_2',
      title: 'Parliament Stress Relief Act',
      description: 'When parliament gets overwhelmed, everyone gets a group hug.',
      emoji: '🤗',
      effects: ['pulse', 'glow']
    }
  ],

  // Time-Based Laws
  MORNING: [
    {
      id: 'morning_1',
      title: 'Mandatory Coffee Law',
      description: 'All citizens must have coffee before making important decisions.',
      emoji: '☕',
      effects: ['steam']
    },
    {
      id: 'morning_2',
      title: 'Early Bird Advantage Act',
      description: 'People who wake up early get extra voting power.',
      emoji: '🐦',
      effects: ['chirp']
    }
  ],

  LUNCH: [
    {
      id: 'lunch_1',
      title: 'Sandwich Supremacy Law',
      description: 'All meetings must be conducted over sandwiches.',
      emoji: '🥪',
      effects: ['crunch']
    },
    {
      id: 'lunch_2',
      title: 'Hangry Prevention Act',
      description: 'No important decisions can be made on an empty stomach.',
      emoji: '🍽️',
      effects: ['rumble']
    }
  ],

  EVENING: [
    {
      id: 'evening_1',
      title: 'Happy Hour Democracy',
      description: 'All votes cast during happy hour count double.',
      emoji: '🍻',
      effects: ['cheers']
    },
    {
      id: 'evening_2',
      title: 'Sunset Reflection Law',
      description: 'Citizens must contemplate their votes while watching the sunset.',
      emoji: '🌅',
      effects: ['golden_glow']
    }
  ],

  NIGHT: [
    {
      id: 'night_1',
      title: 'Night Owl Protection Act',
      description: 'People who stay up late get special consideration for their dedication.',
      emoji: '🦉',
      effects: ['hoot']
    },
    {
      id: 'night_2',
      title: 'Midnight Snack Rights',
      description: 'All citizens have the right to midnight snacks during late sessions.',
      emoji: '🍪',
      effects: ['munch']
    }
  ],

  MIDNIGHT: [
    {
      id: 'midnight_1',
      title: 'Spooky Parliament Session',
      description: 'At the witching hour, all laws become mysteriously more powerful.',
      emoji: '👻',
      effects: ['spooky_glow', 'fade']
    },
    {
      id: 'midnight_2',
      title: 'Vampire Voting Rights',
      description: 'Creatures of the night get enhanced voting privileges.',
      emoji: '🧛',
      effects: ['dark_pulse']
    }
  ],

  // Meme Laws
  MEME: [
    {
      id: 'meme_doge',
      title: 'Much Democracy, Very Vote',
      description: 'Such parliament. Much decision. Very democratic. Wow.',
      emoji: '🐕',
      effects: ['doge_speak']
    },
    {
      id: 'meme_stonks',
      title: 'Democracy Stonks',
      description: 'Voting participation is going to the moon! 📈',
      emoji: '📈',
      effects: ['stonks_arrow']
    },
    {
      id: 'meme_this_is_fine',
      title: 'Everything is Fine Act',
      description: 'Despite the chaos, this parliament session is totally fine.',
      emoji: '🔥',
      effects: ['fine_fire']
    }
  ],

  // Developer Tribute Laws
  DEVELOPER: [
    {
      id: 'dev_kiro',
      title: 'AI Assistant Appreciation Act',
      description: 'KIRO, our beloved AI assistant, deserves recognition for making this possible.',
      emoji: '🤖',
      effects: ['ai_glow', 'binary_rain']
    },
    {
      id: 'dev_devvit',
      title: 'Platform Gratitude Law',
      description: 'Built with love on the Devvit platform. Thank you, Reddit!',
      emoji: '🛠️',
      effects: ['build_sparkles']
    }
  ],

  // Seasonal Laws
  SPRING: [
    {
      id: 'spring_1',
      title: 'Cherry Blossom Democracy',
      description: 'Like cherry blossoms, good decisions bloom in spring.',
      emoji: '🌸',
      effects: ['petals']
    }
  ],

  SUMMER: [
    {
      id: 'summer_1',
      title: 'Beach Parliament Session',
      description: 'All votes must be cast while imagining you\'re at the beach.',
      emoji: '🏖️',
      effects: ['waves']
    }
  ],

  AUTUMN: [
    {
      id: 'autumn_1',
      title: 'Falling Leaves Wisdom',
      description: 'Like autumn leaves, old laws must fall to make room for new ones.',
      emoji: '🍂',
      effects: ['leaves']
    }
  ],

  WINTER: [
    {
      id: 'winter_1',
      title: 'Snowflake Uniqueness Law',
      description: 'Every vote is unique, just like snowflakes.',
      emoji: '❄️',
      effects: ['snow']
    }
  ]
} as const;

// ============================================================================
// Achievement Definitions
// ============================================================================

export const ACHIEVEMENTS = {
  // Voting Achievements
  ALPHABETICAL_VOTER: {
    id: 'alphabetical_voter',
    name: 'Alphabetical Voter',
    description: 'Vote for laws in alphabetical order for 3 consecutive rounds',
    icon: '🔤',
    category: 'voting' as const,
    maxProgress: 3,
    rarity: 'rare' as const
  },

  DEMOCRACY_VETERAN: {
    id: 'democracy_veteran',
    name: 'Democracy Veteran',
    description: 'Participate in 100 voting rounds',
    icon: '🗳️',
    category: 'participation' as const,
    maxProgress: 100,
    rarity: 'common' as const
  },

  TIE_BREAKER: {
    id: 'tie_breaker',
    name: 'Tie Breaker',
    description: 'Cast the deciding vote in 10 close elections',
    icon: '⚖️',
    category: 'skill' as const,
    maxProgress: 10,
    rarity: 'rare' as const
  },

  EFFECT_COLLECTOR: {
    id: 'effect_collector',
    name: 'Effect Collector',
    description: 'Experience all 23 different effects',
    icon: '✨',
    category: 'collection' as const,
    maxProgress: 23,
    rarity: 'legendary' as const
  },

  // Discovery Achievements
  EASTER_EGG_HUNTER: {
    id: 'easter_egg_hunter',
    name: 'Easter Egg Hunter',
    description: 'Discover 10 different Easter Eggs',
    icon: '🥚',
    category: 'discovery' as const,
    maxProgress: 10,
    rarity: 'rare' as const
  },

  KONAMI_MASTER: {
    id: 'konami_master',
    name: 'Konami Master',
    description: 'Successfully enter the Konami Code',
    icon: '🎮',
    category: 'discovery' as const,
    maxProgress: 1,
    rarity: 'legendary' as const
  },

  MEME_LORD: {
    id: 'meme_lord',
    name: 'Meme Lord',
    description: 'Encounter 5 different meme-themed laws',
    icon: '😂',
    category: 'discovery' as const,
    maxProgress: 5,
    rarity: 'rare' as const
  },

  // Time-Based Achievements
  NIGHT_OWL: {
    id: 'night_owl',
    name: 'Night Owl',
    description: 'Vote during late night hours (10 PM - 2 AM) 20 times',
    icon: '🦉',
    category: 'participation' as const,
    maxProgress: 20,
    rarity: 'common' as const
  },

  EARLY_BIRD: {
    id: 'early_bird',
    name: 'Early Bird',
    description: 'Vote during morning hours (6-10 AM) 20 times',
    icon: '🐦',
    category: 'participation' as const,
    maxProgress: 20,
    rarity: 'common' as const
  },

  MIDNIGHT_PARLIAMENT: {
    id: 'midnight_parliament',
    name: 'Midnight Parliament',
    description: 'Participate in a session at exactly midnight',
    icon: '🕛',
    category: 'discovery' as const,
    maxProgress: 1,
    rarity: 'legendary' as const
  },

  // Seasonal Achievements
  SEASONAL_PARTICIPANT: {
    id: 'seasonal_participant',
    name: 'Seasonal Participant',
    description: 'Vote during all four seasons',
    icon: '🌍',
    category: 'seasonal' as const,
    maxProgress: 4,
    rarity: 'rare' as const
  }
} as const;

// ============================================================================
// Visual Effect Configurations
// ============================================================================

export const VISUAL_EFFECTS = {
  CONFETTI: {
    duration: 3000,
    particleCount: 100,
    colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff']
  },

  SHAKE: {
    duration: 1000,
    intensity: 10,
    frequency: 50
  },

  GLOW: {
    duration: 2000,
    color: '#ffd700',
    intensity: 0.8
  },

  RAINBOW: {
    duration: 5000,
    colors: ['#ff0000', '#ff7f00', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#9400d3'],
    speed: 100
  },

  SPARKLES: {
    duration: 4000,
    particleCount: 50,
    size: { min: 2, max: 8 },
    opacity: { min: 0.3, max: 1.0 }
  },

  SNOW: {
    duration: 10000,
    particleCount: 100,
    speed: 2,
    size: { min: 2, max: 6 }
  },

  LEAVES: {
    duration: 8000,
    particleCount: 80,
    colors: ['#ff6b35', '#f7931e', '#ffd700', '#8b4513'],
    speed: 3
  },

  PETALS: {
    duration: 6000,
    particleCount: 60,
    colors: ['#ffb6c1', '#ffc0cb', '#ffffff'],
    speed: 1.5
  }
} as const;

// ============================================================================
// Storage Keys
// ============================================================================

export const STORAGE_KEYS = {
  ACHIEVEMENTS: 'emoji_parliament_achievements',
  USER_STATISTICS: 'emoji_parliament_user_stats',
  EASTER_EGG_STATE: 'emoji_parliament_easter_eggs',
  SESSION_DATA: 'emoji_parliament_session',
  PREFERENCES: 'emoji_parliament_preferences'
} as const;

// ============================================================================
// Default Configuration
// ============================================================================

export const DEFAULT_EASTER_EGG_CONFIG = {
  enabled: true,
  categories: {
    input: { enabled: true, probability: 1.0, cooldown: 30000 },
    time: { enabled: true, probability: 1.0, cooldown: 300000 },
    behavior: { enabled: true, probability: 1.0, cooldown: 600000 },
    random: { enabled: true, probability: 0.05, cooldown: 120000 },
    seasonal: { enabled: true, probability: 1.0, cooldown: 86400000 }, // 24 hours
    achievement: { enabled: true, probability: 1.0, cooldown: 0 }
  },
  debugging: {
    enabled: false,
    logActivations: false,
    showTriggerHints: false
  },
  performance: {
    maxActiveEasterEggs: 5,
    backgroundCheckInterval: 5000,
    maxStoredAchievements: 1000
  }
} as const;

// ============================================================================
// Error Messages
// ============================================================================

export const ERROR_MESSAGES = {
  STORAGE_UNAVAILABLE: 'Local storage is not available for saving achievements',
  INVALID_TRIGGER: 'Invalid Easter Egg trigger configuration',
  CONTENT_LOAD_FAILED: 'Failed to load Easter Egg content',
  ACHIEVEMENT_SAVE_FAILED: 'Failed to save achievement progress',
  EFFECT_APPLICATION_FAILED: 'Failed to apply visual effect',
  TRIGGER_COOLDOWN_ACTIVE: 'Easter Egg trigger is on cooldown'
} as const;

// ============================================================================
// Debug Messages
// ============================================================================

export const DEBUG_MESSAGES = {
  TRIGGER_DETECTED: 'Easter Egg trigger detected',
  CONTENT_ACTIVATED: 'Easter Egg content activated',
  ACHIEVEMENT_UNLOCKED: 'Achievement unlocked',
  COOLDOWN_STARTED: 'Easter Egg cooldown started',
  BACKGROUND_CHECK: 'Background Easter Egg check performed'
} as const;
