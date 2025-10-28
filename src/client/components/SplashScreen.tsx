import React from 'react';

interface SplashScreenProps {
  onEnterGame: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onEnterGame }) => {
  return (
    <div 
      className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 cursor-pointer select-none safe-area-top safe-area-bottom"
      onClick={onEnterGame}
    >
      <div className="text-center padding-mobile max-w-sm sm:max-w-md mx-auto">
        {/* Parliament emoji with mobile-optimized animation */}
        <div className="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6 animate-mobile-bounce">
          🏛️
        </div>
        
        {/* Welcome message with responsive typography */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight">
          Welcome to<br />
          <span className="text-indigo-600">Emoji Parliament</span>
        </h1>
        
        {/* Subtitle with responsive text */}
        <p className="text-responsive-base text-gray-600 mb-6 sm:mb-8 font-medium">
          The People Rule
        </p>
        
        {/* Call to action with mobile-optimized layout */}
        <div className="bg-white rounded-lg shadow-lg mobile-card mb-4 sm:mb-6">
          <p className="text-responsive-sm text-gray-700 mb-3 sm:mb-4">
            Vote on ridiculous laws using emoji reactions!
          </p>
          <div className="flex justify-center space-x-3 sm:space-x-4 text-xl sm:text-2xl mb-3 sm:mb-4">
            <span className="touch-button">⚖️</span>
            <span className="touch-button">🗳️</span>
            <span className="touch-button">🎭</span>
            <span className="touch-button">🎪</span>
          </div>
        </div>
        
        {/* Touch/click instruction with mobile-specific text */}
        <div className="text-indigo-600 font-semibold text-responsive-base animate-mobile-pulse">
          <span className="sm:hidden">Tap anywhere to enter</span>
          <span className="hidden sm:inline">Click anywhere to enter</span>
        </div>
      </div>
      
      {/* Background decorative elements - responsive positioning */}
      <div className="absolute top-8 sm:top-10 left-6 sm:left-10 text-2xl sm:text-3xl md:text-4xl opacity-20 animate-mobile-pulse">⚖️</div>
      <div className="absolute top-16 sm:top-20 right-8 sm:right-16 text-xl sm:text-2xl md:text-3xl opacity-20 animate-mobile-pulse delay-1000">🗳️</div>
      <div className="absolute bottom-16 sm:bottom-20 left-8 sm:left-16 text-xl sm:text-2xl md:text-3xl opacity-20 animate-mobile-pulse delay-500">🎭</div>
      <div className="absolute bottom-8 sm:bottom-10 right-6 sm:right-10 text-2xl sm:text-3xl md:text-4xl opacity-20 animate-mobile-pulse delay-1500">🎪</div>
    </div>
  );
};
