import express from 'express';
import { 
  InitResponse, 
  IncrementResponse, 
  DecrementResponse,
  GameStateResponse,
  VoteRequest,
  VoteResponse,
  StartRoundResponse,
  ErrorResponse
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { GameStateManager, RoundManager, EffectManager } from './core/gameState';
import { RealtimeManager, TimerSynchronizer, RealtimeUtils } from './core/realtime';
import { GameUtils } from '../shared/utils/game';

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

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
  async (_req, res): Promise<void> => {
    try {
      let gameState = await GameStateManager.getCurrentGameState();
      
      // Initialize new round if no game state exists
      if (!gameState) {
        gameState = await GameStateManager.initializeNewRound();
      }

      // Check for round transitions
      gameState = await RoundManager.checkRoundTransition(gameState);

      // Get current vote counts
      const voteCounts = await GameStateManager.getVoteCounts(gameState.roundId);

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
      res.status(500).json({
        status: 'error',
        message: 'Failed to retrieve game state',
      });
    }
  }
);

// Submit a vote
router.post<{}, VoteResponse | ErrorResponse, VoteRequest>(
  '/api/vote',
  async (req, res): Promise<void> => {
    try {
      const { lawId } = req.body;
      
      if (!lawId) {
        res.status(400).json({
          status: 'error',
          message: 'lawId is required',
        });
        return;
      }

      // Get current user ID from Reddit context
      const username = await reddit.getCurrentUsername();
      if (!username) {
        res.status(401).json({
          status: 'error',
          message: 'User authentication required',
        });
        return;
      }

      // Get current game state
      const gameState = await GameStateManager.getCurrentGameState();
      if (!gameState) {
        res.status(400).json({
          status: 'error',
          message: 'No active game round',
        });
        return;
      }

      // Check if round is still in voting phase
      if (gameState.phase !== 'voting') {
        res.status(400).json({
          status: 'error',
          message: 'Voting is not currently active',
        });
        return;
      }

      // Validate law ID exists in current round
      const validLaw = gameState.laws.find(law => law.id === lawId);
      if (!validLaw) {
        res.status(400).json({
          status: 'error',
          message: 'Invalid law ID',
        });
        return;
      }

      // Check if user has already voted in this round
      const hasVoted = await GameStateManager.hasUserVoted(gameState.roundId, username);
      if (hasVoted) {
        res.status(400).json({
          status: 'error',
          message: 'You have already voted in this round',
        });
        return;
      }

      // Record the vote atomically
      const newVoteCount = await GameStateManager.incrementVote(gameState.roundId, lawId);
      await GameStateManager.recordUserVote(gameState.roundId, username, lawId);

      // Get updated vote counts for broadcasting
      const updatedVoteCounts = await GameStateManager.getVoteCounts(gameState.roundId);
      const totalVotes = RealtimeUtils.calculateTotalVotes(updatedVoteCounts);

      // Broadcast vote update to all connected clients
      await RealtimeManager.broadcastVoteUpdate(
        gameState.roundId,
        lawId,
        newVoteCount,
        totalVotes
      );

      const response: VoteResponse = {
        success: true,
        newVoteCount,
        userVote: lawId,
      };

      res.json(response);
    } catch (error) {
      console.error('Error processing vote:', error);
      res.status(500).json({
        status: 'error',
        message: 'Failed to process vote',
      });
    }
  }
);

// Start a new round (for testing/admin purposes)
router.post<{}, StartRoundResponse | ErrorResponse>(
  '/api/start-round',
  async (_req, res): Promise<void> => {
    try {
      // Get current game state to check if we need to transition
      const currentState = await GameStateManager.getCurrentGameState();
      
      // Force start new round regardless of current state
      const newGameState = await RoundManager.forceStartNewRound(currentState || undefined);

      // Start timer synchronization for the new round
      TimerSynchronizer.startTimerSync(newGameState.roundId, newGameState.timeRemaining, 'voting');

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
      res.status(500).json({
        status: 'error',
        message: 'Failed to start new round',
      });
    }
  }
);

// Health check endpoint for realtime system
router.get('/api/health', async (_req, res): Promise<void> => {
  try {
    const gameState = await GameStateManager.getCurrentGameState();
    const timerStatus = TimerSynchronizer.getTimerStatus();
    
    res.json({
      status: 'healthy',
      gameState: gameState ? {
        roundId: gameState.roundId,
        phase: gameState.phase,
        timeRemaining: gameState.timeRemaining,
        roundNumber: gameState.roundNumber,
      } : null,
      timer: timerStatus,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Health check failed',
    });
  }
});

