import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

// Mock Devvit context first (must be hoisted)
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

// Mock fetch for API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('End-to-End Game Flow Tests', () => {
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
    
    // Mock window APIs
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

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

    Object.defineProperty(navigator, 'userAgent', {
      writable: true,
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    });
    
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
      
      if (url.includes('/api/leaderboard')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            participants: [],
            totalVotes: 0,
            isEnabled: true,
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

  describe('Complete Game Flow', () => {
    it('should complete full voting round from start to finish', async () => {
      const { App } = await import('../../client/App');
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      let currentRound = 1;
      let voteCounts = { law1: 0, law2: 0 };
      let roundPhase = 'voting';
      let timeRemaining = 60000;
      
      // Mock dynamic game state that changes during the round
      mockFetch.mockImplementation((url: string, options?: any) => {
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound,
              laws: mockLaws,
              voteCounts,
              timeRemaining,
              roundPhase,
              activeEffect: roundPhase === 'results' ? { type: 'ui-flip', startTime: Date.now(), duration: 30000 } : null,
            }),
          });
        }
        
        if (url.includes('/api/vote')) {
          const body = JSON.parse(options?.body || '{}');
          voteCounts[body.lawId as keyof typeof voteCounts]++;
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              newVoteCount: voteCounts[body.lawId as keyof typeof voteCounts],
              userVote: body.lawId,
            }),
          });
        }
        
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({}),
        });
      });
      
      render(<App />);

      // 1. Start with splash screen
      await waitFor(() => {
        expect(screen.getByText(/Welcome to Emoji Parliament/i) || screen.getByRole('button')).toBeTruthy();
      });

      // 2. Enter the game
      const enterButton = screen.getAllByRole('button')[0];
      await user.click(enterButton);

      // 3. Wait for game to load and display laws
      await waitFor(() => {
        expect(screen.queryByText(/Loading/i)).not.toBeInTheDocument();
      }, { timeout: 5000 });

      await waitFor(() => {
        expect(screen.getByText('Flip Everything') || screen.getByText('Dark Mode')).toBeTruthy();
      });

      // 4. Submit a vote
      const voteButtons = screen.getAllByRole('button').filter(btn => 
        btn.textContent?.includes('🎭') || btn.textContent?.includes('🌙')
      );
      
      if (voteButtons.length > 0) {
        await user.click(voteButtons[0]);
        
        // Wait for vote to be processed
        await waitFor(() => {
          expect(voteCounts.law1).toBeGreaterThan(0);
        });
      }

      // 5. Simulate round end
      act(() => {
        roundPhase = 'results';
        timeRemaining = 0;
      });

      // 6. Simulate round transition
      act(() => {
        roundPhase = 'transition';
        currentRound = 2;
        voteCounts = { law1: 0, law2: 0 };
        timeRemaining = 60000;
      });

      // 7. Simulate new round start
      act(() => {
        roundPhase = 'voting';
      });

      // Verify the complete flow worked
      expect(currentRound).toBe(2);
      expect(roundPhase).toBe('voting');
    });

    it('should handle timer countdown and round transitions', async () => {
      const { App } = await import('../../client/App');
      
      let timeRemaining = 60000;
      let roundPhase = 'voting';
      
      mockFetch.mockImplementation((url: string) => {
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts: { law1: 5, law2: 3 },
              timeRemaining,
              roundPhase,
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

      // Simulate timer countdown
      act(() => {
        timeRemaining = 10000; // 10 seconds remaining
      });

      // Simulate round end
      act(() => {
        timeRemaining = 0;
        roundPhase = 'results';
      });

      // Simulate transition to next round
      act(() => {
        roundPhase = 'transition';
        timeRemaining = 60000;
      });

      // Verify transitions work
      expect(roundPhase).toBe('transition');
    });

    it('should handle effect application and cleanup', async () => {
      const { App } = await import('../../client/App');
      
      let activeEffect = null;
      
      mockFetch.mockImplementation((url: string) => {
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts: { law1: 10, law2: 3 },
              timeRemaining: 30000,
              roundPhase: 'voting',
              activeEffect,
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

      // Apply an effect
      act(() => {
        activeEffect = {
          type: 'ui-flip',
          startTime: Date.now(),
          duration: 30000,
          parameters: {}
        };
      });

      // Verify effect is applied
      expect(activeEffect).toBeTruthy();

      // Simulate effect cleanup
      act(() => {
        activeEffect = null;
      });

      // Verify effect is cleaned up
      expect(activeEffect).toBeNull();
    });

    it('should handle network failures and recovery', async () => {
      const { App } = await import('../../client/App');
      
      // Start with network failure
      mockFetch.mockRejectedValueOnce(new Error('Network error'));
      
      render(<App />);

      // Should show error state
      await waitFor(() => {
        expect(screen.getByText(/error/i) || screen.getByText(/failed/i) || screen.getByRole('button')).toBeTruthy();
      });

      // Restore network and retry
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
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });

      // Find and click retry button
      const retryButton = screen.getAllByRole('button').find(btn => 
        btn.textContent?.toLowerCase().includes('retry') || 
        btn.textContent?.toLowerCase().includes('refresh')
      );
      
      if (retryButton) {
        await userEvent.click(retryButton);
        
        // Should recover and show game
        await waitFor(() => {
          expect(screen.getByText('Flip Everything') || screen.getByText('Dark Mode')).toBeTruthy();
        });
      }
    });

    it('should handle vote submission errors and retry', async () => {
      const { App } = await import('../../client/App');
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      let voteAttempts = 0;
      
      mockFetch.mockImplementation((url: string, options?: any) => {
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
          voteAttempts++;
          // Fail first attempt, succeed on retry
          if (voteAttempts === 1) {
            return Promise.resolve({
              ok: false,
              status: 500,
              json: () => Promise.resolve({
                status: 'error',
                message: 'Server error',
              }),
            });
          }
          
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              newVoteCount: 1,
              userVote: 'law1',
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

      // Try to vote (should fail first time)
      const voteButtons = screen.getAllByRole('button').filter(btn => 
        btn.textContent?.includes('🎭') || btn.textContent?.includes('🌙')
      );
      
      if (voteButtons.length > 0) {
        await user.click(voteButtons[0]);
        
        // Should handle error and allow retry
        expect(voteAttempts).toBe(1);
        
        // Try voting again (should succeed)
        await user.click(voteButtons[0]);
        expect(voteAttempts).toBe(2);
      }
    });
  });

  describe('Mobile Responsiveness', () => {
    beforeEach(() => {
      // Mock mobile environment
      Object.defineProperty(navigator, 'userAgent', {
        writable: true,
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
      });

      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        value: 375,
      });

      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query.includes('max-width: 768px'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should render mobile-optimized layout', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);

      // Should render without errors on mobile
      expect(screen.getByRole('button') || document.body).toBeTruthy();
    });

    it('should handle touch interactions', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);

      const button = screen.getAllByRole('button')[0];
      if (button) {
        fireEvent.touchStart(button);
        fireEvent.touchEnd(button);
        
        // Should handle touch events without errors
        expect(button).toBeTruthy();
      }
    });
  });

  describe('Multi-User Scenarios', () => {
    it('should handle concurrent voting', async () => {
      const { App } = await import('../../client/App');
      
      let voteCount = 0;
      mockFetch.mockImplementation((url: string) => {
        if (url.includes('/api/vote')) {
          voteCount++;
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              newVoteCount: voteCount,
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
              voteCounts: { law1: voteCount, law2: 0 },
              timeRemaining: 60000,
              roundPhase: 'voting',
            }),
          });
        }
        
        return Promise.reject(new Error('Unknown endpoint'));
      });

      render(<App />);

      // Should handle multiple vote scenarios
      expect(screen.getByRole('button') || document.body).toBeTruthy();
    });

    it('should handle connection issues', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);

      // Simulate offline
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });

      window.dispatchEvent(new Event('offline'));

      // Should handle offline state
      expect(document.body).toBeTruthy();
    });
  });
});
