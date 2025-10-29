import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface RoundTimerProps {
  timeRemaining: number;
  totalTime: number;
  onRoundEnd: () => void;
  phase: 'voting' | 'results' | 'transition';
}

export const RoundTimer: React.FC<RoundTimerProps> = ({
  timeRemaining,
  totalTime,
  onRoundEnd,
  phase
}) => {
  const [localTimeRemaining, setLocalTimeRemaining] = useState(timeRemaining);
  const [isWarning, setIsWarning] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);

  // Update local time and handle countdown
  useEffect(() => {
    setLocalTimeRemaining(timeRemaining);
    
    if (timeRemaining <= 0 && !hasEnded) {
      setHasEnded(true);
      onRoundEnd();
      return;
    }

    // Set warning state for final 10 seconds
    setIsWarning(timeRemaining <= 10 && timeRemaining > 0);

    // Local countdown timer for smooth updates
    const interval = setInterval(() => {
      setLocalTimeRemaining(prev => {
        const newTime = Math.max(0, prev - 1);
        if (newTime <= 0 && !hasEnded) {
          setHasEnded(true);
          onRoundEnd();
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining, onRoundEnd, hasEnded]);

  // Reset hasEnded when a new round starts
  useEffect(() => {
    if (timeRemaining > 0) {
      setHasEnded(false);
    }
  }, [timeRemaining]);

  // Calculate progress percentage
  const progressPercentage = totalTime > 0 ? (localTimeRemaining / totalTime) * 100 : 0;
  
  // Format time display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Determine colors based on time remaining
  const getTimerColors = () => {
    if (localTimeRemaining <= 0) {
      return {
        bg: 'bg-gray-100',
        progress: 'stroke-gray-400',
        text: 'text-gray-600',
        glow: ''
      };
    } else if (isWarning) {
      return {
        bg: 'bg-red-50',
        progress: 'stroke-red-500',
        text: 'text-red-600',
        glow: 'shadow-lg shadow-red-200'
      };
    } else if (localTimeRemaining <= 30) {
      return {
        bg: 'bg-yellow-50',
        progress: 'stroke-yellow-500',
        text: 'text-yellow-600',
        glow: 'shadow-md shadow-yellow-200'
      };
    } else {
      return {
        bg: 'bg-green-50',
        progress: 'stroke-green-500',
        text: 'text-green-600',
        glow: 'shadow-md shadow-green-200'
      };
    }
  };

  const colors = getTimerColors();
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercentage / 100) * circumference;

  const timerContent = (
    <div className={`
      bg-white rounded-lg border border-gray-200 mobile-card transition-all duration-300 w-full
      ${colors.glow}
    `}>
      <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mb-3 sm:mb-4 text-center flex items-center justify-center">
        <span className="mr-1 sm:mr-2 flex-shrink-0">⏰</span>
        <span className="sm:hidden">Timer</span>
        <span className="hidden sm:inline">Round Timer</span>
      </h3>
      
      <div className="flex flex-col items-center">
        {/* Circular progress timer - mobile-optimized */}
        <div className={`
          relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center transition-all duration-300
          ${colors.bg}
          ${isWarning ? 'animate-mobile-pulse' : ''}
        `}>
          {/* SVG Circle Progress */}
          <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              className="text-gray-200"
            />
            {/* Progress circle */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`${colors.progress} transition-all duration-1000 ease-linear`}
            />
          </svg>
          
          {/* Time display - mobile-optimized */}
          <div className={`
            text-center z-10 transition-all duration-300
            ${isWarning ? 'animate-mobile-bounce' : ''}
          `}>
            <div className={`text-base sm:text-lg font-bold ${colors.text}`}>
              {formatTime(localTimeRemaining)}
            </div>
          </div>
        </div>

        {/* Status text - mobile-optimized */}
        <div className="mt-2 sm:mt-3 text-center">
          {phase === 'results' ? (
            <div className="text-xs sm:text-sm text-blue-600 font-medium">
              <span className="sm:hidden">📊 Results</span>
              <span className="hidden sm:inline">📊 Viewing Results</span>
            </div>
          ) : phase === 'transition' ? (
            <div className="text-xs sm:text-sm text-purple-600 font-medium animate-mobile-pulse">
              <span className="sm:hidden">🔄 Loading</span>
              <span className="hidden sm:inline">🔄 Loading Next Round</span>
            </div>
          ) : localTimeRemaining <= 0 ? (
            <div className="text-xs sm:text-sm text-gray-600 font-medium">
              <span className="sm:hidden">🏁 Complete</span>
              <span className="hidden sm:inline">🏁 Round Complete</span>
            </div>
          ) : isWarning ? (
            <div className="text-xs sm:text-sm text-red-600 font-bold animate-mobile-pulse">
              <span className="sm:hidden">⚠️ Final Seconds!</span>
              <span className="hidden sm:inline">⚠️ Final Seconds!</span>
            </div>
          ) : (
            <div className="text-xs sm:text-sm text-gray-600">
              <span className="sm:hidden">🗳️ Voting</span>
              <span className="hidden sm:inline">🗳️ Voting Active</span>
            </div>
          )}
        </div>

        {/* Progress bar (mobile-first alternative view) */}
        <div className="w-full mt-3 sm:mt-4 sm:hidden">
          <div className="bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-1000 ease-linear ${
                isWarning ? 'bg-red-500' : 
                localTimeRemaining <= 30 ? 'bg-yellow-500' : 
                'bg-green-500'
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="text-xs text-gray-500 text-center mt-1">
            {Math.round(progressPercentage)}% remaining
          </div>
        </div>
      </div>
    </div>
  );

  // Use portal to render timer in the sidebar
  const timerContainer = document.getElementById('timer-container');
  if (timerContainer) {
    return createPortal(timerContent, timerContainer);
  }

  // Fallback: render inline if portal target not found
  return timerContent;
};