// Use router middleware
app.use(router);

// ===== GAME LOOP AND REALTIME MANAGEMENT =====

// Start game loop for automatic round management
let gameLoopInterval: NodeJS.Timeout | null = null;

const startGameLoop = () => {
  // Check game state every 2 seconds for more responsive transitions
  gameLoopInterval = setInterval(async () => {
    try {
      const gameState = await GameStateManager.getCurrentGameState();
      if (!gameState) {
        // Initialize new game if no state exists
        console.log('No game state found, initializing new round');
        const newGameState = await GameStateManager.initializeNewRound();
        
        // Broadcast new round start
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
        
        // Start timer synchronization
        TimerSynchronizer.startTimerSync(newGameState.roundId, newGameState.timeRemaining);
        return;
      }

      // Update time remaining based on Redis timer
      const updatedGameState = await GameStateManager.updateTimeRemaining(gameState);
      
      // Check for round transitions
      const transitionedGameState = await RoundManager.checkRoundTransition(updatedGameState);
      
      // Handle phase transitions and broadcast appropriate events
      if (gameState.phase !== transitionedGameState.phase) {
        console.log(`Phase transition: ${gameState.phase} -> ${transitionedGameState.phase} for round ${gameState.roundId}`);
        
        switch (transitionedGameState.phase) {
          case 'results':
            // Voting phase ended, broadcast results
            const voteCounts = await GameStateManager.getVoteCounts(gameState.roundId);
            const winningLaw = GameUtils.getWinningLaw(gameState.laws, voteCounts);
            
            await RealtimeManager.broadcastRoundEnd(
              gameState.roundId,
              winningLaw?.id || null,
              voteCounts,
              transitionedGameState.activeEffect
            );

            // Stop timer synchronization for voting phase
            TimerSynchronizer.stopTimerSync();
            
            // Start timer for results phase
            TimerSynchronizer.startTimerSync(
              transitionedGameState.roundId, 
              transitionedGameState.timeRemaining,
              'results'
            );
            break;

          case 'transition':
            // Results phase ended, entering transition
            console.log('Entering transition phase');
            TimerSynchronizer.stopTimerSync();
            
            // Start timer for transition phase
            TimerSynchronizer.startTimerSync(
              transitionedGameState.roundId, 
              transitionedGameState.timeRemaining,
              'transition'
            );
            break;

          case 'voting':
            // New round started after transition
            console.log(`New voting round started: ${transitionedGameState.roundId}`);
            
            // Clean up previous round data
            if (gameState.roundId !== transitionedGameState.roundId) {
              await RoundManager.cleanupRoundData(gameState.roundId);
            }
            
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
            
            // Start timer synchronization for new voting round
            TimerSynchronizer.startTimerSync(
              transitionedGameState.roundId, 
              transitionedGameState.timeRemaining,
              'voting'
            );
            break;
        }
      }

      // Broadcast game state updates if there were changes
      if (JSON.stringify(gameState) !== JSON.stringify(transitionedGameState)) {
        const sanitizedState = RealtimeUtils.sanitizeGameStateForBroadcast(transitionedGameState);
        await RealtimeManager.broadcastGameStateUpdate(sanitizedState);
      }

      // Broadcast timer updates every few seconds
      if (transitionedGameState.timeRemaining > 0) {
        await RealtimeManager.broadcastTimerUpdate(
          transitionedGameState.roundId,
          transitionedGameState.timeRemaining,
          transitionedGameState.phase
        );
      }

      // Clean up expired effects
      await EffectManager.cleanupExpiredEffects();

    } catch (error) {
      console.error('Error in game loop:', error);
    }
  }, 2000); // Check every 2 seconds for more responsive transitions
};

// Start the game loop
startGameLoop();

// Cleanup on server shutdown
process.on('SIGTERM', () => {
  if (gameLoopInterval) {
    clearInterval(gameLoopInterval);
  }
  TimerSynchronizer.stopTimerSync();
});

process.on('SIGINT', () => {
  if (gameLoopInterval) {
    clearInterval(gameLoopInterval);
  }
  TimerSynchronizer.stopTimerSync();
});

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
