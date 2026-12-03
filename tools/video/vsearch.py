#!/usr/bin/env python3
"""Find Tekla videos for a component without the YouTube Data API (owner 2026-11-29: don't wait for the API quota; search by the
component's Tekla name, old and new names and other languages, on YouTube, Google video search, tekla.com / Tekla's own videos, Vimeo
and Bilibili; at most ~30 Scrape.do credits per component).
Sources: YouTube's public results page (direct, free), Bilibili's search API (direct, with the site's own cookie), Google video search,
Vimeo search and tekla.com search (direct first; through Scrape.do only when refused: 1 credit plain, 10 with the residential proxy).
Every hit keeps its title, channel / author, duration and URL; a hit is marked when its title or description names the component
(number in brackets or its name). The Scrape.do key is never printed; credits used go to the per-component cap.

    python3 tools/video/vsearch.py --comp T27s --num 27 --names "Stiffened end plate" "..." --queries "..." [--cap 30]
      -> tests/steel/videos/<comp>/vsearch.json
"""
import argparse, html, http.cookiejar, json, os, re, sys, urllib.parse, urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
CJ = http.cookiejar.CookieJar(); OP = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(CJ))
CREDITS = [0]

def get(u, hd=None, timeout=40):
    h = {'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9'}; h.update(hd or {})
    try:
        with OP.open(urllib.request.Request(u, headers=h), timeout=timeout) as r: return r.status, r.read().decode('utf8', 'replace')
    except urllib.error.HTTPError as e: return e.code, ''
    except Exception as e: return str(e)[:60], ''

def sd(u, cap, super_=False, render=False):
    """Scrape.do fetch (only after a direct refusal); 1 credit plain, 10 with super, x5 with render."""
    cost = (10 if super_ else 1) * (5 if render else 1)
    if CREDITS[0] + cost > cap: return 'cap', ''
    if not os.environ.get('SCRAPEDO_API_KEY'): return 0, ''   # no key in this environment: skip the fallback (the direct result stands)
    q = {'token': os.environ['SCRAPEDO_API_KEY'], 'url': u}
    if super_: q['super'] = 'true'
    if render: q['render'] = 'true'
    st, body = get('https://api.scrape.do/?' + urllib.parse.urlencode(q), timeout=90)
    if st == 200: CREDITS[0] += cost
    return st, body

def youtube(q):
    st, h = get('https://www.youtube.com/results?' + urllib.parse.urlencode({'search_query': q, 'sp': 'EgIQAQ%3D%3D'}))
    m = re.search(r'var ytInitialData = (\{.*?\});</script>', h, re.S)
    if not m: return st, []
    out = []
    def walk(o):
        if isinstance(o, dict):
            v = o.get('videoRenderer')
            if v and v.get('videoId'):
                t = ''.join(r.get('text', '') for r in (v.get('title') or {}).get('runs', []))
                ch = ''.join(r.get('text', '') for r in (v.get('ownerText') or {}).get('runs', []))
                ds = ''.join(r.get('text', '') for s in (v.get('detailedMetadataSnippets') or []) for r in (s.get('snippetText') or {}).get('runs', []))
                out.append({'src': 'youtube', 'id': v['videoId'], 'url': 'https://www.youtube.com/watch?v=' + v['videoId'], 'title': t, 'by': ch,
                            'len': (v.get('lengthText') or {}).get('simpleText', ''), 'desc': ds})
            for x in o.values(): walk(x)
        elif isinstance(o, list):
            for x in o: walk(x)
    walk(json.loads(m.group(1))); return st, out

def bilibili(q):
    if not any(c.domain.endswith('bilibili.com') for c in CJ): get('https://www.bilibili.com/')
    st, h = get('https://api.bilibili.com/x/web-interface/search/type?' + urllib.parse.urlencode({'search_type': 'video', 'keyword': q}),
                {'Referer': 'https://search.bilibili.com/', 'Accept': 'application/json'})
    try: d = json.loads(h)
    except Exception: return st, []
    res = ((d.get('data') or {}).get('result')) or []
    clean = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s or ''))
    return st, [{'src': 'bilibili', 'id': r.get('bvid'), 'url': 'https://www.bilibili.com/video/' + str(r.get('bvid')), 'title': clean(r.get('title')),
                 'by': r.get('author', ''), 'len': r.get('duration', ''), 'desc': clean(r.get('description'))[:300]} for r in res]

def google(q, cap):
    u = 'https://www.google.com/search?' + urllib.parse.urlencode({'q': q, 'tbm': 'vid', 'hl': 'en', 'num': 30})
    st, h = get(u)
    hits = parse_google(h)
    if not hits:   # consent / JS wall or block: through Scrape.do (residential proxy)
        st, h = sd(u, cap, super_=True); hits = parse_google(h)
    return st, hits

