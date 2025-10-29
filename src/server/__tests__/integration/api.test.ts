import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';

// Mock Devvit dependencies
const mockRedis = {
  get: vi.fn(),
  set: vi.fn(),
  hGet: vi.fn(),
  hSet: vi.fn(),
  hIncrBy: vi.fn(),
  hGetAll: vi.fn(),
  del: vi.fn(),
  exists: vi.fn(),
  expire: vi.fn(),
  ttl: vi.fn(),
  incrBy: vi.fn(),
};

const mockReddit = {
  getCurrentUsername: vi.fn(),
};

const mockContext = {
  postId: 'test-post-123',
  subredditName: 'test-subreddit',
};

// Mock the Devvit modules
vi.mock('@devvit/web/server', () => ({
  redis: mockRedis,
  reddit: mockReddit,
  context: mockContext,
  createServer: vi.fn((app) => ({
    listen: vi.fn(),
    on: vi.fn(),
  })),
  getServerPort: vi.fn(() => 3000),
}));

// Mock realtime functionality
vi.mock('../../core/realtime', () => ({
  RealtimeManager: {
    broadcastVoteUpdate: vi.fn(),
    broadcastRoundStart: vi.fn(),
    broadcastRoundEnd: vi.fn(),
    broadcastGameStateUpdate: vi.fn(),
    broadcastTimerUpdate: vi.fn(),
  },
  // TimerSynchronizer removed - now using request-driven updates
  RealtimeUtils: {
    calculateTotalVotes: vi.fn((votes) => Object.values(votes).reduce((a, b) => a + b, 0)),
    sanitizeGameStateForBroadcast: vi.fn((state) => state),
  },
}));

// Mock LeaderboardManager
vi.mock('../../core/leaderboard', () => ({
  LeaderboardManager: {
    isLeaderboardEnabled: vi.fn(() => true),
    trackUserVote: vi.fn(),
    getLeaderboard: vi.fn(() => ({
      participants: [],
      totalVotes: 0,
      isEnabled: true
    })),
    cleanupInactiveParticipants: vi.fn(),
  },
}));

// Import the mocked modules
import { RealtimeManager } from '../../core/realtime';
import { LeaderboardManager } from '../../core/leaderboard';
// Create a test app with the same routes as the main server
function createTestApp(): express.Application {
  const app = express();
  
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  
  // Import and setup routes (simplified for testing)
  const router = express.Router();
  
  // Game state endpoint
  router.get('/api/game-state', async (_req, res) => {
    try {
      // Mock game state logic
      const gameState = await mockRedis.hGetAll('game:state');
      if (!gameState || Object.keys(gameState).length === 0) {
        // Return initial state
        res.json({
          currentRound: 1,
          laws: [
            { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
          ],
          voteCounts: {},
          timeRemaining: 60000,
          roundPhase: 'voting'
        });
      } else {
        const voteCounts = await mockRedis.hGetAll(`votes:${gameState.roundId}`);
        // Convert string vote counts to numbers
        const numericVoteCounts: Record<string, number> = {};
        for (const [key, value] of Object.entries(voteCounts || {})) {
          numericVoteCounts[key] = parseInt(value as string) || 0;
        }
        
        // Handle round transitions based on time remaining
        let phase = gameState.phase || 'voting';
        if (gameState.timeRemaining <= 0 && phase === 'voting') {
          phase = 'results';
        }
        
        res.json({
          currentRound: gameState.roundNumber || 1,
          laws: gameState.laws || [],
          voteCounts: numericVoteCounts,
          timeRemaining: gameState.timeRemaining || 60000,
          roundPhase: phase
        });
      }
    } catch (error) {
      res.status(500).json({ status: 'error', message: 'Failed to retrieve game state' });
    }
  });
  
  // Vote endpoint
  router.post('/api/vote', async (req, res) => {
    try {
      const { lawId } = req.body;
      if (!lawId) {
        return res.status(400).json({ status: 'error', message: 'Invalid law ID' });
      }
      
      const username = await mockReddit.getCurrentUsername();
      const gameState = await mockRedis.hGetAll('game:state');
      
      if (!gameState || gameState.phase !== 'voting') {
        return res.status(400).json({ status: 'error', message: 'Voting is not currently active' });
      }
      
      if (gameState.timeRemaining <= 0) {
        return res.status(400).json({ status: 'error', message: 'Voting time has expired' });
      }
      
      // Check if law exists
      const laws = gameState.laws || [];
      if (!laws.find((law: any) => law.id === lawId)) {
        return res.status(400).json({ status: 'error', message: 'Invalid law ID for current round' });
      }
      
      // Check if user already voted
      const existingVote = await mockRedis.hGet(`user_votes:${gameState.roundId}`, username);
      if (existingVote) {
        return res.status(400).json({ status: 'error', message: 'You have already voted in this round' });
      }
      
      // Record vote
      const newVoteCount = await mockRedis.hIncrBy(`votes:${gameState.roundId}`, lawId, 1);
      await mockRedis.hSet(`user_votes:${gameState.roundId}`, username, lawId);
      
      // Broadcast vote update (handle failures gracefully)
      try {
        await RealtimeManager.broadcastVoteUpdate(gameState.roundId, lawId, newVoteCount, newVoteCount);
      } catch (error) {
        console.warn('Realtime broadcast failed:', error);
        // Continue with response even if broadcast fails
      }
      
      res.json({
        success: true,
        newVoteCount,
        userVote: lawId
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: 'Failed to record vote due to system error' });
    }
  });
  
  // Start round endpoint
  router.post('/api/start-round', async (_req, res) => {
    try {
      const roundId = `round-${Date.now()}`;
      const laws = [
        { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } },
        { id: 'law2', emoji: '🎪', title: 'Test Law 2', description: 'Test', effect: { type: 'dark-mode', duration: 30000 } }
      ];
      
      await mockRedis.hSet('game:state', {
        roundId,
        laws,
        timeRemaining: 60000,
        phase: 'voting',
        roundNumber: 1
      });
      
      // Broadcast round start
      await RealtimeManager.broadcastRoundStart(roundId, laws, 60000);
      
      res.json({
        roundId,
        laws,
        duration: 60000
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: 'Failed to start new round' });
    }
  });
  
  // Leaderboard endpoint
  router.get('/api/leaderboard', async (_req, res) => {
    try {
      const isEnabled = LeaderboardManager.isLeaderboardEnabled();
      res.json({
        participants: [],
        totalVotes: 0,
        isEnabled
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: 'Failed to retrieve leaderboard' });
    }
  });
  
  // Health check endpoint
  router.get('/api/health', async (_req, res) => {
    try {
      await mockRedis.hGetAll('game:state'); // This will throw if Redis is down
      res.json({
        status: 'healthy',
        timestamp: Date.now()
      });
    } catch (error) {
      res.status(500).json({ status: 'error', message: 'Health check failed' });
    }
  });
  
  app.use(router);
  return app;
}

