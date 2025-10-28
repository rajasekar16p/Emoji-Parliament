import React, { useState, useEffect } from 'react';
import { Law } from '../../shared/types/api';

interface LawCardProps {
  law: Law;
  voteCount: number;
  hasVoted: boolean;
  onVote: () => void;
  isWinning: boolean;
  disabled?: boolean;
  isVoting?: boolean;
}

export const LawCard: React.FC<LawCardProps> = ({
  law,
  voteCount,
  hasVoted,
  onVote,
  isWinning,
  disabled = false,
  isVoting = false
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [previousVoteCount, setPreviousVoteCount] = useState(voteCount);

  // Animate vote count changes with smooth transitions
  useEffect(() => {
    if (voteCount !== previousVoteCount) {
      setIsAnimating(true);
      setPreviousVoteCount(voteCount);
      
      // Create a staggered animation effect
      const timer = setTimeout(() => setIsAnimating(false), 600);
      return () => clearTimeout(timer);
    }
  }, [voteCount, previousVoteCount]);

  const handleVote = () => {
    if (!disabled && !hasVoted && !isVoting) {
      // Provide immediate visual feedback
      setIsAnimating(true);
      onVote();
    }
  };

  return (
    <div className={`
      relative bg-white rounded-lg border-2 transition-all duration-300 overflow-hidden mobile-card
      ${isWinning ? 'border-yellow-400 bg-yellow-50 shadow-lg ring-2 ring-yellow-200' : 'border-gray-200 hover:border-gray-300'}
      ${hasVoted ? 'ring-2 ring-blue-200 border-blue-300' : ''}
      ${disabled ? 'opacity-60' : 'hover:shadow-md active:shadow-lg'}
    `}>
      {/* Winning indicator - mobile-optimized */}
      {isWinning && (
        <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 px-2 py-1 text-xs font-bold rounded-bl-lg z-10">
          <span className="sm:hidden">👑</span>
          <span className="hidden sm:inline">👑 WINNING</span>
        </div>
      )}

      {/* User vote indicator - mobile-optimized */}
      {hasVoted && (
        <div className="absolute top-0 left-0 bg-blue-500 text-white px-2 py-1 text-xs font-bold rounded-br-lg z-10">
          <span className="sm:hidden">✓</span>
          <span className="hidden sm:inline">✓ VOTED</span>
        </div>
      )}

      {/* Law header - mobile-optimized spacing */}
      <div className="flex items-start justify-between mb-3 sm:mb-4">
        <div className="flex-1 pr-2">
          <h3 className="font-semibold text-gray-800 text-sm sm:text-base leading-tight mb-1 sm:mb-2">
            {law.title}
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 line-clamp-2 leading-relaxed">
            {law.description}
          </p>
        </div>
      </div>

      {/* Vote section - mobile-optimized layout */}
      <div className="flex items-center justify-between">
        {/* Emoji vote button - touch-friendly */}
        <button
          onClick={handleVote}
          disabled={disabled || hasVoted || isVoting}
          className={`
            touch-button w-12 h-12 sm:w-14 sm:h-14 rounded-full text-2xl sm:text-3xl transition-all duration-200 relative
            ${disabled || hasVoted || isVoting
              ? 'cursor-not-allowed opacity-60' 
              : 'hover:scale-105 active:scale-95 cursor-pointer'
            }
            ${hasVoted ? 'bg-blue-100 ring-2 ring-blue-300' : 
              isVoting ? 'bg-yellow-100 ring-2 ring-yellow-300' :
              'bg-gray-100 hover:bg-gray-200 active:bg-gray-300'}
          `}
          title={
            disabled ? 'Voting disabled' : 
            hasVoted ? 'Already voted' : 
            isVoting ? 'Submitting vote...' :
            `Vote for: ${law.title}`
          }
        >
          {isVoting ? (
            <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-yellow-600"></div>
          ) : (
            law.emoji
          )}
        </button>

        {/* Vote count with enhanced animation - mobile-optimized */}
        <div className="flex flex-col items-end">
          <div className={`
            text-lg sm:text-xl font-bold transition-all duration-500 ease-out relative
            ${isAnimating ? 'scale-125 text-blue-600 animate-mobile-pulse' : 'scale-100'}
            ${isWinning ? 'text-yellow-600' : 'text-gray-700'}
          `}>
            {voteCount}
            {/* Vote count increase indicator */}
            {isAnimating && voteCount > previousVoteCount && (
              <div className="absolute -top-2 -right-2 text-xs text-green-500 font-bold animate-mobile-bounce">
                +{voteCount - previousVoteCount}
              </div>
            )}
          </div>
          <div className={`
            text-xs sm:text-sm transition-colors duration-300
            ${isAnimating ? 'text-blue-500' : 'text-gray-500'}
          `}>
            {voteCount === 1 ? 'vote' : 'votes'}
          </div>
        </div>
      </div>

      {/* Effect preview - mobile-optimized */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Effect:</span>
          <span className="text-xs sm:text-sm font-medium text-purple-600 capitalize">
            {law.effect.type.replace('-', ' ')}
          </span>
        </div>
        {law.effect.duration && (
          <div className="text-xs text-gray-400 mt-1">
            <span className="sm:hidden">{Math.round(law.effect.duration / 1000)}s</span>
            <span className="hidden sm:inline">Duration: {Math.round(law.effect.duration / 1000)}s</span>
          </div>
        )}
      </div>

      {/* Touch feedback overlay - mobile-optimized */}
      {!disabled && !hasVoted && (
        <div className="absolute inset-0 bg-blue-500 opacity-0 hover:opacity-5 active:opacity-10 transition-opacity duration-200 pointer-events-none" />
      )}
    </div>
  );
};
