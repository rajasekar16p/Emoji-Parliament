import { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, GameStateResponse, ErrorResponse } from '../../shared/types/api';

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
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  const fetchGameState = useCallback(async (): Promise<void> => {
    try {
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

      const gameStateResponse: GameStateResponse = await response.json();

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

      // Check if we're transitioning between rounds
      const wasTransitioning = gameState?.phase === 'transition';
      const isNowTransitioning = newGameState.phase === 'transition';
      setIsTransitioning(isNowTransitioning);

      // Log phase transitions for debugging
      if (gameState && gameState.phase !== newGameState.phase) {
        console.log(`Phase transition: ${gameState.phase} -> ${newGameState.phase}`);
      }

      setGameState(newGameState);
      setError(null);
      retryCountRef.current = 0; // Reset retry count on success
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      console.error('Error fetching game state:', errorMessage);
      
      setError(errorMessage);
      
      // Implement exponential backoff retry for network errors
      if (retryCountRef.current < maxRetries && 
          (errorMessage.includes('fetch') || errorMessage.includes('network') || errorMessage.includes('HTTP 5'))) {
        
        const retryDelay = Math.pow(2, retryCountRef.current) * 1000; // 1s, 2s, 4s
        retryCountRef.current++;
        
        console.log(`Retrying game state fetch in ${retryDelay}ms (attempt ${retryCountRef.current}/${maxRetries})`);
        
        retryTimeoutRef.current = setTimeout(() => {
          fetchGameState();
        }, retryDelay);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshGameState = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    retryCountRef.current = 0; // Reset retry count on manual refresh
    await fetchGameState();
  }, [fetchGameState]);

  // Initial load
  useEffect(() => {
    fetchGameState();
    
    // Cleanup retry timeout on unmount
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [fetchGameState]);

  // Periodic refresh every 30 seconds as fallback
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading && !error) {
        fetchGameState();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchGameState, loading, error]);

  return {
    gameState,
    loading,
    error,
    refreshGameState,
    isTransitioning,
  };
};
