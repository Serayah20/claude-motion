import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {sp} from '../../lib';
import {C, EffectsTimeline} from '../theme';

const LOGO = {src: 'effects/content-rewards-logo.png', aspect: 700 / 236};

/** Content Rewards logo tile drops in from the top as it is named. */
export const Badge: React.FC<{tl: EffectsTimeline}> = ({tl}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const g = tl.layout.badge!;
  const k = sp(frame, tl.badge!.in - 0.05, {damping: 13, stiffness: 170, mass: 0.8}, fps);
  const h = g.h * height * 1.6;
  const w = h * LOGO.aspect;
  const drift = Math.sin((frame / fps) * 1.3) * 3;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: (width - w) / 2,
          top: g.y * height - h / 2 + (1 - k) * -60 + drift * k,
          width: w,
          height: h,
          borderRadius: h * 0.28,
          overflow: 'hidden',
          opacity: Math.min(1, k * 1.5),
          transform: `scale(${0.85 + 0.15 * k})`,
          boxShadow: `0 10px 30px rgba(${C.shadeRGB},0.45), 0 0 0 1px rgba(255,255,255,0.18) inset`,
        }}
      >
        <Img src={staticFile(LOGO.src)} style={{width: '100%', height: '100%', display: 'block'}} />
      </div>
    </AbsoluteFill>
  );
};
