import { useEffect, useCallback, useRef } from 'react';
import { 
  isMobile, 
  isLowEndDevice, 
  shouldReduceNetworkUsage,
  getAdaptiveUpdateInterval,
  cleanupUnusedResources,
  optimizeTouchEvents
} from '../utils/performance';

export function usePerformance() {
  const cleanupIntervalRef = useRef<NodeJS.Timeout>();

  // Initialize performance optimizations
  useEffect(() => {
    // Set up periodic cleanup for memory management
    cleanupIntervalRef.current = setInterval(() => {
      cleanupUnusedResources();
    }, 60000); // Clean up every minute

    // Optimize touch events for mobile devices
    if (isMobile()) {
      const elements = document.querySelectorAll('button, [role="button"]');
      elements.forEach(element => {
        if (element instanceof HTMLElement) {
          optimizeTouchEvents(element);
        }
      });
    }

    return () => {
      if (cleanupIntervalRef.current) {
        clearInterval(cleanupIntervalRef.current);
      }
    };
  }, []);

  // Get adaptive settings based on device capabilities
  const getAdaptiveSettings = useCallback(() => {
    const mobile = isMobile();
    const lowEnd = isLowEndDevice();
    const reduceNetwork = shouldReduceNetworkUsage();

    return {
      isMobile: mobile,
      isLowEndDevice: lowEnd,
      shouldReduceNetworkUsage: reduceNetwork,
      updateInterval: getAdaptiveUpdateInterval(),
      animationDuration: lowEnd ? 150 : mobile ? 200 : 300,
      maxConcurrentRequests: lowEnd ? 2 : mobile ? 4 : 6,
      enableRichAnimations: !lowEnd,
      enablePreloading: !reduceNetwork,
      batchSize: lowEnd ? 3 : mobile ? 6 : 10
    };
  }, []);

  // Throttled scroll handler for performance
  const createOptimizedScrollHandler = useCallback((handler: () => void) => {
    let ticking = false;
    
    return () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handler();
          ticking = false;
        });
        ticking = true;
      }
    };
  }, []);

  // Debounced resize handler
  const createOptimizedResizeHandler = useCallback((handler: () => void) => {
    let timeout: NodeJS.Timeout;
    
    return () => {
      clearTimeout(timeout);
      timeout = setTimeout(handler, isMobile() ? 150 : 100);
    };
  }, []);

  // Memory-efficient state updates
  const createOptimizedStateUpdate = useCallback(<T>(
    setter: (value: T | ((prev: T) => T)) => void,
    delay = 0
  ) => {
    let timeout: NodeJS.Timeout;
    
    return (value: T | ((prev: T) => T)) => {
      clearTimeout(timeout);
      
      if (delay > 0) {
        timeout = setTimeout(() => setter(value), delay);
      } else {
        setter(value);
      }
    };
  }, []);

  return {
    getAdaptiveSettings,
    createOptimizedScrollHandler,
    createOptimizedResizeHandler,
    createOptimizedStateUpdate
  };
}

// Hook for managing network requests efficiently
export function useNetworkOptimization() {
  const requestQueue = useRef<Array<() => Promise<any>>>([]);
  const activeRequests = useRef(0);
  const maxConcurrentRequests = isLowEndDevice() ? 2 : isMobile() ? 4 : 6;

  const processQueue = useCallback(async () => {
    if (activeRequests.current >= maxConcurrentRequests || requestQueue.current.length === 0) {
      return;
    }

    const request = requestQueue.current.shift();
    if (!request) return;

    activeRequests.current++;
    
    try {
      await request();
    } catch (error) {
      console.error('Network request failed:', error);
    } finally {
      activeRequests.current--;
      // Process next request in queue
      setTimeout(processQueue, 10);
    }
  }, []);

  const queueRequest = useCallback((request: () => Promise<any>) => {
    requestQueue.current.push(request);
    processQueue();
  }, [processQueue]);

  const clearQueue = useCallback(() => {
    requestQueue.current = [];
  }, []);

  return {
    queueRequest,
    clearQueue,
    activeRequestCount: activeRequests.current,
    queueLength: requestQueue.current.length
  };
}

// Hook for managing animations based on device capabilities
export function useAdaptiveAnimations() {
  const settings = useCallback(() => {
    const lowEnd = isLowEndDevice();
    const mobile = isMobile();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return {
      enableAnimations: !prefersReducedMotion && !lowEnd,
      animationDuration: prefersReducedMotion ? 0 : lowEnd ? 150 : mobile ? 200 : 300,
      enableComplexAnimations: !prefersReducedMotion && !lowEnd && !mobile,
      transitionDuration: prefersReducedMotion ? 0 : lowEnd ? 100 : 200
    };
  }, []);

  const getAnimationClass = useCallback((baseClass: string, complexClass?: string) => {
    const { enableAnimations, enableComplexAnimations } = settings();
    
    if (!enableAnimations) return '';
    if (complexClass && enableComplexAnimations) return complexClass;
    return baseClass;
  }, [settings]);

  return {
    settings: settings(),
    getAnimationClass
  };
}
