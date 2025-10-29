import React, { useEffect, useState, useRef } from 'react';
import type { ActiveEffect } from '../../shared/types/api';
import { EffectUtils } from '../../shared/utils/game';

// ===== EFFECT ENGINE COMPONENT =====

interface EffectEngineProps {
  effect?: ActiveEffect | null;
  children: React.ReactNode;
}

export const EffectEngine: React.FC<EffectEngineProps> = ({ effect, children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isEffectActive, setIsEffectActive] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!effect || !containerRef.current) {
      // Clean up any existing effects
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
      setIsEffectActive(false);
      return;
    }

    // Check if effect is still active
    if (!EffectUtils.isEffectActive(effect)) {
      setIsEffectActive(false);
      return;
    }

    // Apply the effect
    const cleanup = applyEffect(effect, containerRef.current);
    cleanupRef.current = cleanup;
    setIsEffectActive(true);

    // Set up automatic cleanup when effect expires
    const remainingTime = EffectUtils.getEffectTimeRemaining(effect);
    const timeoutId = setTimeout(() => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
      setIsEffectActive(false);
    }, remainingTime * 1000);

    return () => {
      clearTimeout(timeoutId);
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, [effect]);

  return (
    <div 
      ref={containerRef} 
      className={`effect-container ${isEffectActive ? 'effect-active' : ''}`}
      data-effect-type={effect?.type || 'none'}
    >
      {children}
    </div>
  );
};

// ===== EFFECT IMPLEMENTATIONS =====

const applyEffect = (effect: ActiveEffect, container: HTMLElement): (() => void) => {
  switch (effect.type) {
    case 'ui-flip':
      return applyUIFlipEffect(container, effect.parameters);
    case 'dark-mode':
      return applyDarkModeEffect(container, effect.parameters);
    case 'confetti':
      return applyConfettiEffect(container, effect.parameters);
    case 'mirror-mode':
      return applyMirrorModeEffect(container, effect.parameters);
    case 'color-chaos':
      return applyColorChaosEffect(container, effect.parameters);
    case 'shake':
      return applyShakeEffect(container, effect.parameters);
    case 'zoom':
      return applyZoomEffect(container, effect.parameters);
    case 'blur':
      return applyBlurEffect(container, effect.parameters);
    case 'rotate':
      return applyRotateEffect(container, effect.parameters);
    case 'pulse':
      return applyPulseEffect(container, effect.parameters);
    case 'slide':
      return applySlideEffect(container, effect.parameters);
    case 'matrix':
      return applyMatrixEffect(container, effect.parameters);
    case 'pixelate':
      return applyPixelateEffect(container, effect.parameters);
    default:
      console.warn(`Unknown effect type: ${effect.type}`);
      return () => {}; // No-op cleanup
  }
};

// UI Flip Effect - Flips the interface horizontally or vertically
const applyUIFlipEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const axis = parameters.axis || 'horizontal';
  const direction = parameters.direction || 'normal';
  const scale = parameters.scale || 1;
  const target = parameters.target || 'all';

  let transform = '';
  
  if (axis === 'horizontal') {
    transform = 'scaleX(-1)';
  } else if (axis === 'vertical') {
    transform = 'scaleY(-1)';
  }
  
  if (direction === 'up') {
    transform += ' translateY(-10px)';
  }
  
  if (scale !== 1) {
    if (target === 'emojis') {
      // Apply scale only to emoji elements
      const emojis = container.querySelectorAll('[data-emoji], .emoji');
      emojis.forEach(emoji => {
        (emoji as HTMLElement).style.transform = `scale(${scale})`;
        (emoji as HTMLElement).style.transition = 'transform 0.3s ease';
      });
    } else if (target === 'text') {
      const textElements = container.querySelectorAll('p, span, h1, h2, h3, h4, h5, h6');
      textElements.forEach(text => {
        (text as HTMLElement).style.transform = `scale(${scale})`;
        (text as HTMLElement).style.transition = 'transform 0.3s ease';
      });
    } else {
      transform += ` scale(${scale})`;
    }
  }

  // Apply transform to container
  if (target === 'all') {
    container.style.transform = transform;
    container.style.transition = 'transform 0.5s ease';
  }

  // Cleanup function
  return () => {
    container.style.transform = '';
    container.style.transition = '';
    
    // Clean up individual element transforms
    const elements = container.querySelectorAll('[style*="transform"]');
    elements.forEach(element => {
      (element as HTMLElement).style.transform = '';
      (element as HTMLElement).style.transition = '';
    });
  };
};

