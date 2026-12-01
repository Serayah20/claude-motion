import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeOut, prog, sp} from '../../lib';
import {C, EffectsTimeline, F} from '../theme';

/** The "Queued · Still accumulating" payout row, with the amount counting up. */
export const Payout: React.FC<{tl: EffectsTimeline}> = ({tl}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  const p = tl.payout!;
  const g = tl.layout.payout!;
  const k = sp(frame, p.in, {damping: 14, stiffness: 160, mass: 0.8}, fps);
  const count = prog(t, p.count, p.land, easeOut);
  const landed = sp(frame, p.land, {damping: 9, stiffness: 230, mass: 0.7}, fps);
  const bump = landed * (1 - landed) * 4; // 0 → 1 → 0 around the landing

  const w = g.w * width;
  const fs = w * 0.043;
  const amount = (g.amount * count).toFixed(2);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: (width - w) / 2,
          top: g.y * height,
          width: w,
          padding: `${fs * 0.9}px ${fs * 1.1}px`,
          boxSizing: 'border-box',
          background: C.card,
          borderRadius: fs * 0.9,
          boxShadow: `0 18px 40px rgba(${C.shadeRGB},0.5)`,
          display: 'flex',
          alignItems: 'center',
          gap: fs * 0.7,
          fontFamily: F.sans,
          fontSize: fs,
          color: C.cardInk,
          opacity: Math.min(1, k * 1.5),
          transform: `translateY(${(1 - k) * 80}px) scale(${0.9 + 0.1 * k})`,
          transformOrigin: '50% 100%',
        }}
      >
        <div style={{width: fs * 0.8, height: fs * 0.8, borderRadius: '50%', background: C.cardInk, flex: 'none'}} />
        <div style={{fontWeight: 600, whiteSpace: 'nowrap'}}>
          Queued <span style={{color: C.cardMuted, fontWeight: 500}}>({g.queued})</span>
        </div>
        <div style={{flex: 1}} />
        <div style={{whiteSpace: 'nowrap', color: C.cardMuted, fontWeight: 500}}>
          Still accumulating:{' '}
          <span
            style={{
              display: 'inline-block',
              color: C.cardInk,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              transform: `scale(${1 + 0.08 * bump})`,
              transformOrigin: '50% 60%',
              marginLeft: fs * 0.25,
            }}
          >
            ${amount}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
