import React from 'react';
import {Composition, Still} from 'remotion';
import {ArticleCover} from './ArticleCover';
import {EffortVideo} from './EffortVideo';
import {EffectsVideo} from './effects/EffectsVideo';
import talkSpotlight from '../timelines/effects-talk-spotlight.json';
import {FPS, H, TL, W} from './lib';

export const Root: React.FC = () => (
  <>
    <Composition
      id="EffortVideo"
      component={EffortVideo}
      durationInFrames={Math.round(TL.duration * FPS)}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="Effects-talk-spotlight"
      component={EffectsVideo}
      durationInFrames={Math.round(talkSpotlight.duration * talkSpotlight.fps)}
      fps={talkSpotlight.fps}
      width={talkSpotlight.width}
      height={talkSpotlight.height}
      defaultProps={{tl: talkSpotlight}}
    />
    <Still id="ArticleCover" component={ArticleCover} width={2000} height={800} />
  </>
);
