#!/usr/bin/env node
// YouTube frames at exact timestamps through Bright Data's Browser API (owner 2026-12-03: the main frame source; Apify / Scrape.do /
// ScrapingAnt are the backups). Playwright connects over CDP to Bright Data's cloud browser (the `browser` skill, design B: the endpoint is
// looked up at run time from the CLI login or BRIGHTDATA_API_KEY; the key and the zone password are never printed). One session per call:
// the watch page opens once, ads and heavy third-party requests are blocked, the player is asked for 720p (dialog text stays readable;
// --q hd1080 when not), then for each timestamp the <video> seeks, pauses and is drawn onto a canvas at its own resolution (no YouTube UI).
// Bright Data bills the bytes the cloud browser transfers: the tool sums the CDP encodedDataLength of every response (the same bytes, give or
// take headers) and writes one row per call to docs/steel/parity/TIMES.md "Bright Data ledger". It stops before a call when this month's
// ledger reaches the free 1 GB (renews on the 1st).
//
//   node tools/video/bdframe.js --comp T24 --video <id> --t 1:24 2:05 3:10 [--out tests/steel/videos/T24/frames] [--q hd720|hd1080]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');

const REPO = path.resolve(__dirname, '..', '..');
const TIMES = path.join(REPO, 'docs', 'steel', 'parity', 'TIMES.md');
const HDR = '## Bright Data ledger';
const FREE_MB = 1024;   // the free 1 GB a month
const PRICE_PER_GB = Number(process.env.BDFRAME_USD_PER_GB || 8.4);   // Browser API pay-as-you-go list price (USD / GB), for the cost column only

function args() {
  const a = { t: [], q: 'hd720' }; const v = process.argv.slice(2);
  for (let i = 0; i < v.length; i++) {
    if (v[i] === '--t') { while (v[i + 1] && !v[i + 1].startsWith('--')) a.t.push(v[++i]); }
    else if (v[i].startsWith('--')) a[v[i].slice(2)] = v[++i];
  }
  if (!a.comp || !a.video || !a.t.length) { console.error('usage: --comp T24 --video <id> --t 1:24 2:05 [--out dir] [--q hd720]'); process.exit(2); }
  return a;
}
const secs = s => String(s).split(':').reduce((v, x) => v * 60 + Number(x), 0);

