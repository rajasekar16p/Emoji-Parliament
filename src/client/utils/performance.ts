/**
 * Performance utilities for mobile optimization
 */
import React from 'react';

// Debounce utility for reducing API calls
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Throttle utility for limiting frequent operations
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Lazy loading utility for components
export function createLazyComponent<T extends React.ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>
) {
  return React.lazy(importFunc);
}

// Request deduplication for preventing duplicate API calls
class RequestCache {
  private cache = new Map<string, Promise<any>>();
  private timeouts = new Map<string, NodeJS.Timeout>();

  get<T>(key: string, fetcher: () => Promise<T>, ttl = 5000): Promise<T> {
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    const promise = fetcher().finally(() => {
      this.cache.delete(key);
      const timeout = this.timeouts.get(key);
      if (timeout) {
        clearTimeout(timeout);
        this.timeouts.delete(key);
      }
    });

    this.cache.set(key, promise);
    
    // Auto-cleanup after TTL
    const timeout = setTimeout(() => {
      this.cache.delete(key);
      this.timeouts.delete(key);
    }, ttl);
    
    this.timeouts.set(key, timeout);

    return promise;
  }

  clear() {
    this.cache.clear();
    this.timeouts.forEach(timeout => clearTimeout(timeout));
    this.timeouts.clear();
  }
}

export const requestCache = new RequestCache();

// Mobile-specific performance checks
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
};

export const isLowEndDevice = () => {
  // Check for low-end device indicators
  const connection = (navigator as any).connection;
  const memory = (navigator as any).deviceMemory;
  
  return (
    memory && memory < 4 || // Less than 4GB RAM
    connection && connection.effectiveType === 'slow-2g' ||
    connection && connection.effectiveType === '2g'
  );
};

// Optimize animations for mobile
export const getOptimizedAnimationDuration = (baseDuration: number) => {
  if (isLowEndDevice()) {
    return baseDuration * 0.5; // Reduce animation duration on low-end devices
  }
  if (isMobile()) {
    return baseDuration * 0.8; // Slightly reduce on mobile
  }
  return baseDuration;
};

// Intersection Observer for lazy loading
export function createIntersectionObserver(
  callback: IntersectionObserverCallback,
  options?: IntersectionObserverInit
) {
  const defaultOptions: IntersectionObserverInit = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1,
    ...options
  };

  return new IntersectionObserver(callback, defaultOptions);
}

// Preload critical resources
export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
}

// Memory management utilities
export function cleanupUnusedResources() {
  // Clear request cache periodically
  requestCache.clear();
  
  // Force garbage collection if available (development only)
  if (process.env.NODE_ENV === 'development' && (window as any).gc) {
    (window as any).gc();
  }
}

// Batch DOM updates to prevent layout thrashing
export function batchDOMUpdates(updates: (() => void)[]): void {
  requestAnimationFrame(() => {
    updates.forEach(update => update());
  });
}

// Optimize touch events for mobile
export function optimizeTouchEvents(element: HTMLElement) {
  // Prevent default touch behaviors that can cause delays
  element.style.touchAction = 'manipulation';
  
  // Add passive event listeners for better scroll performance
  const passiveOptions = { passive: true };
  
  element.addEventListener('touchstart', () => {}, passiveOptions);
  element.addEventListener('touchmove', () => {}, passiveOptions);
}

// Network-aware loading
export function shouldReduceNetworkUsage(): boolean {
  const connection = (navigator as any).connection;
  
  if (!connection) return false;
  
  return (
    connection.saveData || // User has data saver enabled
    connection.effectiveType === 'slow-2g' ||
    connection.effectiveType === '2g' ||
    connection.effectiveType === '3g'
  );
}

// Adaptive loading based on network conditions
export function getAdaptiveUpdateInterval(): number {
  if (shouldReduceNetworkUsage()) {
    return 5000; // 5 seconds for slow connections
  }
  if (isMobile()) {
    return 2000; // 2 seconds for mobile
  }
  return 1000; // 1 second for desktop
}
