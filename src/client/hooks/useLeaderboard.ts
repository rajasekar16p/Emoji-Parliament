import { useState, useEffect, useCallback } from 'react';
import type { LeaderboardResponse } from '../../shared/types/api';

interface UseLeaderboardReturn {
  leaderboard: LeaderboardResponse | null;
  loading: boolean;
  error: string | null;
  refreshLeaderboard: () => Promise<void>;
  isEnabled: boolean;
}

export const useLeaderboard = (refreshInterval: number = 10000): UseLeaderboardReturn => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const response = await fetch('/api/leaderboard');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Check if response is an error
      if ('status' in data && data.status === 'error') {
        throw new Error(data.message);
      }

      setLeaderboard(data as LeaderboardResponse);
      setError(null);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
      
      // Set empty leaderboard on error
      setLeaderboard({
        participants: [],
        totalVotes: 0,
        isEnabled: false
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    setLoading(true);
    await fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Initial fetch
  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // Set up periodic refresh
  useEffect(() => {
    if (refreshInterval <= 0) return;

    const interval = setInterval(() => {
      // Only refresh if leaderboard is enabled and no error
      if (leaderboard?.isEnabled && !error) {
        fetchLeaderboard();
      }
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [fetchLeaderboard, refreshInterval, leaderboard?.isEnabled, error]);

  return {
    leaderboard,
    loading,
    error,
    refreshLeaderboard,
    isEnabled: leaderboard?.isEnabled ?? false
  };
};
