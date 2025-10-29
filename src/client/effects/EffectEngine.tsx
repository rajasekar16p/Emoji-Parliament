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
      console.log(`Effect ${effect.type} has expired, not applying`);
      setIsEffectActive(false);
      return;
    }

    console.log(`Applying effect: ${effect.type} with parameters:`, effect.parameters);

    try {
      // Apply the effect
      const cleanup = applyEffect(effect, containerRef.current);
      cleanupRef.current = cleanup;
      setIsEffectActive(true);
      
      console.log(`Effect ${effect.type} applied successfully`);

      // Set up automatic cleanup when effect expires
      const remainingTime = EffectUtils.getEffectTimeRemaining(effect);
      console.log(`Effect ${effect.type} will expire in ${remainingTime} seconds`);
      
      const timeoutId = setTimeout(() => {
        console.log(`Effect ${effect.type} expired, cleaning up`);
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
    } catch (error) {
      console.error(`Failed to apply effect ${effect.type}:`, error);
      setIsEffectActive(false);
    }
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
    case 'sepia':
      return applySepiaEffect(container, effect.parameters);
    case 'glow':
      return applyGlowEffect(container, effect.parameters);
    case 'wave':
      return applyWaveEffect(container, effect.parameters);
    case 'sparkle':
      return applySparkleEffect(container, effect.parameters);
    case 'vintage':
      return applyVintageEffect(container, effect.parameters);
    case 'neon-glow':
      return applyNeonGlowEffect(container, effect.parameters);
    case 'fire':
      return applyFireEffect(container, effect.parameters);
    case 'snow':
      return applySnowEffect(container, effect.parameters);
    case 'bubble':
      return applyBubbleEffect(container, effect.parameters);
    case 'grow':
      return applyGrowEffect(container, effect.parameters);
    case 'lightning':
      return applyLightningEffect(container, effect.parameters);
    case 'swirl':
      return applySwirlEffect(container, effect.parameters);
    case 'typewriter':
      return applyTypewriterEffect(container, effect.parameters);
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
  const pixelSize = parameters.pixelSize || 8;
  
  // Create a more dramatic pixelation effect
  const pixelStyles = document.createElement('style');
  pixelStyles.id = 'pixelate-effect-styles';
  
  // Create CSS that simulates pixelation through scaling and filtering
  pixelStyles.textContent = `
    .effect-container[data-effect-type="pixelate"] {
      filter: contrast(${intensity * 150}%) brightness(1.1) saturate(1.3) !important;
      image-rendering: pixelated !important;
      image-rendering: -moz-crisp-edges !important;
      image-rendering: crisp-edges !important;
      transform: scale(${0.8 + (pixelSize / 50)}) !important;
      transition: all 0.5s ease !important;
    }
    
    .effect-container[data-effect-type="pixelate"] * {
      image-rendering: pixelated !important;
      image-rendering: -moz-crisp-edges !important;
      image-rendering: crisp-edges !important;
      font-family: 'Courier New', monospace !important;
      text-shadow: 1px 1px 0px rgba(0,0,0,0.5) !important;
    }
    
    .effect-container[data-effect-type="pixelate"]::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: 
        linear-gradient(90deg, transparent 50%, rgba(0,0,0,0.1) 50%),
        linear-gradient(transparent 50%, rgba(0,0,0,0.1) 50%);
      background-size: ${pixelSize}px ${pixelSize}px;
      pointer-events: none;
      z-index: 1000;
      opacity: 0.3;
    }
  `;
  
  document.head.appendChild(pixelStyles);
  
  // Apply additional pixelation styles
  container.style.filter = `contrast(${intensity * 150}%) brightness(1.1) saturate(1.3)`;
  container.style.imageRendering = 'pixelated';
  container.style.transform = `scale(${0.8 + (pixelSize / 50)})`;
  container.style.transition = 'all 0.5s ease';
  
  return () => {
    container.style.filter = '';
    container.style.imageRendering = '';
    container.style.transform = '';
    container.style.transition = '';
    const styleElement = document.getElementById('pixelate-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Sepia Effect - Old photograph look
const applySepiaEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const intensity = parameters.intensity || 0.8;
  const vintage = parameters.vintage || false;
  
  let filter = `sepia(${intensity})`;
  if (vintage) {
    filter += ` contrast(1.2) brightness(0.9) saturate(0.8)`;
  }
  
  container.style.filter = filter;
  container.style.transition = 'filter 0.5s ease';
  
  return () => {
    container.style.filter = '';
    container.style.transition = '';
  };
};

// Glow Effect - Bright glowing effect
const applyGlowEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const color = parameters.color || '#ffff00';
  const intensity = parameters.intensity || 10;
  const pulse = parameters.pulse || false;
  
  const glowStyles = document.createElement('style');
  glowStyles.id = 'glow-effect-styles';
  
  if (pulse) {
    const animation = `
      @keyframes glow-pulse {
        0%, 100% { 
          filter: drop-shadow(0 0 ${intensity}px ${color}) brightness(1.2); 
          box-shadow: 0 0 ${intensity * 2}px ${color};
        }
        50% { 
          filter: drop-shadow(0 0 ${intensity * 2}px ${color}) brightness(1.5); 
          box-shadow: 0 0 ${intensity * 4}px ${color};
        }
      }
    `;
    glowStyles.textContent = animation;
    container.style.animation = 'glow-pulse 2s ease-in-out infinite';
  } else {
    // Static glow effect
    container.style.filter = `drop-shadow(0 0 ${intensity}px ${color}) brightness(1.3)`;
    container.style.boxShadow = `0 0 ${intensity * 2}px ${color}`;
  }
  
  document.head.appendChild(glowStyles);
  
  return () => {
    container.style.filter = '';
    container.style.animation = '';
    container.style.boxShadow = '';
    const styleElement = document.getElementById('glow-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Wave Effect - Wavy distortion
const applyWaveEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const amplitude = parameters.amplitude || 10;
  const frequency = parameters.frequency || 2;
  const speed = parameters.speed || 'normal';
  
  const waveStyles = document.createElement('style');
  waveStyles.id = 'wave-effect-styles';
  
  const duration = speed === 'fast' ? '1s' : speed === 'slow' ? '4s' : '2s';
  
  waveStyles.textContent = `
    @keyframes wave-effect {
      0% { transform: translateY(0px) skewX(0deg); }
      25% { transform: translateY(-${amplitude}px) skewX(${frequency}deg); }
      50% { transform: translateY(0px) skewX(0deg); }
      75% { transform: translateY(${amplitude}px) skewX(-${frequency}deg); }
      100% { transform: translateY(0px) skewX(0deg); }
    }
  `;
  document.head.appendChild(waveStyles);
  
  container.style.animation = `wave-effect ${duration} ease-in-out infinite`;
  
  return () => {
    container.style.animation = '';
    const styleElement = document.getElementById('wave-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Sparkle Effect - Twinkling sparkles
const applySparkleEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const color = parameters.color || '#ffffff';
  const density = parameters.density || 20;
  const size = parameters.size || 4;
  
  const sparkleContainer = document.createElement('div');
  sparkleContainer.className = 'sparkle-container';
  sparkleContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 998;
    overflow: hidden;
  `;
  
  container.appendChild(sparkleContainer);
  
  const createSparkle = () => {
    const sparkle = document.createElement('div');
    sparkle.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      top: ${Math.random() * 100}%;
      left: ${Math.random() * 100}%;
      animation: sparkle-twinkle 2s ease-in-out infinite;
      opacity: 0;
    `;
    return sparkle;
  };
  
  const sparkleStyles = document.createElement('style');
  sparkleStyles.id = 'sparkle-effect-styles';
  sparkleStyles.textContent = `
    @keyframes sparkle-twinkle {
      0%, 100% { opacity: 0; transform: scale(0); }
      50% { opacity: 1; transform: scale(1); }
    }
  `;
  document.head.appendChild(sparkleStyles);
  
  const sparkles: HTMLElement[] = [];
  for (let i = 0; i < density; i++) {
    const sparkle = createSparkle();
    sparkle.style.animationDelay = `${Math.random() * 2}s`;
    sparkleContainer.appendChild(sparkle);
    sparkles.push(sparkle);
  }
  
  return () => {
    if (sparkleContainer.parentNode) {
      sparkleContainer.parentNode.removeChild(sparkleContainer);
    }
    const styleElement = document.getElementById('sparkle-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Vintage Effect - Old film look
const applyVintageEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const vignette = parameters.vignette || true;
  
  let filter = 'sepia(0.5) contrast(1.2) brightness(0.9) saturate(0.7)';
  
  if (vignette) {
    const vintageOverlay = document.createElement('div');
    vintageOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 997;
      background: radial-gradient(circle, transparent 30%, rgba(0,0,0,0.3) 100%);
    `;
    container.appendChild(vintageOverlay);
  }
  
  container.style.filter = filter;
  container.style.transition = 'filter 0.5s ease';
  
  return () => {
    container.style.filter = '';
    container.style.transition = '';
    const overlay = container.querySelector('[style*="radial-gradient"]');
    if (overlay) {
      overlay.remove();
    }
  };
};

// Neon Glow Effect - Bright neon colors
const applyNeonGlowEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const colors = parameters.colors || ['#ff0080', '#00ff80', '#8000ff', '#ff8000'];
  const intensity = parameters.intensity || 15;
  
  const neonStyles = document.createElement('style');
  neonStyles.id = 'neon-glow-effect-styles';
  
  const colorStops = colors.map((color: string, index: number) => 
    `${(index / (colors.length - 1)) * 100}% { filter: drop-shadow(0 0 ${intensity}px ${color}) hue-rotate(${index * 90}deg); }`
  ).join(' ');
  
  neonStyles.textContent = `
    @keyframes neon-glow-cycle {
      ${colorStops}
    }
  `;
  document.head.appendChild(neonStyles);
  
  container.style.animation = 'neon-glow-cycle 3s linear infinite';
  
  return () => {
    container.style.animation = '';
    const styleElement = document.getElementById('neon-glow-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Fire Effect - Flickering fire-like effect
const applyFireEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const intensity = parameters.intensity || 1;
  const colors = parameters.colors || ['#ff4500', '#ff6347', '#ffa500', '#ff0000'];
  
  const fireStyles = document.createElement('style');
  fireStyles.id = 'fire-effect-styles';
  
  const colorStops = colors.map((color: string, index: number) => 
    `${(index / (colors.length - 1)) * 100}% { 
      filter: hue-rotate(${index * 30}deg) brightness(${1 + intensity * 0.5}) saturate(2); 
      background-color: ${color}; 
      opacity: ${0.1 + intensity * 0.1}; 
    }`
  ).join(' ');
  
  fireStyles.textContent = `
    @keyframes fire-flicker {
      ${colorStops}
    }
  `;
  document.head.appendChild(fireStyles);
  
  container.style.animation = 'fire-flicker 0.5s ease-in-out infinite alternate';
  
  return () => {
    container.style.animation = '';
    container.style.backgroundColor = '';
    container.style.opacity = '';
    const styleElement = document.getElementById('fire-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Snow Effect - Falling snowflakes
const applySnowEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const size = parameters.size || 'mixed';
  
  const snowContainer = document.createElement('div');
  snowContainer.className = 'snow-container';
  snowContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 996;
    overflow: hidden;
  `;
  
  container.appendChild(snowContainer);
  
  const createSnowflake = () => {
    const snowflake = document.createElement('div');
    const flakeSize = size === 'mixed' ? Math.random() * 6 + 2 : size;
    
    snowflake.textContent = '❄';
    snowflake.style.cssText = `
      position: absolute;
      color: white;
      font-size: ${flakeSize}px;
      top: -20px;
      left: ${Math.random() * 100}%;
      animation: snow-fall ${Math.random() * 3 + 2}s linear infinite;
      opacity: ${Math.random() * 0.8 + 0.2};
    `;
    
    return snowflake;
  };
  
  const snowStyles = document.createElement('style');
  snowStyles.id = 'snow-effect-styles';
  snowStyles.textContent = `
    @keyframes snow-fall {
      0% { transform: translateY(-20px) rotate(0deg); }
      100% { transform: translateY(100vh) rotate(360deg); }
    }
  `;
  document.head.appendChild(snowStyles);
  
  const generateSnow = () => {
    for (let i = 0; i < 10; i++) {
      const snowflake = createSnowflake();
      snowContainer.appendChild(snowflake);
      
      setTimeout(() => {
        if (snowflake.parentNode) {
          snowflake.parentNode.removeChild(snowflake);
        }
      }, 5000);
    }
  };
  
  generateSnow();
  const snowInterval = setInterval(generateSnow, 300);
  
  return () => {
    clearInterval(snowInterval);
    if (snowContainer.parentNode) {
      snowContainer.parentNode.removeChild(snowContainer);
    }
    const styleElement = document.getElementById('snow-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Bubble Effect - Floating bubbles
const applyBubbleEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const colors = parameters.colors || ['rgba(255,255,255,0.3)', 'rgba(173,216,230,0.3)', 'rgba(255,182,193,0.3)'];
  
  const bubbleContainer = document.createElement('div');
  bubbleContainer.className = 'bubble-container';
  bubbleContainer.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 995;
    overflow: hidden;
  `;
  
  container.appendChild(bubbleContainer);
  
  const createBubble = () => {
    const bubble = document.createElement('div');
    const size = Math.random() * 40 + 10;
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    bubble.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border: 2px solid rgba(255,255,255,0.2);
      border-radius: 50%;
      bottom: -50px;
      left: ${Math.random() * 100}%;
      animation: bubble-float ${Math.random() * 4 + 3}s ease-in-out infinite;
    `;
    
    return bubble;
  };
  
  const bubbleStyles = document.createElement('style');
  bubbleStyles.id = 'bubble-effect-styles';
  bubbleStyles.textContent = `
    @keyframes bubble-float {
      0% { 
        transform: translateY(0px) translateX(0px) scale(0);
        opacity: 0;
      }
      10% {
        opacity: 1;
        transform: scale(1);
      }
      90% {
        opacity: 1;
      }
      100% { 
        transform: translateY(-100vh) translateX(${Math.random() * 100 - 50}px) scale(0);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(bubbleStyles);
  
  const generateBubbles = () => {
    for (let i = 0; i < 3; i++) {
      const bubble = createBubble();
      bubbleContainer.appendChild(bubble);
      
      setTimeout(() => {
        if (bubble.parentNode) {
          bubble.parentNode.removeChild(bubble);
        }
      }, 7000);
    }
  };
  
  generateBubbles();
  const bubbleInterval = setInterval(generateBubbles, 800);
  
  return () => {
    clearInterval(bubbleInterval);
    if (bubbleContainer.parentNode) {
      bubbleContainer.parentNode.removeChild(bubbleContainer);
    }
    const styleElement = document.getElementById('bubble-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Grow Effect - Organic growing animation
const applyGrowEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const scale = parameters.scale || 1.3;
  const speed = parameters.speed || 'slow';
  const organic = parameters.organic || true;
  
  const duration = speed === 'fast' ? '1s' : speed === 'slow' ? '3s' : '2s';
  
  const growStyles = document.createElement('style');
  growStyles.id = 'grow-effect-styles';
  
  if (organic) {
    growStyles.textContent = `
      @keyframes organic-grow {
        0% { transform: scale(1) rotate(0deg); }
        25% { transform: scale(${scale * 0.7}) rotate(2deg); }
        50% { transform: scale(${scale * 0.9}) rotate(-1deg); }
        75% { transform: scale(${scale * 1.1}) rotate(1deg); }
        100% { transform: scale(${scale}) rotate(0deg); }
      }
    `;
    container.style.animation = `organic-grow ${duration} ease-in-out infinite alternate`;
  } else {
    container.style.transform = `scale(${scale})`;
    container.style.transition = `transform ${duration} ease-in-out`;
  }
  
  document.head.appendChild(growStyles);
  
  return () => {
    container.style.animation = '';
    container.style.transform = '';
    container.style.transition = '';
    const styleElement = document.getElementById('grow-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Lightning Effect - Flash effect with bright flashes
const applyLightningEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const intensity = parameters.intensity || 1.5;
  const color = parameters.color || '#ffffff';
  const flashes = parameters.flashes || 5;
  
  const lightningStyles = document.createElement('style');
  lightningStyles.id = 'lightning-effect-styles';
  lightningStyles.textContent = `
    @keyframes lightning-flash {
      0%, 90%, 100% { 
        background-color: transparent; 
        filter: brightness(1); 
      }
      5%, 15% { 
        background-color: ${color}; 
        filter: brightness(${intensity * 2}) contrast(1.5); 
      }
    }
  `;
  document.head.appendChild(lightningStyles);
  
  container.style.animation = `lightning-flash 0.5s ease-in-out ${flashes}`;
  
  return () => {
    container.style.animation = '';
    container.style.backgroundColor = '';
    container.style.filter = '';
    const styleElement = document.getElementById('lightning-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Swirl Effect - Swirling distortion
const applySwirlEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const direction = parameters.direction || 'clockwise';
  const intensity = parameters.intensity || 0.8;
  const speed = parameters.speed || 'normal';
  
  const duration = speed === 'fast' ? '2s' : speed === 'slow' ? '6s' : '4s';
  const rotation = direction === 'clockwise' ? '360deg' : '-360deg';
  
  const swirlStyles = document.createElement('style');
  swirlStyles.id = 'swirl-effect-styles';
  swirlStyles.textContent = `
    @keyframes swirl-effect {
      0% { 
        transform: rotate(0deg) scale(1); 
        filter: blur(0px); 
      }
      25% { 
        transform: rotate(${parseInt(rotation) / 4}deg) scale(${1 + intensity * 0.1}); 
        filter: blur(1px); 
      }
      50% { 
        transform: rotate(${parseInt(rotation) / 2}deg) scale(${1 + intensity * 0.2}); 
        filter: blur(2px); 
      }
      75% { 
        transform: rotate(${parseInt(rotation) * 0.75}deg) scale(${1 + intensity * 0.1}); 
        filter: blur(1px); 
      }
      100% { 
        transform: rotate(${rotation}) scale(1); 
        filter: blur(0px); 
      }
    }
  `;
  document.head.appendChild(swirlStyles);
  
  container.style.animation = `swirl-effect ${duration} ease-in-out infinite`;
  
  return () => {
    container.style.animation = '';
    const styleElement = document.getElementById('swirl-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};

// Typewriter Effect - Text appears to be typed
const applyTypewriterEffect = (container: HTMLElement, parameters: Record<string, any>): (() => void) => {
  const speed = parameters.speed || 'normal';
  
  const typewriterStyles = document.createElement('style');
  typewriterStyles.id = 'typewriter-effect-styles';
  
  const duration = speed === 'fast' ? '2s' : speed === 'slow' ? '6s' : '4s';
  
  typewriterStyles.textContent = `
    .typewriter-container * {
      font-family: 'Courier New', monospace !important;
      overflow: hidden;
      border-right: 2px solid #333;
      white-space: nowrap;
      animation: typewriter-typing ${duration} steps(40, end), typewriter-blink 0.75s step-end infinite;
    }
    
    @keyframes typewriter-typing {
      from { width: 0; }
      to { width: 100%; }
    }
    
    @keyframes typewriter-blink {
      from, to { border-color: transparent; }
      50% { border-color: #333; }
    }
  `;
  document.head.appendChild(typewriterStyles);
  
  container.classList.add('typewriter-container');
  
  return () => {
    container.classList.remove('typewriter-container');
    const styleElement = document.getElementById('typewriter-effect-styles');
    if (styleElement) {
      styleElement.remove();
    }
  };
};
