#!/usr/bin/env python3
"""Exact video frames through the Apify actor emttn/frameskim (owner standing rule 2026-11-28, docs/steel/PARITY.md "Video reading"):
only the timestamps a component needs (dialog tabs, Modify, status bar, symbol, final 3D view), never whole videos; maxTotalChargeUsd on
every run; every run's cost logged per component in docs/steel/parity/TIMES.md ("Apify Frameskim ledger"), with the month's running total.
Before every run the account usage is checked; maxTotalChargeUsd is capped so a run cannot cross USD 4.00; at 4.00 the tool stops (owner
2026-11-29): continue with tools/video/sdframe.py (Scrape.do) / HasData, or Gemini reads marked "read without frames".
The token comes from APIFY_TOKEN and is never printed or written.

    python3 tools/video/frameskim.py [--hd] [--cap USD] -- <component> <video id> <start M:SS> <end M:SS> <every s> <max frames> <out dir>
(the "--" keeps a video id that starts with "-" from being read as an option)

Quality: standard ($0.06 per run) gives YouTube's storyboard frames (320 x 180) when the full download is not cheap: not readable for
dialog values (seen 2026-11-28, -rjRW7J65oA). Dialog values need --hd ($0.60 per run, charged even if YouTube blocks the download, plus
$0.004 per frame), so batch every timestamp of one video into ONE run (start / end / every chosen to hit them).
"""
import re, argparse, base64, datetime, json, os, sys, time, urllib.request

LIMIT, PLAN = 4.00, 5.00
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TIMES = os.path.join(REPO, 'docs', 'steel', 'parity', 'TIMES.md')
HDR = '## Apify Frameskim ledger (account 2)'   # owner 2026-11-29: new APIFY_TOKEN, own USD 4.00 budget; the first account's ledger stays above as history


