import { Request, Response, NextFunction } from 'express';
import { redis } from '@devvit/web/server';
import { ErrorResponse } from '../../shared/types/api';

// Error types for classification
export enum ErrorType {
  VALIDATION = 'validation',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  NOT_FOUND = 'not_found',
  RATE_LIMIT = 'rate_limit',
  REDIS_CONNECTION = 'redis_connection',
  GAME_STATE = 'game_state',
  INTERNAL = 'internal'
}

// Custom error class with additional context
export class AppError extends Error {
  public readonly type: ErrorType;
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly context?: Record<string, any> | undefined;

  constructor(
    message: string,
    type: ErrorType,
    statusCode: number = 500,
    isOperational: boolean = true,
    context?: Record<string, any>
  ) {
    super(message);
    this.type = type;
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.context = context;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Redis connection health check
export class RedisHealthChecker {
  private static lastHealthCheck = 0;
  private static isHealthy = true;
  private static readonly HEALTH_CHECK_INTERVAL = 30000; // 30 seconds

  static async checkHealth(): Promise<boolean> {
    const now = Date.now();
    
    // Use cached result if recent
    if (now - this.lastHealthCheck < this.HEALTH_CHECK_INTERVAL) {
      return this.isHealthy;
    }

    try {
      // Simple get operation to check Redis connectivity
      await redis.get('health_check');
      this.isHealthy = true;
      this.lastHealthCheck = now;
      return true;
    } catch (error) {
      console.error('Redis health check failed:', error);
      this.isHealthy = false;
      this.lastHealthCheck = now;
      return false;
    }
  }

  static async ensureConnection(): Promise<void> {
    const isHealthy = await this.checkHealth();
    if (!isHealthy) {
      throw new AppError(
        'Redis connection is not available',
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { lastCheck: this.lastHealthCheck }
      );
    }
  }
}

// Circuit breaker for Redis operations
export class RedisCircuitBreaker {
  private failures = 0;
  private lastFailureTime = 0;
  private state: 'closed' | 'open' | 'half-open' = 'closed';
  
  constructor(
    private failureThreshold: number = 5,
    private recoveryTimeout: number = 30000 // 30 seconds
  ) {}
  
  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailureTime > this.recoveryTimeout) {
        this.state = 'half-open';
      } else {
        throw new AppError(
          'Redis service temporarily unavailable',
          ErrorType.REDIS_CONNECTION,
          503
        );
      }
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  private onSuccess() {
    this.failures = 0;
    this.state = 'closed';
  }
  
  private onFailure() {
    this.failures++;
    this.lastFailureTime = Date.now();
    
    if (this.failures >= this.failureThreshold) {
      this.state = 'open';
    }
  }
  
  getState() {
    return {
      state: this.state,
      failures: this.failures,
      lastFailureTime: this.lastFailureTime
    };
  }
  
  reset() {
    this.failures = 0;
    this.state = 'closed';
  }
}

// Global circuit breaker instance
export const redisCircuitBreaker = new RedisCircuitBreaker();

// Rate limiting utilities
export class RateLimiter {
  private static readonly RATE_LIMIT_PREFIX = 'rate_limit:';
  
  static async checkRateLimit(
    key: string,
    maxRequests: number,
    windowSeconds: number
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    try {
      const redisKey = `${this.RATE_LIMIT_PREFIX}${key}`;
      const now = Date.now();
      const windowStart = now - (windowSeconds * 1000);
      
      // Use Redis sorted set for sliding window rate limiting
      await redis.zRemRangeByScore(redisKey, 0, windowStart);
      const currentCount = await redis.zCard(redisKey);
      
      if (currentCount >= maxRequests) {
        const resetTime = Math.ceil((now + windowSeconds * 1000) / 1000);
          
        return {
          allowed: false,
          remaining: 0,
          resetTime
        };
      }
      
      // Add current request
      await redis.zAdd(redisKey, { score: now, member: `${now}-${Math.random()}` });
      await redis.expire(redisKey, windowSeconds);
      
      return {
        allowed: true,
        remaining: maxRequests - currentCount - 1,
        resetTime: Math.ceil((now + windowSeconds * 1000) / 1000)
      };
    } catch (error) {
      console.error('Rate limiting error:', error);
      // Fail open - allow request if rate limiting fails
      return {
        allowed: true,
        remaining: maxRequests - 1,
        resetTime: Math.ceil((Date.now() + windowSeconds * 1000) / 1000)
      };
    }
  }
}

// Validation utilities
export class ValidationUtils {
  static validateLawId(lawId: unknown): string {
    if (typeof lawId !== 'string' || !lawId.trim()) {
      throw new AppError('Law ID is required and must be a non-empty string', ErrorType.VALIDATION, 400);
    }
    
    if (lawId.length > 100) {
      throw new AppError('Law ID is too long', ErrorType.VALIDATION, 400);
    }
    
    if (!/^[a-zA-Z0-9_-]+$/.test(lawId)) {
      throw new AppError('Law ID contains invalid characters', ErrorType.VALIDATION, 400);
    }
    
    return lawId.trim();
  }
  
