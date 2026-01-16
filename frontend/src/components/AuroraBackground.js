'use client';

import { useEffect, useRef } from 'react';

export default function AuroraBackground({ children, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let time = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const drawAurora = () => {
      time += 0.005;

      // Clear canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw multiple aurora waves
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();

        const gradient = ctx.createLinearGradient(
          0,
          canvas.height / 2 + Math.sin(time + i) * 100,
          canvas.width,
          canvas.height / 2 + Math.cos(time + i) * 100
        );

        // Gradient colors based on index
        if (i === 0) {
          gradient.addColorStop(0, 'rgba(139, 92, 246, 0.1)'); // Purple
          gradient.addColorStop(0.5, 'rgba(236, 72, 153, 0.1)'); // Pink
          gradient.addColorStop(1, 'rgba(59, 130, 246, 0.1)'); // Blue
        } else if (i === 1) {
          gradient.addColorStop(0, 'rgba(236, 72, 153, 0.08)'); // Pink
          gradient.addColorStop(0.5, 'rgba(251, 146, 60, 0.08)'); // Orange
          gradient.addColorStop(1, 'rgba(139, 92, 246, 0.08)'); // Purple
        } else {
          gradient.addColorStop(0, 'rgba(59, 130, 246, 0.06)'); // Blue
          gradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.06)'); // Purple
          gradient.addColorStop(1, 'rgba(236, 72, 153, 0.06)'); // Pink
        }

        ctx.fillStyle = gradient;

        // Draw wave
        for (let x = 0; x < canvas.width; x += 10) {
          const y = canvas.height / 2 +
            Math.sin((x * 0.01) + time + i) * 50 +
            Math.cos((x * 0.02) + time * 1.5 + i) * 30;

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(drawAurora);
    };

    drawAurora();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ mixBlendMode: 'screen' }}
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
