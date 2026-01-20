'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const Shuffle = ({
  text = '',
  shuffleDirection = 'right',
  duration = 0.35,
  animationMode = 'evenodd',
  shuffleTimes = 1,
  ease = 'power3.out',
  stagger = 0.03,
  threshold = 0.1,
  triggerOnce = true,
  triggerOnHover = false,
  respectReducedMotion = true,
  loop = false,
  loopDelay = 0,
  className = '',
}) => {
  const containerRef = useRef(null);
  const [hasAnimated, setHasAnimated] = useState(false);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';

  const shuffleText = (element, originalChar, times, callback) => {
    let count = 0;
    const interval = setInterval(() => {
      if (count < times) {
        element.textContent = chars[Math.floor(Math.random() * chars.length)];
        count++;
      } else {
        clearInterval(interval);
        element.textContent = originalChar;
        if (callback) callback();
      }
    }, duration * 100);
  };

  const animate = () => {
    if (!containerRef.current) return;

    const spans = containerRef.current.querySelectorAll('.shuffle-char');

    spans.forEach((span, index) => {
      const originalChar = span.dataset.char;
      const delay = shuffleDirection === 'right' ? index * stagger : (spans.length - index) * stagger;

      setTimeout(() => {
        shuffleText(span, originalChar, shuffleTimes * 3, () => {
          gsap.fromTo(span,
            { opacity: 0.5, y: 5 },
            { opacity: 1, y: 0, duration: duration, ease }
          );
        });
      }, delay * 1000);
    });
  };

  useEffect(() => {
    if (respectReducedMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    if (!triggerOnHover && !hasAnimated) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animate();
              if (triggerOnce) {
                setHasAnimated(true);
                observer.disconnect();
              }
            }
          });
        },
        { threshold }
      );

      if (containerRef.current) {
        observer.observe(containerRef.current);
      }

      return () => observer.disconnect();
    }
  }, [hasAnimated]);

  useEffect(() => {
    if (loop && !triggerOnHover) {
      const interval = setInterval(() => {
        animate();
      }, (duration * text.length * stagger * 1000) + loopDelay * 1000 + 2000);

      return () => clearInterval(interval);
    }
  }, [loop, loopDelay]);

  const handleMouseEnter = () => {
    if (triggerOnHover) {
      animate();
    }
  };

  return (
    <span
      ref={containerRef}
      className={`inline-block ${className}`}
      onMouseEnter={handleMouseEnter}
    >
      {text.split('').map((char, index) => (
        <span
          key={index}
          className="shuffle-char inline-block"
          data-char={char}
        >
          {char}
        </span>
      ))}
    </span>
  );
};

export default Shuffle;
