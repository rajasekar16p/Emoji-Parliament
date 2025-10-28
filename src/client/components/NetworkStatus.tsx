import React, { useState, useEffect } from 'react';
import { isOnline, waitForOnline } from '../utils/errorHandling';

interface NetworkStatusProps {
  onNetworkChange?: (online: boolean) => void;
  showWhenOnline?: boolean;
  className?: string;
}

export const NetworkStatus: React.FC<NetworkStatusProps> = ({
  onNetworkChange,
  showWhenOnline = false,
  className = ''
}) => {
  const [online, setOnline] = useState(isOnline());
  const [wasOffline, setWasOffline] = useState(false);
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      onNetworkChange?.(true);
      
      if (wasOffline) {
        setShowReconnected(true);
        setTimeout(() => setShowReconnected(false), 3000);
        setWasOffline(false);
      }
    };

    const handleOffline = () => {
      setOnline(false);
      setWasOffline(true);
      onNetworkChange?.(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onNetworkChange, wasOffline]);

  if (online && !showWhenOnline && !showReconnected) {
    return null;
  }

  if (online && showReconnected) {
    return (
      <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 ${className}`}>
        <div className="bg-green-100 border border-green-400 text-green-800 px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 animate-slide-down">
          <div className="text-green-600">✅</div>
          <span className="text-sm font-medium">Back online!</span>
        </div>
      </div>
    );
  }

  if (online && showWhenOnline) {
    return (
      <div className={`fixed top-4 right-4 z-40 ${className}`}>
        <div className="bg-green-100 border border-green-400 text-green-800 px-3 py-2 rounded-lg shadow-md flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-xs font-medium">Online</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed top-0 left-0 right-0 z-50 ${className}`}>
      <div className="bg-red-600 text-white px-4 py-3 text-center">
        <div className="flex items-center justify-center space-x-2">
          <div className="animate-pulse">📡</div>
          <span className="text-sm font-medium">
            You're offline. Parliament will resume when connection is restored.
          </span>
        </div>
      </div>
    </div>
  );
};

// Hook for network status
export const useNetworkStatus = () => {
  const [online, setOnline] = useState(isOnline());
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'poor' | 'offline'>('good');

  useEffect(() => {
    const handleOnline = () => {
      setOnline(true);
      setConnectionQuality('good');
    };

    const handleOffline = () => {
      setOnline(false);
      setConnectionQuality('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check connection quality periodically
    const checkConnectionQuality = async () => {
      if (!online) return;

      try {
        const start = Date.now();
        const response = await fetch('/api/ping', { 
          method: 'HEAD',
          cache: 'no-cache'
        });
        const duration = Date.now() - start;

        if (response.ok) {
          setConnectionQuality(duration > 2000 ? 'poor' : 'good');
        } else {
          setConnectionQuality('poor');
        }
      } catch {
        setConnectionQuality('poor');
      }
    };

    const qualityInterval = setInterval(checkConnectionQuality, 30000); // Check every 30 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(qualityInterval);
    };
  }, [online]);

  const waitForConnection = async (): Promise<void> => {
    if (online) return;
    await waitForOnline();
  };

  return {
    online,
    connectionQuality,
    waitForConnection
  };
};
