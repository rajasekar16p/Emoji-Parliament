# Design Document

## Overview

Emoji Parliament is a real-time multiplayer voting game built on Reddit's Devvit Web platform. The game creates a virtual parliament where users vote on humorous "laws" using emoji reactions. The winning law applies visual or behavioral effects to the game interface, creating an engaging democratic chaos experience.

The application follows Devvit Web's client-server architecture with real-time synchronization using Redis and Devvit's realtime capabilities. The game is designed to be mobile-first, asynchronous, and community-driven, fitting perfectly into Reddit's social ecosystem.

## Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Reddit Feed   │    │  Splash Screen  │    │   Game Client   │
│                 │───▶│                 │───▶│                 │
│  (Entry Point)  │    │  (Engagement)   │    │ (Main Gameplay) │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Devvit Web Server                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │ Game State  │  │ Vote System │  │ Effect      │            │
│  │ Management  │  │ & Realtime  │  │ Engine      │            │
│  └─────────────┘  └─────────────┘  └─────────────┘            │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
                    ┌─────────────────┐
                    │  Redis Database │
                    │                 │
                    │ • Game State    │
                    │ • Vote Counts   │
                    │ • Leaderboard   │
                    │ • Round Timer   │
                    └─────────────────┘
```

### Technology Stack

- **Frontend**: React with TypeScript, responsive CSS
- **Backend**: Express.js server with Devvit middleware
- **Database**: Redis for game state and vote persistence
- **Real-time**: Devvit realtime for live vote updates
- **Build System**: Vite for client and server bundling

## Components and Interfaces

### Client Components

#### 1. SplashScreen Component
```typescript
interface SplashScreenProps {
  onEnterGame: () => void;
}
```
- Displays engaging welcome message with parliament emoji
- Handles click-to-enter functionality
- Mobile-responsive design with touch-friendly interactions

#### 2. GameBoard Component
```typescript
interface GameBoardProps {
  gameState: GameState;
  onVote: (lawId: string) => void;
  currentEffect?: ActiveEffect;
}
```
- Main game interface container
- Manages layout and responsive behavior
- Applies active effects to the entire interface

#### 3. LawCard Component
```typescript
interface LawCardProps {
  law: Law;
  voteCount: number;
  hasVoted: boolean;
  onVote: () => void;
  isWinning: boolean;
}
```
- Individual law proposal display
- Emoji button for voting
- Real-time vote count updates
- Visual feedback for user's vote and winning status

#### 4. RoundTimer Component
```typescript
interface RoundTimerProps {
  timeRemaining: number;
  totalTime: number;
  onRoundEnd: () => void;
}
```
- Circular progress indicator
- Warning states for final 10 seconds
- Smooth countdown animation

#### 5. EffectRenderer Component
```typescript
interface EffectRendererProps {
  effect: ActiveEffect;
  children: React.ReactNode;
}
```
- Applies visual effects to wrapped components
- Handles different effect types (flip, dark mode, etc.)
- Manages effect duration and cleanup

#### 6. Leaderboard Component (Optional)
```typescript
interface LeaderboardProps {
  participants: Participant[];
  isVisible: boolean;
}
```
- Shows active participants without personal data
- Collapsible/expandable interface
- Real-time participant count updates

### Server API Endpoints

#### 1. Game State Management
```typescript
// GET /api/game-state
interface GameStateResponse {
  currentRound: number;
  laws: Law[];
  voteCounts: Record<string, number>;
  timeRemaining: number;
  activeEffect?: ActiveEffect;
  roundPhase: 'voting' | 'results' | 'transition';
}

// POST /api/vote
interface VoteRequest {
  lawId: string;
}
interface VoteResponse {
  success: boolean;
  newVoteCount: number;
  userVote?: string;
}
```

#### 2. Round Management
```typescript
// POST /api/start-round
interface StartRoundResponse {
  roundId: string;
  laws: Law[];
  duration: number;
}

// GET /api/leaderboard
interface LeaderboardResponse {
  participants: Participant[];
  totalVotes: number;
}
```

### Data Models

#### Core Game Types
```typescript
interface Law {
  id: string;
  emoji: string;
  title: string;
  description: string;
  effect: EffectConfig;
}

interface EffectConfig {
  type: 'ui-flip' | 'dark-mode' | 'confetti' | 'mirror-mode' | 'color-chaos';
  duration: number;
  intensity?: number;
  parameters?: Record<string, any>;
}

interface GameState {
  roundId: string;
  laws: Law[];
  voteCounts: Record<string, number>;
  timeRemaining: number;
  activeEffect?: ActiveEffect;
  phase: 'voting' | 'results' | 'transition';
  roundNumber: number;
}