  static validateRoundId(roundId: unknown): string {
    if (typeof roundId !== 'string' || !roundId.trim()) {
      throw new AppError('Round ID is required and must be a non-empty string', ErrorType.VALIDATION, 400);
    }
    
    if (!/^round_\d+$/.test(roundId)) {
      throw new AppError('Round ID has invalid format', ErrorType.VALIDATION, 400);
    }
    
    return roundId.trim();
  }
  
  static validateUsername(username: unknown): string {
    if (typeof username !== 'string' || !username.trim()) {
      throw new AppError('Username is required', ErrorType.AUTHENTICATION, 401);
    }
    
    if (username.length > 50) {
      throw new AppError('Username is too long', ErrorType.VALIDATION, 400);
    }
    
    return username.trim();
  }
}

// Spam prevention utilities
export class SpamPrevention {
  private static readonly VOTE_COOLDOWN_SECONDS = 1;
  private static readonly MAX_VOTES_PER_MINUTE = 10;
  
  static async checkVoteSpam(username: string): Promise<void> {
    const cooldownKey = `vote_cooldown:${username}`;
    const rateLimitKey = `vote_rate:${username}`;
    
    // Check cooldown
    const lastVote = await redis.get(cooldownKey);
    if (lastVote) {
      const timeSinceLastVote = (Date.now() - parseInt(lastVote)) / 1000;
      if (timeSinceLastVote < this.VOTE_COOLDOWN_SECONDS) {
        throw new AppError(
          'Please wait before voting again',
          ErrorType.RATE_LIMIT,
          429,
          true,
          { cooldownRemaining: this.VOTE_COOLDOWN_SECONDS - timeSinceLastVote }
        );
      }
    }
    
    // Check rate limit
    const rateLimit = await RateLimiter.checkRateLimit(
      rateLimitKey,
      this.MAX_VOTES_PER_MINUTE,
      60
    );
    
    if (!rateLimit.allowed) {
      throw new AppError(
        'Too many votes. Please slow down.',
        ErrorType.RATE_LIMIT,
        429,
        true,
        { resetTime: rateLimit.resetTime }
      );
    }
    
    // Set cooldown
    await redis.set(cooldownKey, Date.now().toString(), { ex: this.VOTE_COOLDOWN_SECONDS });
  }
}

// Error response formatter
export const formatErrorResponse = (error: AppError | Error): ErrorResponse => {
  if (error instanceof AppError) {
    return {
      status: 'error',
      message: error.message
    };
  }
  
  // Generic error
  return {
    status: 'error',
    message: 'An unexpected error occurred'
  };
};

// Global error handler middleware
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('Error occurred:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    timestamp: new Date().toISOString()
  });
  
  if (error instanceof AppError) {
    res.status(error.statusCode).json(formatErrorResponse(error));
    return;
  }
  
  // Handle specific error types
  if (error.message.includes('Redis')) {
    const redisError = new AppError(
      'Database connection error',
      ErrorType.REDIS_CONNECTION,
      503
    );
    res.status(503).json(formatErrorResponse(redisError));
    return;
  }
  
  if (error.message.includes('JSON')) {
    const jsonError = new AppError(
      'Invalid request format',
      ErrorType.VALIDATION,
      400
    );
    res.status(400).json(formatErrorResponse(jsonError));
    return;
  }
  
  // Generic internal server error
  const genericError = new AppError(
    'Internal server error',
    ErrorType.INTERNAL,
    500,
    false
  );
  
  res.status(500).json(formatErrorResponse(genericError));
};

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Health check utilities
export const createHealthCheck = () => {
  return async (_req: Request, res: Response) => {
    try {
      const redisHealthy = await RedisHealthChecker.checkHealth();
      const circuitBreakerState = redisCircuitBreaker.getState();
      
      const health = {
        status: redisHealthy ? 'healthy' : 'unhealthy',
        timestamp: new Date().toISOString(),
        services: {
          redis: {
            status: redisHealthy ? 'up' : 'down',
            circuitBreaker: circuitBreakerState
          }
        }
      };
      
      res.status(redisHealthy ? 200 : 503).json(health);
    } catch (error) {
      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check failed'
      });
    }
  };
};
