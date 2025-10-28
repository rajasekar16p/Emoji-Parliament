import { redis } from '@devvit/web/server';
import { redisCircuitBreaker, RedisHealthChecker, AppError, ErrorType } from './errorHandling';

// Enhanced Redis operations with error handling and retry logic
export class SafeRedisOperations {
  private static readonly MAX_RETRIES = 3;
  private static readonly RETRY_DELAY_MS = 1000;

  // Safe get operation with fallback
  static async get(key: string, fallback?: string): Promise<string | null> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          const result = await redis.get(key);
          return result;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis GET attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      if (fallback !== undefined) {
        console.warn(`Redis GET failed for key ${key}, using fallback:`, fallback);
        return fallback;
      }
      
      throw new AppError(
        `Failed to get value from Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, lastError: lastError?.message }
      );
    });
  }

  // Safe set operation with retry
  static async set(key: string, value: string, options?: { ex?: number }): Promise<void> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          if (options?.ex) {
            await redis.set(key, value);
            await redis.expire(key, options.ex);
          } else {
            await redis.set(key, value);
          }
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis SET attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to set value in Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, lastError: lastError?.message }
      );
    });
  }

  // Safe hash operations
  static async hGet(key: string, field: string): Promise<string | null> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          const result = await redis.hGet(key, field);
          return result || null;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis HGET attempt ${attempt} failed for key ${key}, field ${field}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to get hash field from Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, field, lastError: lastError?.message }
      );
    });
  }

  static async hSet(key: string, fieldValues: Record<string, string>): Promise<void> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          await redis.hSet(key, fieldValues);
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis HSET attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to set hash fields in Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, lastError: lastError?.message }
      );
    });
  }

  static async hGetAll(key: string): Promise<Record<string, string>> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          return await redis.hGetAll(key);
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis HGETALL attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to get all hash fields from Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, lastError: lastError?.message }
      );
    });
  }

  // Atomic increment with retry
  static async hIncrBy(key: string, field: string, increment: number): Promise<number> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          return await redis.hIncrBy(key, field, increment);
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis HINCRBY attempt ${attempt} failed for key ${key}, field ${field}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to increment hash field in Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, field, increment, lastError: lastError?.message }
      );
    });
  }

  // Safe delete operations
  static async del(key: string): Promise<void> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          await redis.del(key);
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis DEL attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to delete key from Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, lastError: lastError?.message }
      );
    });
  }

  // Safe expire operation
  static async expire(key: string, seconds: number): Promise<void> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          await redis.expire(key, seconds);
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis EXPIRE attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to set expiration in Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, seconds, lastError: lastError?.message }
      );
    });
  }

  // Sorted set operations for rate limiting
  static async zAdd(key: string, members: Array<{ score: number; member: string }>): Promise<void> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          for (const member of members) {
            await redis.zAdd(key, member);
          }
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis ZADD attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to add to sorted set in Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, lastError: lastError?.message }
      );
    });
  }

  static async zRemRangeByScore(key: string, min: number, max: number): Promise<void> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          await redis.zRemRangeByScore(key, min, max);
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis ZREMRANGEBYSCORE attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to remove range from sorted set in Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, min, max, lastError: lastError?.message }
      );
    });
  }

  static async zCard(key: string): Promise<number> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          return await redis.zCard(key);
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis ZCARD attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to get sorted set cardinality from Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, lastError: lastError?.message }
      );
    });
  }

  static async zRange(key: string, start: number, stop: number): Promise<string[]> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          return await redis.zRange(key, start, stop);
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis ZRANGE attempt ${attempt} failed for key ${key}:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to get range from sorted set in Redis after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { key, start, stop, lastError: lastError?.message }
      );
    });
  }

  // Health check operation
  static async healthCheck(): Promise<boolean> {
    return await redisCircuitBreaker.execute(async () => {
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          await redis.get('health_check');
          return true;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis health check attempt ${attempt} failed:`, lastError.message);
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to check Redis health after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { lastError: lastError?.message }
      );
    });
  }

  // Utility method for delays
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Batch operations with transaction support
  static async executeBatch(operations: Array<() => Promise<any>>): Promise<any[]> {
    return await redisCircuitBreaker.execute(async () => {
      await RedisHealthChecker.ensureConnection();
      
      const results: any[] = [];
      let lastError: Error | null = null;
      
      for (let attempt = 1; attempt <= this.MAX_RETRIES; attempt++) {
        try {
          // Execute all operations
          for (const operation of operations) {
            const result = await operation();
            results.push(result);
          }
          return results;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
          console.warn(`Redis batch operation attempt ${attempt} failed:`, lastError.message);
          
          // Clear partial results
          results.length = 0;
          
          if (attempt < this.MAX_RETRIES) {
            await this.delay(this.RETRY_DELAY_MS * attempt);
          }
        }
      }
      
      throw new AppError(
        `Failed to execute Redis batch operations after ${this.MAX_RETRIES} attempts`,
        ErrorType.REDIS_CONNECTION,
        503,
        true,
        { operationCount: operations.length, lastError: lastError?.message }
      );
    });
  }
}
