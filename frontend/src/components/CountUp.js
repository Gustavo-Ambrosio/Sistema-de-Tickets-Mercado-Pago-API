'use client';

import { useState, useEffect, useRef } from 'react';

export default function CountUp({
  end,
  duration = 2000,
  start = 0,
  suffix = '',
  prefix = '',
  className = '',
  decimals = 0,
  threshold = 0.3
}) {
  const [count, setCount] = useState(start);
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          setIsVisible(true);
          hasAnimated.current = true;
        }
      },
      { threshold }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [threshold]);

  useEffect(() => {
    if (!isVisible) return;

    const totalSteps = 60;
    const stepValue = (end - start) / totalSteps;
    const stepDuration = duration / totalSteps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const newValue = start + (stepValue * currentStep);

      if (currentStep >= totalSteps) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(newValue);
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [isVisible, end, start, duration]);

  return (
    <span ref={elementRef} className={className}>
      {prefix}
      {count.toFixed(decimals)}
      {suffix}
    </span>
  );
}