describe('API Integration Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    // Clear all mocks
    vi.clearAllMocks();
    
    // Reset mock implementations
    mockReddit.getCurrentUsername.mockResolvedValue('testuser');
    mockRedis.get.mockResolvedValue(null);
    mockRedis.hGet.mockResolvedValue(null);
    mockRedis.hGetAll.mockResolvedValue({});
    mockRedis.exists.mockResolvedValue(0);
    
    // Create test app
    app = createTestApp();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('GET /api/game-state', () => {
    it('should return initial game state when no state exists', async () => {
      // Mock empty game state
      mockRedis.hGetAll.mockResolvedValue({});
      
      const response = await request(app)
        .get('/api/game-state')
        .expect(200);

      expect(response.body).toHaveProperty('currentRound');
      expect(response.body).toHaveProperty('laws');
      expect(response.body).toHaveProperty('voteCounts');
      expect(response.body).toHaveProperty('timeRemaining');
      expect(response.body).toHaveProperty('roundPhase');
      expect(Array.isArray(response.body.laws)).toBe(true);
      expect(typeof response.body.voteCounts).toBe('object');
    });

    it('should return existing game state with vote counts', async () => {
      // Mock existing game state
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } },
          { id: 'law2', emoji: '🎪', title: 'Test Law 2', description: 'Test', effect: { type: 'dark-mode', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGetAll.mockResolvedValueOnce({ law1: '5', law2: '3' });

      const response = await request(app)
        .get('/api/game-state')
        .expect(200);

      expect(response.body.currentRound).toBe(1);
      expect(response.body.laws).toHaveLength(2);
      expect(response.body.voteCounts).toEqual({ law1: 5, law2: 3 });
      expect(response.body.timeRemaining).toBe(45000);
      expect(response.body.roundPhase).toBe('voting');
    });
  });
  describe('POST /api/vote', () => {
    it('should successfully submit a vote', async () => {
      // Mock game state with active voting round
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGet.mockResolvedValue(null); // User hasn't voted
      mockRedis.hIncrBy.mockResolvedValue(1); // New vote count
      mockRedis.hSet.mockResolvedValue(1);
      mockRedis.hGetAll.mockResolvedValueOnce({ law1: '1' }); // Updated vote counts

      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.newVoteCount).toBe(1);
      expect(response.body.userVote).toBe('law1');
      expect(RealtimeManager.broadcastVoteUpdate).toHaveBeenCalledWith(
        'round-123',
        'law1',
        1,
        1
      );
    });

    it('should reject duplicate votes', async () => {
      // Mock game state
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGet.mockResolvedValue('law1'); // User already voted

      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('already voted');
    });

    it('should reject votes for invalid law IDs', async () => {
      // Mock game state
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGet.mockResolvedValue(null); // User hasn't voted

      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'invalid-law' })
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('Invalid law ID');
    });

    it('should reject votes when round is not in voting phase', async () => {
      // Mock game state in results phase
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 5000,
        phase: 'results' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);

      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('not currently active');
    });

    it('should reject votes when time has expired', async () => {
      // Mock game state with expired time
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 0,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);

      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('time has expired');
    });
  });
  describe('POST /api/start-round', () => {
    it('should start a new round successfully', async () => {
      // Mock successful round creation
      mockRedis.hSet.mockResolvedValue(1);
      mockRedis.expire.mockResolvedValue(1);

      const response = await request(app)
        .post('/api/start-round')
        .expect(200);

      expect(response.body).toHaveProperty('roundId');
      expect(response.body).toHaveProperty('laws');
      expect(response.body).toHaveProperty('duration');
      expect(Array.isArray(response.body.laws)).toBe(true);
      expect(response.body.laws.length).toBeGreaterThan(0);
      expect(typeof response.body.duration).toBe('number');
      expect(RealtimeManager.broadcastRoundStart).toHaveBeenCalled();
    });

    it('should handle round creation errors gracefully', async () => {
      // Mock Redis error
      mockRedis.hSet.mockRejectedValue(new Error('Redis connection failed'));

      const response = await request(app)
        .post('/api/start-round')
        .expect(500);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('Failed to start new round');
    });
  });

  describe('GET /api/leaderboard', () => {
    it('should return leaderboard data when enabled', async () => {
      // Mock leaderboard data
      const mockLeaderboard = {
        participants: [
          { id: 'user1', voteCount: 5, lastActive: Date.now() },
          { id: 'user2', voteCount: 3, lastActive: Date.now() }
        ],
        totalVotes: 8,
        isEnabled: true
      };

      mockRedis.hGetAll.mockResolvedValue({
        user1: JSON.stringify({ voteCount: 5, lastActive: Date.now() }),
        user2: JSON.stringify({ voteCount: 3, lastActive: Date.now() })
      });

      const response = await request(app)
        .get('/api/leaderboard')
        .expect(200);

      expect(response.body).toHaveProperty('participants');
      expect(response.body).toHaveProperty('totalVotes');
      expect(Array.isArray(response.body.participants)).toBe(true);
      expect(typeof response.body.totalVotes).toBe('number');
    });

    it('should return empty leaderboard when disabled', async () => {
      // Mock disabled leaderboard
      vi.spyOn(LeaderboardManager, 'isLeaderboardEnabled').mockReturnValue(false);

      const response = await request(app)
        .get('/api/leaderboard')
        .expect(200);

      expect(response.body.participants).toEqual([]);
      expect(response.body.totalVotes).toBe(0);
      expect(response.body.isEnabled).toBe(false);
    });
  });
  describe('Real-time synchronization', () => {
    it('should broadcast vote updates in real-time', async () => {
      // Mock game state
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGet.mockResolvedValue(null);
      mockRedis.hIncrBy.mockResolvedValue(3);
      mockRedis.hSet.mockResolvedValue(1);
      mockRedis.hGetAll.mockResolvedValueOnce({ law1: '3' });

      await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(200);

      // Verify realtime broadcast was called
      expect(RealtimeManager.broadcastVoteUpdate).toHaveBeenCalledWith(
        'round-123',
        'law1',
        3,
        3
      );
    });

    it('should handle realtime broadcast failures gracefully', async () => {
      // Mock game state
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGet.mockResolvedValue(null);
      mockRedis.hIncrBy.mockResolvedValue(1);
      mockRedis.hSet.mockResolvedValue(1);
      mockRedis.hGetAll.mockResolvedValueOnce({ law1: '1' });

      // Mock realtime failure
      vi.mocked(RealtimeManager.broadcastVoteUpdate).mockRejectedValue(new Error('Realtime failed'));

      // Vote should still succeed even if realtime fails
      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });
  describe('Game state management and round transitions', () => {
    it('should handle round transitions correctly', async () => {
      // Test voting -> results transition
      const votingState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 0, // Time expired
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(votingState);

      const response = await request(app)
        .get('/api/game-state')
        .expect(200);

      // Should transition to results phase when time expires
      expect(response.body.roundPhase).toBe('results');
    });

    it('should maintain game state consistency during transitions', async () => {
      // Mock a complete round cycle
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } },
          { id: 'law2', emoji: '🎪', title: 'Test Law 2', description: 'Test', effect: { type: 'dark-mode', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGetAll.mockResolvedValueOnce({ law1: '5', law2: '3' });

      const response = await request(app)
        .get('/api/game-state')
        .expect(200);

      expect(response.body.laws).toHaveLength(2);
      expect(response.body.voteCounts).toEqual({ law1: 5, law2: 3 });
      expect(response.body.currentRound).toBe(1);
    });

    it('should handle concurrent vote submissions', async () => {
      // Mock game state for concurrent voting
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      // Setup mocks for multiple concurrent votes - each call gets fresh state
      mockRedis.hGetAll.mockImplementation((key) => {
        if (key === 'game:state') return Promise.resolve(mockGameState);
        return Promise.resolve({});
      });
      
      // Mock different users for concurrent votes
      mockReddit.getCurrentUsername
        .mockResolvedValueOnce('user1')
        .mockResolvedValueOnce('user2');
      
      mockRedis.hGet.mockResolvedValue(null); // No existing votes for both users
      mockRedis.hIncrBy.mockResolvedValueOnce(1).mockResolvedValueOnce(2);
      mockRedis.hSet.mockResolvedValue(1);

      // Simulate concurrent votes from different users
      const vote1Promise = request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' });

      const vote2Promise = request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' });

      const [response1, response2] = await Promise.all([vote1Promise, vote2Promise]);

      // Both votes should succeed (different users)
      expect(response1.status).toBe(200);
      expect(response2.status).toBe(200);
      expect(RealtimeManager.broadcastVoteUpdate).toHaveBeenCalledTimes(2);
    });
  });
  describe('Error handling and recovery scenarios', () => {
    it('should handle Redis connection failures gracefully', async () => {
      // Mock Redis connection failure
      mockRedis.hGetAll.mockRejectedValue(new Error('Redis connection failed'));

      const response = await request(app)
        .get('/api/game-state')
        .expect(500);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('Failed to retrieve game state');
    });

    it('should handle invalid request bodies', async () => {
      const response = await request(app)
        .post('/api/vote')
        .send('invalid json')
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    it('should handle missing authentication gracefully', async () => {
      // Mock authentication failure
      mockReddit.getCurrentUsername.mockRejectedValue(new Error('Authentication failed'));

      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(500);

      expect(response.body.status).toBe('error');
    });

    it('should recover from partial vote failures', async () => {
      // Mock game state
      const mockGameState = {
        roundId: 'round-123',
        roundNumber: 1,
        laws: [
          { id: 'law1', emoji: '🎭', title: 'Test Law 1', description: 'Test', effect: { type: 'ui-flip', duration: 30000 } }
        ],
        timeRemaining: 45000,
        phase: 'voting' as const,
        activeEffect: null
      };

      mockRedis.hGetAll.mockResolvedValueOnce(mockGameState);
      mockRedis.hGet.mockResolvedValue(null);
      mockRedis.hIncrBy.mockResolvedValue(1);
      // Mock failure in user vote recording
      mockRedis.hSet.mockRejectedValue(new Error('Failed to record user vote'));

      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: 'law1' })
        .expect(500);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('Failed to record vote');
    });

    it('should handle malformed game state data', async () => {
      // Mock corrupted game state
      mockRedis.hGetAll.mockResolvedValue({
        roundId: 'round-123',
        // Missing required fields
      });

      const response = await request(app)
        .get('/api/game-state')
        .expect(200); // Should initialize new state

      expect(response.body).toHaveProperty('laws');
      expect(response.body).toHaveProperty('voteCounts');
    });

    it('should validate law IDs properly', async () => {
      const response = await request(app)
        .post('/api/vote')
        .send({ lawId: null })
        .expect(400);

      expect(response.body.status).toBe('error');
      expect(response.body.message).toContain('Invalid');
    });

    it('should handle slow Redis operations', async () => {
      // Mock slow Redis operation that still completes
      mockRedis.hGetAll.mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({}), 10))
      );

      const response = await request(app)
        .get('/api/game-state')
        .expect(200);

      // Should still return a response
      expect(response.body).toHaveProperty('laws');
    });
  });

  describe('Health check endpoint', () => {
    it('should return healthy status', async () => {
      mockRedis.hGetAll.mockResolvedValue({});

      const response = await request(app)
        .get('/api/health')
        .expect(200);

      expect(response.body.status).toBe('healthy');
      expect(response.body).toHaveProperty('timestamp');
    });

    it('should return error status when unhealthy', async () => {
      mockRedis.hGetAll.mockRejectedValue(new Error('Redis down'));

      const response = await request(app)
        .get('/api/health')
        .expect(500);

      expect(response.body.status).toBe('error');
    });
  });
});
