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
  },
  'shake': {
    type: 'shake' as const,
    duration: 30,
    parameters: { intensity: 10, direction: 'both' }
  },
  'zoom': {
    type: 'zoom' as const,
    duration: 45,
    parameters: { scale: 1.5, type: 'in' }
  },
  'blur': {
    type: 'blur' as const,
    duration: 40,
    parameters: { intensity: 5, type: 'gaussian' }
  },
  'rotate': {
    type: 'rotate' as const,
    duration: 60,
    parameters: { angle: 360, direction: 'clockwise' }
  },
  'pulse': {
    type: 'pulse' as const,
    duration: 50,
    parameters: { scale: 1.1, speed: 'normal' }
  },
  'slide': {
    type: 'slide' as const,
    duration: 35,
    parameters: { direction: 'left', distance: 100 }
  },
  'matrix': {
    type: 'matrix' as const,
    duration: 60,
    parameters: { speed: 'normal', color: '#00ff00' }
  },
  'pixelate': {
    type: 'pixelate' as const,
    duration: 45,
    parameters: { pixelSize: 8, intensity: 1 }
  },
  'sepia': {
    type: 'sepia' as const,
    duration: 60,
    parameters: { intensity: 0.8, vintage: true }
  },
  'glow': {
    type: 'glow' as const,
    duration: 50,
    parameters: { color: '#ffff00', intensity: 15, pulse: true }
  },
  'wave': {
    type: 'wave' as const,
    duration: 45,
    parameters: { amplitude: 10, frequency: 2, speed: 'normal' }
  },
  'sparkle': {
    type: 'sparkle' as const,
    duration: 40,
    parameters: { color: '#ffffff', density: 20, size: 4 }
  },
  'vintage': {
    type: 'vintage' as const,
    duration: 60,
    parameters: { grain: true, vignette: true }
  },
  'neon-glow': {
    type: 'neon-glow' as const,
    duration: 50,
    parameters: { colors: ['#ff0080', '#00ff80', '#8000ff'], intensity: 15 }
  },
  'fire': {
    type: 'fire' as const,
    duration: 35,
    parameters: { intensity: 1, colors: ['#ff4500', '#ff6347', '#ffa500'] }
  },
  'snow': {
    type: 'snow' as const,
    duration: 60,
    parameters: { density: 50, size: 'mixed' }
  },
  'bubble': {
    type: 'bubble' as const,
    duration: 45,
    parameters: { density: 15, colors: ['rgba(255,255,255,0.3)', 'rgba(173,216,230,0.3)'] }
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
  
  // New Shake & Movement Laws
  {
    id: 'earthquake-protocol',
    emoji: '🌍',
    title: 'Earthquake Protocol',
    description: 'The parliament shall shake with the power of the earth!',
    effect: EFFECT_CONFIGS['shake']
  },
  {
    id: 'tremor-law',
    emoji: '📳',
    title: 'Tremor Law',
    description: 'Gentle vibrations shall remind us of our mortality!',
    effect: {
      type: 'shake',
      duration: 45,
      parameters: { intensity: 5, direction: 'horizontal', speed: 'slow' }
    }
  },
  {
    id: 'vertical-shake',
    emoji: '⬆️⬇️',
    title: 'Vertical Shake Decree',
    description: 'The parliament shall bounce up and down!',
    effect: {
      type: 'shake',
      duration: 30,
      parameters: { intensity: 15, direction: 'vertical', speed: 'fast' }
    }
  },
  
  // Zoom & Scale Laws
  {
    id: 'magnification-act',
    emoji: '🔍',
    title: 'Magnification Act',
    description: 'Everything shall be enlarged for better visibility!',
    effect: EFFECT_CONFIGS['zoom']
  },
  {
    id: 'shrinking-reality',
    emoji: '🔬',
    title: 'Shrinking Reality Law',
    description: 'The parliament shall become microscopic!',
    effect: {
      type: 'zoom',
      duration: 50,
      parameters: { scale: 0.5, type: 'out', speed: 'slow' }
    }
  },
  {
    id: 'giant-parliament',
    emoji: '🏗️',
    title: 'Giant Parliament Act',
    description: 'We shall grow to enormous proportions!',
    effect: {
      type: 'zoom',
      duration: 40,
      parameters: { scale: 2.5, type: 'in', speed: 'fast' }
    }
  },
  
  // Blur & Focus Laws
  {
    id: 'fog-of-confusion',
    emoji: '🌫️',
    title: 'Fog of Confusion',
    description: 'Reality shall become blurry and uncertain!',
    effect: EFFECT_CONFIGS['blur']
  },
  {
    id: 'motion-blur-law',
    emoji: '💨',
    title: 'Motion Blur Law',
    description: 'Everything shall appear to be moving at high speed!',
    effect: {
      type: 'blur',
      duration: 35,
      parameters: { intensity: 8, type: 'motion' }
    }
  },
  {
    id: 'dream-state',
    emoji: '😴',
    title: 'Dream State Decree',
    description: 'The parliament shall exist in a dreamy haze!',
    effect: {
      type: 'blur',
      duration: 60,
      parameters: { intensity: 3, type: 'gaussian' }
    }
  },
  
  // Rotation Laws
  {
    id: 'spinning-parliament',
    emoji: '🌪️',
    title: 'Spinning Parliament Act',
    description: 'The entire parliament shall rotate continuously!',
    effect: EFFECT_CONFIGS['rotate']
  },
  {
    id: 'counter-clockwise',
    emoji: '↪️',
    title: 'Counter-Clockwise Decree',
    description: 'Time shall flow backwards as we spin!',
    effect: {
      type: 'rotate',
      duration: 50,
      parameters: { angle: 360, direction: 'counterclockwise', speed: 'slow' }
    }
  },
  {
    id: 'dizzy-law',
    emoji: '😵‍💫',
    title: 'Dizzy Law',
    description: 'Rapid spinning shall make everyone dizzy!',
    effect: {
      type: 'rotate',
      duration: 25,
      parameters: { angle: 720, direction: 'clockwise', speed: 'fast' }
    }
  },
  
  // Pulse & Heartbeat Laws
  {
    id: 'heartbeat-parliament',
    emoji: '💓',
    title: 'Heartbeat Parliament',
    description: 'The parliament shall pulse with the rhythm of life!',
    effect: EFFECT_CONFIGS['pulse']
  },
  {
    id: 'emergency-pulse',
    emoji: '🚨',
    title: 'Emergency Pulse Alert',
    description: 'Red pulsing shall indicate urgent parliamentary business!',
    effect: {
      type: 'pulse',
      duration: 40,
      parameters: { scale: 1.3, speed: 'fast', color: '#ff0000' }
    }
  },
  {
    id: 'gentle-breathing',
    emoji: '🫁',
    title: 'Gentle Breathing Law',
    description: 'The parliament shall breathe slowly and peacefully!',
    effect: {
      type: 'pulse',
      duration: 60,
      parameters: { scale: 1.05, speed: 'slow', color: '#87ceeb' }
    }
  },
  
  // Slide & Movement Laws
  {
    id: 'leftward-drift',
    emoji: '⬅️',
    title: 'Leftward Drift Act',
    description: 'All content shall slide to the left!',
    effect: EFFECT_CONFIGS['slide']
  },
  {
    id: 'rightward-march',
    emoji: '➡️',
    title: 'Rightward March',
    description: 'The parliament shall march to the right!',
    effect: {
      type: 'slide',
      duration: 40,
      parameters: { direction: 'right', distance: 150, speed: 'fast' }
    }
  },
  {
    id: 'upward-ascension',
    emoji: '⬆️',
    title: 'Upward Ascension Law',
    description: 'We shall rise to higher planes of existence!',
    effect: {
      type: 'slide',
      duration: 45,
      parameters: { direction: 'up', distance: 80, speed: 'slow' }
    }
  },
  {
    id: 'downward-descent',
    emoji: '⬇️',
    title: 'Downward Descent Decree',
    description: 'The parliament shall sink into the depths!',
    effect: {
      type: 'slide',
      duration: 35,
      parameters: { direction: 'down', distance: 120, speed: 'normal' }
    }
  },
  
  // Matrix & Digital Laws
  {
    id: 'matrix-reality',
    emoji: '💊',
    title: 'Matrix Reality Law',
    description: 'We shall see the code behind reality!',
    effect: EFFECT_CONFIGS['matrix']
  },
  {
    id: 'digital-rain',
    emoji: '🌧️',
    title: 'Digital Rain Act',
    description: 'Binary code shall rain from the digital sky!',
    effect: {
      type: 'matrix',
      duration: 45,
      parameters: { characters: '01', speed: 'fast', color: '#00ffff' }
    }
  },
  {
    id: 'japanese-matrix',
    emoji: '🇯🇵',
    title: 'Japanese Matrix Decree',
    description: 'Ancient Japanese characters shall flow like water!',
    effect: {
      type: 'matrix',
      duration: 55,
      parameters: { characters: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン', speed: 'slow', color: '#ff6b6b' }
    }
  },
  
  // Pixelate & Retro Laws
  {
    id: 'pixel-parliament',
    emoji: '🎮',
    title: 'Pixel Parliament Act',
    description: 'The parliament shall become 8-bit retro!',
    effect: EFFECT_CONFIGS['pixelate']
  },
  {
    id: 'retro-gaming',
    emoji: '👾',
    title: 'Retro Gaming Law',
    description: 'We shall return to the golden age of pixels!',
    effect: {
      type: 'pixelate',
      duration: 50,
      parameters: { pixelSize: 12, intensity: 1.5 }
    }
  },
  {
    id: 'minecraft-mode',
    emoji: '🧱',
    title: 'Minecraft Mode Decree',
    description: 'Everything shall be blocky and pixelated!',
    effect: {
      type: 'pixelate',
      duration: 40,
      parameters: { pixelSize: 16, intensity: 2 }
    }
  },
  
  // Celebration Laws (Unique Confetti Effects)
  {
    id: 'celebration-protocol',
    emoji: '🎉',
    title: 'Celebration Protocol',
    description: 'Colorful confetti shall rain upon the people!',
    effect: {
      type: 'confetti',
      duration: 15,
      intensity: 1,
      parameters: { type: 'shapes', colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'], speed: 'normal' }
    }
  },
  {
    id: 'emoji-rain',
    emoji: '☔',
    title: 'Emoji Rain Act',
    description: 'Parliamentary emojis shall fall from the digital sky!',
    effect: {
      type: 'confetti',
      duration: 25,
      intensity: 0.8,
      parameters: { type: 'emoji', emojis: ['🏛️', '⚖️', '🗳️', '👑', '📜', '🎭'], speed: 'slow' }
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
      duration: 18,
      intensity: 1.2,
      parameters: { type: 'shapes', colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24'], speed: 'fast' }
    }
  },
  {
    id: 'party-time',
    emoji: '🥳',
    title: 'Party Time Law',
    description: 'Party emojis shall celebrate our democracy!',
    effect: {
      type: 'confetti',
      duration: 20,
      intensity: 1.5,
      parameters: { type: 'emoji', emojis: ['🥳', '🎊', '🎈', '🍾', '🎂', '🎁'], speed: 'normal' }
    }
  },
  {
    id: 'golden-shower',
    emoji: '🌟',
    title: 'Golden Shower of Stars',
    description: 'Golden stars shall shower the parliament!',
    effect: {
      type: 'sparkle',
      duration: 45,
      parameters: { color: '#ffd700', density: 30, size: 6 }
    }
  },
  {
    id: 'money-rain',
    emoji: '💰',
    title: 'Money Rain Act',
    description: 'Currency shall fall from the economic heavens!',
    effect: {
      type: 'confetti',
      duration: 22,
      intensity: 1.1,
      parameters: { type: 'emoji', emojis: ['💰', '💵', '💴', '💶', '💷', '🪙'], speed: 'normal' }
    }
  },
  
  // Unique Color & Theme Laws
  {
    id: 'neon-parliament',
    emoji: '💡',
    title: 'Neon Parliament Act',
    description: 'Everything shall glow with neon colors!',
    effect: EFFECT_CONFIGS['neon-glow']
  },
  {
    id: 'sepia-nostalgia',
    emoji: '📸',
    title: 'Sepia Nostalgia Law',
    description: 'The parliament shall look like an old photograph!',
    effect: EFFECT_CONFIGS['sepia']
  },
  {
    id: 'rainbow-text',
    emoji: '🌈',
    title: 'Rainbow Text Mandate',
    description: 'All text shall cycle through rainbow colors!',
    effect: {
      type: 'color-chaos',
      duration: 40,
      intensity: 0.8,
      parameters: { pattern: 'rainbow', changeInterval: 1000 }
    }
  },
  {
    id: 'pastel-dreams',
    emoji: '🌸',
    title: 'Pastel Dreams Law',
    description: 'Soft pastel colors shall soothe the parliament!',
    effect: {
      type: 'color-chaos',
      duration: 60,
      intensity: 0.5,
      parameters: { pattern: 'pastel', changeInterval: 2500 }
    }
  },
  
  // Seasonal & Weather Laws (Unique Effects)
  {
    id: 'winter-wonderland',
    emoji: '❄️',
    title: 'Winter Wonderland Law',
    description: 'Snowflakes shall fall in the digital parliament!',
    effect: EFFECT_CONFIGS['snow']
  },
  {
    id: 'autumn-leaves',
    emoji: '🍂',
    title: 'Autumn Leaves Decree',
    description: 'Colorful leaves shall drift across the screen!',
    effect: {
      type: 'confetti',
      duration: 40,
      intensity: 0.7,
      parameters: { type: 'emoji', emojis: ['🍂', '🍁', '🌰', '🎃'], speed: 'slow' }
    }
  },
  {
    id: 'spring-blossoms',
    emoji: '🌺',
    title: 'Spring Blossoms Act',
    description: 'Cherry blossoms shall bloom across the parliament!',
    effect: {
      type: 'confetti',
      duration: 35,
      intensity: 0.8,
      parameters: { type: 'emoji', emojis: ['🌸', '🌺', '🌼', '🌻'], speed: 'slow' }
    }
  },
  {
    id: 'summer-vibes',
    emoji: '☀️',
    title: 'Summer Vibes Law',
    description: 'Sunny summer elements shall brighten our day!',
    effect: {
      type: 'glow',
      duration: 50,
      parameters: { color: '#ffa500', intensity: 20, pulse: true }
    }
  },
  
  // Food & Fun Laws (Unique Confetti)
  {
    id: 'pizza-party',
    emoji: '🍕',
    title: 'Pizza Party Parliament',
    description: 'Delicious food shall rain from above!',
    effect: {
      type: 'confetti',
      duration: 25,
      intensity: 1.2,
      parameters: { type: 'emoji', emojis: ['🍕', '🍔', '🌭', '🍟'], speed: 'normal' }
    }
  },
  {
    id: 'fruit-salad',
    emoji: '🍎',
    title: 'Fruit Salad Law',
    description: 'Healthy fruits shall promote parliamentary wellness!',
    effect: {
      type: 'confetti',
      duration: 35,
      intensity: 0.9,
      parameters: { type: 'emoji', emojis: ['🍎', '🍌', '🍇', '🍓', '🥝', '🍊'], speed: 'slow' }
    }
  },
  {
    id: 'dessert-storm',
    emoji: '🍰',
    title: 'Dessert Storm Decree',
    description: 'Sweet treats shall satisfy our legislative hunger!',
    effect: {
      type: 'confetti',
      duration: 28,
      intensity: 1.1,
      parameters: { type: 'emoji', emojis: ['🍰', '🧁', '🍪', '🍩', '🍫'], speed: 'normal' }
    }
  },
  
  // Animal Laws (Unique Effects)
  {
    id: 'cat-parliament',
    emoji: '🐱',
    title: 'Cat Parliament Act',
    description: 'Feline representatives shall oversee our democracy!',
    effect: {
      type: 'wave',
      duration: 45,
      parameters: { amplitude: 5, frequency: 1, speed: 'slow' }
    }
  },
  {
    id: 'dog-democracy',
    emoji: '🐶',
    title: 'Dog Democracy Law',
    description: 'Loyal canines shall guide our legislative process!',
    effect: {
      type: 'shake',
      duration: 35,
      parameters: { intensity: 8, direction: 'both', speed: 'fast' }
    }
  },
  {
    id: 'ocean-life',
    emoji: '🐠',
    title: 'Ocean Life Parliament',
    description: 'Sea creatures shall bring wisdom from the depths!',
    effect: EFFECT_CONFIGS['bubble']
  },
  
  // Space & Science Laws (Unique Effects)
  {
    id: 'space-exploration',
    emoji: '🚀',
    title: 'Space Exploration Act',
    description: 'Cosmic elements shall inspire our reach for the stars!',
    effect: {
      type: 'sparkle',
      duration: 60,
      parameters: { color: '#ffffff', density: 25, size: 3 }
    }
  },
  {
    id: 'science-lab',
    emoji: '🧪',
    title: 'Science Lab Parliament',
    description: 'Scientific instruments shall guide our evidence-based decisions!',
    effect: {
      type: 'bubble',
      duration: 50,
      parameters: { density: 20, colors: ['rgba(0,255,0,0.3)', 'rgba(0,255,255,0.3)', 'rgba(255,0,255,0.3)'] }
    }
  },
  
  // Transportation Laws (Unique Confetti)
  {
    id: 'vehicle-parade',
    emoji: '🚗',
    title: 'Vehicle Parade Law',
    description: 'Transportation shall celebrate our mobile democracy!',
    effect: {
      type: 'confetti',
      duration: 35,
      intensity: 1.0,
      parameters: { type: 'emoji', emojis: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️'], speed: 'fast' }
    }
  },
  {
    id: 'aviation-act',
    emoji: '✈️',
    title: 'Aviation Act',
    description: 'Flying vehicles shall soar through our parliament!',
    effect: {
      type: 'confetti',
      duration: 40,
      intensity: 0.7,
      parameters: { type: 'emoji', emojis: ['✈️', '🛩️', '🚁', '🎈', '🪂'], speed: 'normal' }
    }
  },
  
  // Sports & Games Laws (Unique Effects)
  {
    id: 'sports-championship',
    emoji: '⚽',
    title: 'Sports Championship Law',
    description: 'Athletic competition shall energize our democracy!',
    effect: {
      type: 'pulse',
      duration: 40,
      parameters: { scale: 1.2, speed: 'fast', color: '#00ff00' }
    }
  },
  {
    id: 'gaming-parliament',
    emoji: '🎮',
    title: 'Gaming Parliament Act',
    description: 'Video game elements shall level up our legislation!',
    effect: {
      type: 'confetti',
      duration: 35,
      intensity: 1.1,
      parameters: { type: 'emoji', emojis: ['🎮', '🕹️', '👾', '🎯', '🎲'], speed: 'normal' }
    }
  },
  
  // Music & Arts Laws (Unique Confetti)
  {
    id: 'musical-parliament',
    emoji: '🎵',
    title: 'Musical Parliament Law',
    description: 'Musical notes shall harmonize our legislative process!',
    effect: {
      type: 'confetti',
      duration: 45,
      intensity: 0.9,
      parameters: { type: 'emoji', emojis: ['🎵', '🎶', '🎼', '🎤', '🎸', '🥁'], speed: 'slow' }
    }
  },
  {
    id: 'artistic-expression',
    emoji: '🎨',
    title: 'Artistic Expression Act',
    description: 'Creative tools shall paint our democratic canvas!',
    effect: {
      type: 'color-chaos',
      duration: 50,
      intensity: 1.0,
      parameters: { pattern: 'rainbow', changeInterval: 800 }
    }
  },
  
  // Fire & Heat Laws
  {
    id: 'volcanic-parliament',
    emoji: '🌋',
    title: 'Volcanic Parliament Act',
    description: 'The parliament shall burn with fiery passion!',
    effect: EFFECT_CONFIGS['fire']
  },
  {
    id: 'campfire-gathering',
    emoji: '🔥',
    title: 'Campfire Gathering Law',
    description: 'We shall gather around the digital campfire!',
    effect: {
      type: 'fire',
      duration: 40,
      parameters: { intensity: 0.8, colors: ['#ff4500', '#ff6347', '#ffa500', '#ff8c00'] }
    }
  },
  
  // Magic & Fantasy Laws
  {
    id: 'magic-sparkles',
    emoji: '✨',
    title: 'Magic Sparkles Decree',
    description: 'Magical sparkles shall enchant our democracy!',
    effect: {
      type: 'sparkle',
      duration: 50,
      parameters: { color: '#ff69b4', density: 25, size: 5 }
    }
  },
  {
    id: 'wizard-parliament',
    emoji: '🧙‍♂️',
    title: 'Wizard Parliament Act',
    description: 'Ancient magic shall guide our decisions!',
    effect: {
      type: 'glow',
      duration: 60,
      parameters: { color: '#9370db', intensity: 12, pulse: true }
    }
  },
  
  // Weather Laws
  {
    id: 'thunderstorm-law',
    emoji: '⛈️',
    title: 'Thunderstorm Law',
    description: 'Lightning shall illuminate our path!',
    effect: {
      type: 'shake',
      duration: 25,
      parameters: { intensity: 20, direction: 'both', speed: 'fast' }
    }
  },
  {
    id: 'rainbow-bridge',
    emoji: '🌈',
    title: 'Rainbow Bridge Act',
    description: 'A rainbow shall bridge our differences!',
    effect: {
      type: 'color-chaos',
      duration: 45,
      parameters: { pattern: 'rainbow', changeInterval: 500 }
    }
  },
  
  // Vintage & Retro Laws
  {
    id: 'old-film-reel',
    emoji: '🎞️',
    title: 'Old Film Reel Law',
    description: 'The parliament shall look like vintage cinema!',
    effect: EFFECT_CONFIGS['vintage']
  },
  {
    id: 'gramophone-era',
    emoji: '📻',
    title: 'Gramophone Era Decree',
    description: 'We shall return to the golden age of radio!',
    effect: {
      type: 'sepia',
      duration: 55,
      parameters: { intensity: 0.9, vintage: true }
    }
  },
  
  // Underwater Laws
  {
    id: 'underwater-parliament',
    emoji: '🌊',
    title: 'Underwater Parliament Act',
    description: 'We shall deliberate beneath the digital waves!',
    effect: {
      type: 'wave',
      duration: 60,
      parameters: { amplitude: 15, frequency: 3, speed: 'slow' }
    }
  },
  {
    id: 'jellyfish-dance',
    emoji: '🪼',
    title: 'Jellyfish Dance Law',
    description: 'Graceful jellyfish shall float through our session!',
    effect: {
      type: 'pulse',
      duration: 50,
      parameters: { scale: 1.15, speed: 'slow', color: 'rgba(255,192,203,0.3)' }
    }
  },
  
  // Additional Diverse Laws
  {
    id: 'crystal-palace',
    emoji: '💎',
    title: 'Crystal Palace Act',
    description: 'The parliament shall sparkle like precious gems!',
    effect: {
      type: 'sparkle',
      duration: 55,
      parameters: { color: '#00ffff', density: 35, size: 6 }
    }
  },
  {
    id: 'tornado-twist',
    emoji: '🌪️',
    title: 'Tornado Twist Law',
    description: 'A whirlwind shall sweep through our democracy!',
    effect: {
      type: 'rotate',
      duration: 30,
      parameters: { angle: 1080, direction: 'clockwise', speed: 'fast' }
    }
  },
  {
    id: 'lighthouse-beacon',
    emoji: '🗼',
    title: 'Lighthouse Beacon Act',
    description: 'A bright beacon shall guide our legislative ship!',
    effect: {
      type: 'glow',
      duration: 60,
      parameters: { color: '#ffffff', intensity: 25, pulse: true }
    }
  },
  {
    id: 'earthquake-tremor',
    emoji: '🏔️',
    title: 'Mountain Tremor Law',
    description: 'The mountains shall shake with democratic power!',
    effect: {
      type: 'shake',
      duration: 40,
      parameters: { intensity: 12, direction: 'both', speed: 'normal' }
    }
  },
  {
    id: 'aurora-borealis',
    emoji: '🌌',
    title: 'Aurora Borealis Decree',
    description: 'Northern lights shall dance across our parliament!',
    effect: {
      type: 'color-chaos',
      duration: 50,
      intensity: 0.9,
      parameters: { pattern: 'aurora', changeInterval: 1200 }
    }
  },
  {
    id: 'desert-mirage',
    emoji: '🏜️',
    title: 'Desert Mirage Law',
    description: 'Reality shall shimmer like a desert mirage!',
    effect: {
      type: 'wave',
      duration: 45,
      parameters: { amplitude: 8, frequency: 4, speed: 'fast' }
    }
  },
  {
    id: 'frozen-time',
    emoji: '🧊',
    title: 'Frozen Time Act',
    description: 'Time shall freeze like ice crystals!',
    effect: {
      type: 'blur',
      duration: 40,
      parameters: { intensity: 4, type: 'gaussian' }
    }
  },
  {
    id: 'rocket-launch',
    emoji: '🚀',
    title: 'Rocket Launch Protocol',
    description: 'We shall blast off to new legislative heights!',
    effect: {
      type: 'slide',
      duration: 25,
      parameters: { direction: 'up', distance: 200, speed: 'fast' }
    }
  },
  {
    id: 'disco-ball',
    emoji: '🪩',
    title: 'Disco Ball Parliament',
    description: 'Mirror balls shall reflect our democratic spirit!',
    effect: {
      type: 'sparkle',
      duration: 40,
      parameters: { color: '#silver', density: 40, size: 3 }
    }
  },
  {
    id: 'lava-lamp',
    emoji: '🌋',
    title: 'Lava Lamp Lounge',
    description: 'Groovy lava shall flow through our session!',
    effect: {
      type: 'fire',
      duration: 45,
      parameters: { intensity: 1.2, colors: ['#ff4500', '#ff6347', '#ff8c00', '#ffa500'] }
    }
  },
  {
    id: 'soap-bubble-party',
    emoji: '🫧',
    title: 'Soap Bubble Party',
    description: 'Playful bubbles shall float through our debates!',
    effect: {
      type: 'bubble',
      duration: 50,
      parameters: { density: 25, colors: ['rgba(255,255,255,0.4)', 'rgba(173,216,230,0.4)', 'rgba(255,182,193,0.4)'] }
    }
  },
  {
    id: 'time-machine',
    emoji: '⏰',
    title: 'Time Machine Law',
    description: 'We shall travel back to vintage times!',
    effect: {
      type: 'vintage',
      duration: 60,
      parameters: { grain: true, vignette: true }
    }
  },
  {
    id: 'neon-city',
    emoji: '🌃',
    title: 'Neon City Nights',
    description: 'The parliament shall glow like a neon cityscape!',
    effect: {
      type: 'neon-glow',
      duration: 45,
      parameters: { colors: ['#ff0080', '#00ff80', '#8000ff', '#ff8000'], intensity: 20 }
    }
  },
  {
    id: 'microscope-view',
    emoji: '🔬',
    title: 'Microscope View Act',
    description: 'We shall examine democracy under a microscope!',
    effect: {
      type: 'zoom',
      duration: 35,
      parameters: { scale: 3, type: 'in', speed: 'slow' }
    }
  },
  {
    id: 'kaleidoscope',
    emoji: '🔮',
    title: 'Kaleidoscope Parliament',
    description: 'Reality shall fragment into beautiful patterns!',
    effect: {
      type: 'mirror-mode',
      duration: 50,
      parameters: { axis: 'vertical' }
    }
  },
  {
    id: 'starfield',
    emoji: '⭐',
    title: 'Starfield Navigation',
    description: 'Stars shall guide our parliamentary journey!',
    effect: {
      type: 'sparkle',
      duration: 60,
      parameters: { color: '#ffff00', density: 30, size: 2 }
    }
  },
  {
    id: 'prism-light',
    emoji: '🌈',
    title: 'Prism Light Spectrum',
    description: 'Light shall split into all colors of democracy!',
    effect: {
      type: 'color-chaos',
      duration: 35,
      intensity: 1.0,
      parameters: { pattern: 'spectrum', changeInterval: 600 }
    }
  },
  {
    id: 'zen-garden',
    emoji: '🧘',
    title: 'Zen Garden Meditation',
    description: 'Peaceful waves shall calm our legislative minds!',
    effect: {
      type: 'wave',
      duration: 60,
      parameters: { amplitude: 3, frequency: 1, speed: 'slow' }
    }
  },
  {
    id: 'hologram-future',
    emoji: '👻',
    title: 'Hologram Future Law',
    description: 'We shall appear as futuristic holograms!',
    effect: {
      type: 'glow',
      duration: 45,
      parameters: { color: '#00ffff', intensity: 15, pulse: false }
    }
  },
  
  // 20 Additional Diverse Laws with Perfect Effect Matching
  {
    id: 'butterfly-garden',
    emoji: '🦋',
    title: 'Butterfly Garden Act',
    description: 'Colorful butterflies shall flutter through our democracy!',
    effect: {
      type: 'confetti',
      duration: 40,
      intensity: 0.8,
      parameters: { type: 'emoji', emojis: ['🦋', '🌸', '🌺', '🌼', '🌻'], speed: 'slow' }
    }
  },
  {
    id: 'thunderbolt-power',
    emoji: '⚡',
    title: 'Thunderbolt Power Law',
    description: 'Electric energy shall surge through our parliament!',
    effect: {
      type: 'shake',
      duration: 20,
      parameters: { intensity: 25, direction: 'both', speed: 'fast' }
    }
  },
  {
    id: 'crystal-cave',
    emoji: '🔮',
    title: 'Crystal Cave Parliament',
    description: 'Mystical crystals shall illuminate our path!',
    effect: {
      type: 'sparkle',
      duration: 50,
      parameters: { color: '#9370db', density: 30, size: 8 }
    }
  },
  {
    id: 'tornado-alley',
    emoji: '🌪️',
    title: 'Tornado Alley Decree',
    description: 'A powerful tornado shall spin through our session!',
    effect: {
      type: 'rotate',
      duration: 35,
      parameters: { angle: 1440, direction: 'clockwise', speed: 'fast' }
    }
  },
  {
    id: 'northern-lights',
    emoji: '🌌',
    title: 'Northern Lights Display',
    description: 'Aurora borealis shall dance across our digital sky!',
    effect: {
      type: 'color-chaos',
      duration: 55,
      intensity: 0.9,
      parameters: { pattern: 'aurora', changeInterval: 800 }
    }
  },
  {
    id: 'deep-ocean',
    emoji: '🌊',
    title: 'Deep Ocean Depths',
    description: 'We shall dive into the depths of democratic wisdom!',
    effect: {
      type: 'wave',
      duration: 60,
      parameters: { amplitude: 12, frequency: 2, speed: 'slow' }
    }
  },
  {
    id: 'solar-flare',
    emoji: '☀️',
    title: 'Solar Flare Eruption',
    description: 'Intense solar energy shall energize our democracy!',
    effect: {
      type: 'glow',
      duration: 40,
      parameters: { color: '#ffa500', intensity: 30, pulse: true }
    }
  },
  {
    id: 'ice-age',
    emoji: '🧊',
    title: 'Ice Age Parliament',
    description: 'Frozen crystals shall preserve our legislative wisdom!',
    effect: {
      type: 'snow',
      duration: 50,
      parameters: { density: 60, size: 'mixed' }
    }
  },
  {
    id: 'jungle-expedition',
    emoji: '🌿',
    title: 'Jungle Expedition Law',
    description: 'Tropical foliage shall grow through our parliament!',
    effect: {
      type: 'confetti',
      duration: 45,
      intensity: 0.9,
      parameters: { type: 'emoji', emojis: ['🌿', '🍃', '🌱', '🌳', '🦜'], speed: 'normal' }
    }
  },
  {
    id: 'rocket-science',
    emoji: '🚀',
    title: 'Rocket Science Protocol',
    description: 'We shall blast off to new heights of understanding!',
    effect: {
      type: 'slide',
      duration: 30,
      parameters: { direction: 'up', distance: 300, speed: 'fast' }
    }
  },
  {
    id: 'diamond-rain',
    emoji: '💎',
    title: 'Diamond Rain Phenomenon',
    description: 'Precious gems shall shower our noble assembly!',
    effect: {
      type: 'sparkle',
      duration: 45,
      parameters: { color: '#b9f2ff', density: 40, size: 6 }
    }
  },
  {
    id: 'time-warp',
    emoji: '⏰',
    title: 'Time Warp Distortion',
    description: 'Time itself shall bend around our democracy!',
    effect: {
      type: 'blur',
      duration: 50,
      parameters: { intensity: 6, type: 'motion' }
    }
  },
  {
    id: 'disco-fever',
    emoji: '🕺',
    title: 'Disco Fever Night',
    description: 'Groovy disco lights shall illuminate our dance floor!',
    effect: {
      type: 'color-chaos',
      duration: 40,
      intensity: 1.2,
      parameters: { pattern: 'disco', changeInterval: 400 }
    }
  },
  {
    id: 'mountain-peak',
    emoji: '🏔️',
    title: 'Mountain Peak Assembly',
    description: 'We shall reach the summit of democratic achievement!',
    effect: {
      type: 'zoom',
      duration: 45,
      parameters: { scale: 2, type: 'in', speed: 'slow' }
    }
  },
  {
    id: 'cosmic-dust',
    emoji: '✨',
    title: 'Cosmic Dust Cloud',
    description: 'Stardust shall swirl around our cosmic parliament!',
    effect: {
      type: 'sparkle',
      duration: 60,
      parameters: { color: '#ffd700', density: 50, size: 3 }
    }
  },
  {
    id: 'lava-flow',
    emoji: '🌋',
    title: 'Lava Flow Spectacle',
    description: 'Molten lava shall flow with democratic passion!',
    effect: {
      type: 'fire',
      duration: 50,
      parameters: { intensity: 1.5, colors: ['#ff4500', '#ff0000', '#ff6347', '#dc143c'] }
    }
  },
  {
    id: 'bubble-universe',
    emoji: '🫧',
    title: 'Bubble Universe Theory',
    description: 'Reality bubbles shall float through our multiverse parliament!',
    effect: {
      type: 'bubble',
      duration: 55,
      parameters: { density: 30, colors: ['rgba(255,255,255,0.4)', 'rgba(173,216,230,0.4)', 'rgba(255,182,193,0.4)', 'rgba(144,238,144,0.4)'] }
    }
  },
  {
    id: 'retro-arcade',
    emoji: '👾',
    title: 'Retro Arcade Parliament',
    description: 'Pixelated nostalgia shall transport us to the 80s!',
    effect: {
      type: 'pixelate',
      duration: 45,
      parameters: { pixelSize: 16, intensity: 2 }
    }
  },
  {
    id: 'film-noir',
    emoji: '🎬',
    title: 'Film Noir Drama',
    description: 'Black and white cinematography shall tell our story!',
    effect: {
      type: 'sepia',
      duration: 60,
      parameters: { intensity: 1.0, vintage: true }
    }
  },
  {
    id: 'neon-cyberpunk',
    emoji: '🌃',
    title: 'Neon Cyberpunk Future',
    description: 'Cyberpunk aesthetics shall define our digital democracy!',
    effect: {
      type: 'neon-glow',
      duration: 50,
      parameters: { colors: ['#ff0080', '#00ff80', '#8000ff', '#ff8000'], intensity: 25 }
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
      const temp = shuffled[i];
      shuffled[i] = shuffled[j]!;
      shuffled[j] = temp!;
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
