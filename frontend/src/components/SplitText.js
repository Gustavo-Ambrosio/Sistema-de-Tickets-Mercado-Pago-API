'use client';

import { useEffect, useRef, useState } from 'react';

const SplitText = ({
  text = '',
  className = '',
  delay = 100,
  animationType = 'wave', // 'wave', 'bounce', 'fade', 'slide'
  duration = 0.5,
  hover = true,
}) => {
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const getAnimationStyle = (index) => {
    const baseDelay = index * delay;

    if (!isVisible) {
      return {
        opacity: 0,
        transform: 'translateY(20px)',
      };
    }

    const hoverOffset = isHovered ? Math.sin(index * 0.5) * 5 : 0;

    switch (animationType) {
      case 'wave':
        return {
          animation: `splitWave ${duration}s ease-out ${baseDelay}ms forwards, ${isHovered ? `wave 1s ease-in-out ${index * 50}ms infinite` : 'none'}`,
          display: 'inline-block',
        };
      case 'bounce':
        return {
          animation: `splitBounce ${duration}s cubic-bezier(0.68, -0.55, 0.265, 1.55) ${baseDelay}ms forwards`,
          display: 'inline-block',
        };
      case 'fade':
        return {
          animation: `splitFade ${duration}s ease-out ${baseDelay}ms forwards`,
          display: 'inline-block',
        };
      case 'slide':
        return {
          animation: `splitSlide ${duration}s ease-out ${baseDelay}ms forwards`,
          display: 'inline-block',
        };
      default:
        return {};
    }
  };

  return (
    <>
      <style jsx global>{`
        @keyframes splitWave {
          0% {
            opacity: 0;
            transform: translateY(30px) rotateX(-90deg);
          }
          100% {
            opacity: 1;
            transform: translateY(0) rotateX(0);
          }
        }

        @keyframes wave {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes splitBounce {
          0% {
            opacity: 0;
            transform: translateY(-50px) scale(0.5);
          }
          60% {
            transform: translateY(10px) scale(1.1);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes splitFade {
          0% {
            opacity: 0;
            transform: scale(0.8);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes splitSlide {
          0% {
            opacity: 0;
            transform: translateX(-30px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .split-letter {
          display: inline-block;
          opacity: 0;
        }

        .split-letter.visible {
          opacity: 1;
        }
      `}</style>
      <span
        ref={containerRef}
        className={`inline-block ${className}`}
        onMouseEnter={() => hover && setIsHovered(true)}
        onMouseLeave={() => hover && setIsHovered(false)}
        style={{ perspective: '1000px' }}
      >
        {text.split('').map((char, index) => (
          <span
            key={index}
            className="split-letter"
            style={getAnimationStyle(index)}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </span>
    </>
  );
};

export default SplitText;