def api(path, data=None):
    req = urllib.request.Request('https://api.apify.com/v2/' + path, data=json.dumps(data).encode() if data is not None else None,
                                 headers={'Authorization': 'Bearer ' + os.environ['APIFY_TOKEN'], 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=300) as r: return json.load(r)


def ledger_total(cycle_start):
    """The run costs logged in TIMES.md for this cycle: Apify's monthly figure lags behind a run's own charge by minutes."""
    if not os.path.exists(TIMES): return 0.0
    tot = last = 0.0
    sec = open(TIMES).read().split(HDR, 1)[-1]; sec = sec.split('\n## ', 1)[0]   # only this ledger (the Scrape.do ledger follows it)
    for l in sec.splitlines():
        c = [x.strip() for x in l.split('|')]
        if len(c) > 9 and c[1][:4].isdigit() and c[1][:10] >= (cycle_start or '')[:10]:
            try: tot += float(c[7].split()[0]); last = max(last, float(c[8].split()[0]))
            except ValueError: pass
    return max(tot, last)   # the month-total column carries Apify's own figure (3.8483 after T32 vs 3.792 summed)


def month_usage():
    """(USD used this cycle, cycle): the larger of Apify's own figure and the ledger's sum (Apify's lags)."""
    d = api('users/me/limits')['data']; cyc = d.get('monthlyUsageCycle') or {}
    return max(float(d['current'].get('monthlyUsageUsd') or 0), ledger_total(cyc.get('startAt'))), cyc


def log(component, vid, inp, run, usage_after, cycle):
    s = open(TIMES).read() if os.path.exists(TIMES) else ''
    if HDR not in s:
        s = s.rstrip('\n') + f'\n\n{HDR}\n(owner 2026-11-29: the new APIFY_TOKEN; usage checked before every run, cap below USD {LIMIT:.2f}; at {LIMIT:.2f} continue with Scrape.do / read without frames; tools/video/frameskim.py writes this)\n\n' \
            '| date (UTC) | component | video | range / every / frames | quality | cap USD | run cost USD | month total USD | cycle |\n|---|---|---|---|---|---|---|---|---|\n'
    row = (f"| {datetime.datetime.now(datetime.timezone.utc):%Y-%m-%d %H:%M} | {component} | {vid} | {inp['start']}-{inp['end']} / {inp['every']} s / {inp['maxFrames']} | "
           f"{inp['quality']} | {inp['_cap']:.2f} | {run.get('usageTotalUsd') or 0:.4f} | {usage_after:.4f} | {cycle.get('startAt', '')[:10]} - {cycle.get('endAt', '')[:10]} |\n")
    i = s.index(HDR); j = s.find('\n## ', i + len(HDR))   # end of this section (the Scrape.do ledger follows it)
    s = (s.rstrip('\n') + '\n' + row) if j < 0 else (s[:j].rstrip('\n') + '\n' + row + s[j:])
    s = re.sub(r'(\*\*Running total, cycle [^:]*: USD )[\d.]+( of)', lambda m: m.group(1) + f'{usage_after:.2f}' + m.group(2), s, count=1) if HDR in s else s
    open(TIMES, 'w').write(s)


def main():
    ap = argparse.ArgumentParser()
    for a in ('component', 'vid', 'start', 'end'): ap.add_argument(a)
    ap.add_argument('every', type=int); ap.add_argument('maxframes', type=int); ap.add_argument('out')
    ap.add_argument('--hd', action='store_true'); ap.add_argument('--cap', type=float, default=None)
    o = ap.parse_args()
    q = 'hd' if o.hd else 'standard'
    cap = o.cap if o.cap is not None else round((0.60 if o.hd else 0.06) + 0.004 * o.maxframes + 0.02, 2)
    # owner 2026-11-29: check the account usage before EVERY run; the cap never lets a run cross USD 4.00; at 4.00 stop Apify and
    # carry on with Scrape.do (tools/video/sdframe.py) / HasData, or Gemini reads marked "read without frames"
    used, cycle = month_usage()
    floor = (0.60 if o.hd else 0.06) + 0.004 * o.maxframes   # the least a run of this kind is charged
    cap = round(min(cap, LIMIT - used), 2)
    if cap < floor:
        sys.exit(f'APIFY STOP: this month {used:.2f} USD of {LIMIT:.2f}; a {q} run needs {floor:.2f}, only {max(0, LIMIT - used):.2f} left. '
                 'Owner rule 2026-11-29: tell the owner in one line and continue with tools/video/sdframe.py (Scrape.do) / HasData, '
                 'or Gemini reads marked "read without frames".')
    inp = {'mode': 'frames', 'url': f'https://www.youtube.com/watch?v={o.vid}', 'start': o.start, 'end': o.end, 'every': o.every, 'maxFrames': o.maxframes, 'quality': q}
    run = api(f'acts/emttn~frameskim/runs?maxTotalChargeUsd={cap}&waitForFinish=240', inp)['data']
    while run['status'] in ('READY', 'RUNNING'):
        time.sleep(10); run = api(f"actor-runs/{run['id']}")['data']
    for _ in range(12):   # the charges post when the run ends, sometimes a minute later (2026-11-28: logged 0, Apify charged 0.632)
        time.sleep(5); run = api(f"actor-runs/{run['id']}")['data']
        if float(run.get('usageTotalUsd') or 0) > 0: break
    items = api(f"datasets/{run['defaultDatasetId']}/items?clean=true")
    os.makedirs(o.out, exist_ok=True); rec = []
    for it in items if isinstance(items, list) else []:
        meta = {k: v for k, v in it.items() if k != 'imageUrl' and (not isinstance(v, str) or len(v) < 400)}
        img = it.get('imageUrl')
        if isinstance(img, str):
            f = os.path.join(o.out, f"{o.vid}_{str(it.get('ts') or it.get('t')).replace(':', '-')}.jpg")
            open(f, 'wb').write(base64.b64decode(img.split(',', 1)[1]) if img.startswith('data:') else urllib.request.urlopen(img, timeout=120).read())
            meta['file'] = os.path.basename(f)
        rec.append(meta)
    used2, cycle = month_usage(); used2 = max(used2, used + float(run.get('usageTotalUsd') or 0)); inp['_cap'] = cap
    json.dump({'component': o.component, 'video': o.vid, 'input': {k: v for k, v in inp.items() if k != '_cap'}, 'cap': cap, 'run': run['id'], 'status': run['status'],
               'usageTotalUsd': run.get('usageTotalUsd'), 'chargedEventCounts': run.get('chargedEventCounts'), 'month_usage_after': used2, 'items': rec},
              open(os.path.join(o.out, f"run_{o.vid}_{o.start.replace(':', '-')}_{q}.json"), 'w'), indent=1)
    log(o.component, o.vid, inp, run, used2, cycle)
    summ = next((r for r in rec if r.get('type') == 'summary'), {})
    print(json.dumps({'status': run['status'], 'run_cost_usd': run.get('usageTotalUsd'), 'month_total_usd': round(used2, 4), 'resolution': summ.get('resolution'),
                      'source': summ.get('source'), 'frames': [r.get('ts') for r in rec if r.get('file')]}))


if __name__ == '__main__':
    main()
