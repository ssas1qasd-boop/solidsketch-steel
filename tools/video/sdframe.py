"""YouTube frames at exact timestamps through Scrape.do (owner 2026-11-29: tested key SCRAPEDO_API_KEY works; HasData answered 504).
One call renders the watch page in Scrape.do's browser (render=true, super=true = residential proxy), asks the player for HD, then for
each timestamp seeks, pauses and draws the <video> onto a canvas at the video's own resolution (no YouTube UI, no captions). The frames
come back inside the page content as data URLs. Several timestamps per call: one call costs 25 of the plan's 1,000 credits a month.
Fallback (--shot): the page screenshot (1920 x 1080 viewport, player controls hidden), one timestamp per call.
The key is never printed. Every call goes to docs/steel/parity/TIMES.md "Scrape.do ledger".

  python3 tools/video/sdframe.py --comp T24 --video <id> --t 1:24 2:05 3:10 [--out tests/steel/videos/T24/frames] [--shot]
"""
import argparse, base64, datetime, json, os, re, sys, urllib.error, urllib.parse, urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TIMES = os.path.join(REPO, 'docs', 'steel', 'parity', 'TIMES.md')
HDR = '## Scrape.do ledger'
HOST = os.environ.get('SDFRAME_HOST', 'https://www.youtube.com/watch?v=')   # m.youtube.com when www fails (ROTATION_FAILED)
COST = 25   # credits per call with render + super (residential)

def secs(s):
    p = [float(x) for x in str(s).split(':')]; v = 0
    for x in p: v = v * 60 + x
    return v

def info():
    try:
        with urllib.request.urlopen('https://api.scrape.do/info?token=' + os.environ['SCRAPEDO_API_KEY'], timeout=30) as r:
            d = json.load(r); return d.get('RemainingMonthlyRequest'), d.get('MaxMonthlyRequest')
    except Exception: return None, None

PRE = ("const b=[...document.querySelectorAll('button')].find(x=>/Accept all|Reject all/i.test(x.innerText));if(b)b.click();"
       "await new Promise(r=>setTimeout(r,1200));const p=document.getElementById('movie_player');"
       "try{p.setPlaybackQualityRange('hd1080','hd1080');p.setPlaybackQuality&&p.setPlaybackQuality('hd1080')}catch(e){};"
       "try{p.unloadModule&&p.unloadModule('captions')}catch(e){};"
       "const v=document.querySelector('video');v.muted=true;try{await v.play()}catch(e){};await new Promise(r=>setTimeout(r,1500));"
       # pre-roll ads (monetized videos, 2026-11-29 837yJ6xiNrQ): click Skip, else jump the ad to its end; up to 20 s
       "for(let i=0;i<40&&p.classList.contains('ad-showing');i++){const s=document.querySelector('.ytp-skip-ad-button,.ytp-ad-skip-button,.ytp-ad-skip-button-modern');"
       "if(s)s.click();else if(isFinite(v.duration)&&v.duration>0)v.currentTime=v.duration-0.1;await new Promise(r=>setTimeout(r,500));}"
       "await new Promise(r=>setTimeout(r,800));")

def js_canvas(ts):
    return ("(async()=>{" + PRE + "const out=[];const c=document.createElement('canvas');"
            "for(const t of %s){v.pause();await new Promise(r=>{v.addEventListener('seeked',r,{once:true});v.currentTime=t;setTimeout(r,6000)});"
            "await v.play().catch(()=>{});await new Promise(r=>setTimeout(r,900));v.pause();await new Promise(r=>setTimeout(r,300));"
            "c.width=v.videoWidth;c.height=v.videoHeight;let d='';try{c.getContext('2d').drawImage(v,0,0);d=c.toDataURL('image/png')}catch(e){d='ERR '+e}"
            "out.push({ad:p.classList.contains('ad-showing'),t:t,at:v.currentTime,w:v.videoWidth,h:v.videoHeight,q:(p.getPlaybackQuality?p.getPlaybackQuality():''),d:d});}"
            "const pre=document.createElement('pre');pre.id='ssframes';pre.textContent='SSFRAMES'+JSON.stringify(out)+'SSEND';document.body.appendChild(pre);})()"
            ) % json.dumps(ts)

def js_shot(t):
    return ("(async()=>{" + PRE + "v.currentTime=%s;await new Promise(r=>setTimeout(r,2500));v.pause();"
            "document.querySelectorAll('.ytp-chrome-bottom,.ytp-gradient-bottom,.ytp-chrome-top,.ytp-caption-window-container').forEach(e=>e.style.display='none');"
            "v.style.cssText='position:fixed;left:0;top:0;width:1920px;height:1080px;z-index:2147483647;background:#000;object-fit:contain';})()") % t

