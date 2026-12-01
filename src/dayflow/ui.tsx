import React from 'react';
import {D, DF} from './theme';

/** App mark: terracotta rounded square with a check. */
export const AppIcon: React.FC<{size: number}> = ({size}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      background: `linear-gradient(160deg, ${D.accentHi}, ${D.accentLo})`,
      boxShadow: `0 ${size * 0.12}px ${size * 0.3}px ${D.shadowHi}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 'none',
    }}
  >
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={D.white} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

/** Logo + wordmark; `reveal` 0..1 per piece comes from the caller. */
export const Lockup: React.FC<{iconK: number; wordK: number; scale?: number}> = ({iconK, wordK, scale = 1}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 34 * scale}}>
    <div style={{transform: `scale(${0.8 + 0.2 * iconK}) rotate(${(1 - iconK) * -12}deg)`, opacity: Math.min(1, iconK * 1.6)}}>
      <AppIcon size={150 * scale} />
    </div>
    <div
      style={{
        fontFamily: DF.sans,
        fontWeight: 800,
        fontSize: 150 * scale,
        letterSpacing: '-0.04em',
        color: D.ink,
        lineHeight: 1,
        overflow: 'hidden',
        padding: '0.05em 0.04em 0.12em',
      }}
    >
      <div style={{transform: `translateY(${(1 - wordK) * 110}%)`}}>DayFlow</div>
    </div>
  </div>
);

const stroke = {fill: 'none', stroke: D.ink, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round'} as const;

export const Broom: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path d="M23 5L14 17" {...stroke} stroke={D.accentLo} strokeWidth={2.2} />
    <path d="M10.5 15.5l6 4.5-4 6.5c-2.5-.5-5.5-2.6-6.5-4.8z" fill={D.sand} {...{stroke: D.ink, strokeWidth: 1.8, strokeLinejoin: 'round'}} />
    <path d="M9 21.5l3.5 2.4M8.6 19l5 3.4" {...stroke} strokeWidth={1.3} />
    <path d="M7 7.5v3M5.5 9h3" {...stroke} stroke={D.accent} strokeWidth={1.4} />
  </svg>
);

export const Dumbbell: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path d="M9 16h14" {...stroke} strokeWidth={2.6} />
    <rect x="6.5" y="10" width="4" height="12" rx="1.6" fill={D.plum} />
    <rect x="21.5" y="10" width="4" height="12" rx="1.6" fill={D.plum} />
    <rect x="4" y="12.5" width="2.5" height="7" rx="1.1" fill={D.sage} />
    <rect x="25.5" y="12.5" width="2.5" height="7" rx="1.1" fill={D.sage} />
  </svg>
);

export const Pot: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <path d="M13 4.5c-1 1.3 1 2.2 0 3.6M17.5 4.5c-1 1.3 1 2.2 0 3.6" {...stroke} stroke={D.muted} strokeWidth={1.3} />
    <path d="M7.5 15.5h17v6.5a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4z" fill={D.build} stroke={D.ink} strokeWidth={1.8} strokeLinejoin="round" />
    <path d="M6 13.5h20M15.5 11h1M4.5 17.5h3M24.5 17.5h3" {...stroke} strokeWidth={2} />
  </svg>
);

export const Clock: React.FC<{size: number; color?: string}> = ({size, color = D.ink}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="8.5" fill="none" stroke={color} strokeWidth={2} />
    <path d="M12 7.5V12l3 2" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </svg>
);

export const RepeatIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M5 10a5 5 0 0 1 5-5h8M15 2l3 3-3 3M19 14a5 5 0 0 1-5 5H6M9 22l-3-3 3-3" fill="none" stroke={D.muted} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Star: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.5l6.1-.7z" fill={D.sand} stroke={D.ink} strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
