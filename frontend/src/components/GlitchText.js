'use client';

import { useEffect, useRef } from 'react';

const GlitchText = ({
  children,
  speed = 1,
  enableShadows = true,
  enableOnHover = false,
  className = '',
}) => {
  const textRef = useRef(null);

  useEffect(() => {
    if (!textRef.current) return;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes glitch-anim {
        0% {
          clip-path: inset(40% 0 61% 0);
          transform: translate(-2px, 2px);
        }
        20% {
          clip-path: inset(92% 0 1% 0);
          transform: translate(2px, -2px);
        }
        40% {
          clip-path: inset(43% 0 1% 0);
          transform: translate(-2px, 2px);
        }
        60% {
          clip-path: inset(25% 0 58% 0);
          transform: translate(2px, -2px);
        }
        80% {
          clip-path: inset(54% 0 7% 0);
          transform: translate(-2px, 2px);
        }
        100% {
          clip-path: inset(58% 0 43% 0);
          transform: translate(2px, -2px);
        }
      }

      @keyframes glitch-anim-2 {
        0% {
          clip-path: inset(65% 0 23% 0);
          transform: translate(2px, -2px);
        }
        20% {
          clip-path: inset(12% 0 76% 0);
          transform: translate(-2px, 2px);
        }
        40% {
          clip-path: inset(87% 0 5% 0);
          transform: translate(2px, -2px);
        }
        60% {
          clip-path: inset(33% 0 45% 0);
          transform: translate(-2px, 2px);
        }
        80% {
          clip-path: inset(71% 0 18% 0);
          transform: translate(2px, -2px);
        }
        100% {
          clip-path: inset(5% 0 89% 0);
          transform: translate(-2px, 2px);
        }
      }

      .glitch-wrapper {
        position: relative;
        display: inline-block;
      }

      .glitch-text {
        position: relative;
      }

      .glitch-text::before,
      .glitch-text::after {
        content: attr(data-text);
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
      }

      .glitch-text::before {
        left: 2px;
        text-shadow: -2px 0 #ff00ff;
        animation: glitch-anim ${2 / speed}s infinite linear alternate-reverse;
      }

      .glitch-text::after {
        left: -2px;
        text-shadow: 2px 0 #00ffff;
        animation: glitch-anim-2 ${2.5 / speed}s infinite linear alternate-reverse;
      }

      .glitch-text.no-shadows::before,
      .glitch-text.no-shadows::after {
        text-shadow: none;
      }

      .glitch-text.hover-only::before,
      .glitch-text.hover-only::after {
        animation-play-state: paused;
      }

      .glitch-wrapper:hover .glitch-text.hover-only::before,
      .glitch-wrapper:hover .glitch-text.hover-only::after {
        animation-play-state: running;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [speed]);

  const glitchClasses = [
    'glitch-text',
    !enableShadows && 'no-shadows',
    enableOnHover && 'hover-only',
  ].filter(Boolean).join(' ');

  return (
    <span className={`glitch-wrapper ${className}`}>
      <span
        ref={textRef}
        className={glitchClasses}
        data-text={children}
      >
        {children}
      </span>
    </span>
  );
};

export default GlitchText;
