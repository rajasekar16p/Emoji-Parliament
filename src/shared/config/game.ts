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
  // Visual Effects Laws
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
  
  // Celebration Laws
  {
    id: 'celebration-protocol',
    emoji: '🎉',
    title: 'Celebration Protocol',
    description: 'Confetti shall rain upon the people!',
    effect: EFFECT_CONFIGS['confetti']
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
    id: 'fireworks-law',
    emoji: '🎆',
    title: 'Fireworks Freedom Act',
    description: 'Digital fireworks shall light up the parliament!',
    effect: {
      type: 'confetti',
      duration: 20,
      intensity: 1.2,
      parameters: { type: 'fireworks', colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24'] }
    }
  },
  
  // Gravity & Movement Laws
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
    id: 'sideways-world',
    emoji: '↩️',
    title: 'Sideways Reality Act',
    description: 'The world shall tilt 90 degrees!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { rotation: 90, axis: 'z' }
    }
  },
  {
    id: 'bouncy-parliament',
    emoji: '🏀',
    title: 'Bouncy Parliament Law',
    description: 'Everything shall bounce with joy!',
    effect: {
      type: 'ui-flip',
      duration: 45,
      parameters: { animation: 'bounce', intensity: 0.8 }
    }
  },
  
  // Size & Scale Laws
  {
    id: 'tiny-text',
    emoji: '🔍',
    title: 'Microscopic Text Law',
    description: 'All text must be barely readable!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { scale: 0.5, target: 'text' }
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
  },
  {
    id: 'shrinking-buttons',
    emoji: '🔽',
    title: 'Shrinking Button Decree',
    description: 'All buttons shall become impossibly small!',
    effect: {
      type: 'ui-flip',
      duration: 50,
      parameters: { scale: 0.3, target: 'buttons' }
    }
  },
  
  // Color & Theme Laws
  {
    id: 'neon-parliament',
    emoji: '💡',
    title: 'Neon Parliament Act',
    description: 'Everything shall glow with neon colors!',
    effect: {
      type: 'color-chaos',
      duration: 60,
      intensity: 0.9,
      parameters: { theme: 'neon', glow: true }
    }
  },
  {
    id: 'sepia-nostalgia',
    emoji: '📸',
    title: 'Sepia Nostalgia Law',
    description: 'The parliament shall look like an old photograph!',
    effect: {
      type: 'color-chaos',
      duration: 60,
      intensity: 0.6,
      parameters: { filter: 'sepia', vintage: true }
    }
  },
  {
    id: 'rainbow-text',
    emoji: '🌈',
    title: 'Rainbow Text Mandate',
    description: 'All text shall cycle through rainbow colors!',
    effect: {
      type: 'color-chaos',
      duration: 45,
      intensity: 0.8,
      parameters: { target: 'text', pattern: 'rainbow' }
    }
  },
  
  // Chaos & Fun Laws
  {
    id: 'spinning-madness',
    emoji: '🌪️',
    title: 'Spinning Madness Decree',
    description: 'Everything shall spin uncontrollably!',
    effect: {
      type: 'ui-flip',
      duration: 40,
      parameters: { animation: 'spin', speed: 'fast' }
    }
  },
  {
    id: 'jelly-parliament',
    emoji: '🍮',
    title: 'Jelly Parliament Law',
    description: 'All elements shall wobble like jelly!',
    effect: {
      type: 'ui-flip',
      duration: 50,
      parameters: { animation: 'wobble', elasticity: 0.8 }
    }
  },
  {
    id: 'glitch-reality',
    emoji: '📺',
    title: 'Glitch Reality Act',
    description: 'The parliament shall experience digital glitches!',
    effect: {
      type: 'color-chaos',
      duration: 35,
      intensity: 1,
      parameters: { effect: 'glitch', frequency: 'high' }
    }
  },
  
  // Practical Joke Laws
  {
    id: 'invisible-buttons',
    emoji: '👻',
    title: 'Invisible Button Prank',
    description: 'All buttons shall become transparent!',
    effect: {
      type: 'ui-flip',
      duration: 45,
      parameters: { opacity: 0.1, target: 'buttons' }
    }
  },
  {
    id: 'backwards-text',
    emoji: '↩️',
    title: 'Backwards Text Law',
    description: 'All text shall be written backwards!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { textTransform: 'reverse' }
    }
  },
  {
    id: 'comic-sans-mandate',
    emoji: '📝',
    title: 'Comic Sans Mandate',
    description: 'All text shall use Comic Sans font!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { fontFamily: 'Comic Sans MS', target: 'text' }
    }
  },
  
  // Speed & Time Laws
  {
    id: 'slow-motion',
    emoji: '🐌',
    title: 'Slow Motion Parliament',
    description: 'Everything shall move in slow motion!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { speed: 0.3, animation: 'slow' }
    }
  },
  {
    id: 'hyperspace-mode',
    emoji: '⚡',
    title: 'Hyperspace Mode Act',
    description: 'Everything shall move at lightning speed!',
    effect: {
      type: 'ui-flip',
      duration: 30,
      parameters: { speed: 3, animation: 'fast' }
    }
  },
  
  // Seasonal & Themed Laws
  {
    id: 'winter-wonderland',
    emoji: '❄️',
    title: 'Winter Wonderland Law',
    description: 'Snow shall fall in the digital parliament!',
    effect: {
      type: 'confetti',
      duration: 60,
      intensity: 0.6,
      parameters: { type: 'snow', color: 'white' }
    }
  },
  {
    id: 'autumn-leaves',
    emoji: '🍂',
    title: 'Autumn Leaves Decree',
    description: 'Colorful leaves shall drift across the screen!',
    effect: {
      type: 'confetti',
      duration: 50,
      intensity: 0.7,
      parameters: { type: 'leaves', colors: ['#ff6b35', '#f7931e', '#ffd23f'] }
    }
  },
  {
    id: 'space-theme',
    emoji: '🚀',
    title: 'Space Parliament Act',
    description: 'The parliament shall float in space!',
    effect: {
      type: 'color-chaos',
      duration: 60,
      intensity: 0.8,
      parameters: { theme: 'space', stars: true }
    }
  },
  
  // Interactive Laws
  {
    id: 'hover-chaos',
    emoji: '👆',
    title: 'Hover Chaos Law',
    description: 'Elements shall react wildly to mouse hover!',
    effect: {
      type: 'ui-flip',
      duration: 60,
      parameters: { interaction: 'hover', intensity: 1.2 }
    }
  },
  {
    id: 'click-explosion',
    emoji: '💥',
    title: 'Click Explosion Decree',
    description: 'Every click shall cause a small explosion!',
    effect: {
      type: 'confetti',
      duration: 60,
      intensity: 0.5,
      parameters: { trigger: 'click', type: 'explosion' }
    }
  }
];

