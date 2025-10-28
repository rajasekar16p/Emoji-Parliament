// ===== REDIS KEY CONSTANTS =====

export const REDIS_KEYS = {
  // Game state management
  GAME_STATE: 'game:state',
  ROUND_TIMER: (roundId: string) => `game:timer:round:${roundId}`,
  ACTIVE_EFFECT: 'game:effect:active',
  
  // Vote tracking
  VOTE_COUNTS: (roundId: string) => `game:votes:round:${roundId}`,
  USER_VOTES: (roundId: string) => `game:user_votes:round:${roundId}`,
  
  // Leaderboard and participants
  LEADERBOARD: 'game:leaderboard',
  PARTICIPANTS: 'game:participants',
  
  // Round management
  CURRENT_ROUND: 'game:current_round',
  ROUND_LAWS: (roundId: string) => `game:laws:round:${roundId}`,
} as const;

// ===== DATA STRUCTURE PATTERNS =====

export const DATA_PATTERNS = {
  // Vote count hash structure: { lawId: voteCount }
  VOTE_COUNTS_HASH: 'Hash<lawId, number>',
  
  // User votes hash structure: { userId: lawId }
  USER_VOTES_HASH: 'Hash<userId, lawId>',
  
  // Leaderboard sorted set structure: { userId: totalVotes }
  LEADERBOARD_SORTED_SET: 'SortedSet<userId, totalVotes>',
  
  // Game state JSON structure
  GAME_STATE_JSON: 'JSON<GameState>',
  
  // Active effect JSON structure
  ACTIVE_EFFECT_JSON: 'JSON<ActiveEffect>',
  
  // Round laws JSON array structure
  ROUND_LAWS_JSON: 'JSON<Law[]>',
} as const;

// ===== REDIS OPERATION HELPERS =====

export const REDIS_OPERATIONS = {
  // Atomic vote increment
  ATOMIC_VOTE: 'HINCRBY',
  
  // Set with expiration for round timer
  SET_WITH_EXPIRY: 'SETEX',
  
  // Hash operations for vote tracking
  HASH_GET_ALL: 'HGETALL',
  HASH_SET: 'HSET',
  HASH_DELETE: 'HDEL',
  
  // Sorted set operations for leaderboard
  SORTED_SET_ADD: 'ZADD',
  SORTED_SET_RANGE: 'ZREVRANGE',
  
  // JSON operations for complex data
  JSON_SET: 'JSON.SET',
  JSON_GET: 'JSON.GET',
} as const;

// ===== EXPIRATION TIMES =====

export const EXPIRATION_TIMES = {
  // Round duration in seconds
  ROUND_DURATION: 60,
  
  // Effect duration in seconds
  DEFAULT_EFFECT_DURATION: 60,
  
  // User vote tracking expiration (24 hours)
  USER_VOTE_EXPIRY: 24 * 60 * 60,
  
  // Game state cache expiration (5 minutes)
  GAME_STATE_CACHE: 5 * 60,
  
  // Leaderboard reset interval (1 hour)
  LEADERBOARD_RESET: 60 * 60,
} as const;
