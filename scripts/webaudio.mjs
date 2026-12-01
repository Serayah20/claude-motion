// Render a Web Audio cue sheet to a WAV with an OfflineAudioContext in headless Chromium.
//
//   node scripts/webaudio.mjs sfx/web/cues/dayflow.js [--out public/x.wav]
//
// A cue sheet is an ES module exporting TIMELINE, OUT, VOLUME and score(ctx, out, tl),
// built from sfx/web/sounds.js. The same sound functions run in a live AudioContext.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const cuePath = argv.find((a) => !a.startsWith('--'));
if (!cuePath) {
  console.error('usage: node scripts/webaudio.mjs <cue.js> [--out file.wav]');
  process.exit(1);
}
const oi = argv.indexOf('--out');
const cue = await import(pathToFileURL(path.resolve(cuePath)).href);
const out = path.resolve(ROOT, oi === -1 ? cue.OUT : argv[oi + 1]);
const tl = JSON.parse(fs.readFileSync(path.resolve(ROOT, cue.TIMELINE), 'utf8'));
const SR = 48000;

const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) {
    res.writeHead(404).end();
    return;
  }
  const type = p.endsWith('.js') || p.endsWith('.mjs') ? 'text/javascript' : 'text/html';
  res.writeHead(200, {'content-type': type}).end(fs.readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(
  process.env.CHROMIUM ? {executablePath: process.env.CHROMIUM} : {},
);
try {
  const page = await browser.newPage();
  await page.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  await page.goto(`${base}/package.json`);
  const rel = '/' + path.relative(ROOT, path.resolve(cuePath)).split(path.sep).join('/');
  const b64 = await page.evaluate(
    async ({rel, tl, SR}) => {
      const cue = await import(rel);
      const {createOutput} = await import('/sfx/web/sounds.js');
      const ctx = new OfflineAudioContext(2, Math.ceil(tl.duration * SR), SR);
      const bus = createOutput(ctx, {volume: cue.VOLUME ?? 0.3});
      cue.score(ctx, bus, tl);
      const buf = await ctx.startRendering();
      const L = buf.getChannelData(0);
      const R = buf.getChannelData(1);
      const n = L.length;
      const fade = Math.floor(SR * 0.25); // gentle tail fade so nothing is cut at the end
      const pcm = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) {
        const g = i > n - fade ? (n - i) / fade : 1;
        pcm[2 * i] = Math.max(-1, Math.min(1, L[i] * g)) * 32767;
        pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i] * g)) * 32767;
      }
      const bytes = new Uint8Array(pcm.buffer);
      let s = '';
      for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(s);
    },
    {rel, tl, SR},
  );
  const data = Buffer.from(b64, 'base64');
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0);
  hdr.writeUInt32LE(36 + data.length, 4);
  hdr.write('WAVEfmt ', 8);
  hdr.writeUInt32LE(16, 16);
  hdr.writeUInt16LE(1, 20);
  hdr.writeUInt16LE(2, 22);
  hdr.writeUInt32LE(SR, 24);
  hdr.writeUInt32LE(SR * 4, 28);
  hdr.writeUInt16LE(4, 32);
  hdr.writeUInt16LE(16, 34);
  hdr.write('data', 36);
  hdr.writeUInt32LE(data.length, 40);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, Buffer.concat([hdr, data]));
  let peak = 0;
  for (let i = 0; i < data.length; i += 2) peak = Math.max(peak, Math.abs(data.readInt16LE(i)));
  console.log(`wrote ${path.relative(ROOT, out)}: ${tl.duration}s, peak ${(20 * Math.log10(peak / 32767 || 1e-9)).toFixed(1)} dBFS`);
} finally {
  await browser.close();
  server.close();
}
