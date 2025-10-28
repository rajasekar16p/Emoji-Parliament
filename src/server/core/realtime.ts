import { context } from '@devvit/web/server';
import type { GameState, ActiveEffect } from '../../shared/types/api';
import type { 
  RealtimeEvent, 
  VoteUpdateEvent, 
  RoundEndEvent, 
  RoundStartEvent, 
  GameStateUpdateEvent,
  RoundTimerEvent,
  EffectUpdateEvent 
} from '../../shared/types/realtime';

// ===== REALTIME MANAGER =====

export class RealtimeManager {
  // Broadcast vote update to all connected clients
  static async broadcastVoteUpdate(
    roundId: string,
    lawId: string,
    newVoteCount: number,
    totalVotes: number
  ): Promise<void> {
    try {
      const event: VoteUpdateEvent = {
        type: 'vote_update',
        roundId,
        lawId,
        newVoteCount,
        totalVotes,
      };

      // Check if realtime is available in context
      if (context && 'realtime' in context && context.realtime) {
        await (context as any).realtime.send('game_events', event);
      } else {
        console.warn('Realtime not available in context, skipping broadcast');
      }
    } catch (error) {
      console.error('Error broadcasting vote update:', error);
    }
  }

  // Broadcast round timer update
  static async broadcastTimerUpdate(
    roundId: string,
    timeRemaining: number,
    phase: 'voting' | 'results' | 'transition'
  ): Promise<void> {
    try {
      const event: RoundTimerEvent = {
        type: 'round_timer',
        roundId,
        timeRemaining,
        phase,
      };

      if (context && 'realtime' in context && context.realtime) {
        await (context as any).realtime.send('game_events', event);
      } else {
        console.warn('Realtime not available in context, skipping timer broadcast');
      }
    } catch (error) {
      console.error('Error broadcasting timer update:', error);
    }
  }

  // Broadcast round end
  static async broadcastRoundEnd(
    roundId: string,
    winningLawId: string | null,
    finalVoteCounts: Record<string, number>,
    activeEffect?: ActiveEffect
  ): Promise<void> {
    try {
      const event: RoundEndEvent = {
        type: 'round_end',
        roundId,
        winningLawId,
        finalVoteCounts,
        ...(activeEffect && { activeEffect })
      };

      if (context && 'realtime' in context && context.realtime) {
        await (context as any).realtime.send('game_events', event);
      } else {
        console.warn('Realtime not available in context, skipping round end broadcast');
      }
    } catch (error) {
      console.error('Error broadcasting round end:', error);
    }
  }

  // Broadcast new round start
  static async broadcastRoundStart(
    roundId: string,
    laws: Array<{ id: string; emoji: string; title: string; description: string }>,
    duration: number
  ): Promise<void> {
    try {
      const event: RoundStartEvent = {
        type: 'round_start',
        roundId,
        laws,
        duration,
      };

      if (context && 'realtime' in context && context.realtime) {
        await (context as any).realtime.send('game_events', event);
      } else {
        console.warn('Realtime not available in context, skipping round start broadcast');
      }
    } catch (error) {
      console.error('Error broadcasting round start:', error);
    }
  }

  // Broadcast effect update
  static async broadcastEffectUpdate(effect: ActiveEffect | null): Promise<void> {
    try {
      const event: EffectUpdateEvent = {
        type: 'effect_update',
        effect,
      };

      if (context && 'realtime' in context && context.realtime) {
        await (context as any).realtime.send('game_events', event);
      } else {
        console.warn('Realtime not available in context, skipping effect update broadcast');
      }
    } catch (error) {
      console.error('Error broadcasting effect update:', error);
    }
  }

  // Broadcast general game state update
  static async broadcastGameStateUpdate(gameState: Partial<GameState>): Promise<void> {
    try {
      const event: GameStateUpdateEvent = {
        type: 'game_state_update',
        gameState,
      };

      if (context && 'realtime' in context && context.realtime) {
        await (context as any).realtime.send('game_events', event);
      } else {
        console.warn('Realtime not available in context, skipping game state update broadcast');
      }
    } catch (error) {
      console.error('Error broadcasting game state update:', error);
    }
  }

  // Send error message to specific client (if supported)
  static async sendErrorToClient(error: string): Promise<void> {
    try {
      const event = {
        type: 'error',
        message: error,
        timestamp: Date.now(),
      };

      if (context && 'realtime' in context && context.realtime) {
        await (context as any).realtime.send('game_events', event);
      } else {
        console.warn('Realtime not available in context, skipping error broadcast');
      }
    } catch (err) {
      console.error('Error sending error to client:', err);
    }
  }
}

