import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import type { LeaderboardResponse, Participant } from '../../shared/types/api';

interface LeaderboardProps {
  leaderboard: LeaderboardResponse | null;
  loading: boolean;
  error: string | null;
  onRefresh?: () => void;
  className?: string;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  leaderboard,
  loading,
  error,
  onRefresh,
  className = ''
}) => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  // Don't render if leaderboard is disabled
  if (!leaderboard?.isEnabled) {
    return null;
  }

  const toggleCollapsed = () => {
    setIsCollapsed(!isCollapsed);
  };

  const getRankEmoji = (index: number): string => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return '🏅';
    }
  };

  const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    
    if (minutes < 1) return 'just now';
    if (minutes === 1) return '1 min ago';
    if (minutes < 60) return `${minutes} mins ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return '1 hour ago';
    return `${hours} hours ago`;
  };

  const leaderboardContent = (
    <div className={`bg-white rounded-lg shadow-md border border-gray-200 w-full ${className}`}>
      {/* Header - Always visible with responsive design */}
      <div 
        className="flex items-center justify-between p-3 sm:p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={toggleCollapsed}
      >
        <div className="flex items-center space-x-2 min-w-0 flex-1">
          <span className="text-base sm:text-lg flex-shrink-0">🏆</span>
          <h3 className="font-semibold text-gray-800 text-sm sm:text-base truncate">
            <span className="sm:hidden">Leaderboard</span>
            <span className="hidden sm:inline">Parliament Leaderboard</span>
          </h3>
          {loading && (
            <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-blue-600 flex-shrink-0"></div>
          )}
        </div>
        
        <div className="flex items-center space-x-2 flex-shrink-0">
          {leaderboard && (
            <span className="text-xs sm:text-sm text-gray-500 hidden sm:inline">
              {leaderboard.participants.length} active
            </span>
          )}
          <button
            className={`transform transition-transform duration-200 flex-shrink-0 ${
              isCollapsed ? 'rotate-0' : 'rotate-180'
            }`}
            aria-label={isCollapsed ? 'Expand leaderboard' : 'Collapse leaderboard'}
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Collapsible Content */}
      {!isCollapsed && (
        <div className="border-t border-gray-200">
          {/* Error State */}
          {error && (
            <div className="p-4 bg-red-50 border-b border-red-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-red-500">⚠️</span>
                  <span className="text-sm text-red-700">{error}</span>
                </div>
                {onRefresh && (
                  <button
                    onClick={onRefresh}
                    className="text-red-600 hover:text-red-800 text-sm underline"
                  >
                    Retry
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && !leaderboard && (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-sm text-gray-500">Loading leaderboard...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && leaderboard && leaderboard.participants.length === 0 && (
            <div className="p-6 text-center">
              <div className="text-4xl mb-2">🗳️</div>
              <p className="text-gray-500 text-sm">No active participants yet</p>
              <p className="text-gray-400 text-xs mt-1">Vote on laws to appear on the leaderboard!</p>
            </div>
          )}

          {/* Leaderboard Content */}
          {!loading && leaderboard && leaderboard.participants.length > 0 && (
            <div className="p-3 sm:p-4">
              {/* Summary Stats - responsive */}
              <div className="mb-3 sm:mb-4 p-2 sm:p-3 bg-blue-50 rounded-lg">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center text-xs sm:text-sm space-y-1 sm:space-y-0">
                  <span className="text-blue-700 font-medium">
                    Total Votes: {leaderboard.totalVotes.toLocaleString()}
                  </span>
                  <span className="text-blue-600">
                    {leaderboard.participants.length} Active Voters
                  </span>
                </div>
              </div>

              {/* Participant List - responsive and scrollable */}
              <div className="space-y-2 max-h-60 sm:max-h-80 overflow-y-auto scrollbar-hide">
                {leaderboard.participants.map((participant: Participant, index: number) => (
                  <div
                    key={participant.id}
                    className={`flex items-center justify-between p-2 sm:p-3 rounded-lg transition-colors ${
                      index < 3 
                        ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200' 
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                      <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                        <span className="text-sm sm:text-lg">{getRankEmoji(index)}</span>
                        <span className={`text-xs sm:text-sm font-medium ${
                          index < 3 ? 'text-yellow-800' : 'text-gray-600'
                        }`}>
                          #{index + 1}
                        </span>
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-xs sm:text-sm text-gray-700 truncate">
                          {participant.id}
                        </div>
                        <div className="text-xs text-gray-500 hidden sm:block">
                          {formatTimeAgo(participant.lastActive)}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className={`font-semibold text-xs sm:text-sm ${
                        index < 3 ? 'text-yellow-800' : 'text-gray-700'
                      }`}>
                        {participant.voteCount}
                        <span className="hidden sm:inline"> vote{participant.voteCount !== 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer - responsive */}
              <div className="mt-3 sm:mt-4 pt-2 sm:pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500 text-center">
                  <span className="sm:hidden">Real-time updates</span>
                  <span className="hidden sm:inline">Leaderboard updates in real-time • Privacy protected</span>
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // Use portal to render leaderboard in the sidebar
  const leaderboardContainer = document.getElementById('leaderboard-container');
  if (leaderboardContainer) {
    return createPortal(leaderboardContent, leaderboardContainer);
  }

  // Fallback: render inline if portal target not found
  return leaderboardContent;
};
