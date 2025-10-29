import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { LawCard } from '../LawCard';
import { Law } from '../../../shared/types/api';

const mockLaw: Law = {
  id: 'test-law-1',
  emoji: '🎉',
  title: 'Test Law',
  description: 'This is a test law description',
  effect: {
    type: 'confetti',
    duration: 5000,
  },
};

describe('LawCard', () => {
  const defaultProps = {
    law: mockLaw,
    voteCount: 5,
    hasVoted: false,
    onVote: vi.fn(),
    isWinning: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders law information correctly', () => {
    render(<LawCard {...defaultProps} />);
    
    expect(screen.getByText('Test Law')).toBeInTheDocument();
    expect(screen.getByText('This is a test law description')).toBeInTheDocument();
    expect(screen.getByText('🎉')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('votes')).toBeInTheDocument();
  });

  it('calls onVote when vote button is clicked', () => {
    const onVote = vi.fn();
    render(<LawCard {...defaultProps} onVote={onVote} />);
    
    const voteButton = screen.getByRole('button');
    fireEvent.click(voteButton);
    
    expect(onVote).toHaveBeenCalledTimes(1);
  });

  it('shows winning indicator when isWinning is true', () => {
    render(<LawCard {...defaultProps} isWinning={true} />);
    
    expect(screen.getByText('👑')).toBeInTheDocument();
  });

  it('shows voted indicator when hasVoted is true', () => {
    render(<LawCard {...defaultProps} hasVoted={true} />);
    
    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('disables vote button when hasVoted is true', () => {
    render(<LawCard {...defaultProps} hasVoted={true} />);
    
    const voteButton = screen.getByRole('button');
    expect(voteButton).toBeDisabled();
  });

  it('disables vote button when disabled prop is true', () => {
    render(<LawCard {...defaultProps} disabled={true} />);
    
    const voteButton = screen.getByRole('button');
    expect(voteButton).toBeDisabled();
  });

  it('shows loading state when isVoting is true', () => {
    render(<LawCard {...defaultProps} isVoting={true} />);
    
    const voteButton = screen.getByRole('button');
    expect(voteButton).toBeDisabled();
    // Check for loading spinner
    expect(voteButton.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('displays effect information correctly', () => {
    render(<LawCard {...defaultProps} />);
    
    expect(screen.getByText('Effect:')).toBeInTheDocument();
    expect(screen.getByText('confetti')).toBeInTheDocument();
    expect(screen.getByText('5s')).toBeInTheDocument();
  });

  it('handles vote count animation', async () => {
    const { rerender } = render(<LawCard {...defaultProps} voteCount={5} />);
    
    // Update vote count
    rerender(<LawCard {...defaultProps} voteCount={6} />);
    
    // Check that the new vote count is displayed
    expect(screen.getByText('6')).toBeInTheDocument();
  });

  it('shows singular "vote" text when count is 1', () => {
    render(<LawCard {...defaultProps} voteCount={1} />);
    
    expect(screen.getByText('vote')).toBeInTheDocument();
    expect(screen.queryByText('votes')).not.toBeInTheDocument();
  });
});
