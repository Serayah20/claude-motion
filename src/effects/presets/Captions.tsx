import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeIn, easeOut, prog, sp} from '../../lib';
import {C, EffectsTimeline, F} from '../theme';

const POP = {damping: 11, stiffness: 220, mass: 0.7};

/** "$38" counts up from $0 over the first part of its caption. */
const counted = (word: string, k: number) => {
  const m = word.match(/^(\D*)(\d+)(\D*)$/);
  if (!m) return word;
  return `${m[1]}${Math.round(Number(m[2]) * k)}${m[3]}`;
};

export const Captions: React.FC<{tl: EffectsTimeline}> = ({tl}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  const lines = tl.captions!;
  const g = tl.layout.captions!;
  const i = lines.reduce((acc, l, k) => (t >= l.at ? k : acc), -1);
  if (i < 0) return null;

  const line = lines[i];
  const next = lines[i + 1];
  const k = sp(frame, line.at, POP, fps);
  const out = next ? prog(t, next.at - 0.06, next.at, easeIn) : 0;
  const count = prog(t, line.at, line.at + 0.45, easeOut);
  const accent = line.accent ?? '';
  const a = line.text.indexOf(accent);
  const parts = accent && a >= 0
    ? [line.text.slice(0, a), line.text.slice(a, a + accent.length), line.text.slice(a + accent.length)]
    : [line.text, '', ''];

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          top: g.y * height,
          transform: `translate(0, -50%) translateY(${(1 - k) * 14}px) scale(${0.92 + 0.08 * k})`,
          opacity: Math.min(1, k * 1.6) * (1 - out),
          textAlign: 'center',
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: g.size * width,
          lineHeight: 1.08,
          letterSpacing: '-0.02em',
          color: C.cream,
          fontVariantNumeric: 'tabular-nums',
          textShadow: `0 2px 0 rgba(${C.shadeRGB},0.55), 0 0 24px rgba(${C.shadeRGB},0.6)`,
        }}
      >
        {parts[0]}
        <span style={{color: C.brandHi}}>{counted(parts[1], count)}</span>
        {parts[2]}
      </div>
    </AbsoluteFill>
  );
};
