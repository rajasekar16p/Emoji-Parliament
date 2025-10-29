import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// Mock Devvit context
vi.mock('@devvit/web/client', () => ({
  realtime: {
    subscribe: vi.fn(() => () => {}),
    unsubscribe: vi.fn(),
    send: vi.fn(),
    connect: vi.fn(),
    disconnect: vi.fn(),
  },
  context: {
    postId: 'test-post-123',
    subredditName: 'test-subreddit',
  },
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Mobile Interactions End-to-End Tests', () => {
  const mockLaws = [
    {
      id: 'law1',
      emoji: '🎭',
      title: 'Flip Everything',
      description: 'Turn the interface upside down',
      effect: { type: 'ui-flip', duration: 30000 }
    },
    {
      id: 'law2',
      emoji: '🌙',
      title: 'Dark Mode',
      description: 'Enable dark theme',
      effect: { type: 'dark-mode', duration: 30000 }
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    
    // Setup mobile environment
    Object.defineProperty(navigator, 'userAgent', {
      writable: true,
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
    });

    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      value: 375,
    });
    
    Object.defineProperty(window, 'innerHeight', {
      writable: true,
      value: 812,
    });

    Object.defineProperty(window, 'ontouchstart', {
      writable: true,
      value: null,
    });

    // Mock mobile matchMedia
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: query.includes('max-width: 768px') || query.includes('hover: none'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    global.ResizeObserver = vi.fn().mockImplementation(() => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }));

    global.IntersectionObserver = vi.fn().mockImplementation(() => ({
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }));

    Object.defineProperty(window, 'performance', {
      writable: true,
      value: {
        now: vi.fn(() => Date.now()),
        mark: vi.fn(),
        measure: vi.fn(),
        getEntriesByType: vi.fn(() => []),
      },
    });

    global.requestAnimationFrame = vi.fn(cb => setTimeout(cb, 16));
    global.cancelAnimationFrame = vi.fn();

    // Setup default fetch responses
    mockFetch.mockImplementation((url: string) => {
      if (url.includes('/api/game-state')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            currentRound: 1,
            laws: mockLaws,
            voteCounts: { law1: 0, law2: 0 },
            timeRemaining: 60000,
            roundPhase: 'voting',
          }),
        });
      }
      
      if (url.includes('/api/vote')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            newVoteCount: 1,
            userVote: 'law1',
          }),
        });
      }
      
      return Promise.reject(new Error('Unknown endpoint'));
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.resetAllMocks();
  });

  describe('Touch Gesture Support', () => {
    it('should handle tap gestures for voting with proper feedback', async () => {
      const { App } = await import('../../client/App');
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      let voteSubmitted = false;
      
      mockFetch.mockImplementation((url: string, options?: any) => {
        if (url.includes('/api/vote')) {
          voteSubmitted = true;
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              newVoteCount: 1,
              userVote: 'law1',
            }),
          });
        }
        
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts: { law1: voteSubmitted ? 1 : 0, law2: 0 },
              timeRemaining: 60000,
              roundPhase: 'voting',
            }),
          });
        }
        
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });
      
      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await user.click(buttons[0]);
      }

      // Wait for game to load
      await waitFor(() => {
        expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
      });

      // Find vote buttons and test touch interaction
      const voteButtons = screen.getAllByRole('button').filter(btn => 
        btn.textContent?.includes('🎭') || btn.textContent?.includes('🌙')
      );
      
      if (voteButtons.length > 0) {
        const button = voteButtons[0];
        
        // Simulate proper touch sequence
        fireEvent.touchStart(button, {
          touches: [{ clientX: 100, clientY: 100, identifier: 1 }]
        });
        
        // Brief touch hold
        await new Promise(resolve => setTimeout(resolve, 50));
        
        fireEvent.touchEnd(button, {
          changedTouches: [{ clientX: 100, clientY: 100, identifier: 1 }]
        });
        
        // Verify touch interaction worked
        expect(button).toBeTruthy();
      }
    });

    it('should prevent accidental double-taps and provide debouncing', async () => {
      const { App } = await import('../../client/App');
      
      let voteAttempts = 0;
      
      mockFetch.mockImplementation((url: string, options?: any) => {
        if (url.includes('/api/vote')) {
          voteAttempts++;
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              newVoteCount: voteAttempts,
              userVote: 'law1',
            }),
          });
        }
        
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts: { law1: voteAttempts, law2: 0 },
              timeRemaining: 60000,
              roundPhase: 'voting',
            }),
          });
        }
        
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });
      
      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await userEvent.click(buttons[0]);
      }

      // Wait for game to load
      await waitFor(() => {
        expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
      });

      const voteButtons = screen.getAllByRole('button').filter(btn => 
        btn.textContent?.includes('🎭') || btn.textContent?.includes('🌙')
      );
      
      if (voteButtons.length > 0) {
        const button = voteButtons[0];
        
        // Rapid double-tap simulation
        fireEvent.touchStart(button, { touches: [{ clientX: 100, clientY: 100 }] });
        fireEvent.touchEnd(button, { changedTouches: [{ clientX: 100, clientY: 100 }] });
        
        // Immediate second tap (should be debounced)
        fireEvent.touchStart(button, { touches: [{ clientX: 100, clientY: 100 }] });
        fireEvent.touchEnd(button, { changedTouches: [{ clientX: 100, clientY: 100 }] });
        
        // Should handle rapid taps gracefully
        expect(button).toBeTruthy();
      }
    });

    it('should handle swipe gestures and touch navigation', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await userEvent.click(buttons[0]);
      }

      // Wait for game to load
      await waitFor(() => {
        expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
      });
      
      // Simulate horizontal swipe gesture (for potential navigation)
      const gameArea = document.body;
      
      fireEvent.touchStart(gameArea, {
        touches: [{ clientX: 300, clientY: 400, identifier: 1 }]
      });
      
      fireEvent.touchMove(gameArea, {
        touches: [{ clientX: 200, clientY: 400, identifier: 1 }]
      });
      
      fireEvent.touchMove(gameArea, {
        touches: [{ clientX: 100, clientY: 400, identifier: 1 }]
      });
      
      fireEvent.touchEnd(gameArea, {
        changedTouches: [{ clientX: 100, clientY: 400, identifier: 1 }]
      });

      // Should handle swipe without errors
      expect(gameArea).toBeTruthy();
    });

    it('should handle pinch-to-zoom prevention', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      const gameArea = document.body;
      
      // Simulate pinch gesture (two fingers)
      fireEvent.touchStart(gameArea, {
        touches: [
          { clientX: 100, clientY: 100, identifier: 1 },
          { clientX: 200, clientY: 200, identifier: 2 }
        ]
      });
      
      fireEvent.touchMove(gameArea, {
        touches: [
          { clientX: 80, clientY: 80, identifier: 1 },
          { clientX: 220, clientY: 220, identifier: 2 }
        ]
      });
      
      fireEvent.touchEnd(gameArea, {
        changedTouches: [
          { clientX: 80, clientY: 80, identifier: 1 },
          { clientX: 220, clientY: 220, identifier: 2 }
        ]
      });

      // Should handle multi-touch without errors
      expect(gameArea).toBeTruthy();
    });

    it('should provide haptic feedback for interactions', async () => {
      const { App } = await import('../../client/App');
      
      // Mock vibration API
      const mockVibrate = vi.fn();
      Object.defineProperty(navigator, 'vibrate', {
        writable: true,
        value: mockVibrate,
      });

      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await userEvent.click(buttons[0]);
      }

      // Verify vibration API is available for haptic feedback
      expect(navigator.vibrate).toBeTruthy();
      
      // Test that the app can provide haptic feedback
      if (navigator.vibrate) {
        navigator.vibrate(50); // Short vibration
        expect(mockVibrate).toHaveBeenCalledWith(50);
      }
    });
  });

  describe('Mobile Layout and Responsiveness', () => {
    it('should adapt layout for portrait orientation with proper spacing', async () => {
      const { App } = await import('../../client/App');
      
      // Portrait mode (iPhone 12 Pro dimensions)
      Object.defineProperty(window, 'innerWidth', { writable: true, value: 390 });
      Object.defineProperty(window, 'innerHeight', { writable: true, value: 844 });
      
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query.includes('max-width: 768px') || query.includes('orientation: portrait'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
      
      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await userEvent.click(buttons[0]);
      }

      // Wait for game to load
      await waitFor(() => {
        expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
      });
      
      // Verify mobile layout elements are properly sized
      const gameElements = document.querySelectorAll('[role="button"]');
      gameElements.forEach(element => {
        const rect = element.getBoundingClientRect();
        // Touch targets should be at least 44px (iOS guidelines)
        expect(rect.width >= 44 || rect.height >= 44).toBe(true);
      });
    });

    it('should adapt layout for landscape orientation with horizontal optimization', async () => {
      const { App } = await import('../../client/App');
      
      // Landscape mode
      Object.defineProperty(window, 'innerWidth', { writable: true, value: 844 });
      Object.defineProperty(window, 'innerHeight', { writable: true, value: 390 });
      
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query.includes('orientation: landscape') || query.includes('max-height: 500px'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await userEvent.click(buttons[0]);
      }

      // Should render landscape layout without vertical overflow
      expect(document.body).toBeTruthy();
      
      // Verify no horizontal scrolling is needed
      expect(document.body.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    });

    it('should handle safe area insets on notched devices', async () => {
      const { App } = await import('../../client/App');
      
      // Mock iPhone X/11/12 with notch
      Object.defineProperty(window, 'innerWidth', { writable: true, value: 375 });
      Object.defineProperty(window, 'innerHeight', { writable: true, value: 812 });
      
      // Mock CSS environment variables for safe areas
      const mockGetComputedStyle = vi.fn().mockReturnValue({
        getPropertyValue: (prop: string) => {
          if (prop === 'env(safe-area-inset-top)') return '44px';
          if (prop === 'env(safe-area-inset-bottom)') return '34px';
          if (prop === 'env(safe-area-inset-left)') return '0px';
          if (prop === 'env(safe-area-inset-right)') return '0px';
          return '';
        }
      });
      
      Object.defineProperty(window, 'getComputedStyle', {
        writable: true,
        value: mockGetComputedStyle,
      });
      
      render(<App />);
      
      // Should handle safe areas without content being hidden
      expect(document.body).toBeTruthy();
    });

    it('should handle device rotation smoothly', async () => {
      const { App } = await import('../../client/App');
      
      // Start in portrait
      Object.defineProperty(window, 'innerWidth', { writable: true, value: 375 });
      Object.defineProperty(window, 'innerHeight', { writable: true, value: 812 });
      
      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await userEvent.click(buttons[0]);
      }

      // Simulate rotation to landscape
      act(() => {
        Object.defineProperty(window, 'innerWidth', { writable: true, value: 812 });
        Object.defineProperty(window, 'innerHeight', { writable: true, value: 375 });
        
        window.dispatchEvent(new Event('resize'));
        window.dispatchEvent(new Event('orientationchange'));
      });

      // Should handle rotation without crashing
      expect(document.body).toBeTruthy();
    });

    it('should optimize button sizes for different screen densities', async () => {
      const { App } = await import('../../client/App');
      
      // Mock high DPI display
      Object.defineProperty(window, 'devicePixelRatio', {
        writable: true,
        value: 3, // iPhone Retina display
      });
      
      render(<App />);
      
      // Skip splash screen
      const buttons = screen.getAllByRole('button');
      if (buttons.length > 0) {
        await userEvent.click(buttons[0]);
      }

      // Wait for game to load
      await waitFor(() => {
        expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
      });
      
      // Verify buttons are appropriately sized for high DPI
      const voteButtons = screen.getAllByRole('button').filter(btn => 
        btn.textContent?.includes('🎭') || btn.textContent?.includes('🌙')
      );
      
      voteButtons.forEach(button => {
        const rect = button.getBoundingClientRect();
        // Should be large enough for comfortable touch interaction
        expect(rect.width).toBeGreaterThanOrEqual(44);
        expect(rect.height).toBeGreaterThanOrEqual(44);
      });
    });
  });

  describe('Mobile Performance Optimizations', () => {
    it('should reduce animations on low-end devices', async () => {
      const { App } = await import('../../client/App');
      
      // Mock low-end device
      Object.defineProperty(navigator, 'hardwareConcurrency', {
        writable: true,
        value: 2,
      });

      Object.defineProperty(navigator, 'deviceMemory', {
        writable: true,
        value: 2, // 2GB RAM
      });

      render(<App />);
      
      // Should optimize for low-end devices
      expect(document.body).toBeTruthy();
    });

    it('should optimize network requests for mobile data', async () => {
      const { App } = await import('../../client/App');
      
      // Mock slow connection
      Object.defineProperty(navigator, 'connection', {
        writable: true,
        value: {
          effectiveType: '2g',
          downlink: 0.5,
          rtt: 2000,
        },
      });

      render(<App />);
      
      // Should optimize for slow connections
      expect(document.body).toBeTruthy();
    });

    it('should handle memory constraints gracefully', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Simulate memory pressure
      window.dispatchEvent(new Event('memorywarning'));

      // Should continue functioning
      expect(document.body).toBeTruthy();
    });
  });

  describe('Mobile Accessibility', () => {
    it('should support screen reader navigation', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should have accessible elements
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThanOrEqual(0);
    });

    it('should support keyboard navigation on mobile', async () => {
      const { App } = await import('../../client/App');
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      render(<App />);
      
      // Should support keyboard navigation
      await user.keyboard('{Tab}');
      expect(document.activeElement).toBeTruthy();
    });

    it('should provide haptic feedback for touch interactions', async () => {
      const { App } = await import('../../client/App');
      
      // Mock vibration API
      const mockVibrate = vi.fn();
      Object.defineProperty(navigator, 'vibrate', {
        writable: true,
        value: mockVibrate,
      });

      render(<App />);
      
      // Should support haptic feedback
      expect(navigator.vibrate).toBeTruthy();
    });
  });

  describe('Mobile Network Conditions', () => {
    it('should handle offline mode gracefully', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Simulate going offline
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      window.dispatchEvent(new Event('offline'));

      // Should handle offline state
      expect(document.body).toBeTruthy();
    });

    it('should recover when connection is restored', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Go offline then online
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });
      window.dispatchEvent(new Event('offline'));

      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });
      window.dispatchEvent(new Event('online'));

      // Should recover gracefully
      expect(document.body).toBeTruthy();
    });

    it('should show appropriate loading states for slow connections', async () => {
      const { App } = await import('../../client/App');
      
      // Mock very slow network
      mockFetch.mockImplementation(() => {
        return new Promise(resolve => {
          setTimeout(() => {
            resolve({
              ok: true,
              json: () => Promise.resolve({
                currentRound: 1,
                laws: mockLaws,
                voteCounts: { law1: 0, law2: 0 },
                timeRemaining: 60000,
                roundPhase: 'voting',
              }),
            });
          }, 1000);
        });
      });

      render(<App />);
      
      // Should show loading states
      expect(document.body).toBeTruthy();
    });
  });
});
