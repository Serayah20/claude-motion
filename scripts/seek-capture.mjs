#!/usr/bin/env node
// Capture a page that exposes `window.seek(t)` (async, pure in t) and `window.DURATION`.
//
//   node scripts/seek-capture.mjs explainers/clipping/index.html --out out/clipping.mp4
//        [--size 1080x1080] [--fps 30] [--sub 3] [--crf 16] [--from 0] [--to <DURATION>]
//        [--stills 0,1.5,3 --cols 5 --scale 0.5]   (review sheet instead of a video)
//
// Motion blur: each frame is `--sub` captures spread over ±1/(fps*sub) s, blended with tmix.
// The MP4 is H.264 yuv420p with no audio track.
import {spawn, execFileSync} from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';

const argv = process.argv.slice(2);
const opt = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i === -1 ? d : argv[i + 1];
};
const page_ = argv[0];
if (!page_ || !fs.existsSync(page_)) {
  console.error('usage: node scripts/seek-capture.mjs <page.html> --out out/x.mp4 | --stills 0,1,2');
  process.exit(1);
}
const dir = path.dirname(path.resolve(page_));
const [W, H] = opt('size', '1080x1080').split('x').map(Number);
const fps = Number(opt('fps', 30));
const sub = Number(opt('sub', 3));

const types = {'.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2'};
const server = http.createServer((req, res) => {
  const p = path.join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, {'content-type': types[path.extname(p)] ?? 'application/octet-stream'}).end(fs.readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {});
try {
  const page = await browser.newPage({viewport: {width: W, height: H}, deviceScaleFactor: Number(opt('scale', 1))});
  await page.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  await page.goto(`${base}/${path.basename(page_)}?capture`);
  await page.waitForFunction(() => typeof window.seek === 'function');
  const stage = await page.$('#stage');
  const shot = async (t) => {
    await page.evaluate((t) => window.seek(t), t);
    return stage.screenshot({type: 'png'});
  };
  const duration = await page.evaluate(() => window.DURATION);

  const stills = opt('stills');
  if (stills) {
    const out = path.resolve(opt('out', 'out/sheets/review.png'));
    const tmp = fs.mkdtempSync(path.join(path.dirname(out), '.stills-'));
    const times = stills.split(',').map(Number);
    for (const [i, t] of times.entries()) {
      const raw = path.join(tmp, 'raw.png');
      fs.writeFileSync(raw, await shot(t));
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-vf',
        `scale=${Math.round(W / 2)}:-1,drawtext=text='t=${t.toFixed(2)}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6`,
        path.join(tmp, `${String(i).padStart(3, '0')}.png`)]);
    }
    fs.rmSync(path.join(tmp, 'raw.png'));
    const cols = Number(opt('cols', 5));
    const rows = Math.ceil(times.length / cols);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, '%03d.png'),
      '-vf', `tile=${cols}x${rows}:padding=4`, '-frames:v', '1', out]);
    fs.rmSync(tmp, {recursive: true});
    console.log(`${times.length} stills → ${path.relative(process.cwd(), out)}`);
  } else {
    const out = path.resolve(opt('out', 'out/capture.mp4'));
    fs.mkdirSync(path.dirname(out), {recursive: true});
    const from = Number(opt('from', 0));
    const to = Number(opt('to', duration));
    const n = Math.round((to - from) * fps);
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps * sub), '-i', '-',
      '-vf', `tmix=frames=${sub},select='eq(mod(n\\,${sub})\\,${sub - 1})',setpts=N/(${fps}*TB)`,
      '-r', String(fps), '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', opt('crf', '16'), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
    {stdio: ['pipe', 'inherit', 'inherit']});
    const done = new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error(`ffmpeg ${c}`)) : r())));
    for (let f = 0; f < n; f++) {
      for (let s = 0; s < sub; s++) {
        const d = (s - (sub - 1) / 2) / (fps * sub);
        const t = Math.min(to - 1e-4, Math.max(from, from + f / fps + d));
        if (!ff.stdin.write(await shot(t))) await new Promise((r) => ff.stdin.once('drain', r));
      }
      if (f % fps === 0) process.stdout.write(`\r${f}/${n}`);
    }
    ff.stdin.end();
    await done;
    console.log(`\r${n} frames → ${path.relative(process.cwd(), out)}`);
  }
} finally {
  await browser.close();
  server.close();
}
