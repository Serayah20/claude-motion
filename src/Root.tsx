import React from 'react';
import {Composition, Still} from 'remotion';
import {ArticleCover} from './ArticleCover';
import {EffortVideo} from './EffortVideo';
import {EffectsVideo} from './effects/EffectsVideo';
import {DayflowVideo} from './dayflow/DayflowVideo';
import * as DF from './dayflow/theme';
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
    <Composition
      id="DayflowDemo"
      component={DayflowVideo}
      durationInFrames={Math.round(DF.TL.duration * DF.FPS)}
      fps={DF.FPS}
      width={DF.W}
      height={DF.H}
    />
    <Still id="ArticleCover" component={ArticleCover} width={2000} height={800} />
  </>
);
