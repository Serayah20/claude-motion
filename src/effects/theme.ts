import {C as BASE, F as BASE_F} from '../lib';

export type EffectsTimeline = {
  fps: number;
  duration: number;
  width: number;
  height: number;
  src: string;
  presets: string[];
  layout: {
    grade?: {contrast: number; saturate: number; brightness: number; warmth: number};
    spotlight?: {cx: number; cy: number; rx: number; ry: number};
    captions?: {y: number; size: number};
    badge?: {y: number; h: number};
    payout?: {y: number; w: number; queued: number; amount: number};
  };
  captions?: {at: number; text: string; accent?: string}[];
  badge?: {in: number};
  payout?: {in: number; count: number; land: number};
  spotlight?: {in: number; settle: number; emphasis: number[]};
};

/** Palette for the effects presets. Override here for a brand, not in components. */
export const C = {
  ...BASE,
  shadeRGB: '20,20,19', // C.ink as rgb, for vignette alpha
  warmRGB: '238,155,121', // C.coralHi as rgb, for the lift inside the light
  // Content Rewards brand
  brandTop: '#F69B0C',
  brandBottom: '#F97514',
  brandHi: '#FEC452',
  brandRGB: '248,135,17',
  card: '#FAFAFA',
  cardInk: '#1F1F1F',
  cardMuted: '#8E8E8E',
};

export const F = BASE_F;
