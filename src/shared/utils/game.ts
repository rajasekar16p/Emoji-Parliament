import type { GameState, Law, ActiveEffect, Participant } from '../types/api';
import { GAME_CONFIG } from '../config/game';

// ===== GAME STATE UTILITIES =====

export const GameUtils = {
  // Create initial game state
  createInitialGameState: (roundId: string, laws: Law[]): GameState => {
    return {
      roundId,
      laws,
      voteCounts: laws.reduce((acc, law) => ({ ...acc, [law.id]: 0 }), {}),
      timeRemaining: GAME_CONFIG.ROUND_DURATION_SECONDS,
      phase: 'voting',
      roundNumber: 1,
    };
  },

  // Determine winning law from vote counts
  getWinningLaw: (laws: Law[], voteCounts: Record<string, number>): Law | null => {
    if (laws.length === 0) return null;
    
    let maxVotes = 0;
    let winningLaw: Law | null = null;
    let tieCount = 0;
    
    // Find the maximum vote count
    for (const law of laws) {
      const votes = voteCounts[law.id] || 0;
      if (votes > maxVotes) {
        maxVotes = votes;
        winningLaw = law;
        tieCount = 1;
      } else if (votes === maxVotes && votes > 0) {
        tieCount++;
      }
    }
    
    // Return null if no votes or if there's a tie
    if (maxVotes < GAME_CONFIG.MIN_VOTES_TO_WIN || tieCount > 1) {
      return null;
    }
    
    return winningLaw;
  },

  // Get all laws that are tied for the highest vote count
  getWinningLaws: (laws: Law[], voteCounts: Record<string, number>): Law[] => {
    if (laws.length === 0) return [];
    
    // Get all vote counts
    const voteCounts_array = laws.map(law => voteCounts[law.id] || 0);
    const maxVotes = Math.max(...voteCounts_array);
    
    // If no votes or max votes is less than minimum, return empty array
    if (maxVotes < GAME_CONFIG.MIN_VOTES_TO_WIN) {
      return [];
    }
    
    // Only return laws that have the maximum vote count AND that count is > 0
    return laws.filter(law => {
      const votes = voteCounts[law.id] || 0;
      return votes === maxVotes && votes > 0;
    });
  },

  // Check if a specific law is winning (handles ties correctly)
  isLawWinning: (law: Law, laws: Law[], voteCounts: Record<string, number>): boolean => {
    const winningLaws = GameUtils.getWinningLaws(laws, voteCounts);
    return winningLaws.some(winningLaw => winningLaw.id === law.id);
  },

  // Check if round should end
  shouldEndRound: (timeRemaining: number): boolean => {
    return timeRemaining <= 0;
  },

  // Check if in warning period
  isInWarningPeriod: (timeRemaining: number): boolean => {
    return timeRemaining <= GAME_CONFIG.WARNING_THRESHOLD_SECONDS && timeRemaining > 0;
  },

  // Calculate total votes in round
  getTotalVotes: (voteCounts: Record<string, number>): number => {
    return Object.values(voteCounts).reduce((sum, count) => sum + count, 0);
  },

  // Validate game state structure
  isValidGameState: (state: any): state is GameState => {
    return (
      typeof state === 'object' &&
      typeof state.roundId === 'string' &&
      Array.isArray(state.laws) &&
      typeof state.voteCounts === 'object' &&
      typeof state.timeRemaining === 'number' &&
      ['voting', 'results'].includes(state.phase) &&
      typeof state.roundNumber === 'number'
    );
  }
};

// ===== EFFECT UTILITIES =====

export const EffectUtils = {
  // Create active effect from law
  createActiveEffect: (law: Law, startTime: number = Date.now()): ActiveEffect => {
    return {
      type: law.effect.type,
      startTime,
      duration: law.effect.duration * 1000, // Convert to milliseconds
      parameters: law.effect.parameters || {},
    };
  },

  // Check if effect is still active
  isEffectActive: (effect: ActiveEffect, currentTime: number = Date.now()): boolean => {
    return currentTime < effect.startTime + effect.duration;
  },

  // Get remaining effect time in seconds
  getEffectTimeRemaining: (effect: ActiveEffect, currentTime: number = Date.now()): number => {
    const remaining = (effect.startTime + effect.duration - currentTime) / 1000;
    return Math.max(0, remaining);
  },

  // Clean up expired effects
  cleanupExpiredEffects: (effects: ActiveEffect[], currentTime: number = Date.now()): ActiveEffect[] => {
    return effects.filter(effect => EffectUtils.isEffectActive(effect, currentTime));
  }
};

// ===== VOTE UTILITIES =====

export const VoteUtils = {
  // Validate vote request
  isValidVote: (lawId: string, availableLaws: Law[]): boolean => {
    return availableLaws.some(law => law.id === lawId);
  },

  // Check if user can vote (hasn't voted in this round)
  canUserVote: (userId: string, userVotes: Record<string, string>): boolean => {
    return !(userId in userVotes);
  },

  // Get user's current vote in round
  getUserVote: (userId: string, userVotes: Record<string, string>): string | null => {
    return userVotes[userId] || null;
  }
};

// ===== TIME UTILITIES =====

export const TimeUtils = {
  // Format time remaining for display
  formatTimeRemaining: (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  },

  // Get progress percentage for timer
  getTimerProgress: (timeRemaining: number, totalTime: number = GAME_CONFIG.ROUND_DURATION_SECONDS): number => {
    return Math.max(0, Math.min(1, (totalTime - timeRemaining) / totalTime));
  },

  // Check if time is in warning period
  isWarningTime: (timeRemaining: number): boolean => {
    return timeRemaining <= GAME_CONFIG.WARNING_THRESHOLD_SECONDS && timeRemaining > 0;
  }
};

// ===== PARTICIPANT UTILITIES =====

export const ParticipantUtils = {
  // Create participant entry
  createParticipant: (id: string, voteCount: number = 0): Participant => {
    return {
      id,
      voteCount,
      lastActive: Date.now(),
    };
  },

  // Update participant activity
  updateParticipantActivity: (participant: Participant): Participant => {
    return {
      ...participant,
      lastActive: Date.now(),
    };
  },

  // Sort participants by vote count
  sortParticipantsByVotes: (participants: Participant[]): Participant[] => {
    return [...participants].sort((a, b) => b.voteCount - a.voteCount);
  },

  // Filter active participants (active within last hour)
  getActiveParticipants: (participants: Participant[], timeThreshold: number = 60 * 60 * 1000): Participant[] => {
    const now = Date.now();
    return participants.filter(p => now - p.lastActive < timeThreshold);
  }
};
