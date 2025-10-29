import express from 'express';
import { 
  InitResponse, 
  IncrementResponse, 
  DecrementResponse,
  GameStateResponse,
  VoteRequest,
  VoteResponse,
  StartRoundResponse,
  LeaderboardResponse,
  ErrorResponse
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { GameStateManager, RoundManager, EffectManager } from './core/gameState';
import { RealtimeManager, RealtimeUtils } from './core/realtime';
import { LeaderboardManager } from './core/leaderboard';
import { GameUtils } from '../shared/utils/game';
import { 
  errorHandler, 
  asyncHandler, 
  createHealthCheck,
  AppError,
  ErrorType,
  ValidationUtils,
  SpamPrevention,
  formatErrorResponse
} from './utils/errorHandling';

const app = express();

// Middleware for JSON body parsing with error handling
app.use(express.json({ 
  limit: '1mb',
  strict: true,
  type: 'application/json'
}));

// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Middleware for plain text body parsing
app.use(express.text({ limit: '1mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Health check endpoint (before other routes)
app.get('/api/health', createHealthCheck());
app.get('/api/ping', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

const router = express.Router();

router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const [count, username] = await Promise.all([
        redis.get('count'),
        reddit.getCurrentUsername(),
      ]);

      res.json({
        type: 'init',
        postId: postId,
        count: count ? parseInt(count) : 0,
        username: username ?? 'anonymous',
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

router.post<{ postId: string }, IncrementResponse | { status: string; message: string }, unknown>(
  '/api/increment',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', 1),
      postId,
      type: 'increment',
    });
  }
);

router.post<{ postId: string }, DecrementResponse | { status: string; message: string }, unknown>(
  '/api/decrement',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', -1),
      postId,
      type: 'decrement',
    });
  }
);

router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// ===== EMOJI PARLIAMENT GAME API ENDPOINTS =====

// Get current game state
router.get<{}, GameStateResponse | ErrorResponse>(
  '/api/game-state',
  asyncHandler(async (_req, res): Promise<void> => {
    try {
      let gameState = await GameStateManager.getCurrentGameState();
      
      // Initialize new round if no game state exists
      if (!gameState) {
        console.log('No game state found, initializing new round');
        gameState = await GameStateManager.initializeNewRound();
        
        // Broadcast new round start
        await RealtimeManager.broadcastRoundStart(
          gameState.roundId,
          gameState.laws.map(law => ({
            id: law.id,
            emoji: law.emoji,
            title: law.title,
            description: law.description,
          })),
          gameState.timeRemaining
        );
      } else {
        // Handle game state transitions within request context
        gameState = await handleGameStateTransitions(gameState);
      }

      // Get current vote counts with fallback
      let voteCounts: Record<string, number> = {};
      try {
        voteCounts = await GameStateManager.getVoteCounts(gameState.roundId);
      } catch (error) {
        console.warn('Failed to get vote counts, using empty counts:', error);
        // Initialize empty vote counts for all laws
        for (const law of gameState.laws) {
          voteCounts[law.id] = 0;
        }
      }

      const response: GameStateResponse = {
        currentRound: gameState.roundNumber,
        laws: gameState.laws,
        voteCounts,
        timeRemaining: gameState.timeRemaining,
        ...(gameState.activeEffect && { activeEffect: gameState.activeEffect }),
        roundPhase: gameState.phase,
      };

      res.json(response);
    } catch (error) {
      console.error('Error getting game state:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Failed to retrieve game state',
        ErrorType.GAME_STATE,
        500,
        true,
        { error: error instanceof Error ? error.message : String(error) }
      );
    }
  })
);

// Submit a vote
router.post<{}, VoteResponse | ErrorResponse, VoteRequest>(
  '/api/vote',
  asyncHandler(async (req, res): Promise<void> => {
    // Validate request body
    if (!req.body || typeof req.body !== 'object') {
      throw new AppError('Invalid request body', ErrorType.VALIDATION, 400);
    }

    const { lawId } = req.body;
    
    // Validate law ID
    const validatedLawId = ValidationUtils.validateLawId(lawId);

    // Get current user ID from Reddit context
    const username = await reddit.getCurrentUsername();
    const validatedUsername = ValidationUtils.validateUsername(username);

    // Check for spam/rate limiting
    await SpamPrevention.checkVoteSpam(validatedUsername);

    // Get current game state and handle transitions
    let gameState = await GameStateManager.getCurrentGameState();
    if (!gameState) {
      throw new AppError('No active game round', ErrorType.GAME_STATE, 400);
    }
    
    // Handle game state transitions within request context
    gameState = await handleGameStateTransitions(gameState);

    // Check if round is still in voting phase
    if (gameState.phase !== 'voting') {
      throw new AppError(
        `Voting is not currently active. Current phase: ${gameState.phase}`,
        ErrorType.GAME_STATE,
        400,
        true,
        { currentPhase: gameState.phase, roundId: gameState.roundId }
      );
    }

    // Check if round has expired
    if (gameState.timeRemaining <= 0) {
      throw new AppError('Voting time has expired', ErrorType.GAME_STATE, 400);
    }

    // Validate law ID exists in current round
    const validLaw = gameState.laws.find(law => law.id === validatedLawId);
    if (!validLaw) {
      throw new AppError(
        'Invalid law ID for current round',
        ErrorType.VALIDATION,
        400,
        true,
        { lawId: validatedLawId, roundId: gameState.roundId }
      );
    }

    // Check if user has already voted in this round
    const hasVoted = await GameStateManager.hasUserVoted(gameState.roundId, validatedUsername);
    if (hasVoted) {
      const existingVote = await GameStateManager.getUserVote(gameState.roundId, validatedUsername);
      throw new AppError(
        'You have already voted in this round',
        ErrorType.VALIDATION,
        400,
        true,
        { existingVote, roundId: gameState.roundId }
      );
    }

    try {
      // Record the vote atomically
      const newVoteCount = await GameStateManager.incrementVote(gameState.roundId, validatedLawId);
      await GameStateManager.recordUserVote(gameState.roundId, validatedUsername, validatedLawId);

      // Track user participation in leaderboard
      await LeaderboardManager.trackUserVote(validatedUsername);

      // Get updated vote counts for broadcasting
      const updatedVoteCounts = await GameStateManager.getVoteCounts(gameState.roundId);
      const totalVotes = RealtimeUtils.calculateTotalVotes(updatedVoteCounts);

      // Broadcast vote update to all connected clients
      await RealtimeManager.broadcastVoteUpdate(
        gameState.roundId,
        validatedLawId,
        newVoteCount,
        totalVotes
      );

      const response: VoteResponse = {
        success: true,
        newVoteCount,
        userVote: validatedLawId,
      };

      res.json(response);
    } catch (error) {
      // If vote recording fails, we need to handle potential inconsistency
      console.error('Vote recording failed:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Failed to record vote due to system error',
        ErrorType.INTERNAL,
        500,
        true,
        { lawId: validatedLawId, roundId: gameState.roundId }
      );
    }
  })
);

// Clear Redis state (for debugging/recovery purposes)
router.post<{}, { success: boolean; message: string } | ErrorResponse>(
  '/api/clear-state',
  asyncHandler(async (_req, res): Promise<void> => {
    try {
      // Clear all game-related Redis keys
      await redis.del('game_state');
      await redis.del('current_round');
      
      console.log('Cleared Redis game state for recovery');
      
      res.json({
        success: true,
        message: 'Game state cleared successfully'
      });
    } catch (error) {
      console.error('Error clearing game state:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Failed to clear game state',
        ErrorType.INTERNAL,
        500,
        true,
        { error: error instanceof Error ? error.message : String(error) }
      );
    }
  })
);

// Start a new round (for testing/admin purposes)
router.post<{}, StartRoundResponse | ErrorResponse>(
  '/api/start-round',
  asyncHandler(async (_req, res): Promise<void> => {
    try {
      // Get current game state to check if we need to transition
      const currentState = await GameStateManager.getCurrentGameState();
      
      // Force start new round regardless of current state
      const newGameState = await RoundManager.forceStartNewRound(currentState || undefined);

      // Broadcast new round start to all clients
      await RealtimeManager.broadcastRoundStart(
        newGameState.roundId,
        newGameState.laws.map(law => ({
          id: law.id,
          emoji: law.emoji,
          title: law.title,
          description: law.description,
        })),
        newGameState.timeRemaining
      );

      console.log(`Manual round start: ${newGameState.roundId}`);

      const response: StartRoundResponse = {
        roundId: newGameState.roundId,
        laws: newGameState.laws,
        duration: newGameState.timeRemaining,
      };

      res.json(response);
    } catch (error) {
      console.error('Error starting new round:', error);
      
      if (error instanceof AppError) {
        throw error;
      }
      
      throw new AppError(
        'Failed to start new round',
        ErrorType.GAME_STATE,
        500,
        true,
        { error: error instanceof Error ? error.message : String(error) }
      );
    }
  })
);

// Get leaderboard data
router.get<{}, LeaderboardResponse | ErrorResponse>(
  '/api/leaderboard',
  async (_req, res): Promise<void> => {
    try {
      // Check if leaderboard is enabled
      if (!LeaderboardManager.isLeaderboardEnabled()) {
        res.json({
          participants: [],
          totalVotes: 0,
          isEnabled: false
        });
        return;
      }

      const leaderboard = await LeaderboardManager.getLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to retrieve leaderboard',
      });
    }
  }
);

