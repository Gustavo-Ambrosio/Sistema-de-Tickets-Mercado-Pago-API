'use client';

import { useEffect, useRef, useState } from 'react';

const GradientText = ({
  text = '',
  className = '',
  colors = ['#8B5CF6', '#EC4899', '#8B5CF6'], // primary, secondary, primary
  animationSpeed = 3,
  hover = true,
}) => {
  const textRef = useRef(null);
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

    if (textRef.current) {
      observer.observe(textRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const gradientColors = colors.join(', ');

  return (
    <>
      <style jsx global>{`
        @keyframes gradientShift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes textReveal {
          0% {
            opacity: 0;
            transform: translateY(30px) scale(0.9);
            filter: blur(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
            filter: blur(0);
          }
        }

        @keyframes glow {
          0%, 100% {
            text-shadow:
              0 0 20px rgba(139, 92, 246, 0.5),
              0 0 40px rgba(139, 92, 246, 0.3),
              0 0 60px rgba(236, 72, 153, 0.2);
          }
          50% {
            text-shadow:
              0 0 30px rgba(139, 92, 246, 0.8),
              0 0 60px rgba(139, 92, 246, 0.5),
              0 0 90px rgba(236, 72, 153, 0.4);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.02);
          }
        }

        .gradient-animated {
          background: linear-gradient(90deg, ${gradientColors});
          background-size: 200% 200%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientShift ${animationSpeed}s ease infinite;
        }

        .gradient-animated.visible {
          animation:
            textReveal 0.8s ease-out forwards,
            gradientShift ${animationSpeed}s ease infinite,
            glow 2s ease-in-out infinite;
        }

        .gradient-animated.hovered {
          animation:
            gradientShift ${animationSpeed * 0.5}s ease infinite,
            glow 1s ease-in-out infinite,
            pulse 0.5s ease-in-out infinite;
        }
      `}</style>
      <span
        ref={textRef}
        className={`gradient-animated ${isVisible ? 'visible' : ''} ${isHovered ? 'hovered' : ''} ${className}`}
        onMouseEnter={() => hover && setIsHovered(true)}
        onMouseLeave={() => hover && setIsHovered(false)}
        style={{
          opacity: isVisible ? 1 : 0,
          display: 'inline-block',
        }}
      >
        {text}
      </span>
    </>
  );
};

export default GradientText;
