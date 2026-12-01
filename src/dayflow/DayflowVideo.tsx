import '@fontsource-variable/plus-jakarta-sans';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {clamp01, easeInOut, easeOut, lerp, prog, sp} from '../lib';
import {Grain, Mask, Roll} from '../components/primitives';
import {Broom, Clock, Dumbbell, Lockup, Pot, RepeatIcon, Star} from './ui';
import {D, DF, FPS, H, TL, W} from './theme';

const useJakarta = () => {
  const [handle] = useState(() => delayRender('jakarta'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('800 100px "Plus Jakarta Sans Variable"'),
      document.fonts.load('600 40px "Plus Jakarta Sans Variable"'),
      document.fonts.load('500 40px "Plus Jakarta Sans Variable"'),
    ]).then(() => continueRender(handle));
  }, [handle]);
};

const POP = {damping: 10, stiffness: 220, mass: 0.7};
const HEAVY = {damping: 18, stiffness: 170, mass: 0.9};
const TAGLINE = ['Plan', 'tomorrow.', 'Keep', 'every', 'day.'];
const TYPED = 'Cooking / Meal Prep';

// layout (px on the 1080×1920 canvas)
const X = 100;
const CW = 880;
const HEADER_Y = 380;
const FLOW_Y = 652;
const SLOT_Y = 704;
const SLOT_H = 200;
const SLOT_GAP = 22;
const BAR_Y = 1420;
const SHEET_TOP = 360;

const TASKS = [
  {title: 'Laundry', time: '7:30 AM', bar: D.sand, iconBg: D.iconSand, Icon: Broom},
  {title: 'Gym Session', time: '9:00 AM', bar: D.sage, iconBg: D.iconGrey, Icon: Dumbbell},
  {title: 'Cooking / Meal Prep', time: '2:00 PM', bar: D.sand, iconBg: D.iconRose, Icon: Pot},
];

const CATS = [
  {label: 'Gym', dot: D.sage},
  {label: 'Content', dot: D.rose},
  {label: 'Build', dot: D.build},
  {label: 'Life', dot: D.sand, on: true},
  {label: 'Study', dot: D.study},
];

/** Integer that rolls up each time one of `times` passes. */
const Counter: React.FC<{t: number; times: number[]; base?: number}> = ({t, times, base = 0}) => {
  const n = times.filter((x) => t >= x).length;
  if (n === 0) return <>{base}</>;
  const k = prog(t, times[n - 1], times[n - 1] + 0.28, easeOut);
  return <Roll a={base + n - 1} b={base + n} k={k} />;
};

const pulse = (t: number, at: number, rise = 0.12, fall = 0.55) =>
  prog(t, at, at + rise, easeOut) * (1 - prog(t, at + rise, at + rise + fall, easeInOut));

