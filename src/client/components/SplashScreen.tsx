import React from 'react';

interface SplashScreenProps {
  onEnterGame: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onEnterGame }) => {
  const [showInfo, setShowInfo] = React.useState(false);

  const handleInfoClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowInfo(true);
  };

  const handleCloseInfo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowInfo(false);
  };

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 cursor-pointer select-none safe-area-top safe-area-bottom relative"
      onClick={onEnterGame}
    >
      <div className="text-center padding-mobile max-w-sm sm:max-w-md mx-auto">
        {/* Parliament emoji with mobile-optimized animation */}
        <div className="text-6xl sm:text-7xl md:text-8xl mb-4 sm:mb-6 animate-mobile-bounce">
          🏛️
        </div>

        {/* Welcome message with responsive typography */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight">
          Welcome to
          <br />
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

      {/* Info Icon */}
      <button
        onClick={handleInfoClick}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 bg-white rounded-full p-2 sm:p-3 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 z-10"
        aria-label="Game Information"
      >
        <span className="text-lg sm:text-xl text-indigo-600">ℹ️</span>
      </button>

      {/* Info Modal */}
      {showInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800 flex items-center">
                  <span className="mr-2">🏛️</span>
                  How to Play
                </h2>
                <button
                  onClick={handleCloseInfo}
                  className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4 text-sm text-gray-700">
                <div>
                  <h3 className="font-semibold text-indigo-600 mb-2">🗳️ Voting Phase (60 seconds)</h3>
                  <p>• Four ridiculous laws appear each round</p>
                  <p>• Click on any law to vote for it</p>
                  <p>• You can only vote once per round</p>
                  <p>• Watch the timer and vote counts in real-time</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-indigo-600 mb-2">🎭 Effects Phase (10 seconds)</h3>
                  <p>• The law with the most votes wins</p>
                  <p>• Winning laws trigger special visual effects</p>
                  <p>• Effects can be wild: shaking, colors, confetti, and more!</p>
                  <p>• Even tied votes or no votes trigger random effects</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-indigo-600 mb-2">🎪 Special Features</h3>
                  <p>• Over 100+ unique laws with matching effects</p>
                  <p>• Laws range from silly to absurd</p>
                  <p>• Real-time multiplayer voting</p>
                  <p>• Continuous rounds for endless fun</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-indigo-600 mb-2">🏆 Tips</h3>
                  <p>• Vote quickly - time flies!</p>
                  <p>• Try different laws to see unique effects</p>
                  <p>• Watch for rare and special laws</p>
                  <p>• Enjoy the chaos of democracy!</p>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <button
                  onClick={handleCloseInfo}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Got it! Let's Play
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Background decorative elements - responsive positioning */}
      <div className="absolute top-8 sm:top-10 left-6 sm:left-10 text-2xl sm:text-3xl md:text-4xl opacity-20 animate-mobile-pulse">
        ⚖️
      </div>
      <div className="absolute top-16 sm:top-20 right-8 sm:right-16 text-xl sm:text-2xl md:text-3xl opacity-20 animate-mobile-pulse delay-1000">
        🗳️
      </div>
      <div className="absolute bottom-16 sm:bottom-20 left-8 sm:left-16 text-xl sm:text-2xl md:text-3xl opacity-20 animate-mobile-pulse delay-500">
        🎭
      </div>
      <div className="absolute bottom-8 sm:bottom-10 right-6 sm:right-10 text-2xl sm:text-3xl md:text-4xl opacity-20 animate-mobile-pulse delay-1500">
        🎪
      </div>
    </div>
  );
};