interface ActiveEffect {
  type: string;
  startTime: number;
  duration: number;
  parameters: Record<string, any>;
}

interface Participant {
  id: string;
  voteCount: number;
  lastActive: number;
}
```

#### Redis Data Structure
```typescript
// Game state keys
const REDIS_KEYS = {
  GAME_STATE: 'game:state',
  VOTE_COUNTS: 'game:votes:round:{roundId}',
  USER_VOTES: 'game:user_votes:round:{roundId}',
  LEADERBOARD: 'game:leaderboard',
  ROUND_TIMER: 'game:timer:round:{roundId}',
  ACTIVE_EFFECT: 'game:effect:active'
};
```

## Error Handling

### Client-Side Error Handling

1. **Network Failures**
   - Retry mechanism for failed API calls
   - Offline state detection and user notification
   - Graceful degradation when real-time updates fail

2. **Invalid Game States**
   - Validation of received game state data
   - Fallback to default state when corruption detected
   - User-friendly error messages for invalid actions

3. **Effect Rendering Errors**
   - Safe effect application with try-catch blocks
   - Automatic effect cleanup on errors
   - Fallback to normal interface when effects fail

### Server-Side Error Handling

1. **Redis Connection Issues**
   - Connection retry logic with exponential backoff
   - Fallback to in-memory state for temporary outages
   - Graceful degradation of real-time features

2. **Vote Validation**
   - Duplicate vote prevention
   - Invalid law ID handling
   - Rate limiting for vote spam prevention

3. **Round Management**
   - Automatic round recovery after server restart
   - Timer synchronization across multiple instances
   - Consistent state management during transitions

## Testing Strategy

### Unit Testing

1. **Component Testing**
   - Law card rendering and interaction
   - Timer countdown accuracy
   - Effect application and cleanup
   - Vote button state management

2. **API Endpoint Testing**
   - Vote submission and validation
   - Game state retrieval and updates
   - Round transition logic
   - Error response handling

3. **Utility Function Testing**
   - Effect calculation algorithms
   - Time formatting functions
   - Vote counting and winner determination
   - Redis key generation and parsing

### Integration Testing

1. **Client-Server Communication**
   - API endpoint integration
   - Real-time update propagation
   - Authentication flow validation
   - Error handling across boundaries

2. **Redis Integration**
   - Data persistence and retrieval
   - Atomic vote operations
   - Leaderboard updates
   - State synchronization

3. **Real-time Features**
   - Vote count synchronization
   - Round timer coordination
   - Effect activation across clients
   - Connection handling and recovery

### End-to-End Testing

1. **Complete Game Flow**
   - Splash screen to game transition
   - Full voting round completion
   - Effect application and duration
   - Round reset and continuation

2. **Multi-User Scenarios**
   - Concurrent voting behavior
   - Real-time update consistency
   - Leaderboard accuracy
   - Effect synchronization

3. **Mobile Responsiveness**
   - Touch interaction testing
   - Layout adaptation verification
   - Performance on mobile devices
   - Network condition handling

### Performance Testing

1. **Load Testing**
   - Concurrent user simulation
   - Vote throughput measurement
   - Redis performance under load
   - Real-time update scalability

2. **Memory and Resource Usage**
   - Client-side memory leaks
   - Server resource consumption
   - Redis memory optimization
   - Effect rendering performance

## Implementation Considerations

### Real-time Synchronization

The game uses Devvit's realtime capabilities for immediate vote updates:

```typescript
// Server-side vote handling
await context.redis.hIncrBy(`votes:${roundId}`, lawId, 1);
context.realtime.send('vote_update', {
  lawId,
  newCount: await context.redis.hGet(`votes:${roundId}`, lawId),
  roundId
});

// Client-side realtime subscription
useEffect(() => {
  const unsubscribe = context.realtime.subscribe('vote_update', (data) => {
    setVoteCounts(prev => ({
      ...prev,
      [data.lawId]: data.newCount
    }));
  });
  return unsubscribe;
}, []);
```

### Effect System Architecture

Effects are modular and extensible:

```typescript
const EFFECT_IMPLEMENTATIONS = {
  'ui-flip': (element: HTMLElement) => {
    element.style.transform = 'scaleX(-1)';
  },
  'dark-mode': (element: HTMLElement) => {
    element.classList.add('dark-mode-effect');
  },
  'confetti': () => {
    // Trigger confetti animation
  }
};
```

### Mobile Optimization

- Touch-friendly button sizes (minimum 44px)
- Responsive grid layout for law cards
- Optimized animations for mobile performance
- Reduced network requests for mobile data conservation

### Accessibility

- ARIA labels for interactive elements
- Keyboard navigation support
- High contrast mode compatibility
- Screen reader friendly announcements for vote updates
