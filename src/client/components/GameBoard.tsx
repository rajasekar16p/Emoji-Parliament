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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">🏛️</span>
                <h1 className="text-xl font-bold text-gray-800">
                  Emoji Parliament
                </h1>
              </div>
              <div className="text-sm text-gray-600">
                Round {gameState.roundNumber}
              </div>
            </div>
          </div>
        </header>

        {/* Main game area */}
        <main className="max-w-4xl mx-auto px-4 py-6">
          <div className="space-y-6">
            {/* Game status indicator */}
            <div className="text-center">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-white shadow-sm border">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  gameState.phase === 'voting' ? 'bg-green-500 animate-pulse' :
                  gameState.phase === 'results' ? 'bg-blue-500' :
                  'bg-yellow-500'
                }`} />
                <span className="text-sm font-medium text-gray-700 capitalize">
                  {gameState.phase === 'voting' ? 'Voting in Progress' :
                   gameState.phase === 'results' ? 'Round Results' :
                   'Preparing Next Round'}
                </span>
              </div>
            </div>

            {/* Main content area - mobile-first responsive grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Laws section - takes up most space */}
              <div className="lg:col-span-3">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="mr-2">⚖️</span>
                    Proposed Laws
                  </h2>
                  
                  {/* Mobile-first grid for law cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {children}
                  </div>
                </div>
              </div>

              {/* Sidebar - timer and info */}
              <div className="lg:col-span-1">
                <div className="space-y-4">
                  {/* Timer will be rendered here by parent */}
                  <div id="timer-container" />
                  
                  {/* Active effect indicator */}
                  {currentEffect && (
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <h3 className="text-sm font-semibold text-purple-800 mb-2">
                        🎭 Active Effect
                      </h3>
                      <p className="text-sm text-purple-700 capitalize">
                        {currentEffect.type.replace('-', ' ')}
                      </p>
                      <div className="mt-2 bg-purple-200 rounded-full h-2">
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

                  {/* Game info */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-gray-800 mb-2">
                      📊 Game Info
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Total Laws:</span>
                        <span>{gameState.laws.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Votes:</span>
                        <span>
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

        {/* Footer */}
        <footer className="mt-12 border-t border-gray-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="text-center text-sm text-gray-500">
              <span className="mr-2">🏛️</span>
              Democracy in action • Vote wisely, chaos awaits
            </div>
          </div>
        </footer>
      </div>
    </EffectEngine>
  );
};