// Dark Mode Effect - Applies dark theme styling
const applyDarkModeEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const intensity = parameters.intensity || 0.8;
  
  // Add dark mode class
  container.classList.add('dark-mode-effect');
  
  // Apply dark mode styles
  const darkModeStyles = document.createElement('style');
  darkModeStyles.id = 'dark-mode-effect-styles';
  darkModeStyles.textContent = `
    .dark-mode-effect {
      background-color: rgba(18, 18, 18, ${intensity}) !important;
      color: #ffffff !important;
      transition: all 0.5s ease !important;
    }
    
    .dark-mode-effect * {
      color: #ffffff !important;
      border-color: #444444 !important;
    }
    
    .dark-mode-effect button {
      background-color: #333333 !important;
      color: #ffffff !important;
      border: 1px solid #555555 !important;
    }
    
    .dark-mode-effect button:hover {
      background-color: #444444 !important;
    }
    
    .dark-mode-effect .law-card {
      background-color: #2a2a2a !important;
      border-color: #555555 !important;
    }
  `;
  
  document.head.appendChild(darkModeStyles);

  // Cleanup function
  return () => {
    container.classList.remove('dark-mode-effect');
    const styleElement = document.getElementById('dark-mode-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Confetti Effect - Creates falling confetti animation
const applyConfettiEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const colors = parameters.colors || ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
  const emojis = parameters.emojis || ['🎉', '🎊', '✨', '🎈'];
  const type = parameters.type || 'shapes';
  const speed = parameters.speed || 'normal';
  
  // Create confetti container
  const confettiContainer = document.createElement('div');
  confettiContainer.className = 'confetti-container';
  confettiContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1000;
    overflow: hidden;
  `;
  
  container.appendChild(confettiContainer);
  
  // Create confetti pieces
  const createConfettiPiece = () => {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    
    if (type === 'emoji') {
      piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      piece.style.fontSize = '20px';
    } else {
      piece.style.width = '10px';
      piece.style.height = '10px';
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    }
    
    piece.style.cssText += `
      position: absolute;
      top: -20px;
      left: ${Math.random() * 100}%;
      animation: confetti-fall ${speed === 'fast' ? '2s' : '4s'} linear infinite;
      transform: rotate(${Math.random() * 360}deg);
    `;
    
    return piece;
  };
  
  // Add confetti animation styles
  const confettiStyles = document.createElement('style');
  confettiStyles.id = 'confetti-effect-styles';
  confettiStyles.textContent = `
    @keyframes confetti-fall {
      0% {
        transform: translateY(-20px) rotate(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(100vh) rotate(360deg);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(confettiStyles);
  
  // Generate confetti pieces
  const pieces: HTMLElement[] = [];
  const generateConfetti = () => {
    for (let i = 0; i < 50; i++) {
      const piece = createConfettiPiece();
      confettiContainer.appendChild(piece);
      pieces.push(piece);
      
      // Remove piece after animation
      setTimeout(() => {
        if (piece.parentNode) {
          piece.parentNode.removeChild(piece);
        }
      }, speed === 'fast' ? 2000 : 4000);
    }
  };
  
  // Start confetti generation
  generateConfetti();
  const confettiInterval = setInterval(generateConfetti, 500);

  // Cleanup function
  return () => {
    clearInterval(confettiInterval);
    if (confettiContainer.parentNode) {
      confettiContainer.parentNode.removeChild(confettiContainer);
    }
    const styleElement = document.getElementById('confetti-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Mirror Mode Effect - Reflects content backwards
const applyMirrorModeEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const axis = parameters.axis || 'vertical';
  
  let transform = '';
  if (axis === 'vertical') {
    transform = 'scaleX(-1)';
  } else if (axis === 'horizontal') {
    transform = 'scaleY(-1)';
  }
  
  container.style.transform = transform;
  container.style.transition = 'transform 0.5s ease';

  // Cleanup function
  return () => {
    container.style.transform = '';
    container.style.transition = '';
  };
};

// Color Chaos Effect - Rapidly changes colors
const applyColorChaosEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const changeInterval = parameters.changeInterval || 2000;
  const pattern = parameters.pattern || 'random';
  const speed = parameters.speed || 'normal';
  
  const colors = [
    '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff',
    '#ff8000', '#8000ff', '#0080ff', '#80ff00', '#ff0080', '#00ff80'
  ];
  
  const elements = container.querySelectorAll('*');
  const originalColors = new Map<Element, string>();
  
  // Store original colors
  elements.forEach(element => {
    const computedStyle = window.getComputedStyle(element as HTMLElement);
    originalColors.set(element, computedStyle.color);
  });
  
  const changeColors = () => {
    elements.forEach(element => {
      if (pattern === 'disco') {
        // Disco pattern with background colors
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        if (randomColor) {
          (element as HTMLElement).style.backgroundColor = randomColor;
          (element as HTMLElement).style.color = '#ffffff';
        }
      } else {
        // Random text colors
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        if (randomColor) {
          (element as HTMLElement).style.color = randomColor;
        }
      }
    });
  };
  
  // Start color changing
  changeColors();
  const interval = speed === 'fast' ? changeInterval / 2 : changeInterval;
  const colorInterval = setInterval(changeColors, interval);

  // Cleanup function
  return () => {
    clearInterval(colorInterval);
    elements.forEach(element => {
      const originalColor = originalColors.get(element);
      if (originalColor) {
        (element as HTMLElement).style.color = originalColor;
      } else {
        (element as HTMLElement).style.color = '';
      }
      (element as HTMLElement).style.backgroundColor = '';
    });
  };
};

// Shake Effect - Shakes the container
const applyShakeEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const intensity = parameters.intensity || 10;
  const speed = parameters.speed || 'normal';
  const direction = parameters.direction || 'both';
  
  const shakeStyles = document.createElement('style');
  shakeStyles.id = 'shake-effect-styles';
  
  const duration = speed === 'fast' ? '0.1s' : speed === 'slow' ? '0.3s' : '0.2s';
  let keyframes = '';
  
  if (direction === 'horizontal') {
    keyframes = `
      @keyframes shake-effect {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-${intensity}px); }
        75% { transform: translateX(${intensity}px); }
      }
    `;
  } else if (direction === 'vertical') {
    keyframes = `
      @keyframes shake-effect {
        0%, 100% { transform: translateY(0); }
        25% { transform: translateY(-${intensity}px); }
        75% { transform: translateY(${intensity}px); }
      }
    `;
  } else {
    keyframes = `
      @keyframes shake-effect {
        0%, 100% { transform: translate(0, 0); }
        25% { transform: translate(-${intensity}px, -${intensity}px); }
        50% { transform: translate(${intensity}px, -${intensity}px); }
        75% { transform: translate(-${intensity}px, ${intensity}px); }
      }
    `;
  }
  
  shakeStyles.textContent = keyframes;
  document.head.appendChild(shakeStyles);
  
  container.style.animation = `shake-effect ${duration} infinite`;
  
  return () => {
    container.style.animation = '';
    const styleElement = document.getElementById('shake-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Zoom Effect - Zooms in/out
const applyZoomEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const scale = parameters.scale || 1.5;
  const speed = parameters.speed || 'normal';
  const type = parameters.type || 'in';
  
  const duration = speed === 'fast' ? '0.3s' : speed === 'slow' ? '1s' : '0.5s';
  const finalScale = type === 'out' ? 1 / scale : scale;
  
  container.style.transform = `scale(${finalScale})`;
  container.style.transition = `transform ${duration} ease`;
  
  return () => {
    container.style.transform = '';
    container.style.transition = '';
  };
};

// Blur Effect - Applies blur filter
const applyBlurEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const intensity = parameters.intensity || 5;
  const type = parameters.type || 'gaussian';
  
  let filter = '';
  if (type === 'motion') {
    filter = `blur(${intensity}px) contrast(1.2)`;
  } else {
    filter = `blur(${intensity}px)`;
  }
  
  container.style.filter = filter;
  container.style.transition = 'filter 0.5s ease';
  
  return () => {
    container.style.filter = '';
    container.style.transition = '';
  };
};

// Rotate Effect - Rotates the container
const applyRotateEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const angle = parameters.angle || 360;
  const speed = parameters.speed || 'normal';
  const direction = parameters.direction || 'clockwise';
  
  const duration = speed === 'fast' ? '2s' : speed === 'slow' ? '8s' : '4s';
  const finalAngle = direction === 'counterclockwise' ? -angle : angle;
  
  const rotateStyles = document.createElement('style');
  rotateStyles.id = 'rotate-effect-styles';
  rotateStyles.textContent = `
    @keyframes rotate-effect {
      from { transform: rotate(0deg); }
      to { transform: rotate(${finalAngle}deg); }
    }
  `;
  document.head.appendChild(rotateStyles);
  
  container.style.animation = `rotate-effect ${duration} linear infinite`;
  
  return () => {
    container.style.animation = '';
    const styleElement = document.getElementById('rotate-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Pulse Effect - Pulsing animation
const applyPulseEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const scale = parameters.scale || 1.1;
  const speed = parameters.speed || 'normal';
  const color = parameters.color || null;
  
  const duration = speed === 'fast' ? '0.5s' : speed === 'slow' ? '2s' : '1s';
  
  const pulseStyles = document.createElement('style');
  pulseStyles.id = 'pulse-effect-styles';
  
  let keyframes = `
    @keyframes pulse-effect {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(${scale}); }
    }
  `;
  
  if (color) {
    keyframes += `
      @keyframes pulse-color-effect {
        0%, 100% { background-color: transparent; }
        50% { background-color: ${color}; }
      }
    `;
  }
  
  pulseStyles.textContent = keyframes;
  document.head.appendChild(pulseStyles);
  
  container.style.animation = `pulse-effect ${duration} ease-in-out infinite`;
  if (color) {
    container.style.animation += `, pulse-color-effect ${duration} ease-in-out infinite`;
  }
  
  return () => {
    container.style.animation = '';
    const styleElement = document.getElementById('pulse-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Slide Effect - Slides content
const applySlideEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const direction = parameters.direction || 'left';
  const distance = parameters.distance || 100;
  const speed = parameters.speed || 'normal';
  
  const duration = speed === 'fast' ? '0.3s' : speed === 'slow' ? '1s' : '0.5s';
  
  let transform = '';
  switch (direction) {
    case 'left':
      transform = `translateX(-${distance}px)`;
      break;
    case 'right':
      transform = `translateX(${distance}px)`;
      break;
    case 'up':
      transform = `translateY(-${distance}px)`;
      break;
    case 'down':
      transform = `translateY(${distance}px)`;
      break;
  }
  
  container.style.transform = transform;
  container.style.transition = `transform ${duration} ease`;
  
  return () => {
    container.style.transform = '';
    container.style.transition = '';
  };
};

// Matrix Effect - Digital rain effect
const applyMatrixEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const characters = parameters.characters || '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
  const speed = parameters.speed || 'normal';
  const color = parameters.color || '#00ff00';
  
  const matrixContainer = document.createElement('div');
  matrixContainer.className = 'matrix-container';
  matrixContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 999;
    overflow: hidden;
    background: rgba(0, 0, 0, 0.8);
  `;
  
  container.appendChild(matrixContainer);
  
  const createMatrixColumn = () => {
    const column = document.createElement('div');
    column.style.cssText = `
      position: absolute;
      top: -100px;
      left: ${Math.random() * 100}%;
      color: ${color};
      font-family: monospace;
      font-size: 14px;
      line-height: 14px;
      animation: matrix-fall ${speed === 'fast' ? '2s' : '4s'} linear infinite;
    `;
    
    // Add random characters
    for (let i = 0; i < 20; i++) {
      const char = document.createElement('div');
      char.textContent = characters[Math.floor(Math.random() * characters.length)];
      char.style.opacity = Math.random().toString();
      column.appendChild(char);
    }
    
    return column;
  };
  
  const matrixStyles = document.createElement('style');
  matrixStyles.id = 'matrix-effect-styles';
  matrixStyles.textContent = `
    @keyframes matrix-fall {
      0% { transform: translateY(-100px); opacity: 1; }
      100% { transform: translateY(100vh); opacity: 0; }
    }
  `;
  document.head.appendChild(matrixStyles);
  
  const columns: HTMLElement[] = [];
  const generateMatrix = () => {
    for (let i = 0; i < 20; i++) {
      const column = createMatrixColumn();
      matrixContainer.appendChild(column);
      columns.push(column);
      
      setTimeout(() => {
        if (column.parentNode) {
          column.parentNode.removeChild(column);
        }
      }, speed === 'fast' ? 2000 : 4000);
    }
  };
  
  generateMatrix();
  const matrixInterval = setInterval(generateMatrix, 200);
  
  return () => {
    clearInterval(matrixInterval);
    if (matrixContainer.parentNode) {
      matrixContainer.parentNode.removeChild(matrixContainer);
    }
    const styleElement = document.getElementById('matrix-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Pixelate Effect - Pixelates the content
const applyPixelateEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const intensity = parameters.intensity || 1;
  
  // Create pixelation using CSS filters and transforms
  container.style.filter = `contrast(${intensity * 100}%) brightness(1.2)`;
  container.style.imageRendering = 'pixelated';
  container.style.imageRendering = '-moz-crisp-edges';
  container.style.imageRendering = 'crisp-edges';
  
  // Add pixelated background pattern
  const pixelStyles = document.createElement('style');
  pixelStyles.id = 'pixelate-effect-styles';
  pixelStyles.textContent = `
    .effect-container[data-effect-type="pixelate"] * {
      image-rendering: pixelated !important;
      image-rendering: -moz-crisp-edges !important;
      image-rendering: crisp-edges !important;
    }
  `;
  document.head.appendChild(pixelStyles);
  
  return () => {
    container.style.filter = '';
    container.style.imageRendering = '';
    const styleElement = document.getElementById('pixelate-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};
