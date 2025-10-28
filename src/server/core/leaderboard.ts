import { redis } from '@devvit/web/server';
import type { Participant, LeaderboardResponse } from '../../shared/types/api';
import { REDIS_KEYS, EXPIRATION_TIMES } from '../../shared/constants/redis';

// ===== LEADERBOARD MANAGEMENT =====

export class LeaderboardManager {
  private static readonly MAX_PARTICIPANTS = 10; // Show top 10 participants
  private static readonly ACTIVITY_THRESHOLD = 5 * 60; // 5 minutes in seconds

  // Track user participation (increment vote count)
  static async trackUserVote(userId: string): Promise<void> {
    try {
      // Increment user's vote count in leaderboard
      await redis.zIncrBy(REDIS_KEYS.LEADERBOARD, userId, 1);
      
      // Update user's last activity timestamp
      await redis.hSet(REDIS_KEYS.PARTICIPANTS, {
        [userId]: Date.now().toString()
      });
      
      // Set expiration on participants hash to clean up inactive users
      await redis.expire(REDIS_KEYS.PARTICIPANTS, EXPIRATION_TIMES.LEADERBOARD_RESET);
      
      console.log(`Tracked vote for user: ${userId}`);
    } catch (error) {
      console.error('Error tracking user vote:', error);
    }
  }

  // Get current leaderboard data
  static async getLeaderboard(): Promise<LeaderboardResponse> {
    try {
      // Get top participants from sorted set (highest scores first)
      // Use zRange with reverse order by getting the highest ranked members
      const topParticipants = await redis.zRange(
        REDIS_KEYS.LEADERBOARD,
        -(this.MAX_PARTICIPANTS),
        -1,
        { by: 'rank' }
      );

      // Get participant activity timestamps
      const participantTimestamps = await redis.hGetAll(REDIS_KEYS.PARTICIPANTS);
      
      const currentTime = Date.now();
      const participants: Participant[] = [];
      let totalVotes = 0;

      // Process participants and filter by activity (reverse order for highest scores first)
      for (let i = topParticipants.length - 1; i >= 0; i--) {
        const participant = topParticipants[i];
        if (!participant) continue;
        
        const userId = participant.member;
        const voteCount = participant.score;
        const lastActiveStr = participantTimestamps[userId];
        
        if (!lastActiveStr) continue;
        
        const lastActive = parseInt(lastActiveStr);
        const timeSinceActive = (currentTime - lastActive) / 1000;
        
        // Only include recently active participants
        if (timeSinceActive <= this.ACTIVITY_THRESHOLD * 60) { // Convert to minutes for threshold
          participants.push({
            id: this.anonymizeUserId(userId),
            voteCount,
            lastActive
          });
          
          totalVotes += voteCount;
        }
      }

      return {
        participants,
        totalVotes,
        isEnabled: true
      };
    } catch (error) {
      console.error('Error getting leaderboard:', error);
      return {
        participants: [],
        totalVotes: 0,
        isEnabled: false
      };
    }
  }

  // Get participant count without exposing personal data
  static async getParticipantCount(): Promise<number> {
    try {
      const participantTimestamps = await redis.hGetAll(REDIS_KEYS.PARTICIPANTS);
      const currentTime = Date.now();
      let activeCount = 0;

      // Count recently active participants
      for (const [, lastActiveStr] of Object.entries(participantTimestamps)) {
        const lastActive = parseInt(lastActiveStr);
        const timeSinceActive = (currentTime - lastActive) / 1000;
        
        if (timeSinceActive <= this.ACTIVITY_THRESHOLD * 60) {
          activeCount++;
        }
      }

      return activeCount;
    } catch (error) {
      console.error('Error getting participant count:', error);
      return 0;
    }
  }

  // Reset leaderboard (called periodically or manually)
  static async resetLeaderboard(): Promise<void> {
    try {
      await Promise.all([
        redis.del(REDIS_KEYS.LEADERBOARD),
        redis.del(REDIS_KEYS.PARTICIPANTS)
      ]);
      
      console.log('Leaderboard reset successfully');
    } catch (error) {
      console.error('Error resetting leaderboard:', error);
    }
  }

