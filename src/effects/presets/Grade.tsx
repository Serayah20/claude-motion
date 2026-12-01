import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, EffectsTimeline} from '../theme';

/** CSS filter for the footage itself; pass to the video's style. */
export const gradeFilter = (tl: EffectsTimeline) => {
  const g = tl.layout.grade;
  return g ? `contrast(${g.contrast}) saturate(${g.saturate}) brightness(${g.brightness})` : undefined;
};

/** Brand-warm tint over the footage: orange into the highlights, a touch of depth in the shadows. */
export const Grade: React.FC<{tl: EffectsTimeline}> = ({tl}) => {
  const g = tl.layout.grade!;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          mixBlendMode: 'soft-light',
          background: `linear-gradient(180deg, ${C.brandTop}, ${C.brandBottom})`,
          opacity: g.warmth * 2.2,
        }}
      />
      <AbsoluteFill
        style={{
          mixBlendMode: 'multiply',
          background: `linear-gradient(180deg, rgba(${C.shadeRGB},0.18), rgba(${C.shadeRGB},0) 30%, rgba(${C.shadeRGB},0) 70%, rgba(${C.shadeRGB},0.22))`,
        }}
      />
    </AbsoluteFill>
  );
};
