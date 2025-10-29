import { redis } from '@devvit/web/server';
import type { GameState, Law, ActiveEffect } from '../../shared/types/api';
import { REDIS_KEYS, EXPIRATION_TIMES } from '../../shared/constants/redis';
import { GAME_CONFIG, LAW_SELECTION } from '../../shared/config/game';
import { GameUtils, EffectUtils } from '../../shared/utils/game';
import { RealtimeManager } from './realtime';
import { SafeRedisOperations } from '../utils/redisOperations';
import { AppError, ErrorType } from '../utils/errorHandling';

// ===== GAME STATE MANAGEMENT =====

export class GameStateManager {
  // Create and initialize a new game round
  static async initializeNewRound(): Promise<GameState> {
    try {
      const roundId = `round_${Date.now()}`;
      const laws = LAW_SELECTION.getRandomLaws(GAME_CONFIG.LAWS_PER_ROUND);
      const gameState = GameUtils.createInitialGameState(roundId, laws);

      // Store game state in Redis with error handling
      await SafeRedisOperations.set(REDIS_KEYS.GAME_STATE, JSON.stringify(gameState));
      
      // Store current round ID
      await SafeRedisOperations.set(REDIS_KEYS.CURRENT_ROUND, roundId);
      
      // Store laws for this round
      await SafeRedisOperations.set(REDIS_KEYS.ROUND_LAWS(roundId), JSON.stringify(laws));
      
      // Initialize vote counts hash
      const voteCountsKey = REDIS_KEYS.VOTE_COUNTS(roundId);
      const initialVoteCounts: Record<string, string> = {};
      for (const law of laws) {
        initialVoteCounts[law.id] = '0';
      }
      await SafeRedisOperations.hSet(voteCountsKey, initialVoteCounts);
      
      // Set round timer with expiration
      await SafeRedisOperations.set(REDIS_KEYS.ROUND_TIMER(roundId), Date.now().toString(), { ex: EXPIRATION_TIMES.ROUND_DURATION });

      console.log(`Initialized new round: ${roundId} with ${laws.length} laws`);
      return gameState;
    } catch (error) {
      console.error('Failed to initialize new round:', error);
      throw new AppError(
        'Failed to initialize new game round',
        ErrorType.GAME_STATE,
        500,
        true,
        { error: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  // Get current game state
  static async getCurrentGameState(): Promise<GameState | null> {
    try {
      const gameStateJson = await SafeRedisOperations.get(REDIS_KEYS.GAME_STATE);
      if (!gameStateJson) {
        return null;
      }

      let gameState: GameState;
      try {
        gameState = JSON.parse(gameStateJson) as GameState;
      } catch (parseError) {
        console.error('Failed to parse game state JSON:', parseError);
        throw new AppError(
          'Corrupted game state data',
          ErrorType.GAME_STATE,
          500,
          true,
          { parseError: parseError instanceof Error ? parseError.message : String(parseError) }
        );
      }
      
      // Handle migration from old transition states
      if ((gameState as any).phase === 'transition') {
        console.log('Migrating old transition state to new round');
        // Clear the old state and create a new round
        await SafeRedisOperations.del(REDIS_KEYS.GAME_STATE);
        return await this.initializeNewRound();
      }
      
      // Validate game state structure
      if (!GameUtils.isValidGameState(gameState)) {
        console.error('Invalid game state structure found in Redis');
        throw new AppError(
          'Invalid game state structure',
          ErrorType.GAME_STATE,
          500,
          true,
          { gameState }
        );
      }

      // Update time remaining based on round timer
      const updatedGameState = await this.updateTimeRemaining(gameState);
      
      return updatedGameState;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      
      console.error('Error retrieving game state:', error);
      throw new AppError(
        'Failed to retrieve game state',
        ErrorType.GAME_STATE,
        500,
        true,
        { error: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  // Update game state in Redis
  static async updateGameState(gameState: GameState): Promise<void> {
    try {
      // Validate game state before storing
      if (!GameUtils.isValidGameState(gameState)) {
        throw new AppError(
          'Invalid game state structure',
          ErrorType.GAME_STATE,
          500,
          true,
          { gameState }
        );
      }

      await SafeRedisOperations.set(REDIS_KEYS.GAME_STATE, JSON.stringify(gameState));
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      
      console.error('Error updating game state:', error);
      throw new AppError(
        'Failed to update game state',
        ErrorType.GAME_STATE,
        500,
        true,
        { error: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  // Update time remaining based on round timer
  static async updateTimeRemaining(gameState: GameState): Promise<GameState> {
    try {
      const timerKey = REDIS_KEYS.ROUND_TIMER(gameState.roundId);
      const roundStartTime = await SafeRedisOperations.get(timerKey);
      
      if (!roundStartTime) {
        // Timer expired, round should end
        console.log(`Timer expired for round ${gameState.roundId}`);
        return { ...gameState, timeRemaining: 0, phase: 'results' };
      }

      let startTime: number;
      try {
        startTime = parseInt(roundStartTime);
        if (isNaN(startTime)) {
          throw new Error('Invalid timer value');
        }
      } catch (parseError) {
        console.error('Failed to parse round start time:', parseError);
        // Assume timer expired if we can't parse it
        return { ...gameState, timeRemaining: 0, phase: 'results' };
      }

      const elapsed = (Date.now() - startTime) / 1000;
      const timeRemaining = Math.max(0, GAME_CONFIG.ROUND_DURATION_SECONDS - elapsed);

      const updatedGameState = {
        ...gameState,
        timeRemaining: Math.floor(timeRemaining),
        phase: timeRemaining <= 0 ? 'results' as const : gameState.phase
      };

      // Update stored game state if time changed significantly
      if (Math.abs(updatedGameState.timeRemaining - gameState.timeRemaining) >= 1) {
        await this.updateGameState(updatedGameState);
      }

      return updatedGameState;
    } catch (error) {
      console.error('Error updating time remaining:', error);
      // Return original game state if update fails
      return gameState;
    }
  }

  // Get vote counts for current round
  static async getVoteCounts(roundId: string): Promise<Record<string, number>> {
    try {
      const voteCountsKey = REDIS_KEYS.VOTE_COUNTS(roundId);
      const voteCounts = await SafeRedisOperations.hGetAll(voteCountsKey);
      
      // Convert string values to numbers
      const numericVoteCounts: Record<string, number> = {};
      for (const [lawId, count] of Object.entries(voteCounts)) {
        const numericCount = parseInt(count);
        if (isNaN(numericCount)) {
          console.warn(`Invalid vote count for law ${lawId}: ${count}, defaulting to 0`);
          numericVoteCounts[lawId] = 0;
        } else {
          numericVoteCounts[lawId] = numericCount;
        }
      }
      
      return numericVoteCounts;
    } catch (error) {
      console.error('Error retrieving vote counts:', error);
      throw new AppError(
        'Failed to retrieve vote counts',
        ErrorType.GAME_STATE,
        500,
        true,
        { roundId, error: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  // Atomic vote increment using Redis HINCRBY
  static async incrementVote(roundId: string, lawId: string): Promise<number> {
    try {
      const voteCountsKey = REDIS_KEYS.VOTE_COUNTS(roundId);
      const newCount = await SafeRedisOperations.hIncrBy(voteCountsKey, lawId, 1);
      
      if (newCount < 1) {
        console.error(`Vote increment resulted in invalid count: ${newCount}`);
        throw new AppError(
          'Vote increment failed',
          ErrorType.GAME_STATE,
          500,
          true,
          { roundId, lawId, newCount }
        );
      }
      
      return newCount;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      
      console.error('Error incrementing vote:', error);
      throw new AppError(
        'Failed to increment vote count',
        ErrorType.GAME_STATE,
        500,
        true,
        { roundId, lawId, error: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  // Check if user has already voted in this round
  static async hasUserVoted(roundId: string, userId: string): Promise<boolean> {
    try {
      const userVotesKey = REDIS_KEYS.USER_VOTES(roundId);
      const userVote = await SafeRedisOperations.hGet(userVotesKey, userId);
      return userVote !== null;
    } catch (error) {
      console.error('Error checking user vote:', error);
      // Fail safe - assume user hasn't voted to prevent blocking legitimate votes
      return false;
    }
  }

  // Record user vote to prevent duplicates
  static async recordUserVote(roundId: string, userId: string, lawId: string): Promise<void> {
    try {
      const userVotesKey = REDIS_KEYS.USER_VOTES(roundId);
      await SafeRedisOperations.hSet(userVotesKey, { [userId]: lawId });
      
      // Set expiration on user votes hash
      await SafeRedisOperations.expire(userVotesKey, EXPIRATION_TIMES.USER_VOTE_EXPIRY);
    } catch (error) {
      console.error('Error recording user vote:', error);
      throw new AppError(
        'Failed to record user vote',
        ErrorType.GAME_STATE,
        500,
        true,
        { roundId, userId, lawId, error: error instanceof Error ? error.message : String(error) }
      );
    }
  }

  // Get user's vote for current round
  static async getUserVote(roundId: string, userId: string): Promise<string | null> {
    try {
      const userVotesKey = REDIS_KEYS.USER_VOTES(roundId);
      const result = await SafeRedisOperations.hGet(userVotesKey, userId);
      return result || null;
    } catch (error) {
      console.error('Error getting user vote:', error);
      return null;
    }
  }
}

// ===== ACTIVE EFFECT MANAGEMENT =====

export class EffectManager {
  // Set active effect
  static async setActiveEffect(effect: ActiveEffect): Promise<void> {
    try {
      await redis.set(REDIS_KEYS.ACTIVE_EFFECT, JSON.stringify(effect));
      
      // Set expiration based on effect duration
      const expirationSeconds = Math.ceil(effect.duration / 1000);
      await redis.expire(REDIS_KEYS.ACTIVE_EFFECT, expirationSeconds);
      
      console.log(`Applied effect: ${effect.type} for ${expirationSeconds}s`);
    } catch (error) {
      console.error('Error setting active effect:', error);
      throw error;
    }
  }

  // Get current active effect
  static async getActiveEffect(): Promise<ActiveEffect | null> {
    try {
      const effectJson = await redis.get(REDIS_KEYS.ACTIVE_EFFECT);
      if (!effectJson) {
        return null;
      }

      const effect = JSON.parse(effectJson) as ActiveEffect;
      
      // Check if effect is still active
      if (!EffectUtils.isEffectActive(effect)) {
        console.log(`Effect ${effect.type} expired, cleaning up`);
        await this.clearActiveEffect();
        return null;
      }

      return effect;
    } catch (error) {
      console.error('Error retrieving active effect:', error);
      return null;
    }
  }

  // Clear active effect
  static async clearActiveEffect(): Promise<void> {
    try {
      await redis.del(REDIS_KEYS.ACTIVE_EFFECT);
      console.log('Cleared active effect');
    } catch (error) {
      console.error('Error clearing active effect:', error);
    }
  }

  // Apply winning law effect
  static async applyWinningEffect(law: Law): Promise<ActiveEffect> {
    console.log('Applying winning effect for law:', law.id, law.title, law.effect);
    
    try {
      const effect = EffectUtils.createActiveEffect(law);
      
      // Clear any existing effect first
      await this.clearActiveEffect();
      
      // Apply the new effect
      await this.setActiveEffect(effect);
      
      console.log('Effect applied successfully:', effect);
      
      // Broadcast effect update to all clients with retry
      try {
        await RealtimeManager.broadcastEffectUpdate(effect);
        console.log('Effect broadcast successful');
      } catch (broadcastError) {
        console.error('Effect broadcast failed, retrying:', broadcastError);
        // Retry once
        setTimeout(async () => {
          try {
            await RealtimeManager.broadcastEffectUpdate(effect);
            console.log('Effect broadcast retry successful');
          } catch (retryError) {
            console.error('Effect broadcast retry failed:', retryError);
          }
        }, 1000);
      }
      
      return effect;
    } catch (error) {
      console.error('Failed to apply winning effect:', error);
      throw error;
    }
  }

  // Check and clean up expired effects
  static async cleanupExpiredEffects(): Promise<void> {
    try {
      const activeEffect = await this.getActiveEffect();
      if (activeEffect && !EffectUtils.isEffectActive(activeEffect)) {
        await this.clearActiveEffect();
        // Broadcast effect removal to all clients
        await RealtimeManager.broadcastEffectUpdate(null);
      }
    } catch (error) {
      console.error('Error cleaning up expired effects:', error);
    }
  }

  // Extend effect duration (for round transitions)
  static async extendEffectDuration(additionalSeconds: number): Promise<ActiveEffect | null> {
    try {
      const activeEffect = await this.getActiveEffect();
      if (!activeEffect) {
        return null;
      }

      // Create extended effect
      const extendedEffect: ActiveEffect = {
        ...activeEffect,
        duration: activeEffect.duration + (additionalSeconds * 1000)
      };

      await this.setActiveEffect(extendedEffect);
      
      // Broadcast updated effect to all clients
      await RealtimeManager.broadcastEffectUpdate(extendedEffect);
      
      console.log(`Extended effect ${activeEffect.type} by ${additionalSeconds}s`);
      return extendedEffect;
    } catch (error) {
      console.error('Error extending effect duration:', error);
      return null;
    }
  }

  // Preserve effect during round transition
  static async preserveEffectDuringTransition(transitionDurationSeconds: number): Promise<ActiveEffect | null> {
    try {
      const activeEffect = await this.getActiveEffect();
      if (!activeEffect) {
        return null;
      }

      const remainingTime = EffectUtils.getEffectTimeRemaining(activeEffect);
      
      // If effect would expire during transition, extend it
      if (remainingTime < transitionDurationSeconds) {
        const extensionNeeded = transitionDurationSeconds - remainingTime + 5; // Add 5s buffer
        return await this.extendEffectDuration(extensionNeeded);
      }

      return activeEffect;
    } catch (error) {
      console.error('Error preserving effect during transition:', error);
      return null;
    }
  }
}

// ===== ROUND MANAGEMENT =====

export class RoundManager {
  private static readonly RESULTS_PHASE_DURATION = 10; // 10 seconds to show results
  
  // End current round and determine winner
  static async endRound(gameState: GameState): Promise<{ winner: Law | null; effect: ActiveEffect | null }> {
    try {
      // Get final vote counts
      const voteCounts = await GameStateManager.getVoteCounts(gameState.roundId);
      
      // Determine winning law
      const winningLaw = GameUtils.getWinningLaw(gameState.laws, voteCounts);
      
      // ALWAYS apply an effect - either from winner or randomly selected
      let effect: ActiveEffect | null = null;
      let selectedLaw: Law;
      
      if (winningLaw) {
        selectedLaw = winningLaw;
        console.log(`Clear winner found: ${winningLaw.title} with ${voteCounts[winningLaw.id]} votes, applying effect: ${winningLaw.effect.type}`);
      } else {
        // No clear winner - apply effect from the law with the most votes, or random if tied/no votes
        const lawsWithVotes = GameUtils.getWinningLaws(gameState.laws, voteCounts);
        
        if (lawsWithVotes.length > 0) {
          // There are tied winners, pick one randomly
          const randomIndex = Math.floor(Math.random() * lawsWithVotes.length);
          selectedLaw = lawsWithVotes[randomIndex]!;
          console.log(`Tie detected between ${lawsWithVotes.length} laws, randomly selected: ${selectedLaw.title}, applying effect: ${selectedLaw.effect.type}`);
        } else {
          // No votes at all, pick a random law from the round
          const randomIndex = Math.floor(Math.random() * gameState.laws.length);
          selectedLaw = gameState.laws[randomIndex]!;
          console.log(`No votes detected, randomly selected: ${selectedLaw.title}, applying effect: ${selectedLaw.effect.type}`);
        }
      }
      
      // Apply the effect with enhanced error handling
      try {
        effect = await EffectManager.applyWinningEffect(selectedLaw);
        console.log(`Effect ${selectedLaw.effect.type} applied successfully for law: ${selectedLaw.title}`);
      } catch (effectError) {
        console.error(`Failed to apply effect for law ${selectedLaw.title}:`, effectError);
        // Try to apply a simple fallback effect
        try {
          const fallbackEffect = EffectUtils.createActiveEffect({
            ...selectedLaw,
            effect: { type: 'glow', duration: 30, parameters: { color: '#ffff00', intensity: 10, pulse: true } }
          } as Law);
          await EffectManager.setActiveEffect(fallbackEffect);
          effect = fallbackEffect;
          console.log('Applied fallback glow effect');
        } catch (fallbackError) {
          console.error('Even fallback effect failed:', fallbackError);
          effect = null;
        }
      }

      // Update game state to results phase with timer for results display
      const updatedGameState: GameState = {
        ...gameState,
        phase: 'results',
        timeRemaining: this.RESULTS_PHASE_DURATION,
        voteCounts,
        ...(effect && { activeEffect: effect })
      };

      await GameStateManager.updateGameState(updatedGameState);

      // Set timer for results phase
      await redis.set(REDIS_KEYS.ROUND_TIMER(gameState.roundId), Date.now().toString());
      await redis.expire(REDIS_KEYS.ROUND_TIMER(gameState.roundId), this.RESULTS_PHASE_DURATION);

      return { winner: winningLaw, effect };
    } catch (error) {
      console.error('Error ending round:', error);
      throw error;
    }
  }

  // Start new round after transition
  static async startNewRound(previousRound: GameState): Promise<GameState> {
    try {
      // Initialize new round
      const newGameState = await GameStateManager.initializeNewRound();
      
      // Increment round number
      newGameState.roundNumber = previousRound.roundNumber + 1;
      
      // Preserve active effect if still valid
      const activeEffect = await EffectManager.getActiveEffect();
      if (activeEffect && EffectUtils.isEffectActive(activeEffect)) {
        newGameState.activeEffect = activeEffect;
        console.log(`Preserved effect ${activeEffect.type} into new round ${newGameState.roundId}`);
      } else if (activeEffect) {
        // Effect expired, clean it up
        await EffectManager.clearActiveEffect();
        console.log(`Effect ${activeEffect.type} expired, not preserving into new round`);
      }

      await GameStateManager.updateGameState(newGameState);
      
      // Immediately broadcast the new round to ensure synchronization
      await RealtimeManager.broadcastRoundStart(
        newGameState.roundId,
        newGameState.laws.map(law => ({
          id: law.id,
          emoji: law.emoji,
          title: law.title,
          description: law.description,
        })),
        newGameState.timeRemaining
      );
      
      return newGameState;
    } catch (error) {
      console.error('Error starting new round:', error);
      throw error;
    }
  }

  // Transition from results to new round
  static async transitionToNewRound(gameState: GameState): Promise<GameState> {
    try {
      // Clean up the old round data first
      await this.cleanupRoundData(gameState.roundId);
      
      // Create the new round with proper synchronization
      const newGameState = await this.startNewRound(gameState);
      
      // Ensure the timer is properly reset and synchronized
      await SafeRedisOperations.set(REDIS_KEYS.ROUND_TIMER(newGameState.roundId), Date.now().toString(), { ex: EXPIRATION_TIMES.ROUND_DURATION });
      
      console.log(`Transitioned directly to new round: ${newGameState.roundId} with timer reset`);
      return newGameState;
    } catch (error) {
      console.error('Error transitioning to new round:', error);
      throw error;
    }
  }

  // Check if round should transition to next phase
  static async checkRoundTransition(gameState: GameState): Promise<GameState> {
    
    switch (gameState.phase) {
      case 'voting':
        // Check if voting time has expired
        if (GameUtils.shouldEndRound(gameState.timeRemaining)) {
          console.log(`Round ${gameState.roundId} voting phase ended, transitioning to results`);
          const { effect } = await this.endRound(gameState);
          
          return {
            ...gameState,
            phase: 'results',
            timeRemaining: this.RESULTS_PHASE_DURATION,
            ...(effect && { activeEffect: effect })
          };
        }
        break;

      case 'results':
        // Check if results display time has expired
        if (GameUtils.shouldEndRound(gameState.timeRemaining)) {
          console.log(`Round ${gameState.roundId} results phase ended, transitioning to new round`);
          return await this.transitionToNewRound(gameState);
        }
        break;

      default:
        // Handle any invalid phases (like old 'transition' phase)
        if ((gameState as any).phase === 'transition') {
          console.log(`Found orphaned transition phase for round ${gameState.roundId}, starting new round`);
          return await this.startNewRound(gameState);
        }
        // For any other invalid phase, return the current state
        console.warn(`Unknown phase encountered: ${(gameState as any).phase}`);
        break;
    }

    return gameState;
  }

  // Force start new round (for manual triggers)
  static async forceStartNewRound(currentState?: GameState): Promise<GameState> {
    try {
      let newGameState;
      
      if (currentState) {
        // Clean up current round data
        await this.cleanupRoundData(currentState.roundId);
        newGameState = await this.startNewRound(currentState);
      } else {
        // Initialize completely new game
        newGameState = await GameStateManager.initializeNewRound();
      }

      console.log(`Force started new round: ${newGameState.roundId}`);
      return newGameState;
    } catch (error) {
      console.error('Error force starting new round:', error);
      throw error;
    }
  }

  // Clean up round-specific data
  static async cleanupRoundData(roundId: string): Promise<void> {
    try {
      const keysToDelete = [
        REDIS_KEYS.VOTE_COUNTS(roundId),
        REDIS_KEYS.USER_VOTES(roundId),
        REDIS_KEYS.ROUND_TIMER(roundId),
        REDIS_KEYS.ROUND_LAWS(roundId)
      ];

      await Promise.all(keysToDelete.map(key => redis.del(key)));
      console.log(`Cleaned up data for round: ${roundId}`);
    } catch (error) {
      console.error(`Error cleaning up round data for ${roundId}:`, error);
    }
  }

  // Get round phase timing information
  static getRoundPhaseInfo(phase: GameState['phase']): { duration: number; description: string } {
    switch (phase) {
      case 'voting':
        return { duration: GAME_CONFIG.ROUND_DURATION_SECONDS, description: 'Vote on laws' };
      case 'results':
        return { duration: this.RESULTS_PHASE_DURATION, description: 'Viewing results' };
      // Transition phase removed
      default:
        return { duration: 0, description: 'Unknown phase' };
    }
  }
}