  // Clean up inactive participants
  static async cleanupInactiveParticipants(): Promise<void> {
    try {
      const participantTimestamps = await redis.hGetAll(REDIS_KEYS.PARTICIPANTS);
      const currentTime = Date.now();
      const inactiveUsers: string[] = [];

      // Find inactive participants
      for (const [userId, lastActiveStr] of Object.entries(participantTimestamps)) {
        const lastActive = parseInt(lastActiveStr);
        const timeSinceActive = (currentTime - lastActive) / 1000;
        
        // Mark as inactive if not active for more than reset interval
        if (timeSinceActive > EXPIRATION_TIMES.LEADERBOARD_RESET) {
          inactiveUsers.push(userId);
        }
      }

      // Remove inactive users from both leaderboard and participants
      if (inactiveUsers.length > 0) {
        await redis.zRem(REDIS_KEYS.LEADERBOARD, inactiveUsers);
        await redis.hDel(REDIS_KEYS.PARTICIPANTS, inactiveUsers);
        
        console.log(`Cleaned up ${inactiveUsers.length} inactive participants`);
      }
    } catch (error) {
      console.error('Error cleaning up inactive participants:', error);
    }
  }

  // Get user's current rank and vote count
  static async getUserStats(userId: string): Promise<{ rank: number; voteCount: number } | null> {
    try {
      // Get user's vote count
      const voteCount = await redis.zScore(REDIS_KEYS.LEADERBOARD, userId);
      if (voteCount === undefined || voteCount === null) {
        return null;
      }

      // Get user's rank (0-based, so add 1)
      const rank = await redis.zRank(REDIS_KEYS.LEADERBOARD, userId);
      if (rank === undefined || rank === null) {
        return null;
      }

      // Get total count to calculate reverse rank (highest score = rank 1)
      const totalCount = await redis.zCard(REDIS_KEYS.LEADERBOARD);
      const reverseRank = totalCount - rank;

      return {
        rank: reverseRank,
        voteCount: Math.floor(voteCount)
      };
    } catch (error) {
      console.error('Error getting user stats:', error);
      return null;
    }
  }

  // Check if leaderboard feature is enabled
  static isLeaderboardEnabled(): boolean {
    // For now, always enabled. Could be made configurable via environment variable
    return process.env.LEADERBOARD_ENABLED !== 'false';
  }

  // Anonymize user ID for privacy (show only partial ID)
  private static anonymizeUserId(userId: string): string {
    if (userId.length <= 4) {
      return '***';
    }
    
    // Show first 2 and last 2 characters, mask the middle
    const start = userId.substring(0, 2);
    const end = userId.substring(userId.length - 2);
    const middle = '*'.repeat(Math.min(userId.length - 4, 6));
    
    return `${start}${middle}${end}`;
  }

  // Get leaderboard statistics for admin/debugging
  static async getLeaderboardStats(): Promise<{
    totalParticipants: number;
    activeParticipants: number;
    totalVotes: number;
    topVoteCount: number;
  }> {
    try {
      const [totalParticipants, activeParticipants, leaderboardData] = await Promise.all([
        redis.zCard(REDIS_KEYS.LEADERBOARD),
        this.getParticipantCount(),
        redis.zRange(REDIS_KEYS.LEADERBOARD, -1, -1, { by: 'rank' })
      ]);

      const topVoteCount = leaderboardData.length > 0 && leaderboardData[0] ? leaderboardData[0].score : 0;
      const leaderboard = await this.getLeaderboard();

      return {
        totalParticipants,
        activeParticipants,
        totalVotes: leaderboard.totalVotes,
        topVoteCount
      };
    } catch (error) {
      console.error('Error getting leaderboard stats:', error);
      return {
        totalParticipants: 0,
        activeParticipants: 0,
        totalVotes: 0,
        topVoteCount: 0
      };
    }
  }
}
