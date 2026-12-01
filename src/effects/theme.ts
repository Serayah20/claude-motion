import {C as BASE, F as BASE_F} from '../lib';

export type EffectsTimeline = {
  fps: number;
  duration: number;
  width: number;
  height: number;
  src: string;
  presets: string[];
  layout: {
    spotlight?: {cx: number; cy: number; rx: number; ry: number};
  };
  spotlight?: {in: number; settle: number; emphasis: number[]};
};

/** Palette for the effects presets. Override here for a brand, not in components. */
export const C = {
  ...BASE,
  shadeRGB: '20,20,19', // C.ink as rgb, for vignette alpha
  warmRGB: '238,155,121', // C.coralHi as rgb, for the lift inside the light
};

export const F = BASE_F;
