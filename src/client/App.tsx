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
  getAdaptiveUpdateInterval
} from './utils/performance';
import { usePerformance, useNetworkOptimization, useAdaptiveAnimations } from './hooks/usePerformance';
import { setupGlobalErrorHandling, createErrorReport } from './utils/errorHandling';

export const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  
  const { gameState, loading, error, refreshGameState, isTransitioning } = useGameState();
  const { submitVote, votingState, userVotes, clearUserVotes } = useVoting();
  const { activeEffect: currentEffect, setActiveEffect } = useEffects();
  const { leaderboard, loading: leaderboardLoading, error: leaderboardError, refreshLeaderboard, isEnabled: leaderboardEnabled } = useLeaderboard();
  const { online, connectionQuality, waitForConnection } = useNetworkStatus();
  
  // Performance optimizations
  const { getAdaptiveSettings } = usePerformance();
  const { queueRequest } = useNetworkOptimization();
  const { notifications, removeNotification, showError, showWarning, showInfo } = useNotifications();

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
  const { reconnect } = useRealtime({
    onVoteUpdate: useCallback(() => {
      // Clear any realtime errors on successful update
      setRealtimeError(null);
      
      // Queue the refresh to prevent overwhelming the network
      queueRequest(() => refreshGameState());
    }, [queueRequest, refreshGameState]),
    
    onRoundEnd: useCallback((event: any) => {
      console.log('Round ended:', event);
      // Clear user votes when round ends
      clearUserVotes();
      
      // Apply winning effect if present
      if (event.activeEffect) {
        setActiveEffect(event.activeEffect);
      }
      
      // Queue the refresh
      queueRequest(() => refreshGameState());
    }, [clearUserVotes, setActiveEffect, queueRequest, refreshGameState]),
    
    onRoundStart: useCallback((event: any) => {
      console.log('New round started:', event);
      // Clear user votes when new round starts
      clearUserVotes();
      queueRequest(() => refreshGameState());
    }, [clearUserVotes, queueRequest, refreshGameState]),
    
    onTimerUpdate: useCallback(() => {
      // Throttle timer updates for performance
      const adaptiveSettings = getAdaptiveSettings();
      if (!adaptiveSettings.shouldReduceNetworkUsage) {
        queueRequest(() => refreshGameState());
      }
    }, [getAdaptiveSettings, queueRequest, refreshGameState]),
    
    onEffectUpdate: useCallback((event: any) => {
      console.log('Effect update:', event);
      // Update active effect immediately (no network request needed)
      setActiveEffect(event.effect);
    }, [setActiveEffect]),
    
    onGameStateUpdate: useCallback(() => {
      queueRequest(() => refreshGameState());
    }, [queueRequest, refreshGameState]),
    
    onError: useCallback((error: string) => {
      setRealtimeError(error);
      showError(`Connection issue: ${error}`, { duration: 3000 });
    }, [showError]),
    
    onConnectionChange: useCallback((connected: boolean) => {
      setIsRealtimeConnected(connected);
      if (connected) {
        setRealtimeError(null);
        showInfo('Connected to parliament session', { duration: 2000 });
      } else {
        showWarning('Connection lost, attempting to reconnect...', { autoClose: false });
      }
    }, [showInfo, showWarning]),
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
            showError('Failed to submit vote. Please try again.', { duration: 3000 });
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
            showError('Failed to submit vote. Please try again.');
          }
        },
    [gameState, submitVote, leaderboardEnabled, refreshLeaderboard, isMobileDevice, shouldReduceNetwork, showError]
  );

  // Sync active effect with game state
  useEffect(() => {
    if (gameState?.activeEffect) {
      setActiveEffect(gameState.activeEffect);
    } else {
      setActiveEffect(null);
    }
  }, [gameState?.activeEffect, setActiveEffect]);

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
        <NetworkStatus onNetworkChange={(isOnline) => {
          if (isOnline) {
            showInfo('Connection restored', { duration: 2000 });
          }
        }} />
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

  // Show transition screen during round transitions
  if (gameState.phase === 'transition' || isTransitioning) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center safe-area-top safe-area-bottom">
        <div className="text-center max-w-sm sm:max-w-md mx-auto padding-mobile">
          <div className={`text-4xl sm:text-6xl mb-3 sm:mb-4 ${isLowEnd ? '' : 'animate-spin'}`}>🔄</div>
          <h2 className="text-lg sm:text-2xl font-bold text-gray-800 mb-2 sm:mb-3">
            <span className="sm:hidden">Next Round</span>
            <span className="hidden sm:inline">Preparing Next Round</span>
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
            <span className="sm:hidden">Loading new laws...</span>
            <span className="hidden sm:inline">The parliament is preparing new laws for your consideration...</span>
          </p>
          {!isLowEnd && (
            <div className="flex justify-center space-x-1">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-mobile-bounce"></div>
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-mobile-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-mobile-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          )}
          {gameState.timeRemaining > 0 && (
            <p className="text-xs sm:text-sm text-gray-500 mt-3 sm:mt-4">
              Starting in {gameState.timeRemaining} seconds...
            </p>
          )}
        </div>
      </div>
    );
  }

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
            showInfo('Parliament session reconnected', { duration: 2000 });
            // Refresh game state when coming back online
            if (!loading && !error) {
              refreshGameState();
            }
          } else {
            showWarning('Parliament session offline', { autoClose: false });
          }
        }} 
      />
      
      <GameBoard gameState={gameState} currentEffect={currentEffect}>
      {/* Mobile-optimized notifications */}
      <NotificationContainer 
        notifications={notifications}
        onRemove={removeNotification}
      />

      {/* Connection Status Indicator - simplified for mobile */}
      {!isRealtimeConnected && (
        <div className="fixed top-4 right-4 z-40">
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-2 sm:px-3 py-2 rounded-lg shadow-md flex items-center space-x-2">
            <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-yellow-600"></div>
            <span className="text-xs sm:text-sm font-medium">
              <span className="sm:hidden">Reconnecting</span>
              <span className="hidden sm:inline">Reconnecting...</span>
            </span>
            <button
              onClick={reconnect}
              className="text-yellow-600 hover:text-yellow-800 text-xs sm:text-sm underline touch-button"
            >
              Retry
            </button>
          </div>
        </div>
      )}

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

      {/* Law Cards - optimized rendering */}
      {gameState.laws.length > 0 ? (
        gameState.laws.map((law: any) => (
          <LawCard
            key={law.id}
            law={law}
            voteCount={gameState.voteCounts[law.id] || 0}
            hasVoted={userVotes.has(law.id)}
            onVote={() => handleVote(law.id)}
            isWinning={
              gameState.phase === 'results' &&
              (gameState.voteCounts[law.id] || 0) === 
              Math.max(...Object.values(gameState.voteCounts).map(count => Number(count)))
            }
            disabled={
              gameState.phase !== 'voting' || 
              votingState.isSubmitting ||
              userVotes.size > 0 || // User can only vote once per round
              !isRealtimeConnected // Disable voting if realtime is disconnected
            }
            isVoting={votingState.isSubmitting}
          />
        ))
      ) : (
        // Loading skeletons for better perceived performance
        Array.from({ length: 6 }).map((_, i) => (
          <LawCardSkeleton key={`skeleton-${i}`} />
        ))
      )}
      
      {/* Timer - positioned in sidebar via portal */}
      <RoundTimer
        timeRemaining={gameState.timeRemaining}
        totalTime={60} // 60 seconds per round
        onRoundEnd={handleRoundEnd}
        phase={gameState.phase}
      />

      {/* Leaderboard - positioned in sidebar below timer */}
      {leaderboardEnabled && (
        <div className="fixed top-4 right-4 z-30 w-80 max-w-[calc(100vw-2rem)]">
          <Leaderboard
            leaderboard={leaderboard}
            loading={leaderboardLoading}
            error={leaderboardError}
            onRefresh={refreshLeaderboard}
            className="mt-4"
          />
        </div>
      )}
    </GameBoard>
    </ErrorBoundary>
  );
};