export const DayflowVideo: React.FC = () => {
  const frame = useCurrentFrame();
  useJakarta();
  const t = frame / FPS;
  const {s1, s2, s3, s4, s5} = TL;
  const ticks = s3.ticks;
  const addTimes = [...s2.cards, s2.add];

  // ---- scene 1 + 5: lockup
  const exit1 = prog(t, s1.exit, s1.exit + 0.6, easeInOut);
  const endK = prog(t, s5.logo, s5.logo + 0.8, easeOut);
  const showEnd = t >= s5.logo;
  const iconK = showEnd ? sp(frame, s5.logo, POP, FPS) : sp(frame, s1.logo - 0.25, POP, FPS);
  const wordK = showEnd ? endK : prog(t, s1.logo + 0.05, s1.logo + 0.75, easeOut);
  const tagAt = s5.logo + 0.1;
  const lockOut = showEnd ? 0 : exit1;
  const endIn = showEnd ? prog(t, s5.logo, s5.logo + 0.55, easeOut) : 1;
  const urlK = sp(frame, s5.url, POP, FPS);

  // ---- app ui
  const appOut = prog(t, s5.exit, s5.exit + 0.55, easeInOut);
  const headK = sp(frame, s2.header, HEAVY, FPS);
  const barK = sp(frame, s2.bar, HEAVY, FPS);
  const done = ticks.map((x) => prog(t, x, x + 0.45, easeOut));
  const progress = done.reduce((a, b) => a + b, 0) / ticks.length;
  const hero = ticks[ticks.length - 1];
  const heroPulse = pulse(t, hero + 0.08, 0.14, 0.7);
  const complete = prog(t, hero + 0.1, hero + 0.5, easeOut);

  // ---- captions
  const caps = [
    {at: s2.caption, pre: 'Plan your ', acc: 'day.', post: ''},
    {at: s3.caption, pre: 'Tick it ', acc: 'off.', post: ''},
    {at: s4.caption, pre: 'Keep ', acc: 'every', post: ' day.'},
  ];

  // ---- sheet
  const sheetK = sp(frame, s4.sheet, HEAVY, FPS);
  const sheetY = lerp(H + 40, SHEET_TOP, sheetK);

  const typing = t >= s2.typeStart && t < s2.add;
  const typedN = Math.floor(clamp01((t - s2.typeStart) / (s2.typeEnd - s2.typeStart)) * TYPED.length);
  const caretOn = typing && (t < s2.typeEnd || Math.floor(t * 2.4 * 2) % 2 === 0);
  const press = pulse(t, s2.add - 0.08, 0.08, 0.2);

  return (
    <AbsoluteFill style={{background: D.bg, fontFamily: DF.sans, color: D.ink, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{background: `radial-gradient(900px 700px at 50% 18%, rgba(222,149,120,${0.16 + 0.12 * complete}), rgba(222,149,120,0) 70%)`}}
      />

      {/* lockup: intro and end card share it */}
      {(t < s1.exit + 0.65 || showEnd) && (
        <AbsoluteFill
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateY(${-200 * lockOut - 60}px) scale(${1 - 0.08 * lockOut - 0.04 * (1 - endIn)})`,
            opacity: (showEnd ? 1 : 1 - prog(t, s1.exit, s1.exit + 0.38, easeInOut)) * endIn,
          }}
        >
          <Lockup iconK={iconK} wordK={wordK} />
          {showEnd && <div style={{marginTop: 46, fontSize: 52, fontWeight: 600, color: D.muted, letterSpacing: '-0.01em'}}>
            {TAGLINE.map((w, i) => (
              <React.Fragment key={w}>
                <Mask k={prog(t, tagAt + i * 0.07, tagAt + i * 0.07 + 0.5, easeOut)}>
                  <span style={{color: w === 'every' ? D.accent : undefined}}>{w}</span>
                </Mask>
                {i < TAGLINE.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </div>}
          {showEnd && (
            <div
              style={{
                marginTop: 70,
                padding: '26px 54px',
                borderRadius: 60,
                background: D.card,
                boxShadow: `0 16px 40px ${D.shadow}`,
                fontSize: 44,
                fontWeight: 600,
                color: D.inkSoft,
                transform: `translateY(${(1 - urlK) * 40}px) scale(${0.9 + 0.1 * urlK})`,
                opacity: Math.min(1, urlK * 1.5),
              }}
            >
              dayflow-serayah.vercel.app
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* app */}
      {t >= s2.header - 0.05 && t < s5.exit + 0.56 && (
        <AbsoluteFill style={{transform: `translateY(${appOut * 60}px) scale(${1 - 0.05 * appOut})`, opacity: 1 - appOut}}>
          {/* caption */}
          {caps.map((c, i) => {
            const next = caps[i + 1];
            const k = prog(t, c.at + 0.04, c.at + 0.74, easeOut);
            const out = next ? prog(t, next.at - 0.26, next.at + 0.04, easeInOut) : 0;
            if (k <= 0 || out >= 1) return null;
            return (
              <div
                key={c.at}
                style={{
                  position: 'absolute',
                  top: 170,
                  width: W,
                  textAlign: 'center',
                  fontSize: 104,
                  fontWeight: 800,
                  letterSpacing: '-0.035em',
                  lineHeight: 1,
                }}
              >
                <Mask k={k} out={out}>
                  {c.pre}
                  <span style={{color: D.accent}}>{c.acc}</span>
                  {c.post}
                </Mask>
              </div>
            );
          })}

          {/* header card */}
          <div
            style={{
              position: 'absolute',
              left: X,
              top: HEADER_Y,
              width: CW,
              height: 232,
              borderRadius: 56,
              background: `linear-gradient(170deg, ${D.head0}, ${D.head1} 70%)`,
              boxShadow: `0 24px 50px ${D.shadowHi}, 0 0 ${80 * complete}px rgba(222,149,120,${0.5 * heroPulse})`,
              transform: `translateY(${(1 - headK) * 90}px) scale(${1 + 0.015 * heroPulse})`,
              opacity: Math.min(1, headK * 1.5),
              overflow: 'hidden',
            }}
          >
            <div style={{position: 'absolute', left: 54, top: 36, fontSize: 64, fontWeight: 800, color: D.white, letterSpacing: '-0.03em'}}>
              Tomorrow
            </div>
            <div style={{position: 'absolute', left: 56, top: 112, fontSize: 32, fontWeight: 500, color: D.whiteDim}}>
              Wednesday 2 December
            </div>
            <div style={{position: 'absolute', left: 56, top: 158, fontSize: 40, fontWeight: 600, color: D.white, display: 'flex', alignItems: 'baseline', gap: 12}}>
              <span style={{fontSize: 52, fontWeight: 800, color: D.accentHi}}>
                <Counter t={t} times={ticks} />
              </span>
              <span>
                of <Counter t={t} times={addTimes} /> achieved
              </span>
            </div>
            <Ring cx={CW - 150} cy={116} p={progress} pulse={heroPulse} spark={prog(t, hero + 0.05, hero + 0.65, easeOut)} />
          </div>

          {/* flow label */}
          <div style={{position: 'absolute', left: X + 10, top: FLOW_Y, width: CW - 10, display: 'flex', alignItems: 'center', gap: 22, opacity: headK}}>
            <span style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.14em', color: D.muted}}>FLOW</span>
            <span style={{fontSize: 28, fontWeight: 800, color: D.accentLo, background: D.pill, borderRadius: 24, padding: '4px 20px'}}>
              <Counter t={t} times={addTimes} />
            </span>
            <span style={{flex: 1, height: 2, background: D.line}} />
          </div>

          {/* task cards */}
          {TASKS.map((task, i) => {
            const slot = SLOT_Y + i * (SLOT_H + SLOT_GAP);
            let y = slot;
            let op = 0;
            let sc = 1;
            if (i < s2.cards.length) {
              const k = sp(frame, s2.cards[i], {damping: 18, stiffness: 150, mass: 0.85}, FPS);
              y = slot + (1 - k) * 70;
              op = Math.min(1, k * 1.5);
            } else {
              const m = prog(t, s2.add, s2.add + 0.55, easeInOut);
              y = lerp(BAR_Y - 30, slot, m);
              op = prog(t, s2.add, s2.add + 0.1);
              sc = lerp(0.94, 1, m);
            }
            if (op <= 0) return null;
            const tick = ticks[i];
            const ck = prog(t, tick, tick + 0.18, easeOut);
            const draw = prog(t, tick + 0.04, tick + 0.22, easeOut);
            const strike = prog(t, tick + 0.1, tick + 0.4, easeInOut);
            const bump = pulse(t, tick, 0.08, 0.3);
            return (
              <div
                key={task.title}
                style={{
                  position: 'absolute',
                  left: X,
                  top: y,
                  width: CW,
                  height: SLOT_H,
                  borderRadius: 44,
                  background: D.card,
                  boxShadow: `0 14px 34px ${D.shadow}, inset 0 0 0 2px ${D.line}`,
                  opacity: op,
                  transform: `scale(${sc * (1 - 0.018 * bump)})`,
                  overflow: 'hidden',
                }}
              >
                <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, background: task.bar}} />
                {/* checkbox */}
                <div
                  style={{
                    position: 'absolute',
                    left: 40,
                    top: 46,
                    width: 64,
                    height: 64,
                    borderRadius: 20,
                    boxShadow: `inset 0 0 0 3px ${ck > 0.5 ? D.accent : D.faint}`,
                    background: `rgba(201,120,90,${ck})`,
                    transform: `scale(${1 + 0.18 * bump})`,
                  }}
                >
                  <svg width={64} height={64} viewBox="0 0 24 24">
                    <path
                      d="M6 12.5l4 4 8-9"
                      fill="none"
                      stroke={D.white}
                      strokeWidth={2.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray={22}
                      strokeDashoffset={22 * (1 - draw)}
                    />
                  </svg>
                </div>
                {/* icon */}
                <div
                  style={{
                    position: 'absolute',
                    left: 136,
                    top: 28,
                    width: 104,
                    height: 104,
                    borderRadius: 30,
                    background: task.iconBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 1 - 0.35 * ck,
                  }}
                >
                  <task.Icon size={64} />
                </div>
                {/* title */}
                <div style={{position: 'absolute', left: 272, top: 30, fontSize: 46, fontWeight: 700, letterSpacing: '-0.02em', color: ck > 0.5 ? D.muted : D.ink}}>
                  <span style={{position: 'relative', display: 'inline-block'}}>
                    {task.title}
                    <span style={{position: 'absolute', left: 0, top: '54%', height: 4, borderRadius: 2, width: `${strike * 100}%`, background: D.muted}} />
                  </span>
                </div>
                {/* pills */}
                <div style={{position: 'absolute', left: 272, top: 108, display: 'flex', gap: 18}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 64, padding: '0 26px', borderRadius: 32, background: D.pill, fontSize: 32, fontWeight: 600}}>
                    <Clock size={30} />
                    {task.time}
                  </div>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 64, padding: '0 26px', borderRadius: 32, border: `2px dashed ${D.line}`, fontSize: 32, fontWeight: 500, color: D.muted}}>
                    <RepeatIcon size={30} />
                    Repeat
                  </div>
                </div>
                {/* drag handle */}
                <svg style={{position: 'absolute', right: 44, top: 70}} width={24} height={40} viewBox="0 0 12 20">
                  {[0, 1, 2].map((r) => [0, 1].map((c) => <circle key={`${r}${c}`} cx={3 + c * 6} cy={4 + r * 6} r={1.5} fill={D.faint} />))}
                </svg>
              </div>
            );
          })}

          {/* input bar */}
          <div
            style={{
              position: 'absolute',
              left: 70,
              top: BAR_Y,
              width: 940,
              height: 140,
              borderRadius: 70,
              background: D.card,
              boxShadow: `0 20px 44px ${D.shadow}, inset 0 0 0 2px ${D.line}`,
              transform: `translateY(${(1 - barK) * 140}px)`,
              opacity: Math.min(1, barK * 1.5),
            }}
          >
            <div style={{position: 'absolute', left: 22, top: 20, width: 100, height: 100, borderRadius: 30, background: D.iconSand, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Star size={54} />
            </div>
            <div style={{position: 'absolute', left: 156, top: 0, height: 140, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 600, letterSpacing: '-0.02em', color: typing ? D.ink : D.faint}}>
              {typing ? TYPED.slice(0, typedN) : 'Plan for Tomorrow…'}
              {caretOn && <span style={{width: 4, height: 54, marginLeft: 4, background: D.accent, borderRadius: 2}} />}
            </div>
            <div style={{position: 'absolute', right: 196, top: 47}}>
              <Clock size={46} color={D.inkSoft} />
            </div>
            <div
              style={{
                position: 'absolute',
                right: 16,
                top: 14,
                width: 140,
                height: 112,
                borderRadius: 36,
                background: `linear-gradient(160deg, ${D.accentHi}, ${D.accentLo})`,
                boxShadow: `0 12px 26px rgba(184,102,74,0.4)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${1 - 0.12 * press})`,
              }}
            >
              <svg width={52} height={52} viewBox="0 0 24 24">
                <path d="M12 4v16M4 12h16" stroke={D.white} strokeWidth={2.6} strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* category chips */}
          <div style={{position: 'absolute', left: 70, top: BAR_Y + 172, width: 940, display: 'flex', justifyContent: 'space-between'}}>
            {CATS.map((c, i) => {
              const k = sp(frame, s2.bar + 0.12 + i * 0.05, POP, FPS);
              return (
                <div
                  key={c.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    height: 76,
                    padding: '0 26px',
                    borderRadius: 38,
                    background: c.on ? '#F5E6C4' : D.pill,
                    boxShadow: c.on ? `inset 0 0 0 2px ${D.sand}` : undefined,
                    fontSize: 32,
                    fontWeight: 600,
                    transform: `translateY(${(1 - k) * 30}px)`,
                    opacity: Math.min(1, k * 1.5),
                  }}
                >
                  <span style={{width: 20, height: 20, borderRadius: 10, background: c.on ? 'transparent' : c.dot, boxShadow: c.on ? `inset 0 0 0 4px ${D.sand}` : undefined}} />
                  {c.label}
                </div>
              );
            })}
          </div>

          {/* past logs sheet */}
          {sheetK > 0 && (
            <>
              <AbsoluteFill style={{background: `rgba(46,36,32,${0.22 * sheetK})`, top: SHEET_TOP - 30}} />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: sheetY,
                  width: W,
                  height: H,
                  borderRadius: '64px 64px 0 0',
                  background: D.bg,
                  boxShadow: `0 -20px 60px ${D.shadowHi}`,
                }}
              >
                <PastLogs t={t} frame={frame} />
              </div>
            </>
          )}
        </AbsoluteFill>
      )}

      <Grain frame={frame} opacity={0.05} />
    </AbsoluteFill>
  );
};

const Ring: React.FC<{cx: number; cy: number; p: number; pulse: number; spark: number}> = ({cx, cy, p, pulse: pl, spark}) => {
  const r = 74;
  const c = 2 * Math.PI * r;
  const s = 1 + 0.12 * pl;
  return (
    <div style={{position: 'absolute', left: cx - 100, top: cy - 100, width: 200, height: 200, transform: `scale(${s})`}}>
      <svg width={200} height={200} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={D.accentHi} />
            <stop offset="1" stopColor={D.plum} />
          </linearGradient>
        </defs>
        <circle cx={100} cy={100} r={r} fill="none" stroke={D.whiteFaint} strokeWidth={16} />
        <circle
          cx={100}
          cy={100}
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth={16}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          transform="rotate(-90 100 100)"
          opacity={p > 0.002 ? 1 : 0}
        />
        {spark > 0 && spark < 1 &&
          Array.from({length: 10}, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + 0.3;
            const r0 = 96 + 50 * spark;
            const len = 22 * (1 - spark);
            return (
              <line
                key={i}
                x1={100 + Math.cos(a) * r0}
                y1={100 + Math.sin(a) * r0}
                x2={100 + Math.cos(a) * (r0 + len)}
                y2={100 + Math.sin(a) * (r0 + len)}
                stroke={i % 2 ? D.accentHi : D.sand}
                strokeWidth={6}
                strokeLinecap="round"
              />
            );
          })}
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: D.white, fontWeight: 800, fontSize: 46, fontVariantNumeric: 'tabular-nums'}}>
        {Math.round(p * 100)}
        <span style={{fontSize: 28, fontWeight: 600, marginLeft: 2, color: D.whiteDim}}>%</span>
      </div>
    </div>
  );
};

const STATS = [
  {value: 2, suffix: '', label: 'day streak'},
  {value: 5, suffix: '', label: 'achieved'},
  {value: 83, suffix: '%', label: 'avg. per day'},
];

const DAYS = [
  {title: 'Today', date: '2 Dec', score: '3 of 3 · 100%', fill: 1, chips: ['Laundry', 'Gym Session', 'Cooking / Meal Prep']},
  {title: 'Yesterday', date: '1 Dec', score: '2 of 3 · 67%', fill: 0.67, chips: ['Gym Session', 'Revise Notes']},
];

const PastLogs: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  const {s4} = TL;
  const px = 60;
  const iw = W - px * 2;
  const sw = (iw - 48) / 3;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: px + 6, top: 54, fontSize: 72, fontWeight: 800, letterSpacing: '-0.035em'}}>Past Logs</div>
      <svg style={{position: 'absolute', right: px + 10, top: 74}} width={44} height={44} viewBox="0 0 24 24">
        <path d="M6 6l12 12M18 6L6 18" stroke={D.ink} strokeWidth={2} strokeLinecap="round" />
      </svg>

      {STATS.map((s, i) => {
        const at = s4.stats[i];
        const k = sp(frame, at, POP, FPS);
        const v = Math.round(s.value * prog(t, at, at + 0.7, easeOut));
        return (
          <div
            key={s.label}
            style={{
              position: 'absolute',
              left: px + i * (sw + 24),
              top: 170,
              width: sw,
              height: 184,
              borderRadius: 40,
              background: D.card,
              boxShadow: `inset 0 0 0 2px ${D.line}`,
              transform: `translateY(${(1 - k) * 40}px)`,
              opacity: Math.min(1, k * 1.5),
            }}
          >
            <div style={{position: 'absolute', left: 36, top: 26, fontSize: 76, fontWeight: 800, color: D.accent, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums'}}>
              {v}
              {s.suffix}
            </div>
            <div style={{position: 'absolute', left: 38, top: 120, fontSize: 32, fontWeight: 500, color: D.inkSoft}}>{s.label}</div>
          </div>
        );
      })}

      {/* chart */}
      <div style={{position: 'absolute', left: px, top: 380, width: iw, height: 226, borderRadius: 40, background: D.card, boxShadow: `inset 0 0 0 2px ${D.line}`, opacity: prog(t, s4.chart - 0.25, s4.chart + 0.1)}}>
        {Array.from({length: 14}, (_, i) => {
          const slot = (iw - 72) / 14;
          const x = 36 + i * slot;
          const bar = i - 12;
          if (bar < 0) {
            return <div key={i} style={{position: 'absolute', left: x + 6, bottom: 36, width: slot - 12, height: 12, borderRadius: 6, background: D.pill}} />;
          }
          const k = sp(frame, s4.chart + bar * 0.1, {damping: 12, stiffness: 150, mass: 0.8}, FPS);
          const h = (bar === 0 ? 0.67 : 1) * 160 * k;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x + 4,
                bottom: 30,
                width: slot - 8,
                height: Math.max(12, h),
                borderRadius: 14,
                background: bar === 0 ? `linear-gradient(180deg, ${D.accentHi}, ${D.accentLo})` : `linear-gradient(180deg, ${D.plum}, ${D.plumLo})`,
              }}
            />
          );
        })}
      </div>

      <div style={{position: 'absolute', left: px + 10, top: 650, fontSize: 30, fontWeight: 800, letterSpacing: '0.12em', color: D.muted, opacity: prog(t, s4.today - 0.2, s4.today + 0.1)}}>
        EVERY DAY, KEPT
      </div>

      {DAYS.map((d, i) => {
        const at = i === 0 ? s4.today : s4.yesterday;
        const k = sp(frame, at, HEAVY, FPS);
        const fill = d.fill * prog(t, at + 0.1, at + 0.8, easeOut);
        return (
          <div
            key={d.title}
            style={{
              position: 'absolute',
              left: px,
              top: 704 + i * 278,
              width: iw,
              height: 254,
              borderRadius: 44,
              background: D.card,
              boxShadow: `inset 0 0 0 2px ${D.line}`,
              transform: `translateY(${(1 - k) * 60}px)`,
              opacity: Math.min(1, k * 1.5),
            }}
          >
            <div style={{position: 'absolute', left: 44, top: 34, fontSize: 42, fontWeight: 800, letterSpacing: '-0.02em'}}>
              {d.title}
              <span style={{fontWeight: 500, color: D.muted}}> · {d.date}</span>
            </div>
            <div style={{position: 'absolute', right: 44, top: 40, fontSize: 34, fontWeight: 600, color: D.inkSoft}}>{d.score}</div>
            <div style={{position: 'absolute', left: 44, right: 44, top: 108, height: 16, borderRadius: 8, background: D.pill}}>
              <div
                style={{
                  width: `${fill * 100}%`,
                  height: '100%',
                  borderRadius: 8,
                  background: i === 0 ? `linear-gradient(90deg, ${D.accent}, ${D.plum})` : `linear-gradient(90deg, ${D.accentHi}, ${D.accentLo})`,
                }}
              />
            </div>
            <div style={{position: 'absolute', left: 44, top: 152, display: 'flex', gap: 14}}>
              {d.chips.map((c, j) => {
                const ck = sp(frame, at + 0.3 + j * 0.08, POP, FPS);
                return (
                  <div
                    key={c}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      height: 64,
                      padding: '0 24px',
                      borderRadius: 32,
                      background: D.pill,
                      fontSize: 30,
                      fontWeight: 600,
                      color: D.accentLo,
                      transform: `scale(${0.7 + 0.3 * ck})`,
                      opacity: Math.min(1, ck * 1.5),
                    }}
                  >
                    <svg width={26} height={26} viewBox="0 0 24 24">
                      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={D.accentLo} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {c}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

