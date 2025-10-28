import React, { useState, useEffect } from 'react';
import { SplashScreen } from './components/SplashScreen';
import { GameBoard } from './components/GameBoard';
import { LawCard } from './components/LawCard';
import { RoundTimer } from './components/RoundTimer';
import { EffectIndicator } from './effects/EffectIndicator';
import { useGameState } from './hooks/useGameState';
import { useVoting } from './hooks/useVoting';
import { useRealtime } from './hooks/useRealtime';
import { useEffects } from './hooks/useEffects';

export const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false);
  
  const { gameState, loading, error, refreshGameState, isTransitioning } = useGameState();
  const { submitVote, votingState, userVotes, clearUserVotes } = useVoting();
  const { activeEffect: currentEffect, setActiveEffect } = useEffects();
  
  // Set up realtime subscriptions with error handling
  const { reconnect } = useRealtime({
    onVoteUpdate: () => {
      // Clear any realtime errors on successful update
      setRealtimeError(null);
      refreshGameState();
    },
    onRoundEnd: (event: any) => {
      console.log('Round ended:', event);
      // Clear user votes when round ends
      clearUserVotes();
      
      // Apply winning effect if present
      if (event.activeEffect) {
        setActiveEffect(event.activeEffect);
      }
      
      refreshGameState();
    },
    onRoundStart: (event: any) => {
      console.log('New round started:', event);
      // Clear user votes when new round starts
      clearUserVotes();
      refreshGameState();
    },
    onTimerUpdate: () => {
      // Update game state with timer information
      refreshGameState();
    },
    onEffectUpdate: (event: any) => {
      console.log('Effect update:', event);
      // Update active effect immediately
      setActiveEffect(event.effect);
    },
    onGameStateUpdate: refreshGameState,
    onError: (error: string) => {
      setRealtimeError(error);
    },
    onConnectionChange: (connected: boolean) => {
      setIsRealtimeConnected(connected);
      if (connected) {
        setRealtimeError(null);
      }
    },
  });

  const handleEnterGame = () => {
    setShowSplash(false);
  };

  const handleVote = async (lawId: string) => {
    if (!gameState) return;
    
    try {
      await submitVote(lawId);
      // Game state will be updated via realtime events
    } catch (error) {
      console.error('Vote submission failed:', error);
      // Error handling is managed by useVoting hook
    }
  };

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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Parliament...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Parliament Session Error
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshGameState}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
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
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="text-6xl mb-4 animate-spin">🔄</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Preparing Next Round
          </h2>
          <p className="text-gray-600 mb-4">
            The parliament is preparing new laws for your consideration...
          </p>
          <div className="flex justify-center space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          {gameState.timeRemaining > 0 && (
            <p className="text-sm text-gray-500 mt-4">
              Starting in {gameState.timeRemaining} seconds...
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <GameBoard gameState={gameState} currentEffect={currentEffect}>
      {/* Connection Status Indicator */}
      {!isRealtimeConnected && (
        <div className="fixed top-4 right-4 z-50">
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-3 py-2 rounded-lg shadow-md flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
            <span className="text-sm font-medium">Reconnecting...</span>
            <button
              onClick={reconnect}
              className="text-yellow-600 hover:text-yellow-800 text-sm underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Realtime Error Notification */}
      {realtimeError && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-2 rounded-lg shadow-md flex items-center space-x-2 max-w-md">
            <span className="text-sm">⚠️ {realtimeError}</span>
            <button
              onClick={() => setRealtimeError(null)}
              className="text-red-600 hover:text-red-800 text-sm font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Voting Error Notification */}
      {votingState.error && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-2 rounded-lg shadow-md flex items-center space-x-2 max-w-md">
            <span className="text-sm">🗳️ {votingState.error}</span>
            <button
              onClick={() => {
                // Clear voting error by refreshing game state
                refreshGameState();
              }}
              className="text-red-600 hover:text-red-800 text-sm font-bold"
            >
              ×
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

      {/* Law Cards */}
      {gameState.laws.map((law: any) => (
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
      ))}
      
      {/* Timer - positioned in sidebar via portal */}
      <RoundTimer
        timeRemaining={gameState.timeRemaining}
        totalTime={60} // 60 seconds per round
        onRoundEnd={handleRoundEnd}
        phase={gameState.phase}
      />
    </GameBoard>
  );
};
