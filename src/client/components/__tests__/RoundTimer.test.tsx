import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { vi } from 'vitest';
import { RoundTimer } from '../RoundTimer';

// Mock createPortal to render inline for testing
vi.mock('react-dom', async () => {
  const actual = await vi.importActual('react-dom');
  return {
    ...actual,
    createPortal: (children: React.ReactNode) => children,
  };
});

describe('RoundTimer', () => {
  const defaultProps = {
    timeRemaining: 60,
    totalTime: 60,
    onRoundEnd: vi.fn(),
    phase: 'voting' as const,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders timer with correct time format', () => {
    render(<RoundTimer {...defaultProps} />);
    
    expect(screen.getByText('1:00')).toBeInTheDocument();
    expect(screen.getByText('🗳️ Voting')).toBeInTheDocument();
  });

  it('shows warning state when time is 10 seconds or less', () => {
    render(<RoundTimer {...defaultProps} timeRemaining={10} />);
    
    expect(screen.getByText('0:10')).toBeInTheDocument();
    expect(screen.getAllByText('⚠️ Final Seconds!')).toHaveLength(2); // Mobile and desktop versions
  });

  it('calls onRoundEnd when time reaches zero', () => {
    const onRoundEnd = vi.fn();
    render(<RoundTimer {...defaultProps} timeRemaining={1} onRoundEnd={onRoundEnd} />);
    
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    
    expect(onRoundEnd).toHaveBeenCalledTimes(1);
  });

  it('displays correct phase status', () => {
    const { rerender } = render(<RoundTimer {...defaultProps} phase="results" />);
    expect(screen.getByText('📊 Results')).toBeInTheDocument();
    
    // Transition phase removed - test only voting and results phases
  });

  it('formats time correctly for different values', () => {
    const { rerender } = render(<RoundTimer {...defaultProps} timeRemaining={125} />);
    expect(screen.getByText('2:05')).toBeInTheDocument();
    
    rerender(<RoundTimer {...defaultProps} timeRemaining={5} />);
    expect(screen.getByText('0:05')).toBeInTheDocument();
  });

  it('calculates progress percentage correctly', () => {
    render(<RoundTimer {...defaultProps} timeRemaining={30} totalTime={60} />);
    
    // Should show 50% remaining
    expect(screen.getByText('50% remaining')).toBeInTheDocument();
  });

  it('handles countdown with local timer', () => {
    render(<RoundTimer {...defaultProps} timeRemaining={5} />);
    
    expect(screen.getByText('0:05')).toBeInTheDocument();
    
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    
    expect(screen.getByText('0:03')).toBeInTheDocument();
  });

  it('shows complete state when time is zero', () => {
    render(<RoundTimer {...defaultProps} timeRemaining={0} />);
    
    expect(screen.getByText('0:00')).toBeInTheDocument();
    expect(screen.getByText('🏁 Complete')).toBeInTheDocument();
  });
});
