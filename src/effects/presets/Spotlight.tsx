import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, easeOut, prog} from '../../lib';
import {C, EffectsTimeline} from '../theme';

const DIM = 0.7;
const TIGHTEN = 0.08;
const FEATHER_FROM = 0.55; // fully lit inside 55 % of the radius, feather to the edge

/** 0..1 for each emphasis: quick tighten in, slow breathe back out. */
const pulseAt = (t: number, beats: number[]) =>
  Math.max(
    0,
    ...beats.map((e) => prog(t, e, e + 0.3, easeOut) * (1 - prog(t, e + 0.55, e + 1.45, easeInOut))),
  );

export const Spotlight: React.FC<{tl: EffectsTimeline}> = ({tl}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const s = tl.spotlight!;
  const g = tl.layout.spotlight!;
  const t = frame / fps;

  const on = prog(t, s.in, s.settle, easeOut);
  const pulse = pulseAt(t, s.emphasis);
  const k = (1 + (1 - on) * 0.6) * (1 - TIGHTEN * pulse);
  const rx = g.rx * width * k;
  const ry = g.ry * height * k;
  const at = `${g.cx * width}px ${g.cy * height}px`;
  const dim = on * (DIM + 0.06 * pulse);
  const lift = on * (0.1 + 0.04 * pulse);

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(${rx}px ${ry}px at ${at}, rgba(${C.shadeRGB},0) ${FEATHER_FROM * 100}%, rgba(${C.shadeRGB},${dim}) 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          mixBlendMode: 'soft-light',
          background: `radial-gradient(${rx * 0.8}px ${ry * 0.8}px at ${at}, rgba(${C.warmRGB},${lift}) 0%, rgba(${C.warmRGB},0) 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