function apiKey() {
  const e = (process.env.BRIGHTDATA_API_KEY || '').trim(); if (e) return e;
  const f = path.join(os.homedir(), '.config', 'brightdata-cli', 'credentials.json');
  const k = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).api_key : '';
  if (!k) throw new Error('Bright Data is not set up (no BRIGHTDATA_API_KEY, no CLI login): see the agent-onboarding skill');
  return k;
}
async function bdGet(key, p) {
  const r = await fetch(new URL(p, 'https://api.brightdata.com'), { headers: { Authorization: 'Bearer ' + key } });
  if (!r.ok) { const shape = 'key length ' + key.length + ', API-key format (36-char UUID) ' + (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key) ? 'yes' : 'no') + (/^["']|["']$|\s/.test(key) ? ', has quotes or spaces' : '');   // the shape only, never the key
    throw new Error('api.brightdata.com refused ' + p.replace(/\?.*/, '') + ' (' + r.status + '; ' + shape + ')'); }
  return r.json();
}
async function endpoint() {
  const key = apiKey();
  { const m = key.replace(/^wss:\/\//, '').replace(/@brd\.superproxy\.io(:\d+)?\/?$/, '').match(/^(brd-customer-[^:@\s]+-zone-([^:@\s]+)):([^@\s]+)$/);   // the Browser API's own credential (user:password, or the whole wss URL) works too
    if (m) return { zone: m[2], url: 'wss://' + m[1] + ':' + m[3] + '@brd.superproxy.io:9222' }; }
  const { customer } = await bdGet(key, '/status');
  let zone = (process.env.BRIGHTDATA_BROWSER_ZONE || '').trim();
  if (!zone) zone = ((await bdGet(key, '/zone/get_active_zones')) || []).filter(z => z.type === 'browser_api').map(z => z.name)[0];
  if (!zone) throw new Error('no Browser API zone on the account');
  const { passwords = [] } = await bdGet(key, '/zone/passwords?zone=' + encodeURIComponent(zone));
  return { zone, url: 'wss://brd-customer-' + customer + '-zone-' + zone + ':' + passwords[0] + '@brd.superproxy.io:9222' };
}

function monthMB() {   // this month's MB from the ledger
  if (!fs.existsSync(TIMES)) return 0; const s = fs.readFileSync(TIMES, 'utf8'); const i = s.indexOf(HDR); if (i < 0) return 0;
  const m = new Date().toISOString().slice(0, 7); let mb = 0;
  for (const l of s.slice(i).split('\n')) { const c = l.split('|').map(x => x.trim()); if (c[1] && c[1].startsWith(m)) mb += Number(c[7]) || 0; }
  return mb;
}
function ledger(row) {
  let s = fs.existsSync(TIMES) ? fs.readFileSync(TIMES, 'utf8') : '';
  if (!s.includes(HDR)) s = s.replace(/\n*$/, '\n\n') + HDR + '\n(owner 2026-12-03: Bright Data Browser API is the main frame source; free 1 GB a month, renews on the 1st; ' +
    'tools/video/bdframe.js writes this; MB = the CDP bytes of every response in the session)\n\n' +
    '| date (UTC) | component | video | timestamps | quality | frames | MB | USD at list price | MB this month |\n|---|---|---|---|---|---|---|---|---|\n';
  const i = s.indexOf(HDR), j = s.indexOf('\n## ', i + HDR.length);
  s = j < 0 ? s.replace(/\n*$/, '\n') + row + '\n' : s.slice(0, j).replace(/\n*$/, '\n') + row + '\n' + s.slice(j);
  fs.writeFileSync(TIMES, s);
}

const BLOCK = /doubleclick\.net|googlesyndication|googleadservices|google-analytics|googletagmanager|\/pagead\/|\/ptracking|\/api\/stats\/ads|\/get_midroll|ad_break|\/youtubei\/v1\/log_event|fonts\.gstatic|\/generate_204|yt3\.ggpht|i\.ytimg\.com/;

(async () => {
  const a = args(); const out = a.out || path.join(REPO, 'tests', 'steel', 'videos', a.comp, 'frames'); fs.mkdirSync(out, { recursive: true });
  const used = monthMB(); if (used >= FREE_MB) { console.error('Bright Data: ' + used.toFixed(1) + ' MB used this month (free 1 GB): stop; backups: sdframe.py / Apify'); process.exit(3); }
  let ep = null, bytes = 0, blocked = 0; const t0 = Date.now(); const saved = [];
  // watchdog (2026-12-03: three runs hung silently until the job's 20 min limit): stop after 8 min, still writing the ledger row with the MB used
  const wd = setTimeout(() => { console.log('bdframe: no result after 8 min, stopping'); done(); process.exit(4); }, 480000);
  ep = await endpoint(); console.log('bdframe: endpoint ready, connecting');
  const browser = await chromium.connectOverCDP(ep.url, { timeout: 120000 }); console.log('bdframe: connected');
  try {
    const page = await browser.newPage();
    const cdp = await page.context().newCDPSession(page); await cdp.send('Network.enable');
    cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength || 0; });
    await page.route('**/*', r => { if (BLOCK.test(r.request().url())) { blocked++; return r.abort(); } return r.continue(); });
    await page.goto('https://www.youtube.com/watch?v=' + a.video, { waitUntil: 'domcontentloaded', timeout: 120000 }); console.log('bdframe: page loaded');
    const grab = (tsec) => page.evaluate(async ({ ts, q }) => {
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      const b = [...document.querySelectorAll('button')].find(x => /Accept all|Reject all/i.test(x.innerText)); if (b) b.click();
      for (let i = 0; i < 40 && !document.querySelector('video'); i++) await sleep(250);
      const p = document.getElementById('movie_player'), v = document.querySelector('video');
      if (!p || !v) return { err: 'no player' };
      try { p.setPlaybackQualityRange(q, q); p.setPlaybackQuality && p.setPlaybackQuality(q); } catch (e) {}
      try { p.unloadModule && p.unloadModule('captions'); } catch (e) {}
      v.muted = true; try { await Promise.race([v.play(), sleep(5000)]); } catch (e) {} await sleep(1500);
      for (let i = 0; i < 40 && p.classList.contains('ad-showing'); i++) {
        const s = document.querySelector('.ytp-skip-ad-button,.ytp-ad-skip-button,.ytp-ad-skip-button-modern');
        if (s) s.click(); else if (isFinite(v.duration) && v.duration > 0) v.currentTime = v.duration - 0.1; await sleep(500);
      }
      const outF = [], c = document.createElement('canvas');
      for (const t of ts) {
        v.pause(); await new Promise(r => { v.addEventListener('seeked', r, { once: true }); v.currentTime = t; setTimeout(r, 8000); });
        await Promise.race([v.play().catch(() => {}), sleep(5000)]); await sleep(900); v.pause(); await sleep(300);
        for (let i = 0; i < 20 && v.readyState < 2; i++) await sleep(250);
        c.width = v.videoWidth; c.height = v.videoHeight; let d = '';
        try { c.getContext('2d').drawImage(v, 0, 0); d = c.toDataURL('image/png'); } catch (e) { d = 'ERR ' + e; }
        outF.push({ t, at: v.currentTime, w: v.videoWidth, h: v.videoHeight, q: p.getPlaybackQuality ? p.getPlaybackQuality() : '', ad: p.classList.contains('ad-showing'), d });
      }
      return { frames: outF };
    }, { ts: tsec, q: a.q });
    let res;   // YouTube may navigate once (consent, player reload): the page context goes away; wait for it to settle and grab again
    try { res = await grab(a.t.map(secs)); }
    catch (e) { if (!/context was destroyed|navigation/i.test(String(e && e.message))) throw e;
      // YouTube navigated (autoplay, consent, player reload): one fresh page per timestamp, opened at that time (&t=), one frame each
      res = { frames: [] };
      for (const t of a.t.map(secs)) { let f = null;
        for (let k = 0; k < 2 && !f; k++) { try { await page.goto('https://www.youtube.com/watch?v=' + a.video + '&t=' + Math.max(0, t - 2) + 's', { waitUntil: 'domcontentloaded', timeout: 120000 });
          const r = await grab([t]); if (r.err) throw new Error(r.err); f = r.frames[0]; } catch (e2) { if (!/context was destroyed|navigation/i.test(String(e2 && e2.message))) throw e2; } }
        res.frames.push(f || { t, at: 0, w: 0, h: 0, q: '', ad: false, d: 'ERR navigation' }); } }
    if (res.err) throw new Error(res.err);
    res.frames.forEach((f, i) => {
      const lab = a.t[i];
      if (!f.d.startsWith('data:') || f.ad || !(f.w > 0 && f.h > 0) || f.d.length < 1000) { console.log('frame', lab, 'failed:', f.ad ? 'ad playing' : !(f.w > 0) ? 'empty video (0x0: the player reset)' : f.d.slice(0, 120)); return; }
      const file = path.join(out, 'bd_' + a.video + '_' + lab.replace(/:/g, '-') + '.png');
      fs.writeFileSync(file, Buffer.from(f.d.split(',', 2)[1], 'base64')); saved.push(file);
      console.log('frame', lab, 'at', f.at.toFixed(2), 's', f.w + 'x' + f.h, f.q, '->', path.relative(REPO, file));
    });
  } finally { clearTimeout(wd); await browser.close().catch(() => {}); done(); }
  function done() { if (done.k) return; done.k = 1; const mb = bytes / 1048576, usd = mb / 1024 * PRICE_PER_GB;
  ledger(['', new Date().toISOString().slice(0, 16).replace('T', ' '), a.comp, a.video, a.t.join(' '), a.q, saved.length, mb.toFixed(1), usd.toFixed(3), (used + mb).toFixed(1), ''].join(' | ').trim());
  console.log('saved ' + saved.length + ' frame(s) in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s; ' + mb.toFixed(1) + ' MB (' + (saved.length ? (mb / saved.length).toFixed(1) : '-') +
    ' MB / frame, ~USD ' + usd.toFixed(3) + ' at list price); ' + blocked + ' requests blocked; this month ' + (used + mb).toFixed(1) + ' of ' + FREE_MB + ' MB; zone ' + (ep ? ep.zone : '?')); }
})().catch(e => { console.error('bdframe: ' + String(e && e.message || e).replace(/wss:\/\/[^@\s]+@/g, 'wss://***@')); process.exit(1); });
