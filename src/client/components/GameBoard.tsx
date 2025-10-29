import React from 'react';
import { GameState, ActiveEffect } from '../../shared/types/api';
import { EffectEngine } from '../effects/EffectEngine';

interface GameBoardProps {
  gameState: GameState;
  currentEffect?: ActiveEffect | null;
  children: React.ReactNode;
}

export const GameBoard: React.FC<GameBoardProps> = ({ 
  gameState, 
  currentEffect, 
  children 
}) => {
  return (
    <EffectEngine effect={currentEffect || null}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 safe-area-top safe-area-bottom">
        {/* Header - mobile-optimized with proper z-index */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto padding-mobile">
            <div className="flex items-center justify-between min-h-[60px]">
              <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
                <span className="text-xl sm:text-2xl">🏛️</span>
                <h1 className="text-lg sm:text-xl font-bold text-gray-800">
                  <span className="sm:hidden">Parliament</span>
                  <span className="hidden sm:inline">Emoji Parliament</span>
                </h1>
              </div>
              <div className="text-xs sm:text-sm text-gray-600 font-medium flex-shrink-0 ml-4">
                Round {gameState.roundNumber}
              </div>
            </div>
          </div>
        </header>

        {/* Main game area - mobile-first layout with proper spacing */}
        <main className="max-w-7xl mx-auto padding-mobile pb-8 sm:pb-12 pt-4">
          <div className="spacing-mobile">
            {/* Game status indicator - mobile-optimized */}
            <div className="text-center mb-4">
              <div className="inline-flex items-center px-3 sm:px-4 py-2 rounded-full bg-white shadow-sm border">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  gameState.phase === 'voting' ? 'bg-green-500 animate-mobile-pulse' :
                  gameState.phase === 'results' ? 'bg-blue-500' :
                  'bg-yellow-500'
                }`} />
                <span className="text-xs sm:text-sm font-medium text-gray-700 capitalize">
                  <span className="sm:hidden">
                    {gameState.phase === 'voting' ? 'Voting' :
                     gameState.phase === 'results' ? 'Results' :
                     'Loading'}
                  </span>
                  <span className="hidden sm:inline">
                    {gameState.phase === 'voting' ? 'Voting in Progress' :
                     gameState.phase === 'results' ? 'Round Results' :
                     'Preparing Next Round'}
                  </span>
                </span>
              </div>
            </div>

            {/* Responsive layout - mobile stacked, desktop side-by-side */}
            <div className="flex flex-col lg:flex-row lg:gap-6 space-y-6 lg:space-y-0">
              {/* Laws section - main content area */}
              <div className="flex-1 lg:flex-[3]">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 mobile-card">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-800 mb-3 sm:mb-4 flex items-center">
                    <span className="mr-2">⚖️</span>
                    <span className="sm:hidden">Laws</span>
                    <span className="hidden sm:inline">Proposed Laws</span>
                  </h2>
                  
                  {/* Responsive grid for law cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
                    {children}
                  </div>
                </div>
              </div>

              {/* Sidebar - proper width and spacing */}
              <div className="w-full lg:w-80 lg:flex-shrink-0">
                <div className="space-y-4 lg:sticky lg:top-20">
                  {/* Timer container - with proper spacing */}
                  <div id="timer-container" className="w-full" />
                  
                  {/* Leaderboard container - with proper spacing and max height */}
                  <div id="leaderboard-container" className="w-full" />
                  
                  {/* Active effect indicator - mobile-optimized */}
                  {currentEffect && (
                    <div className="bg-purple-50 border border-purple-200 rounded-lg mobile-card">
                      <h3 className="text-xs sm:text-sm font-semibold text-purple-800 mb-2 flex items-center">
                        <span className="mr-1">🎭</span>
                        <span className="sm:hidden">Effect</span>
                        <span className="hidden sm:inline">Active Effect</span>
                      </h3>
                      <p className="text-xs sm:text-sm text-purple-700 capitalize mb-2">
                        {currentEffect.type.replace('-', ' ')}
                      </p>
                      <div className="bg-purple-200 rounded-full h-2">
                        <div 
                          className="bg-purple-500 h-2 rounded-full transition-all duration-1000"
                          style={{
                            width: `${Math.max(0, Math.min(100, 
                              ((currentEffect.startTime + currentEffect.duration - Date.now()) / currentEffect.duration) * 100
                            ))}%`
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Game info - mobile-optimized */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg mobile-card">
                    <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mb-2 flex items-center">
                      <span className="mr-1">📊</span>
                      <span className="sm:hidden">Stats</span>
                      <span className="hidden sm:inline">Game Info</span>
                    </h3>
                    <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Laws:</span>
                        <span className="font-medium">{gameState.laws.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Votes:</span>
                        <span className="font-medium">
                          {Object.values(gameState.voteCounts).reduce((sum, count) => sum + count, 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer - mobile-optimized */}
        <footer className="border-t border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto padding-mobile">
            <div className="text-center text-xs sm:text-sm text-gray-500">
              <span className="mr-1 sm:mr-2">🏛️</span>
              <span className="sm:hidden">Democracy in action</span>
              <span className="hidden sm:inline">Democracy in action • Vote wisely, chaos awaits</span>
            </div>
          </div>
        </footer>
      </div>
    </EffectEngine>
  );
};
