import { useState, useEffect, useCallback } from 'react';
import type { ActiveEffect } from '../../shared/types/api';
import { EffectUtils } from '../../shared/utils/game';

// ===== EFFECT MANAGEMENT HOOK =====

interface UseEffectsReturn {
  activeEffect: ActiveEffect | null;
  isEffectActive: boolean;
  effectTimeRemaining: number;
  setActiveEffect: (effect: ActiveEffect | null) => void;
  clearEffect: () => void;
}

export const useEffects = (): UseEffectsReturn => {
  const [activeEffect, setActiveEffectState] = useState<ActiveEffect | null>(null);
  const [effectTimeRemaining, setEffectTimeRemaining] = useState<number>(0);

  // Update effect time remaining
  useEffect(() => {
    if (!activeEffect) {
      setEffectTimeRemaining(0);
      return;
    }

    const updateTimeRemaining = () => {
      const remaining = EffectUtils.getEffectTimeRemaining(activeEffect);
      setEffectTimeRemaining(remaining);

      // Auto-clear effect when it expires
      if (remaining <= 0) {
        setActiveEffectState(null);
      }
    };

    // Update immediately
    updateTimeRemaining();

    // Update every second
    const interval = setInterval(updateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [activeEffect]);

  const setActiveEffect = useCallback((effect: ActiveEffect | null) => {
    if (!effect) {
      setActiveEffectState(null);
      return;
    }

    // Validate effect is still active
    if (EffectUtils.isEffectActive(effect)) {
      setActiveEffectState(effect);
    } else {
      setActiveEffectState(null);
    }
  }, []);

  const clearEffect = useCallback(() => {
    setActiveEffectState(null);
  }, []);

  const isEffectActive = activeEffect !== null && EffectUtils.isEffectActive(activeEffect);

  return {
    activeEffect,
    isEffectActive,
    effectTimeRemaining,
    setActiveEffect,
    clearEffect,
  };
};

// ===== EFFECT SYNCHRONIZATION HOOK =====

interface UseEffectSyncOptions {
  onEffectChange?: (effect: ActiveEffect | null) => void;
  pollInterval?: number;
}

export const useEffectSync = (options: UseEffectSyncOptions = {}) => {
  const { onEffectChange, pollInterval = 5000 } = options;
  const { activeEffect, setActiveEffect, ...effectState } = useEffects();

  // Fetch current active effect from server
  const fetchActiveEffect = useCallback(async () => {
    try {
      const response = await fetch('/api/game-state');
      if (response.ok) {
        const gameState = await response.json();
        const serverEffect = gameState.activeEffect || null;
        
        // Only update if effect changed
        if (JSON.stringify(serverEffect) !== JSON.stringify(activeEffect)) {
          setActiveEffect(serverEffect);
          onEffectChange?.(serverEffect);
        }
      }
    } catch (error) {
      console.error('Error fetching active effect:', error);
    }
  }, [activeEffect, setActiveEffect, onEffectChange]);

  // Poll for effect updates
  useEffect(() => {
    fetchActiveEffect();
    const interval = setInterval(fetchActiveEffect, pollInterval);
    return () => clearInterval(interval);
  }, [fetchActiveEffect, pollInterval]);

  return {
    activeEffect,
    setActiveEffect,
    fetchActiveEffect,
    ...effectState,
  };
};

// ===== EFFECT PREVIEW HOOK =====

export const useEffectPreview = () => {
  const [previewEffect, setPreviewEffect] = useState<ActiveEffect | null>(null);

  const previewEffectType = useCallback((effectType: string, duration: number = 5000) => {
    const effect: ActiveEffect = {
      type: effectType,
      startTime: Date.now(),
      duration,
      parameters: {},
    };
    setPreviewEffect(effect);

    // Auto-clear preview after duration
    setTimeout(() => {
      setPreviewEffect(null);
    }, duration);
  }, []);

  const clearPreview = useCallback(() => {
    setPreviewEffect(null);
  }, []);

  return {
    previewEffect,
    previewEffectType,
    clearPreview,
  };
};
