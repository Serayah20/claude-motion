import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from '../components/primitives';
import {Grade, gradeFilter} from './presets/Grade';
import {Spotlight} from './presets/Spotlight';
import {C, EffectsTimeline} from './theme';

export const EffectsVideo: React.FC<{tl: EffectsTimeline}> = ({tl}) => {
  const frame = useCurrentFrame();
  const has = (p: string) => tl.presets.includes(p);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <OffthreadVideo src={staticFile(tl.src)} muted style={{filter: gradeFilter(tl)}} />
      {has('grade') && <Grade tl={tl} />}
      {has('spotlight') && <Spotlight tl={tl} />}
      <Grain frame={frame} opacity={0.06} />
    </AbsoluteFill>
  );
};