def call(vid, js, wait_ms, shot):
    pwb = [{'Action': 'Execute', 'Execute': js}, {'Action': 'Wait', 'Timeout': wait_ms}]
    q = {'token': os.environ['SCRAPEDO_API_KEY'], 'url': HOST + vid, 'render': 'true', 'super': 'true',
         'returnJSON': 'true', 'blockResources': 'false', 'width': '1920', 'height': '1080', 'timeout': '120000',
         'playWithBrowser': json.dumps(pwb)}
    if shot: q['screenShot'] = 'true'
    try:
        with urllib.request.urlopen('https://api.scrape.do/?' + urllib.parse.urlencode(q), timeout=200) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        raise SystemExit('Scrape.do HTTP %d: %s' % (e.code, e.read().decode('utf8', 'replace')[:400]))

def ledger(comp, vid, ts, mode, got, left):
    row = '| %s | %s | %s | %s | %s | %d | %d | %s |\n' % (datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M'), comp, vid,
          ' '.join(ts), mode, got, COST, left if left is not None else '?')
    s = open(TIMES).read() if os.path.exists(TIMES) else ''
    if HDR not in s:
        s = s.rstrip('\n') + '\n\n' + HDR + '\n(owner 2026-11-29: Scrape.do, render + residential, 25 credits a call, 1,000 a month; tools/video/sdframe.py writes this)\n\n' \
            '| date (UTC) | component | video | timestamps | mode | frames | credits | credits left |\n|---|---|---|---|---|---|---|---|\n'
    i = s.index(HDR); j = s.find('\n## ', i + len(HDR))   # append at the end of this section (other ledgers may follow)
    if j < 0: s = s.rstrip('\n') + '\n' + row
    else: s = s[:j].rstrip('\n') + '\n' + row + s[j:]
    open(TIMES, 'w').write(s)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--comp', required=True); ap.add_argument('--video', required=True); ap.add_argument('--t', nargs='+', required=True)
    ap.add_argument('--out'); ap.add_argument('--shot', action='store_true')
    a = ap.parse_args()
    out = a.out or os.path.join(REPO, 'tests', 'steel', 'videos', a.comp, 'frames'); os.makedirs(out, exist_ok=True)
    left, mx = info()
    if left is not None and left < COST: raise SystemExit('Scrape.do: %s credits left this month, a call needs %d: ask the owner for phone screenshots' % (left, COST))
    ts = [secs(t) for t in a.t]; saved = []
    if a.shot:
        for t, lab in zip(ts, a.t):
            d = call(a.video, js_shot(t), 6000, True)
            for i, s in enumerate(d.get('screenShots') or []):
                f = os.path.join(out, 'sd_%s_%s%s.png' % (a.video, lab.replace(':', '-'), '' if i == 0 else '_%d' % i))
                open(f, 'wb').write(base64.b64decode((s.get('image') or '').split(',')[-1])); saved.append(f)
            left2, _ = info(); ledger(a.comp, a.video, [lab], 'shot', len(d.get('screenShots') or []), left2)
    else:
        # at most 3 timestamps per call: about 20 s of browser time is Scrape.do's limit (longer calls: 502 ROTATION_FAILED, not charged)
        for k in range(0, len(ts), 3):
            tk, lk = ts[k:k + 3], a.t[k:k + 3]; n0 = len(saved)
            for attempt in range(3):
                try: d = call(a.video, js_canvas(tk), 6000 + 3500 * len(tk), False); break
                except SystemExit as e:
                    if 'ROTATION_FAILED' not in str(e) or attempt == 2: raise
                    print('502 ROTATION_FAILED (not charged), retrying'); import time; time.sleep(15)
            m = re.search(r'SSFRAMES(.*?)SSEND', d.get('content') or '', re.S)
            frames = json.loads(m.group(1)) if m else []
            for fr, lab in zip(frames, lk):
                if not fr['d'].startswith('data:') or fr.get('ad'): print('frame', lab, 'failed:', 'ad playing' if fr.get('ad') else fr['d'][:120]); continue
                f = os.path.join(out, 'sd_%s_%s.png' % (a.video, lab.replace(':', '-')))
                open(f, 'wb').write(base64.b64decode(fr['d'].split(',', 1)[1])); saved.append(f)
                print('frame', lab, 'at %.2f s' % fr['at'], '%dx%d' % (fr['w'], fr['h']), fr.get('q'), '->', os.path.relpath(f, REPO))
            if not m: print('no frames in the page (status %s); try --shot' % d.get('statusCode'))
            left2, _ = info(); ledger(a.comp, a.video, lk, 'canvas', len(saved) - n0, left2)
    print('saved %d frame(s); credits left this month: %s of %s' % (len(saved), info()[0], mx))

if __name__ == '__main__': main()
