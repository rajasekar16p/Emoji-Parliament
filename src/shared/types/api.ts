// ===== CORE GAME TYPES =====

export interface Law {
  id: string;
  emoji: string;
  title: string;
  description: string;
  effect: EffectConfig;
}

export interface EffectConfig {
  type: 'ui-flip' | 'dark-mode' | 'confetti' | 'mirror-mode' | 'color-chaos' | 'shake' | 'zoom' | 'blur' | 'rotate' | 'pulse' | 'slide' | 'matrix' | 'pixelate' | 'sepia' | 'glow' | 'wave' | 'sparkle' | 'vintage' | 'neon-glow' | 'fire' | 'snow' | 'bubble' | 'grow' | 'lightning' | 'swirl' | 'typewriter';
  duration: number;
  intensity?: number;
  parameters?: Record<string, any>;
}

export interface ActiveEffect {
  type: string;
  startTime: number;
  duration: number;
  parameters: Record<string, any>;
}

export interface GameState {
  roundId: string;
  laws: Law[];
  voteCounts: Record<string, number>;
  timeRemaining: number;
  activeEffect?: ActiveEffect;
  phase: 'voting' | 'results';
  roundNumber: number;
}

export interface Participant {
  id: string;
  voteCount: number;
  lastActive: number;
}

// ===== API REQUEST/RESPONSE TYPES =====

export interface GameStateResponse {
  currentRound: number;
  laws: Law[];
  voteCounts: Record<string, number>;
  timeRemaining: number;
  activeEffect?: ActiveEffect;
  roundPhase: 'voting' | 'results';
}

export interface VoteRequest {
  lawId: string;
}

export interface VoteResponse {
  success: boolean;
  newVoteCount: number;
  userVote?: string;
}

export interface StartRoundResponse {
  roundId: string;
  laws: Law[];
  duration: number;
}

export interface LeaderboardResponse {
  participants: Participant[];
  totalVotes: number;
  isEnabled: boolean;
}

// ===== ERROR RESPONSE TYPES =====

export interface ErrorResponse {
  status: 'error';
  message: string;
}

// ===== LEGACY API TYPES (for backward compatibility) =====

export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};