// ===== LAW SELECTION UTILITIES =====

// Track recently used laws to avoid repetition
let recentlyUsedLaws: string[] = [];
const MAX_RECENT_LAWS = Math.min(12, Math.floor(PREDEFINED_LAWS.length * 0.4)); // Track 40% of laws or 12, whichever is smaller

export const LAW_SELECTION = {
  // Get random laws for a round with anti-repetition logic
  getRandomLaws: (count: number = GAME_CONFIG.LAWS_PER_ROUND): Law[] => {
    // Filter out recently used laws
    const availableLaws = PREDEFINED_LAWS.filter(law => !recentlyUsedLaws.includes(law.id));
    
    // If we don't have enough available laws, reset the recent list partially
    if (availableLaws.length < count) {
      // Keep only the most recent half of the recently used laws
      recentlyUsedLaws = recentlyUsedLaws.slice(-Math.floor(MAX_RECENT_LAWS / 2));
      const refreshedAvailable = PREDEFINED_LAWS.filter(law => !recentlyUsedLaws.includes(law.id));
      
      // Use Fisher-Yates shuffle for better randomization
      const shuffled = LAW_SELECTION.fisherYatesShuffle([...refreshedAvailable]);
      const selected = shuffled.slice(0, count);
      
      // Update recently used laws
      recentlyUsedLaws.push(...selected.map(law => law.id));
      if (recentlyUsedLaws.length > MAX_RECENT_LAWS) {
        recentlyUsedLaws = recentlyUsedLaws.slice(-MAX_RECENT_LAWS);
      }
      
      return selected;
    }
    
    // Use Fisher-Yates shuffle for better randomization
    const shuffled = LAW_SELECTION.fisherYatesShuffle([...availableLaws]);
    const selected = shuffled.slice(0, count);
    
    // Update recently used laws
    recentlyUsedLaws.push(...selected.map(law => law.id));
    if (recentlyUsedLaws.length > MAX_RECENT_LAWS) {
      recentlyUsedLaws = recentlyUsedLaws.slice(-MAX_RECENT_LAWS);
    }
    
    return selected;
  },
  
  // Fisher-Yates shuffle algorithm for better randomization
  fisherYatesShuffle: <T>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },
  
  // Get laws by category
  getLawsByEffect: (effectType: string): Law[] => {
    return PREDEFINED_LAWS.filter(law => law.effect.type === effectType);
  },
  
  // Get laws by theme/category
  getLawsByTheme: (theme: 'visual' | 'celebration' | 'chaos' | 'practical' | 'seasonal'): Law[] => {
    const themeMap: Record<string, string[]> = {
      visual: ['flip-everything', 'dark-mode-mandate', 'mirror-dimension', 'rainbow-chaos', 'neon-parliament'],
      celebration: ['celebration-protocol', 'emoji-rain', 'disco-mode', 'fireworks-law'],
      chaos: ['spinning-madness', 'jelly-parliament', 'glitch-reality', 'hover-chaos'],
      practical: ['invisible-buttons', 'backwards-text', 'comic-sans-mandate', 'tiny-text'],
      seasonal: ['winter-wonderland', 'autumn-leaves', 'space-theme']
    };
    
    const themeIds = themeMap[theme] || [];
    return PREDEFINED_LAWS.filter(law => themeIds.includes(law.id));
  },
  
  // Reset recently used laws (for testing or admin purposes)
  resetRecentLaws: (): void => {
    recentlyUsedLaws = [];
  },
  
  // Get recently used laws (for debugging)
  getRecentLaws: (): string[] => {
    return [...recentlyUsedLaws];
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
