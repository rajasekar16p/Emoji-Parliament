import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SplashScreen } from './components/SplashScreen';
import { GameBoard } from './components/GameBoard';
import { LawCard } from './components/LawCard';
import { RoundTimer } from './components/RoundTimer';
import { Leaderboard } from './components/Leaderboard';
import { EffectIndicator } from './effects/EffectIndicator';
import { LoadingSpinner, LawCardSkeleton } from './components/LoadingSpinner';
import { NotificationContainer, useNotifications } from './components/MobileNotification';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorRecovery } from './components/ErrorRecovery';
import { NetworkStatus, useNetworkStatus } from './components/NetworkStatus';
import { useGameState } from './hooks/useGameState';
import { useVoting } from './hooks/useVoting';
import { useRealtime } from './hooks/useRealtime';
import { useEffects } from './hooks/useEffects';
import { useLeaderboard } from './hooks/useLeaderboard';
import {
  debounce,
  isMobile,
  isLowEndDevice,
  shouldReduceNetworkUsage,
  getAdaptiveUpdateInterval,
} from './utils/performance';
import { GameUtils } from '../shared/utils/game';
import { usePerformance, useNetworkOptimization } from './hooks/usePerformance';
import { setupGlobalErrorHandling } from './utils/errorHandling';

export const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  const { gameState, loading, error, refreshGameState } = useGameState();
  const { submitVote, votingState, userVotes, clearUserVotes, updateRound } = useVoting();
  const { activeEffect: currentEffect, setActiveEffect } = useEffects();
  const {
    leaderboard,
    loading: leaderboardLoading,
    error: leaderboardError,
    refreshLeaderboard,
    isEnabled: leaderboardEnabled,
  } = useLeaderboard();
  const { online } = useNetworkStatus();

  // Performance optimizations
  const { getAdaptiveSettings } = usePerformance();
  const { queueRequest } = useNetworkOptimization();
  const { notifications, removeNotification, showError, showWarning, showInfo } =
    useNotifications();

  // Setup global error handling
  useEffect(() => {
    setupGlobalErrorHandling((errorReport) => {
      console.error('Global error caught:', errorReport);
      showError('An unexpected error occurred', { duration: 5000 });
    });
  }, [showError]);

  // Memoize expensive computations
  const isLowEnd = useMemo(() => isLowEndDevice(), []);
  const isMobileDevice = useMemo(() => isMobile(), []);
  const shouldReduceNetwork = useMemo(() => shouldReduceNetworkUsage(), []);

  // Set up realtime subscriptions with performance optimizations
  useRealtime({
    onVoteUpdate: useCallback(() => {
      // Clear any realtime errors on successful update
      setRealtimeError(null);

      // Queue the refresh to prevent overwhelming the network
      queueRequest(() => refreshGameState());
    }, [queueRequest, refreshGameState]),

    onRoundEnd: useCallback(
      (event: any) => {
        console.log('Round ended:', event);
        // Clear user votes when round ends
        clearUserVotes();

        // Apply winning effect if present
        if (event.activeEffect) {
          setActiveEffect(event.activeEffect);
        }

        // Queue the refresh
        queueRequest(() => refreshGameState());
      },
      [clearUserVotes, setActiveEffect, queueRequest, refreshGameState]
    ),

    onRoundStart: useCallback(
      (event: any) => {
        console.log('New round started:', event);
        // Clear user votes when new round starts
        clearUserVotes();
        queueRequest(() => refreshGameState());
      },
      [clearUserVotes, queueRequest, refreshGameState]
    ),

    onTimerUpdate: useCallback(() => {
      // Throttle timer updates for performance
      const adaptiveSettings = getAdaptiveSettings();
      if (!adaptiveSettings.shouldReduceNetworkUsage) {
        queueRequest(() => refreshGameState());
      }
    }, [getAdaptiveSettings, queueRequest, refreshGameState]),

    onEffectUpdate: useCallback(
      (event: any) => {
        console.log('Effect update:', event);
        // Update active effect immediately (no network request needed)
        setActiveEffect(event.effect);
      },
      [setActiveEffect]
    ),

    onGameStateUpdate: useCallback(() => {
      queueRequest(() => refreshGameState());
    }, [queueRequest, refreshGameState]),

    onError: useCallback(
      (error: string) => {
        setRealtimeError(error);
        showError(`Connection issue: ${error}`, { duration: 3000 });
      },
      [showError]
    ),

    onConnectionChange: useCallback((connected: boolean) => {
      // Realtime connection status - not showing UI for this anymore
      if (connected) {
        console.log('Realtime connected');
      } else {
        console.log('Using polling mode');
      }
    }, []),
  });

  const handleEnterGame = () => {
    setShowSplash(false);
  };

  // Optimized vote handler with debouncing for mobile
  const handleVote = useCallback(
    isMobileDevice
      ? debounce(async (lawId: string) => {
          if (!gameState) return;

          try {
            await submitVote(lawId);

            // Refresh leaderboard with adaptive timing
            if (leaderboardEnabled && !shouldReduceNetwork) {
              setTimeout(() => {
                refreshLeaderboard();
              }, getAdaptiveUpdateInterval());
            }
          } catch (error) {
            console.error('Vote submission failed:', error);
            const errorMessage =
              error instanceof Error ? error.message : 'Failed to submit vote. Please try again.';
            showError(errorMessage, { duration: 3000 });
          }
        }, 300)
      : async (lawId: string) => {
          if (!gameState) return;

          try {
            await submitVote(lawId);

            if (leaderboardEnabled) {
              setTimeout(() => {
                refreshLeaderboard();
              }, 1000);
            }
          } catch (error) {
            console.error('Vote submission failed:', error);
            const errorMessage =
              error instanceof Error ? error.message : 'Failed to submit vote. Please try again.';
            showError(errorMessage);
          }
        },
    [
      gameState,
      submitVote,
      leaderboardEnabled,
      refreshLeaderboard,
      isMobileDevice,
      shouldReduceNetwork,
      showError,
    ]
  );

  // Sync active effect with game state
  useEffect(() => {
    if (gameState?.activeEffect) {
      setActiveEffect(gameState.activeEffect);
    } else {
      setActiveEffect(null);
    }
  }, [gameState?.activeEffect, setActiveEffect]);

  // Update round and clear votes when round changes
  useEffect(() => {
    if (gameState?.roundId) {
      updateRound(gameState.roundId);
    }
  }, [gameState?.roundId, updateRound]);

  // Additional vote clearing when round number changes (backup sync)
  useEffect(() => {
    if (gameState?.roundNumber) {
      // Force clear votes when round number changes as additional safety
      const currentRoundKey = `round_${gameState.roundNumber}`;
      const lastRoundKey = localStorage.getItem('lastRoundKey');

      if (lastRoundKey && lastRoundKey !== currentRoundKey) {
        console.log(
          'Round number changed, force clearing votes:',
          lastRoundKey,
          '->',
          currentRoundKey
        );
        clearUserVotes();
      }

      localStorage.setItem('lastRoundKey', currentRoundKey);
    }
  }, [gameState?.roundNumber, clearUserVotes]);

  const handleRoundEnd = () => {
    // Round end is handled automatically by the server
    // and communicated via realtime events
  };

  if (showSplash) {
    return <SplashScreen onEnterGame={handleEnterGame} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center safe-area-top safe-area-bottom">
        {isLowEnd ? (
          // Simplified loading for low-end devices
          <div className="text-center padding-mobile">
            <div className="text-4xl mb-4">🏛️</div>
            <p className="text-gray-600 text-sm">Loading Parliament...</p>
          </div>
        ) : (
          // Rich loading experience for capable devices
          <div className="text-center padding-mobile">
            <LoadingSpinner size="lg" className="mb-4" />
            <p className="text-gray-600">Loading Parliament...</p>
            {isMobileDevice && (
              <p className="text-gray-500 text-sm mt-2">Optimizing for mobile...</p>
            )}
          </div>
        )}
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <NetworkStatus
          onNetworkChange={(isOnline) => {
            if (isOnline) {
              showInfo('Connection restored', { duration: 2000 });
            }
          }}
        />
        <ErrorRecovery
          error={error}
          onRetry={refreshGameState}
          onReset={() => window.location.reload()}
          showDetails={process.env.NODE_ENV === 'development'}
        />
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No active parliament session</p>
        </div>
      </div>
    );
  }

  // Transition phase has been removed - rounds now transition directly

  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        console.error('App crashed:', error, errorInfo);
        showError('The parliament session crashed and will restart', { duration: 5000 });
      }}
    >
      <NetworkStatus
        onNetworkChange={(isOnline) => {
          if (isOnline) {
            showInfo('Connection restored', { duration: 2000 });
            // Refresh game state when coming back online
            if (!loading && !error) {
              refreshGameState();
            }
          } else {
            showWarning('Connection lost', { autoClose: false });
          }
        }}
      />

      <GameBoard gameState={gameState} currentEffect={currentEffect}>
        {/* Mobile-optimized notifications */}
        <NotificationContainer notifications={notifications} onRemove={removeNotification} />

        {/* Realtime connection status removed - app works fine with polling */}

        {/* Active Effect Indicator */}
        {currentEffect && (
          <div className="fixed top-4 left-4 z-40">
            <EffectIndicator
              effect={currentEffect}
              gamePhase={gameState.phase}
              showTransitionStatus={true}
              className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-3 border border-gray-200"
            />
          </div>
        )}

        {/* Manual Refresh Button for Sync Issues */}
        <div className="fixed bottom-4 right-4 z-40">
          <button
            onClick={() => {
              console.log('Manual refresh triggered');
              refreshGameState();
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-colors touch-button"
            title="Refresh game state"
          >
            🔄
          </button>
        </div>

        {/* Law Cards - optimized rendering */}
        {gameState.laws.length > 0
          ? gameState.laws.map((law: any) => (
              <LawCard
                key={law.id}
                law={law}
                voteCount={gameState.voteCounts[law.id] || 0}
                hasVoted={userVotes.has(law.id)}
                onVote={() => handleVote(law.id)}
                isWinning={
                  gameState.phase === 'results' &&
                  GameUtils.isLawWinning(law, gameState.laws, gameState.voteCounts)
                }
                disabled={
                  gameState.phase !== 'voting' ||
                  votingState.isSubmitting ||
                  userVotes.size > 0 || // User can only vote once per round
                  !gameState.roundId || // Ensure we have a valid round
                  !online // Disable voting when offline
                }
                isVoting={votingState.isSubmitting}
              />
            ))
          : // Loading skeletons for better perceived performance
            Array.from({ length: 6 }).map((_, i) => <LawCardSkeleton key={`skeleton-${i}`} />)}

        {/* Timer - positioned in sidebar via portal */}
        <RoundTimer
          timeRemaining={gameState.timeRemaining}
          totalTime={60} // 60 seconds per round
          onRoundEnd={handleRoundEnd}
          phase={gameState.phase}
        />

        {/* Leaderboard - positioned in sidebar container */}
        {leaderboardEnabled && (
          <Leaderboard
            leaderboard={leaderboard}
            loading={leaderboardLoading}
            error={leaderboardError}
            onRefresh={refreshLeaderboard}
          />
        )}
      </GameBoard>
    </ErrorBoundary>
  );
};
