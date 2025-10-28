import React from 'react';

interface SplashScreenProps {
  onEnterGame: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onEnterGame }) => {
  return (
    <div 
      className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 cursor-pointer select-none"
      onClick={onEnterGame}
    >
      <div className="text-center p-8 max-w-md mx-auto">
        {/* Parliament emoji with animation */}
        <div className="text-8xl mb-6 animate-bounce">
          🏛️
        </div>
        
        {/* Welcome message */}
        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4 leading-tight">
          Welcome to<br />
          <span className="text-indigo-600">Emoji Parliament</span>
        </h1>
        
        {/* Subtitle */}
        <p className="text-lg md:text-xl text-gray-600 mb-8 font-medium">
          The People Rule
        </p>
        
        {/* Call to action */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <p className="text-gray-700 mb-4">
            Vote on ridiculous laws using emoji reactions!
          </p>
          <div className="flex justify-center space-x-2 text-2xl mb-4">
            <span>⚖️</span>
            <span>🗳️</span>
            <span>🎭</span>
            <span>🎪</span>
          </div>
        </div>
        
        {/* Touch/click instruction */}
        <div className="text-indigo-600 font-semibold text-lg animate-pulse">
          Tap anywhere to enter
        </div>
      </div>
      
      {/* Background decorative elements */}
      <div className="absolute top-10 left-10 text-4xl opacity-20 animate-pulse">⚖️</div>
      <div className="absolute top-20 right-16 text-3xl opacity-20 animate-pulse delay-1000">🗳️</div>
      <div className="absolute bottom-20 left-16 text-3xl opacity-20 animate-pulse delay-500">🎭</div>
      <div className="absolute bottom-10 right-10 text-4xl opacity-20 animate-pulse delay-1500">🎪</div>
    </div>
  );
};
