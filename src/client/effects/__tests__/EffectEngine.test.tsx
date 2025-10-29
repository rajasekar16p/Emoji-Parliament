import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { EffectEngine } from '../EffectEngine';
import type { ActiveEffect } from '../../../shared/types/api';

// Mock EffectUtils
vi.mock('../../../shared/utils/game', () => ({
  EffectUtils: {
    isEffectActive: vi.fn(() => true),
    getEffectTimeRemaining: vi.fn(() => 5),
  },
}));

describe('EffectEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    // Clean up any added styles
    const styles = document.querySelectorAll('style[id*="effect"]');
    styles.forEach(style => style.remove());
  });

  it('renders children without effect', () => {
    render(
      <EffectEngine>
        <div>Test Content</div>
      </EffectEngine>
    );
    
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('applies ui-flip effect', () => {
    const effect: ActiveEffect = {
      type: 'ui-flip',
      startTime: Date.now(),
      duration: 5000,
      parameters: { axis: 'horizontal' },
    };

    const { container } = render(
      <EffectEngine effect={effect}>
        <div>Test Content</div>
      </EffectEngine>
    );

    const effectContainer = container.querySelector('.effect-container');
    expect(effectContainer).toHaveAttribute('data-effect-type', 'ui-flip');
    expect(effectContainer).toHaveClass('effect-active');
  });

  it('applies dark-mode effect', () => {
    const effect: ActiveEffect = {
      type: 'dark-mode',
      startTime: Date.now(),
      duration: 5000,
      parameters: { intensity: 0.8 },
    };

    const { container } = render(
      <EffectEngine effect={effect}>
        <div>Test Content</div>
      </EffectEngine>
    );

    const effectContainer = container.querySelector('.effect-container');
    expect(effectContainer).toHaveAttribute('data-effect-type', 'dark-mode');
    expect(effectContainer).toHaveClass('effect-active');
  });

  it('applies confetti effect', () => {
    const effect: ActiveEffect = {
      type: 'confetti',
      startTime: Date.now(),
      duration: 5000,
      parameters: { type: 'emoji', emojis: ['🎉'] },
    };

    const { container } = render(
      <EffectEngine effect={effect}>
        <div>Test Content</div>
      </EffectEngine>
    );

    expect(container.querySelector('.confetti-container')).toBeInTheDocument();
    expect(document.getElementById('confetti-effect-styles')).toBeInTheDocument();
  });

  it('applies mirror-mode effect', () => {
    const effect: ActiveEffect = {
      type: 'mirror-mode',
      startTime: Date.now(),
      duration: 5000,
      parameters: { axis: 'vertical' },
    };

    const { container } = render(
      <EffectEngine effect={effect}>
        <div>Test Content</div>
      </EffectEngine>
    );

    const effectContainer = container.querySelector('.effect-container');
    expect(effectContainer).toHaveAttribute('data-effect-type', 'mirror-mode');
  });

  it('cleans up effect after duration', () => {
    const effect: ActiveEffect = {
      type: 'dark-mode',
      startTime: Date.now(),
      duration: 5000,
      parameters: {},
    };

    const { container } = render(
      <EffectEngine effect={effect}>
        <div>Test Content</div>
      </EffectEngine>
    );

    const effectContainer = container.querySelector('.effect-container');
    expect(effectContainer).toHaveClass('effect-active');

    // Fast-forward time to trigger cleanup
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(effectContainer).not.toHaveClass('effect-active');
  });

  it('handles unknown effect type gracefully', () => {
    const effect: ActiveEffect = {
      type: 'unknown-effect' as any,
      startTime: Date.now(),
      duration: 5000,
      parameters: {},
    };

    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <EffectEngine effect={effect}>
        <div>Test Content</div>
      </EffectEngine>
    );

    expect(consoleSpy).toHaveBeenCalledWith('Unknown effect type: unknown-effect');
    consoleSpy.mockRestore();
  });

  it('removes effect when effect prop becomes null', () => {
    const effect: ActiveEffect = {
      type: 'dark-mode',
      startTime: Date.now(),
      duration: 5000,
      parameters: {},
    };

    const { container, rerender } = render(
      <EffectEngine effect={effect}>
        <div>Test Content</div>
      </EffectEngine>
    );

    expect(container.querySelector('.effect-container')).toHaveClass('effect-active');

    rerender(
      <EffectEngine effect={null}>
        <div>Test Content</div>
      </EffectEngine>
    );

    expect(container.querySelector('.effect-container')).not.toHaveClass('effect-active');
    expect(container.querySelector('.effect-container')).toHaveAttribute('data-effect-type', 'none');
  });
});
