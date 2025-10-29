/**
 * Easter Eggs Configuration
 * 
 * This file contains the configuration management system for Easter Eggs,
 * including default settings, validation, and runtime configuration.
 */

import { 
  EasterEggConfig, 
  EasterEggTrigger, 
  EasterEggContent,
  TriggerType,
  EasterEggType,
  SpecialLaw,
  Achievement
} from '../types/easterEggs';
import { 
  DEFAULT_EASTER_EGG_CONFIG, 
  EASTER_EGG_CONFIG,
  SPECIAL_LAWS,
  ACHIEVEMENTS 
} from '../constants/easterEggs';

// ============================================================================
// Configuration Management
// ============================================================================

export class EasterEggConfigManager {
  private config: EasterEggConfig;

  constructor(customConfig?: Partial<EasterEggConfig>) {
    this.config = this.mergeConfig(DEFAULT_EASTER_EGG_CONFIG, customConfig);
  }

  /**
   * Get the current configuration
   */
  getConfig(): EasterEggConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(updates: Partial<EasterEggConfig>): void {
    this.config = this.mergeConfig(this.config, updates);
  }

  /**
   * Check if a specific Easter Egg category is enabled
   */
  isCategoryEnabled(category: EasterEggType): boolean {
    return this.config.enabled && this.config.categories[category].enabled;
  }

  /**
   * Get cooldown for a specific category
   */
  getCategoryCooldown(category: EasterEggType): number {
    return this.config.categories[category].cooldown || 0;
  }

  /**
   * Get probability for a specific category
   */
  getCategoryProbability(category: EasterEggType): number {
    return this.config.categories[category].probability || 1.0;
  }

  /**
   * Merge configuration objects
   */
  private mergeConfig(base: EasterEggConfig, updates?: Partial<EasterEggConfig>): EasterEggConfig {
    if (!updates) return base;

    return {
      ...base,
      ...updates,
      categories: {
        ...base.categories,
        ...(updates.categories || {})
      },
      debugging: {
        ...base.debugging,
        ...(updates.debugging || {})
      },
      performance: {
        ...base.performance,
        ...(updates.performance || {})
      }
    };
  }
}

// ============================================================================
// Trigger Definitions
// ============================================================================

