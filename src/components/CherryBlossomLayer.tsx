import React from 'react';

interface PetalSpec {
  id: number;
  leftPct: number;
  size: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  color: string;
  opacity: number;
  variant: 'single' | 'double';
}

const PETALS: PetalSpec[] = [
  { id: 1, leftPct: 4, size: 15, durationSec: 17, delaySec: -2, swayPx: 36, color: '#FFB7CF', opacity: 0.62, variant: 'single' },
  { id: 2, leftPct: 12, size: 12, durationSec: 21, delaySec: -9, swayPx: -28, color: '#FFD6E5', opacity: 0.58, variant: 'double' },
  { id: 3, leftPct: 21, size: 17, durationSec: 19, delaySec: -5, swayPx: 42, color: '#FFC3D8', opacity: 0.55, variant: 'single' },
  { id: 4, leftPct: 29, size: 13, durationSec: 23, delaySec: -14, swayPx: -34, color: '#F9A9C5', opacity: 0.52, variant: 'single' },
  { id: 5, leftPct: 38, size: 16, durationSec: 18, delaySec: -7, swayPx: 30, color: '#FFE1EC', opacity: 0.68, variant: 'double' },
  { id: 6, leftPct: 47, size: 12, durationSec: 22, delaySec: -12, swayPx: -40, color: '#FFB7CF', opacity: 0.5, variant: 'single' },
  { id: 7, leftPct: 56, size: 18, durationSec: 20, delaySec: -3, swayPx: 35, color: '#FFD0E0', opacity: 0.56, variant: 'single' },
  { id: 8, leftPct: 65, size: 13, durationSec: 24, delaySec: -16, swayPx: -26, color: '#F9B0CA', opacity: 0.54, variant: 'double' },
  { id: 9, leftPct: 73, size: 16, durationSec: 17.5, delaySec: -8, swayPx: 38, color: '#FFE2ED', opacity: 0.65, variant: 'single' },
  { id: 10, leftPct: 82, size: 14, durationSec: 21.5, delaySec: -11, swayPx: -32, color: '#FFC0D6', opacity: 0.56, variant: 'single' },
  { id: 11, leftPct: 90, size: 17, durationSec: 19.5, delaySec: -4, swayPx: 28, color: '#FFD6E5', opacity: 0.6, variant: 'double' },
  { id: 12, leftPct: 95, size: 13, durationSec: 22.5, delaySec: -15, swayPx: -30, color: '#FFB7CF', opacity: 0.52, variant: 'single' },
];

export function CherryBlossomLayer() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none"
    >
      {/* Subtle pastel ambient horizon washes */}
      <div
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-45 blur-3xl"
        style={{ background: 'radial-gradient(circle, #FFD0E1 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-28 w-[420px] h-[420px] rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #DFD4FA 0%, transparent 72%)' }}
      />
      <div
        className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #CDE8FF 0%, transparent 72%)' }}
      />

      {PETALS.map((p) => (
        <div
          key={p.id}
          className="sakura-petal-fall absolute -top-8"
          style={
            {
              left: `${p.leftPct}%`,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              '--sakura-duration': `${p.durationSec}s`,
              '--sakura-delay': `${p.delaySec}s`,
              '--sakura-sway': `${p.swayPx}px`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" className="w-full h-full">
            {p.variant === 'single' ? (
              <path
                d="M 12 2 C 16 5 19 10 17 16 C 15 20 13 21 12 22 C 11 21 9 20 7 16 C 5 10 8 5 12 2 Z"
                fill={p.color}
              />
            ) : (
              <g fill={p.color}>
                <path d="M 12 3 C 15 6 17 10 15 15 C 13.5 18 12.5 19 12 20 C 11.5 19 10.5 18 9 15 C 7 10 9 6 12 3 Z" />
                <path
                  d="M 12 4 C 15 7 17 11 15 15 C 13.5 17 12.5 18 12 19 Z"
                  fill="#FFFFFF"
                  fillOpacity="0.28"
                />
              </g>
            )}
          </svg>
        </div>
      ))}
    </div>
  );
}
