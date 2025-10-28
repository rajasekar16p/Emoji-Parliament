import React from 'react';
import type { ActiveEffect } from '../../shared/types/api';
import { EffectUtils, TimeUtils } from '../../shared/utils/game';

// ===== EFFECT INDICATOR COMPONENT =====

interface EffectIndicatorProps {
  effect?: ActiveEffect | null;
  className?: string;
  gamePhase?: 'voting' | 'results' | 'transition';
  showTransitionStatus?: boolean;
}

export const EffectIndicator: React.FC<EffectIndicatorProps> = ({ 
  effect, 
  className = '',
  gamePhase = 'voting',
  showTransitionStatus = false
}) => {
  if (!effect || !EffectUtils.isEffectActive(effect)) {
    return null;
  }

  const timeRemaining = Math.ceil(EffectUtils.getEffectTimeRemaining(effect));
  const effectName = getEffectDisplayName(effect.type);
  const effectEmoji = getEffectEmoji(effect.type);
  
  // Determine status based on game phase
  const getStatusText = () => {
    if (gamePhase === 'transition') {
      return 'Continuing into next round';
    } else if (gamePhase === 'results') {
      return 'Effect active';
    } else {
      return 'Active';
    }
  };

  const statusText = showTransitionStatus ? getStatusText() : 'Active';

  return (
    <div className={`
      effect-indicator ${effect.type} ${className}
      ${gamePhase === 'transition' ? 'transitioning' : ''}
      ${gamePhase === 'results' ? 'results-phase' : ''}
    `}>
      <div className="effect-header">
        <span className="effect-emoji" role="img" aria-label={effectName}>
          {effectEmoji}
        </span>
        <span className="effect-name">{effectName}</span>
        {gamePhase === 'transition' && (
          <span className="transition-icon animate-spin">🔄</span>
        )}
      </div>
      
      <div className="effect-details">
        <span className="effect-status">{statusText}</span>
        <span className="effect-timer">
          {TimeUtils.formatTimeRemaining(timeRemaining)} remaining
        </span>
      </div>
      
      {showTransitionStatus && gamePhase === 'transition' && (
        <div className="transition-message">
          <small>This effect will continue into the next round</small>
        </div>
      )}
    </div>
  );
};

// ===== EFFECT DISPLAY UTILITIES =====

const getEffectDisplayName = (effectType: string): string => {
  const displayNames: Record<string, string> = {
    'ui-flip': 'Flipped',
    'dark-mode': 'Dark Mode',
    'confetti': 'Celebration',
    'mirror-mode': 'Mirrored',
    'color-chaos': 'Color Chaos',
  };
  
  return displayNames[effectType] || effectType;
};

const getEffectEmoji = (effectType: string): string => {
  const effectEmojis: Record<string, string> = {
    'ui-flip': '🔄',
    'dark-mode': '🌙',
    'confetti': '🎉',
    'mirror-mode': '🪞',
    'color-chaos': '🌈',
  };
  
  return effectEmojis[effectType] || '✨';
};

// ===== EFFECT PREVIEW COMPONENT =====

interface EffectPreviewProps {
  effectType: string;
  onPreview: (effectType: string) => void;
  isActive?: boolean;
}

export const EffectPreview: React.FC<EffectPreviewProps> = ({
  effectType,
  onPreview,
  isActive = false,
}) => {
  const effectName = getEffectDisplayName(effectType);
  const effectEmoji = getEffectEmoji(effectType);

  return (
    <button
      className={`effect-preview ${isActive ? 'active' : ''}`}
      onClick={() => onPreview(effectType)}
      title={`Preview ${effectName} effect`}
    >
      <span className="effect-emoji" role="img" aria-label={effectName}>
        {effectEmoji}
      </span>
      <span className="effect-name">{effectName}</span>
    </button>
  );
};

// ===== EFFECT HISTORY COMPONENT =====

interface EffectHistoryEntry {
  effect: ActiveEffect;
  appliedAt: number;
  winningLaw?: {
    title: string;
    emoji: string;
  };
}

interface EffectHistoryProps {
  history: EffectHistoryEntry[];
  maxEntries?: number;
}

export const EffectHistory: React.FC<EffectHistoryProps> = ({ 
  history, 
  maxEntries = 5 
}) => {
  const recentHistory = history.slice(-maxEntries).reverse();

  if (recentHistory.length === 0) {
    return (
      <div className="effect-history empty">
        <p>No effects applied yet</p>
      </div>
    );
  }

  return (
    <div className="effect-history">
      <h3>Recent Effects</h3>
      <ul className="effect-history-list">
        {recentHistory.map((entry, index) => (
          <li key={`${entry.appliedAt}-${index}`} className="effect-history-item">
            <div className="effect-info">
              <span className="effect-emoji">
                {getEffectEmoji(entry.effect.type)}
              </span>
              <span className="effect-name">
                {getEffectDisplayName(entry.effect.type)}
              </span>
              {entry.winningLaw && (
                <span className="winning-law">
                  from "{entry.winningLaw.emoji} {entry.winningLaw.title}"
                </span>
              )}
            </div>
            <div className="effect-time">
              {new Date(entry.appliedAt).toLocaleTimeString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