export const EASTER_EGG_TRIGGERS: EasterEggTrigger[] = [
  // Input-based triggers
  {
    id: 'konami_code',
    type: 'konami_code',
    condition: {
      keySequence: [...EASTER_EGG_CONFIG.KONAMI_CODE]
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.KONAMI_CODE,
    enabled: true,
    priority: 10,
    description: 'Classic Konami Code sequence'
  },

  {
    id: 'parliament_rapid_clicks',
    type: 'rapid_clicks',
    condition: {
      clickTarget: '.parliament-emoji',
      clickCount: EASTER_EGG_CONFIG.RAPID_CLICK_COUNT,
      clickTimeWindow: EASTER_EGG_CONFIG.RAPID_CLICK_TIME_WINDOW
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.RAPID_CLICKS,
    enabled: true,
    priority: 8,
    description: 'Rapid clicking on parliament emoji'
  },

  {
    id: 'secret_word_kiro',
    type: 'secret_word',
    condition: {
      secretWords: ['KIRO']
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.SECRET_WORD,
    enabled: true,
    priority: 9,
    description: 'Typing KIRO during voting'
  },

  // Time-based triggers
  {
    id: 'midnight_session',
    type: 'time_of_day',
    condition: {
      timeRange: {
        startHour: 0,
        endHour: 0,
        category: 'midnight'
      }
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.TIME_BASED,
    enabled: true,
    priority: 7,
    description: 'Midnight parliament session'
  },

  {
    id: 'morning_session',
    type: 'time_of_day',
    condition: {
      timeRange: {
        startHour: 6,
        endHour: 10,
        category: 'morning'
      }
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.TIME_BASED,
    enabled: true,
    priority: 5,
    description: 'Morning session (6-10 AM)'
  },

  {
    id: 'lunch_session',
    type: 'time_of_day',
    condition: {
      timeRange: {
        startHour: 12,
        endHour: 14,
        category: 'lunch'
      }
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.TIME_BASED,
    enabled: true,
    priority: 5,
    description: 'Lunch session (12-2 PM)'
  },

  {
    id: 'evening_session',
    type: 'time_of_day',
    condition: {
      timeRange: {
        startHour: 18,
        endHour: 20,
        category: 'evening'
      }
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.TIME_BASED,
    enabled: true,
    priority: 5,
    description: 'Evening session (6-8 PM)'
  },

  {
    id: 'night_session',
    type: 'time_of_day',
    condition: {
      timeRange: {
        startHour: 22,
        endHour: 2,
        category: 'night'
      }
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.TIME_BASED,
    enabled: true,
    priority: 5,
    description: 'Night session (10 PM - 2 AM)'
  },

  // Behavioral triggers
  {
    id: 'alphabetical_voting',
    type: 'milestone',
    condition: {
      votingPattern: {
        type: 'alphabetical',
        consecutiveRounds: 0,
        requiredRounds: 3
      }
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.BEHAVIORAL,
    enabled: true,
    priority: 6,
    description: 'Alphabetical voting pattern'
  },

  {
    id: 'democracy_veteran',
    type: 'milestone',
    condition: {
      statisticThreshold: {
        statistic: 'rounds_participated',
        threshold: 100,
        comparison: 'greater_than'
      }
    },
    cooldown: 0, // One-time achievement
    enabled: true,
    priority: 4,
    description: '100 rounds participated'
  },

  {
    id: 'effect_collector',
    type: 'milestone',
    condition: {
      statisticThreshold: {
        statistic: 'effects_experienced',
        threshold: 23,
        comparison: 'greater_than'
      }
    },
    cooldown: 0, // One-time achievement
    enabled: true,
    priority: 4,
    description: 'All effects experienced'
  },

  {
    id: 'tie_breaker',
    type: 'milestone',
    condition: {
      statisticThreshold: {
        statistic: 'deciding_votes',
        threshold: 10,
        comparison: 'greater_than'
      }
    },
    cooldown: 0, // One-time achievement
    enabled: true,
    priority: 4,
    description: '10 deciding votes cast'
  },

  // Random triggers
  {
    id: 'meme_law_appearance',
    type: 'random_chance',
    condition: {
      probability: EASTER_EGG_CONFIG.MEME_LAW_PROBABILITY
    },
    cooldown: EASTER_EGG_CONFIG.COOLDOWNS.BEHAVIORAL,
    enabled: true,
    priority: 3,
    description: 'Random meme law appearance'
  }
];

// ============================================================================
// Content Definitions
// ============================================================================

export const EASTER_EGG_CONTENT: EasterEggContent[] = [
  // Konami Code Content
  {
    id: 'konami_god_mode',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.KONAMI.map(law => ({
        ...law,
        category: 'konami' as const,
        rarity: 'legendary' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'konami'
    },
    rarity: 'legendary',
    duration: 30000, // 30 seconds
    visualEffects: [
      { type: 'confetti', duration: 3000, intensity: 1.0, properties: {} },
      { type: 'rainbow', duration: 5000, intensity: 0.8, properties: {} },
      { type: 'shake', duration: 1000, intensity: 0.5, properties: {} }
    ]
  },

  // Parliament Overload Content
  {
    id: 'parliament_overload',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.OVERLOAD.map(law => ({
        ...law,
        category: 'overload' as const,
        rarity: 'rare' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'overload'
    },
    rarity: 'rare',
    duration: 15000, // 15 seconds
    visualEffects: [
      { type: 'shake', duration: 2000, intensity: 0.8, properties: {} },
      { type: 'confetti', duration: 2000, intensity: 0.6, properties: {} }
    ]
  },

  // KIRO Secret Word Content
  {
    id: 'kiro_tribute',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.DEVELOPER.filter(law => law.id === 'dev_kiro').map(law => ({
        ...law,
        category: 'developer' as const,
        rarity: 'rare' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'developer'
    },
    rarity: 'rare',
    duration: 20000, // 20 seconds
    visualEffects: [
      { type: 'glow', duration: 3000, intensity: 0.7, properties: { color: '#00ff88' } },
      { type: 'sparkles', duration: 4000, intensity: 0.8, properties: {} }
    ]
  },

  // Time-based Content
  {
    id: 'morning_laws',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.MORNING.map(law => ({
        ...law,
        category: 'morning' as const,
        rarity: 'common' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'morning'
    },
    rarity: 'common',
    duration: 60000 // 1 minute
  },

  {
    id: 'lunch_laws',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.LUNCH.map(law => ({
        ...law,
        category: 'lunch' as const,
        rarity: 'common' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'lunch'
    },
    rarity: 'common',
    duration: 60000 // 1 minute
  },

  {
    id: 'evening_laws',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.EVENING.map(law => ({
        ...law,
        category: 'evening' as const,
        rarity: 'common' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'evening'
    },
    rarity: 'common',
    duration: 60000 // 1 minute
  },

  {
    id: 'night_laws',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.NIGHT.map(law => ({
        ...law,
        category: 'night' as const,
        rarity: 'common' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'night'
    },
    rarity: 'common',
    duration: 60000 // 1 minute
  },

  {
    id: 'midnight_spooky',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.MIDNIGHT.map(law => ({
        ...law,
        category: 'midnight' as const,
        rarity: 'rare' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'midnight'
    },
    rarity: 'rare',
    duration: 120000, // 2 minutes
    visualEffects: [
      { type: 'fade', duration: 5000, intensity: 0.3, properties: { color: '#4a0080' } },
      { type: 'glow', duration: 10000, intensity: 0.5, properties: { color: '#8a2be2' } }
    ]
  },

  // Meme Content
  {
    id: 'meme_laws',
    type: 'law',
    data: {
      specialLaws: SPECIAL_LAWS.MEME.map(law => ({
        ...law,
        category: 'meme' as const,
        rarity: 'rare' as const,
        effects: [...law.effects]
      })) as SpecialLaw[],
      lawCategory: 'meme'
    },
    rarity: 'rare',
    duration: 45000, // 45 seconds
    visualEffects: [
      { type: 'rainbow', duration: 3000, intensity: 0.6, properties: {} },
      { type: 'sparkles', duration: 5000, intensity: 0.7, properties: {} }
    ]
  },

  // Achievement Content
  {
    id: 'alphabetical_achievement',
    type: 'achievement',
    data: {
      achievementId: 'alphabetical_voter',
      achievementData: {
        ...ACHIEVEMENTS.ALPHABETICAL_VOTER,
        progress: 0,
        unlocked: false
      } as Achievement
    },
    rarity: 'rare',
    duration: 5000 // 5 seconds
  },

  {
    id: 'democracy_veteran_achievement',
    type: 'achievement',
    data: {
      achievementId: 'democracy_veteran',
      achievementData: {
        ...ACHIEVEMENTS.DEMOCRACY_VETERAN,
        progress: 0,
        unlocked: false
      } as Achievement
    },
    rarity: 'common',
    duration: 5000 // 5 seconds
  },

  {
    id: 'effect_collector_achievement',
    type: 'achievement',
    data: {
      achievementId: 'effect_collector',
      achievementData: {
        ...ACHIEVEMENTS.EFFECT_COLLECTOR,
        progress: 0,
        unlocked: false
      } as Achievement
    },
    rarity: 'legendary',
    duration: 8000 // 8 seconds
  },

  {
    id: 'tie_breaker_achievement',
    type: 'achievement',
    data: {
      achievementId: 'tie_breaker',
      achievementData: {
        ...ACHIEVEMENTS.TIE_BREAKER,
        progress: 0,
        unlocked: false
      } as Achievement
    },
    rarity: 'rare',
    duration: 5000 // 5 seconds
  }
];

// ============================================================================
// Trigger-Content Mapping
// ============================================================================

export const TRIGGER_CONTENT_MAPPING: Record<string, string[]> = {
  'konami_code': ['konami_god_mode'],
  'parliament_rapid_clicks': ['parliament_overload'],
  'secret_word_kiro': ['kiro_tribute'],
  'midnight_session': ['midnight_spooky'],
  'morning_session': ['morning_laws'],
  'lunch_session': ['lunch_laws'],
  'evening_session': ['evening_laws'],
  'night_session': ['night_laws'],
  'alphabetical_voting': ['alphabetical_achievement'],
  'democracy_veteran': ['democracy_veteran_achievement'],
  'effect_collector': ['effect_collector_achievement'],
  'tie_breaker': ['tie_breaker_achievement'],
  'meme_law_appearance': ['meme_laws']
};

// ============================================================================
// Validation Functions
// ============================================================================

export function validateEasterEggConfig(config: Partial<EasterEggConfig>): string[] {
  const errors: string[] = [];

  if (config.categories) {
    Object.entries(config.categories).forEach(([category, settings]) => {
      if (settings.probability !== undefined && (settings.probability < 0 || settings.probability > 1)) {
        errors.push(`Invalid probability for category ${category}: must be between 0 and 1`);
      }
      if (settings.cooldown !== undefined && settings.cooldown < 0) {
        errors.push(`Invalid cooldown for category ${category}: must be non-negative`);
      }
    });
  }

  if (config.performance) {
    if (config.performance.maxActiveEasterEggs !== undefined && config.performance.maxActiveEasterEggs < 1) {
      errors.push('maxActiveEasterEggs must be at least 1');
    }
    if (config.performance.backgroundCheckInterval !== undefined && config.performance.backgroundCheckInterval < 1000) {
      errors.push('backgroundCheckInterval must be at least 1000ms');
    }
    if (config.performance.maxStoredAchievements !== undefined && config.performance.maxStoredAchievements < 10) {
      errors.push('maxStoredAchievements must be at least 10');
    }
  }

  return errors;
}

export function validateTrigger(trigger: EasterEggTrigger): string[] {
  const errors: string[] = [];

  if (!trigger.id || trigger.id.trim() === '') {
    errors.push('Trigger must have a valid ID');
  }

  if (!trigger.condition) {
    errors.push('Trigger must have a condition');
  }

  if (trigger.cooldown !== undefined && trigger.cooldown < 0) {
    errors.push('Trigger cooldown must be non-negative');
  }

  if (trigger.priority < 0 || trigger.priority > 10) {
    errors.push('Trigger priority must be between 0 and 10');
  }

  return errors;
}

export function validateContent(content: EasterEggContent): string[] {
  const errors: string[] = [];

  if (!content.id || content.id.trim() === '') {
    errors.push('Content must have a valid ID');
  }

  if (!content.data) {
    errors.push('Content must have data');
  }

  if (content.duration !== undefined && content.duration < 0) {
    errors.push('Content duration must be non-negative');
  }

  return errors;
}

// ============================================================================
// Helper Functions
// ============================================================================

export function getTriggerById(id: string): EasterEggTrigger | undefined {
  return EASTER_EGG_TRIGGERS.find(trigger => trigger.id === id);
}

export function getContentById(id: string): EasterEggContent | undefined {
  return EASTER_EGG_CONTENT.find(content => content.id === id);
}

export function getContentForTrigger(triggerId: string): EasterEggContent[] {
  const contentIds = TRIGGER_CONTENT_MAPPING[triggerId] || [];
  return contentIds.map(id => getContentById(id)).filter(Boolean) as EasterEggContent[];
}

export function getTriggersForCategory(category: EasterEggType): EasterEggTrigger[] {
  const categoryTriggerTypes: Record<EasterEggType, TriggerType[]> = {
    input: ['konami_code', 'rapid_clicks', 'secret_word'],
    time: ['time_of_day', 'special_date'],
    behavior: ['milestone'],
    random: ['random_chance'],
    seasonal: ['special_date'],
    achievement: ['milestone']
  };

  const triggerTypes = categoryTriggerTypes[category] || [];
  return EASTER_EGG_TRIGGERS.filter(trigger => triggerTypes.includes(trigger.type));
}

// ============================================================================
// Export default configuration manager instance
// ============================================================================

export const defaultEasterEggConfig = new EasterEggConfigManager();