// Health check endpoint for realtime system
router.get('/api/health', asyncHandler(async (_req, res): Promise<void> => {
  try {
    const gameState = await GameStateManager.getCurrentGameState();
    
    res.json({
      status: 'healthy',
      gameState: gameState ? {
        roundId: gameState.roundId,
        phase: gameState.phase,
        timeRemaining: gameState.timeRemaining,
        roundNumber: gameState.roundNumber,
      } : null,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Health check error:', error);
    
    if (error instanceof AppError) {
      throw error;
    }
    
    throw new AppError(
      'Health check failed',
      ErrorType.INTERNAL,
      500,
      true,
      { error: error instanceof Error ? error.message : String(error) }
    );
  }
}));

// Use router middleware
app.use(router);

// Global error handling middleware (must be last)
app.use(errorHandler);

// ===== REQUEST-DRIVEN GAME STATE MANAGEMENT =====

// Helper function to handle game state transitions within request context
async function handleGameStateTransitions(currentGameState: any) {
  try {
    // Update time remaining based on Redis timer
    const updatedGameState = await GameStateManager.updateTimeRemaining(currentGameState);
    
    // Check for round transitions
    const transitionedGameState = await RoundManager.checkRoundTransition(updatedGameState);
    
    // Handle phase transitions and broadcast appropriate events
    if (currentGameState.phase !== transitionedGameState.phase) {
      console.log(`Phase transition: ${currentGameState.phase} -> ${transitionedGameState.phase} for round ${currentGameState.roundId}`);
      
      switch (transitionedGameState.phase) {
        case 'results':
          // Voting phase ended, broadcast results
          const voteCounts = await GameStateManager.getVoteCounts(currentGameState.roundId);
          const winningLaw = GameUtils.getWinningLaw(currentGameState.laws, voteCounts);
          
          console.log('Results phase - winning law:', winningLaw?.id, winningLaw?.title);
          console.log('Results phase - active effect:', transitionedGameState.activeEffect);
          
          await RealtimeManager.broadcastRoundEnd(
            currentGameState.roundId,
            winningLaw?.id || null,
            voteCounts,
            transitionedGameState.activeEffect
          );
          break;

        case 'voting':
          // New round started (direct transition from results)
          console.log(`New voting round started: ${transitionedGameState.roundId}`);
          
          // Broadcast new round start
          await RealtimeManager.broadcastRoundStart(
            transitionedGameState.roundId,
            transitionedGameState.laws.map(law => ({
              id: law.id,
              emoji: law.emoji,
              title: law.title,
              description: law.description,
            })),
            transitionedGameState.timeRemaining
          );
          break;
      }
    }

    // Clean up expired effects
    await EffectManager.cleanupExpiredEffects();

    return transitionedGameState;
  } catch (error) {
    console.error('Error handling game state transitions:', error);
    return currentGameState;
  }
}

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
