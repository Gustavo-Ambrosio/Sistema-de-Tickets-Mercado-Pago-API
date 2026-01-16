'use client';

import { useId } from 'react';

export default function GridPattern({
  width = 40,
  height = 40,
  x = 0,
  y = 0,
  strokeDasharray = '0',
  className = '',
  squares = []
}) {
  const id = useId();
  const patternId = `grid-pattern-${id}`;

  return (
    <svg
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={patternId}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          x={x}
          y={y}
        >
          <path
            d={`M.5 ${height}V.5H${width}`}
            fill="none"
            stroke="currentColor"
            strokeDasharray={strokeDasharray}
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      {squares && squares.map(([x, y], index) => (
        <rect
          key={index}
          width={width - 1}
          height={height - 1}
          x={x * width + 1}
          y={y * height + 1}
          fill="currentColor"
          strokeWidth="0"
        />
      ))}
    </svg>
  );
}