def parse_google(h):
    out = []
    for m in re.finditer(r'<a[^>]+href="(?:/url\?q=)?(https?://(?:www\.)?(?:youtube\.com/watch\?v=[\w-]{11}|youtu\.be/[\w-]{11}|vimeo\.com/\d+|www\.bilibili\.com/video/\w+|[\w.-]*tekla\.com/[^"&]+))[^"]*"[^>]*>(.*?)</a>', h, re.S):
        url = html.unescape(m.group(1)); t = html.unescape(re.sub(r'<[^>]+>', ' ', m.group(2))); t = re.sub(r'\s+', ' ', t).strip()
        if t and not any(o['url'] == url for o in out): out.append({'src': 'google', 'id': url, 'url': url, 'title': t[:160], 'by': '', 'len': '', 'desc': ''})
    return out

def vimeo(q, cap):
    u = 'https://vimeo.com/search?q=' + urllib.parse.quote(q)
    st, h = get(u)
    if st != 200: st, h = sd(u, cap)
    out = []
    for m in re.finditer(r'"(?:link|url)":"(https:\\/\\/vimeo\.com\\/\d+)"[^{}]*?"name":"([^"]+)"', h):
        url = m.group(1).replace('\\/', '/')
        if not any(o['url'] == url for o in out): out.append({'src': 'vimeo', 'id': url, 'url': url, 'title': m.group(2), 'by': '', 'len': '', 'desc': ''})
    return st, out

def tekla_site(q, cap):
    """tekla.com / support.tekla.com search for videos (Tekla's own)."""
    out = []
    for u in ('https://www.tekla.com/search?' + urllib.parse.urlencode({'search_api_fulltext': q}),
              'https://support.tekla.com/search?' + urllib.parse.urlencode({'search': q, 'f[0]': 'content_type:video'})):
        st, h = get(u)
        if st != 200: st, h = sd(u, cap)
        for m in re.finditer(r'href="([^"]+)"[^>]*>([^<]{5,160})</a>', h):
            url = urllib.parse.urljoin(u, html.unescape(m.group(1))); t = html.unescape(m.group(2)).strip()
            if re.search(r'video|youtube|vimeo', url + t, re.I) and not any(o['url'] == url for o in out):
                out.append({'src': 'tekla.com', 'id': url, 'url': url, 'title': t, 'by': 'Tekla', 'len': '', 'desc': ''})
        for m in re.finditer(r'(https?://(?:www\.)?(?:youtube\.com/embed/|youtu\.be/)[\w-]{11})', h):
            if not any(o['url'] == m.group(1) for o in out): out.append({'src': 'tekla.com', 'id': m.group(1), 'url': m.group(1), 'title': '(embedded on tekla.com)', 'by': 'Tekla', 'len': '', 'desc': ''})
    return 200, out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--comp', required=True); ap.add_argument('--num', required=True); ap.add_argument('--names', nargs='+', required=True)
    ap.add_argument('--queries', nargs='*', default=[]); ap.add_argument('--cap', type=int, default=30)
    ap.add_argument('--sources', default='youtube,bilibili,vimeo,tekla')   # google: 30 credits for 0 parsed hits on T27s (2026-11-29), off by default
    a = ap.parse_args(); src = a.sources.split(',')
    qs = a.queries or [f'tekla "{n}"' for n in a.names]
    hits, log = {}, []
    num = re.escape(a.num); pat = re.compile(r'\(\s*' + num + r'\s*\)|\b' + num + r'\b.*(?:' + '|'.join(re.escape(n.split()[0]) for n in a.names) + ')|' + '|'.join(re.escape(n) for n in a.names), re.I)
    for q in qs:
        for s, fn in (('youtube', lambda q: youtube(q)), ('bilibili', lambda q: bilibili(q)), ('google', lambda q: google(q, a.cap)),
                      ('vimeo', lambda q: vimeo(q, a.cap)), ('tekla', lambda q: tekla_site(q, a.cap))):
            if s not in src: continue
            st, res = fn(q); log.append({'source': s, 'query': q, 'status': st, 'hits': len(res)})
            for r in res:
                k = r['url']; r['names_component'] = bool(pat.search(r['title'] + ' ' + r.get('desc', '')))
                if k in hits: hits[k]['queries'].append(q)
                else: r['queries'] = [q]; hits[k] = r
    out = os.path.join(REPO, 'tests', 'steel', 'videos', a.comp); os.makedirs(out, exist_ok=True)
    named = sorted((h for h in hits.values() if h['names_component']), key=lambda h: -len(h['queries']))
    json.dump({'component': a.comp, 'names': a.names, 'queries': qs, 'scrapedo_credits': CREDITS[0], 'log': log, 'named': named,
               'all': list(hits.values())}, open(os.path.join(out, 'vsearch.json'), 'w'), indent=1, ensure_ascii=False)
    print(f'{a.comp}: {len(hits)} hits, {len(named)} name the component; Scrape.do credits {CREDITS[0]}')
    for s in sorted({l["source"] for l in log}): print('  ', s, 'statuses', sorted({str(l["status"]) for l in log if l["source"] == s}), 'hits', sum(l["hits"] for l in log if l["source"] == s))
    for h in named[:15]: print(f"  * [{h['src']}] {h['url']} | {h['title'][:90]} | {h['by']} {h['len']}")

if __name__ == '__main__': main()
