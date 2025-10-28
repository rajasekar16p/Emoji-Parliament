import { useState, useCallback, useRef, useEffect } from 'react';
import { VoteRequest, VoteResponse, ErrorResponse } from '../../shared/types/api';
import { withRetry, getUserFriendlyErrorMessage, isNetworkError, isServerError } from '../utils/errorHandling';

interface VotingState {
  isSubmitting: boolean;
  error: string | null;
  lastVoteTime: number | null;
}

interface UseVotingReturn {
  submitVote: (lawId: string) => Promise<void>;
  votingState: VotingState;
  userVotes: Set<string>;
  clearUserVotes: () => void;
}

export const useVoting = (): UseVotingReturn => {
  const [votingState, setVotingState] = useState<VotingState>({
    isSubmitting: false,
    error: null,
    lastVoteTime: null,
  });
  
  const [userVotes, setUserVotes] = useState<Set<string>>(new Set());
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const submitVote = useCallback(async (lawId: string): Promise<void> => {
    // Prevent duplicate submissions
    if (votingState.isSubmitting) {
      throw new Error('Vote submission already in progress');
    }

    // Check if user has already voted
    if (userVotes.has(lawId)) {
      throw new Error('You have already voted for this law');
    }

    // Rate limiting - prevent rapid successive votes
    const now = Date.now();
    if (votingState.lastVoteTime && (now - votingState.lastVoteTime) < 1000) {
      throw new Error('Please wait before voting again');
    }

    setVotingState(prev => ({
      ...prev,
      isSubmitting: true,
      error: null,
    }));

    try {
      const voteResponse = await withRetry(async () => {
        const voteRequest: VoteRequest = { lawId };
        
        const response = await fetch('/api/vote', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(voteRequest),
        });

        if (!response.ok) {
          const errorData: ErrorResponse = await response.json();
          throw new Error(errorData.message || `HTTP ${response.status}: Vote submission failed`);
        }

        return await response.json();
      }, {
        maxAttempts: 2, // Only retry once for votes to prevent duplicate submissions
        shouldRetry: (error) => isNetworkError(error) && !error.message.includes('already voted')
      });

      if (!voteResponse.success) {
        throw new Error('Vote submission was not successful');
      }

      // Update local state to reflect successful vote
      setUserVotes(prev => new Set([...prev, lawId]));
      
      setVotingState(prev => ({
        ...prev,
        isSubmitting: false,
        error: null,
        lastVoteTime: now,
      }));

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      const friendlyMessage = getUserFriendlyErrorMessage(error instanceof Error ? error : new Error(errorMessage));
      
      setVotingState(prev => ({
        ...prev,
        isSubmitting: false,
        error: friendlyMessage,
        lastVoteTime: now,
      }));

      throw new Error(friendlyMessage);
    }
  }, [votingState.isSubmitting, votingState.lastVoteTime, userVotes]);

  const clearUserVotes = useCallback(() => {
    setUserVotes(new Set());
    setVotingState(prev => ({
      ...prev,
      error: null,
    }));
  }, []);

  // Cleanup retry timeout on unmount
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  return {
    submitVote,
    votingState,
    userVotes,
    clearUserVotes,
  };
};
