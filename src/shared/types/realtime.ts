import type { GameState, ActiveEffect } from './api';

// ===== REALTIME EVENT TYPES =====

export interface VoteUpdateEvent {
  type: 'vote_update';
  roundId: string;
  lawId: string;
  newVoteCount: number;
  totalVotes: number;
}

export interface RoundTimerEvent {
  type: 'round_timer';
  roundId: string;
  timeRemaining: number;
  phase: 'voting' | 'results' | 'transition';
}

export interface RoundEndEvent {
  type: 'round_end';
  roundId: string;
  winningLawId: string | null;
  finalVoteCounts: Record<string, number>;
  activeEffect?: ActiveEffect;
}

export interface RoundStartEvent {
  type: 'round_start';
  roundId: string;
  laws: Array<{ id: string; emoji: string; title: string; description: string }>;
  duration: number;
}

export interface EffectUpdateEvent {
  type: 'effect_update';
  effect: ActiveEffect | null;
}

export interface GameStateUpdateEvent {
  type: 'game_state_update';
  gameState: Partial<GameState>;
}

export type RealtimeEvent = 
  | VoteUpdateEvent 
  | RoundTimerEvent 
  | RoundEndEvent 
  | RoundStartEvent 
  | EffectUpdateEvent
  | GameStateUpdateEvent;
