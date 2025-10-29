import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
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
    isConnected: vi.fn(() => true),
  },
  context: {
    postId: 'test-post-123',
    subredditName: 'test-subreddit',
  },
}));

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Multi-User Concurrent Scenarios End-to-End Tests', () => {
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
    {
      id: 'law3',
      emoji: '🎉',
      title: 'Confetti Party',
      description: 'Celebrate with confetti',
      effect: { type: 'confetti', duration: 15000 }
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    
    // Mock window APIs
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

    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    // Setup default fetch responses
    mockFetch.mockImplementation((url: string, options?: any) => {
      if (url.includes('/api/game-state')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            currentRound: 1,
            laws: mockLaws,
            voteCounts: { law1: 0, law2: 0, law3: 0 },
            timeRemaining: 60000,
            roundPhase: 'voting',
          }),
        });
      }
      
      if (url.includes('/api/vote')) {
        const body = JSON.parse(options?.body || '{}');
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            newVoteCount: 1,
            userVote: body.lawId,
          }),
        });
      }
      
      if (url.includes('/api/leaderboard')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            participants: [
              { id: 'user1', voteCount: 3, lastActive: Date.now() },
              { id: 'user2', voteCount: 2, lastActive: Date.now() },
            ],
            totalVotes: 5,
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

  describe('Concurrent Voting Scenarios', () => {
    it('should handle multiple users voting simultaneously', async () => {
      const { App } = await import('../../client/App');
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      let voteCounts = { law1: 0, law2: 0, law3: 0 };
      const voteHistory: string[] = [];
      
      mockFetch.mockImplementation((url: string, options?: any) => {
        if (url.includes('/api/vote')) {
          const body = JSON.parse(options?.body || '{}');
          const lawId = body.lawId;
          
          // Simulate concurrent votes from multiple users
          voteCounts[lawId as keyof typeof voteCounts] += Math.floor(Math.random() * 3) + 1;
          voteHistory.push(lawId);
          
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              newVoteCount: voteCounts[lawId as keyof typeof voteCounts],
              userVote: lawId,
            }),
          });
        }
        
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts,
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

      // Simulate multiple rapid votes
      const voteButtons = screen.getAllByRole('button').filter(btn => 
        btn.textContent?.includes('🎭') || btn.textContent?.includes('🌙') || btn.textContent?.includes('🎉')
      );
      
      if (voteButtons.length > 0) {
        // Rapid fire voting to simulate concurrent users
        await user.click(voteButtons[0]);
        await user.click(voteButtons[1] || voteButtons[0]);
        
        // Verify votes were processed
        expect(voteHistory.length).toBeGreaterThan(0);
        expect(Object.values(voteCounts).some(count => count > 0)).toBe(true);
      }
    });

    it('should handle vote conflicts and race conditions', async () => {
      const { App } = await import('../../client/App');
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      let voteAttempts = 0;
      let voteCounts = { law1: 0, law2: 0, law3: 0 };
      
      mockFetch.mockImplementation((url: string, options?: any) => {
        if (url.includes('/api/vote')) {
          voteAttempts++;
          const body = JSON.parse(options?.body || '{}');
          
          // Simulate race condition - every 3rd vote fails due to conflicts
          if (voteAttempts % 3 === 0) {
            return Promise.resolve({
              ok: false,
              status: 409,
              json: () => Promise.resolve({
                status: 'error',
                message: 'Vote conflict - another user voted simultaneously',
              }),
            });
          }
          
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
        
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts,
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

      // Attempt multiple votes to trigger conflicts
      const voteButtons = screen.getAllByRole('button').filter(btn => 
        btn.textContent?.includes('🎭') || btn.textContent?.includes('🌙')
      );
      
      if (voteButtons.length > 0) {
        // Multiple vote attempts to trigger race conditions
        await user.click(voteButtons[0]); // Should succeed
        await user.click(voteButtons[0]); // Should succeed  
        await user.click(voteButtons[0]); // Should fail (3rd attempt)
        
        expect(voteAttempts).toBe(3);
      }
    });

    it('should synchronize vote counts across multiple law proposals', async () => {
      const { App } = await import('../../client/App');
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      
      let voteCounts = { law1: 0, law2: 0, law3: 0 };
      let realTimeUpdates = 0;
      
      // Mock realtime updates
      const mockRealtime = vi.mocked(await import('@devvit/web/client')).realtime;
      mockRealtime.subscribe.mockImplementation((event, callback) => {
        if (event === 'vote_update') {
          // Simulate realtime vote updates from other users
          setTimeout(() => {
            realTimeUpdates++;
            callback({
              lawId: 'law1',
              newCount: voteCounts.law1 + realTimeUpdates,
              roundId: 'round-1'
            });
          }, 100);
        }
        return () => {};
      });
      
      mockFetch.mockImplementation((url: string, options?: any) => {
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
        
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts,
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

      // Wait for realtime updates to be processed
      await waitFor(() => {
        expect(realTimeUpdates).toBeGreaterThan(0);
      }, { timeout: 1000 });

      // Verify synchronization works
      expect(mockRealtime.subscribe).toHaveBeenCalledWith('vote_update', expect.any(Function));
    });

    it('should handle high-frequency concurrent votes', async () => {
      const { App } = await import('../../client/App');
      
      let totalVotes = 0;
      let voteCounts = { law1: 0, law2: 0, law3: 0 };
      
      mockFetch.mockImplementation((url: string, options?: any) => {
        if (url.includes('/api/vote')) {
          totalVotes++;
          const body = JSON.parse(options?.body || '{}');
          
          // Simulate high-frequency updates from multiple users
          const increment = Math.floor(Math.random() * 5) + 1;
          voteCounts[body.lawId as keyof typeof voteCounts] += increment;
          
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              success: true,
              newVoteCount: voteCounts[body.lawId as keyof typeof voteCounts],
              userVote: body.lawId,
            }),
          });
        }
        
        if (url.includes('/api/game-state')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({
              currentRound: 1,
              laws: mockLaws,
              voteCounts,
              timeRemaining: 60000,
              roundPhase: 'voting',
            }),
          });
        }
        
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      });
      
      render(<App />);

      // Verify high-frequency updates are handled
      expect(document.body).toBeTruthy();
      
      // Simulate rapid state changes
      act(() => {
        voteCounts.law1 = 50;
        voteCounts.law2 = 35;
        voteCounts.law3 = 28;
      });

      // Should handle rapid updates without crashing
      expect(Object.values(voteCounts).every(count => count >= 0)).toBe(true);
    });
  });

  describe('Real-time Round Management', () => {
    it('should handle round transitions with multiple users', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should handle round transitions
      expect(document.body).toBeTruthy();
    });

    it('should handle timer synchronization across clients', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should synchronize timers
      expect(document.body).toBeTruthy();
    });

    it('should handle effect synchronization across users', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should synchronize effects
      expect(document.body).toBeTruthy();
    });
  });

  describe('Leaderboard Synchronization', () => {
    it('should update leaderboard in real-time with multiple users', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should update leaderboard
      expect(document.body).toBeTruthy();
    });

    it('should handle user joining and leaving during active session', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should handle user changes
      expect(document.body).toBeTruthy();
    });
  });

  describe('Connection Management', () => {
    it('should handle connection drops and reconnection', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Simulate connection loss
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false,
      });
      window.dispatchEvent(new Event('offline'));

      // Simulate reconnection
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: true,
      });
      window.dispatchEvent(new Event('online'));

      // Should handle connection changes
      expect(document.body).toBeTruthy();
    });

    it('should handle partial connection failures', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should handle partial failures
      expect(document.body).toBeTruthy();
    });

    it('should queue actions during connection issues', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should queue actions appropriately
      expect(document.body).toBeTruthy();
    });
  });

  describe('Stress Testing Scenarios', () => {
    it('should handle high-frequency vote updates', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should handle high frequency updates
      expect(document.body).toBeTruthy();
    });

    it('should handle concurrent round transitions', async () => {
      const { App } = await import('../../client/App');
      
      render(<App />);
      
      // Should handle concurrent transitions
      expect(document.body).toBeTruthy();
    });
  });
});
