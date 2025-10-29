import { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, GameStateResponse, ErrorResponse } from '../../shared/types/api';
import { withRetry, getUserFriendlyErrorMessage, CircuitBreaker, isNetworkError, isServerError } from '../utils/errorHandling';

interface UseGameStateReturn {
  gameState: GameState | null;
  loading: boolean;
  error: string | null;
  refreshGameState: () => Promise<void>;
  isTransitioning: boolean;
}

export const useGameState = (): UseGameStateReturn => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const circuitBreakerRef = useRef(new CircuitBreaker(3, 30000)); // 3 failures, 30s recovery

  const fetchGameState = useCallback(async (): Promise<void> => {
    try {
      const result = await circuitBreakerRef.current.execute(async () => {
        return await withRetry(async () => {
          const response = await fetch('/api/game-state', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (!response.ok) {
            const errorData: ErrorResponse = await response.json();
            throw new Error(errorData.message || `HTTP ${response.status}: Failed to fetch game state`);
          }

          return await response.json();
        }, {
          maxAttempts: 3,
          shouldRetry: (error) => isNetworkError(error) || isServerError(error)
        });
      });

      const gameStateResponse: GameStateResponse = result;

      // Transform API response to internal GameState format
      const newGameState: GameState = {
        roundId: `round-${gameStateResponse.currentRound}`, // Generate roundId from round number
        laws: gameStateResponse.laws,
        voteCounts: gameStateResponse.voteCounts,
        timeRemaining: gameStateResponse.timeRemaining,
        ...(gameStateResponse.activeEffect && { activeEffect: gameStateResponse.activeEffect }),
        phase: gameStateResponse.roundPhase,
        roundNumber: gameStateResponse.currentRound,
      };

      // Transition phase removed - no longer needed
      setIsTransitioning(false);

      // Log phase transitions and round changes for debugging
      if (gameState) {
        if (gameState.phase !== newGameState.phase) {
          console.log(`Phase transition: ${gameState.phase} -> ${newGameState.phase}`);
        }
        if (gameState.roundNumber !== newGameState.roundNumber) {
          console.log(`Round changed: ${gameState.roundNumber} -> ${newGameState.roundNumber}`);
          console.log('New laws:', newGameState.laws.map(law => law.title));
        }
        if (gameState.activeEffect !== newGameState.activeEffect) {
          console.log('Effect changed:', gameState.activeEffect?.type, '->', newGameState.activeEffect?.type);
        }
      }

      setGameState(newGameState);
      setError(null);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Error fetching game state:', errorMessage);
      
      const friendlyMessage = getUserFriendlyErrorMessage(error instanceof Error ? error : new Error(errorMessage));
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshGameState = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    circuitBreakerRef.current.reset(); // Reset circuit breaker on manual refresh
    await fetchGameState();
  }, [fetchGameState]);

  // Initial load
  useEffect(() => {
    fetchGameState();
  }, [fetchGameState]);

  // Adaptive polling for better synchronization
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    const startPolling = () => {
      // More frequent polling during active phases
      const pollInterval = gameState?.phase === 'voting' ? 2000 : 5000; // 2s during voting, 5s otherwise
      
      interval = setInterval(() => {
        if (!loading && !error) {
          fetchGameState();
        }
      }, pollInterval);
    };

    startPolling();

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [fetchGameState, loading, error, gameState?.phase]);

  return {
    gameState,
    loading,
    error,
    refreshGameState,
    isTransitioning,
  };
};
