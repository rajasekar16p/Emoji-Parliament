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
  updateRound: (roundId: string) => void;
}

export const useVoting = (): UseVotingReturn => {
  const [votingState, setVotingState] = useState<VotingState>({
    isSubmitting: false,
    error: null,
    lastVoteTime: null,
  });
  
  const [userVotes, setUserVotes] = useState<Set<string>>(new Set());
  const [currentRoundId, setCurrentRoundId] = useState<string | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const submitVote = useCallback(async (lawId: string): Promise<void> => {
    // Prevent duplicate submissions
    if (votingState.isSubmitting) {
      console.warn('Vote submission already in progress, ignoring duplicate request');
      throw new Error('Vote submission already in progress');
    }

    // Check if user has already voted
    if (userVotes.has(lawId)) {
      console.warn('User has already voted for this law:', lawId);
      throw new Error('Already voted! You can only vote once per round.');
    }

    // Check if user has voted for any law in this round
    if (userVotes.size > 0) {
      console.warn('User has already voted in this round, votes:', Array.from(userVotes));
      throw new Error('Already voted! You can only vote once per round.');
    }

    // Rate limiting - prevent rapid successive votes
    const now = Date.now();
    if (votingState.lastVoteTime && (now - votingState.lastVoteTime) < 500) {
      console.warn('Rate limit hit, last vote was too recent');
      throw new Error('Please slow down and try again in a moment.');
    }

    console.log('Submitting vote for law:', lawId);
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
          const errorMsg = errorData.message || `HTTP ${response.status}: Vote submission failed`;
          console.error('Vote API error:', errorMsg);
          throw new Error(errorMsg);
        }

        return await response.json();
      }, {
        maxAttempts: 3, // Increased retry attempts for better reliability
        shouldRetry: (error) => {
          const shouldRetry = isNetworkError(error) && 
                             !error.message.includes('already voted') &&
                             !error.message.includes('Invalid law ID') &&
                             !error.message.includes('not currently active');
          console.log('Vote retry decision:', shouldRetry, 'for error:', error.message);
          return shouldRetry;
        }
      });

      if (!voteResponse.success) {
        console.error('Vote response indicates failure:', voteResponse);
        throw new Error('Vote submission was not successful');
      }

      console.log('Vote submitted successfully:', voteResponse);
      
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
      
      console.error('Vote submission failed:', errorMessage);
      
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

  const updateRound = useCallback((roundId: string) => {
    if (currentRoundId && currentRoundId !== roundId) {
      // New round detected, clear votes
      console.log(`Round changed from ${currentRoundId} to ${roundId}, clearing votes. Previous votes:`, Array.from(userVotes));
      clearUserVotes();
      
      // Also reset voting state errors
      setVotingState(prev => ({
        ...prev,
        error: null,
        isSubmitting: false,
      }));
    }
    setCurrentRoundId(roundId);
  }, [currentRoundId, clearUserVotes, userVotes]);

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
    updateRound,
  };
};