// ===== REALTIME EVENT HANDLERS =====

export class RealtimeEventHandlers {
  // Handle connection events
  static async onClientConnect(): Promise<void> {
    try {
      console.log('Client connected to realtime');
      // Could send initial game state here if needed
    } catch (error) {
      console.error('Error handling client connect:', error);
    }
  }

  // Handle disconnection events
  static async onClientDisconnect(): Promise<void> {
    try {
      console.log('Client disconnected from realtime');
      // Could clean up client-specific data here if needed
    } catch (error) {
      console.error('Error handling client disconnect:', error);
    }
  }

  // Handle client errors
  static async onClientError(error: any): Promise<void> {
    try {
      console.error('Realtime client error:', error);
      await RealtimeManager.sendErrorToClient('Connection error occurred');
    } catch (err) {
      console.error('Error handling client error:', err);
    }
  }
}

// ===== TIMER SYNCHRONIZATION =====

export class TimerSynchronizer {
  private static timerInterval: NodeJS.Timeout | null = null;
  private static currentRoundId: string | null = null;
  private static currentPhase: 'voting' | 'results' | 'transition' = 'voting';

  // Start timer synchronization for a round
  static startTimerSync(
    roundId: string, 
    durationSeconds: number, 
    phase: 'voting' | 'results' | 'transition' = 'voting'
  ): void {
    // Clear any existing timer
    this.stopTimerSync();

    this.currentRoundId = roundId;
    this.currentPhase = phase;
    const startTime = Date.now();
    const endTime = startTime + (durationSeconds * 1000);

    console.log(`Starting timer sync for round ${roundId}, phase ${phase}, duration ${durationSeconds}s`);

    // Update timer every second
    this.timerInterval = setInterval(async () => {
      try {
        const now = Date.now();
        const timeRemaining = Math.max(0, Math.ceil((endTime - now) / 1000));
        
        // Broadcast timer update
        await RealtimeManager.broadcastTimerUpdate(roundId, timeRemaining, this.currentPhase);
        
        if (timeRemaining <= 0) {
          // Phase ended, stop timer sync (game loop will handle transitions)
          console.log(`Timer sync ended for round ${roundId}, phase ${this.currentPhase}`);
          this.stopTimerSync();
        }
      } catch (error) {
        console.error('Error in timer sync:', error);
      }
    }, 1000);
  }

  // Stop timer synchronization
  static stopTimerSync(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.currentRoundId = null;
    this.currentPhase = 'voting';
  }

  // Get current timer status
  static getTimerStatus(): { 
    isRunning: boolean; 
    roundId: string | null; 
    phase: 'voting' | 'results' | 'transition';
  } {
    return {
      isRunning: this.timerInterval !== null,
      roundId: this.currentRoundId,
      phase: this.currentPhase,
    };
  }

  // Update phase without restarting timer
  static updatePhase(phase: 'voting' | 'results' | 'transition'): void {
    this.currentPhase = phase;
  }
}

// ===== UTILITY FUNCTIONS =====

export const RealtimeUtils = {
  // Calculate total votes from vote counts
  calculateTotalVotes: (voteCounts: Record<string, number>): number => {
    return Object.values(voteCounts).reduce((sum, count) => sum + count, 0);
  },

  // Sanitize game state for client broadcast (remove sensitive data)
  sanitizeGameStateForBroadcast: (gameState: GameState): Partial<GameState> => {
    return {
      roundId: gameState.roundId,
      laws: gameState.laws.map(law => ({
        id: law.id,
        emoji: law.emoji,
        title: law.title,
        description: law.description,
        effect: law.effect,
      })),
      voteCounts: gameState.voteCounts,
      timeRemaining: gameState.timeRemaining,
      ...(gameState.activeEffect && { activeEffect: gameState.activeEffect }),
      phase: gameState.phase,
      roundNumber: gameState.roundNumber,
    };
  },

  // Validate realtime event structure
  isValidRealtimeEvent: (event: any): event is RealtimeEvent => {
    return (
      typeof event === 'object' &&
      typeof event.type === 'string' &&
      ['vote_update', 'round_timer', 'round_end', 'round_start', 'effect_update', 'game_state_update'].includes(event.type)
    );
  },
};
