import type { Law } from '../types/api';

// ===== GAME CONFIGURATION =====

export const GAME_CONFIG = {
  // Round settings
  ROUND_DURATION_SECONDS: 60,
  LAWS_PER_ROUND: 4,
  WARNING_THRESHOLD_SECONDS: 10,
  
  // Effect settings
  DEFAULT_EFFECT_DURATION: 60,
  MAX_CONCURRENT_EFFECTS: 1,
  
  // Voting settings
  MAX_VOTES_PER_USER_PER_ROUND: 1,
  MIN_VOTES_TO_WIN: 1,
  
  // UI settings
  MOBILE_BREAKPOINT: 768,
  TOUCH_TARGET_MIN_SIZE: 44,
  
  // Performance settings
  REALTIME_UPDATE_THROTTLE_MS: 100,
  API_RETRY_ATTEMPTS: 3,
  API_TIMEOUT_MS: 5000,
} as const;

// ===== PREDEFINED EFFECTS =====

export const EFFECT_CONFIGS = {
  'ui-flip': {
    type: 'ui-flip' as const,
    duration: 60,
    parameters: { axis: 'horizontal' }
  },
  'dark-mode': {
    type: 'dark-mode' as const,
    duration: 60,
    parameters: { intensity: 0.8 }
  },
  'confetti': {
    type: 'confetti' as const,
    duration: 10,
    intensity: 1,
    parameters: { colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'] }
  },
  'mirror-mode': {
    type: 'mirror-mode' as const,
    duration: 60,
    parameters: { axis: 'vertical' }
  },
  'color-chaos': {
    type: 'color-chaos' as const,
    duration: 60,
    intensity: 0.7,
    parameters: { changeInterval: 2000 }
  }
} as const;

// ===== PREDEFINED LAWS =====

export const PREDEFINED_LAWS: Law[] = [
  {
    id: 'flip-everything',
    emoji: '🔄',
    title: 'The Great Flip Act',
    description: 'Everything must be displayed upside down!',
    effect: EFFECT_CONFIGS['ui-flip']
  },
  {
    id: 'dark-mode-mandate',
    emoji: '🌙',
    title: 'Mandatory Dark Mode Law',
    description: 'The parliament shall be shrouded in darkness!',
    effect: EFFECT_CONFIGS['dark-mode']
  },
  {
    id: 'celebration-protocol',
    emoji: '🎉',
    title: 'Celebration Protocol',
    description: 'Confetti shall rain upon the people!',
    effect: EFFECT_CONFIGS['confetti']
  },
  {
    id: 'mirror-dimension',
    emoji: '🪞',
    title: 'Mirror Dimension Act',
    description: 'Reality shall be reflected backwards!',
    effect: EFFECT_CONFIGS['mirror-mode']
  },
  {
    id: 'rainbow-chaos',
    emoji: '🌈',
    title: 'Rainbow Chaos Decree',
    description: 'Colors shall dance wildly across the screen!',
    effect: EFFECT_CONFIGS['color-chaos']
  },
  {
    id: 'gravity-reversal',
    emoji: '⬆️',
    title: 'Anti-Gravity Law',
    description: 'All elements shall float upward!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { direction: 'up', intensity: 0.5 }
    }
  },
  {
    id: 'emoji-rain',
    emoji: '☔',
    title: 'Emoji Rain Act',
    description: 'Emojis shall fall from the digital sky!',
    effect: {
      type: 'confetti',
      duration: 30,
      intensity: 0.8,
      parameters: { type: 'emoji', emojis: ['🏛️', '⚖️', '🗳️', '👑'] }
    }
  },
  {
    id: 'disco-mode',
    emoji: '🕺',
    title: 'Parliamentary Disco Decree',
    description: 'The parliament floor becomes a dance floor!',
    effect: {
      type: 'color-chaos',
      duration: 45,
      intensity: 1,
      parameters: { pattern: 'disco', speed: 'fast' }
    }
  },
  {
    id: 'tiny-text',
    emoji: '🔍',
    title: 'Microscopic Text Law',
    description: 'All text must be barely readable!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { scale: 0.5, type: 'shrink' }
    }
  },
  {
    id: 'giant-emojis',
    emoji: '🔍',
    title: 'Giant Emoji Act',
    description: 'All emojis shall be ENORMOUS!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { scale: 3, target: 'emojis' }
    }
  }
];

// ===== LAW SELECTION UTILITIES =====

export const LAW_SELECTION = {
  // Get random laws for a round
  getRandomLaws: (count: number = GAME_CONFIG.LAWS_PER_ROUND): Law[] => {
    const shuffled = [...PREDEFINED_LAWS].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  },
  
  // Get laws by category (if we implement categories later)
  getLawsByEffect: (effectType: string): Law[] => {
    return PREDEFINED_LAWS.filter(law => law.effect.type === effectType);
  },
  
  // Validate law structure
  isValidLaw: (law: any): law is Law => {
    return (
      typeof law === 'object' &&
      typeof law.id === 'string' &&
      typeof law.emoji === 'string' &&
      typeof law.title === 'string' &&
      typeof law.description === 'string' &&
      typeof law.effect === 'object' &&
      typeof law.effect.type === 'string' &&
      typeof law.effect.duration === 'number'
    );
  }
} as const;
