#!/usr/bin/env python3
"""Comparison image for a parity connection (standing rule B5: orthographic, labelled, dimensions written on it):
    R12 (Tekla's IFC, rendered orthographic from the app's view) | Tekla's drawing | video frame | app on the emulator (orthographic)
and the measured values from the model the emulator itself built and saved.

    python3 tools/golden/parity_png.py C04 <shots dir with NN_ortho_end.png/.txt and c04_workflow.ss>
    python3 tools/golden/parity_png.py C14 <shots dir with NN_ortho_end.png/.txt and c14_case.ss>
    python3 tools/golden/parity_png.py C02 | C09 <shots dir with NN_ortho_front.png/.txt and c02_case.ss / c09_case.ss>
      -> docs/steel/parity/<code>.png and build/<code>_measure.txt
"""
import gzip, json, math, os, subprocess, sys, zipfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PKG = os.path.join(REPO, 'tests', 'steel', 'tekla', 'Frame_28mx53m_Package_1.zip')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 24); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
FL = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)

def VT(b): s = b['shape']; return np.asarray(s['vp'], float).reshape(-1, 3), np.asarray(s['tv'], int).reshape(-1, 3)

def render(bodies, t, d, dist, colour, W=900, H=1100):
    """orthographic painter's render, the same camera as the app (target t, from direction d, visible height 2 dist tan 22.5°)"""
    d = np.asarray(d, float); d /= np.linalg.norm(d); r = np.cross([0, 0, 1.0], d); r = r / np.linalg.norm(r) if np.linalg.norm(r) > 1e-6 else np.array([1.0, 0, 0]); u = np.cross(d, r)
    k = H / (2 * dist * math.tan(math.radians(22.5))); im = Image.new('RGB', (W, H), (30, 30, 34)); dr = ImageDraw.Draw(im); tris = []
    for b in bodies:
        V, T = VT(b); X = (V - t) @ r * k + W / 2; Y = H / 2 - (V - t) @ u * k; Z = (V - t) @ d
        c = colour(b)
        for tr in T:
            if Z[tr].max() > 0: continue                 # in front of the target plane: cut away, the part shows in section (like the app's near plane)
            tris.append((Z[tr].mean(), [(X[i], Y[i]) for i in tr], c))
    for z, pts, c in sorted(tris, key=lambda x: x[0]): dr.polygon(pts, fill=c, outline=tuple(max(0, x - 50) for x in c))
    return im

def tekla_page(name, sub='Assembly Drawings'):
    with zipfile.ZipFile(PKG) as z:
        n = next(x for x in z.namelist() if x.endswith(f'/{sub}/{name} - {sub}.pdf'))
        tmp = os.path.join(REPO, 'build', f'_{name}.pdf'); open(tmp, 'wb').write(z.read(n))
    out = tmp[:-4]; subprocess.run(['pdftoppm', '-png', '-r', '120', '-singlefile', tmp, out], check=True); os.remove(tmp); return Image.open(out + '.png').convert('RGB')

PKG2 = os.path.join(REPO, 'tests', 'steel', 'tekla', 'Frame_28mx53m_Package_2.zip')
def tekla_page2(name):   # Package_2 (R13): Assembley.PDF/<mark> - Assembly Drawings.pdf
    with zipfile.ZipFile(PKG2) as z:
        n = next(x for x in z.namelist() if x.endswith(f'/Assembley.PDF/{name} - Assembly Drawings.pdf'))
        tmp = os.path.join(REPO, 'build', f'_{name}_p2.pdf'); open(tmp, 'wb').write(z.read(n))
    out = tmp[:-4]; subprocess.run(['pdftoppm', '-png', '-r', '120', '-singlefile', tmp, out], check=True); os.remove(tmp); return Image.open(out + '.png').convert('RGB')

def shot(shots, name):
    p = next(os.path.join(shots, x) for x in sorted(os.listdir(shots)) if x.endswith(f'_{name}.png'))
    txt = p[:-4] + '.txt'; meta = open(txt).read().split() if os.path.exists(txt) else None
    return Image.open(p).convert('RGB'), meta

def fit(im, H): return im.resize((max(1, int(im.width * H / im.height)), H))

def label(im, xy, text, colour=(255, 210, 0)):
    d = ImageDraw.Draw(im); bx = d.textbbox((0, 0), text, font=FL); x, y = xy
    d.rectangle((x - 8, y - 6, x + bx[2] - bx[0] + 8, y + bx[3] - bx[1] + 14), fill=(0, 0, 0)); d.text((x, y), text, font=FL, fill=colour)

def compose(code, panels, title, lines):
    H = 1100; ps = [(t, fit(im, H)) for t, im in panels]; W = sum(im.width for _, im in ps) + 30 * (len(ps) + 1)
    out = Image.new('RGB', (W, H + 140 + 40 * len(lines)), 'white'); d = ImageDraw.Draw(out); d.text((30, 16), title, font=FB, fill=(0, 0, 0)); x = 30
    for t, im in ps: out.paste(im, (x, 100)); d.rectangle((x, 100, x + im.width - 1, 100 + H - 1), outline=(160, 160, 160)); d.text((x, 62), t, font=F, fill=(40, 40, 40)); x += im.width + 30
    y = 120 + H
    for ln in lines: d.text((30, y), ln, font=F if not ln.startswith('!') else FB, fill=(0, 0, 0) if not ln.startswith('!') else (190, 0, 0)); y += 40
    p = os.path.join(REPO, 'docs', 'steel', 'parity', f'{code}.png'); out.save(p); print(p, out.size); return p

def c04(shots):
    D = json.load(gzip.open(os.path.join(shots, 'c04_workflow.ss')))['doc']; B = {b['id']: b for b in D['bodies']}
    st = lambda b: b.get('st') or {}; conns = D['stConns']; tcl = next(c for c in conns if c['type'] == 'Tcl')
    raf, purs = B[int(tcl['parts'][0])], [B[int(p)] for p in tcl['parts'][1:]]
    p1, p2 = np.array(st(raf)['p1'], float), np.array(st(raf)['p2'], float); a = (p2 - p1) / np.linalg.norm(p2 - p1); n = np.array([0, 0, 1.0]) - a * a[2]; n /= np.linalg.norm(n)
    top = (VT(raf)[0] @ n).max(); under = [(VT(p)[0] @ n).min() for p in purs]
    cl = next(b for b in D['bodies'] if st(b).get('conn') == tcl['id'] and st(b).get('name') == 'CLEAT'); clb = (VT(cl)[0] @ n).min()
    tpc = sum(1 for c in conns if c['type'] == 'Tpc'); tpc_here = sum(1 for c in conns if c['type'] == 'Tpc' and c['parts'][0] == tcl['parts'][0] and c['parts'][1] in tcl['parts'][1:])
    rb = subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'golden', 'geom_checks.py'), os.path.join(shots, 'c04_workflow.ss'), '--no-all-pairs'], capture_output=True, text=True).stdout.splitlines()[0]
    meas = [f'purlin underside - rafter top: ' + ', '.join(f'{u - top:+.2f} mm' for u in under), f'cleat underside - purlin underside: {clb - min(under):+.2f} mm',
            f'plate cleats (Tpc) left at this joint: {tpc_here} (of {tpc} in the model)', 'rule B on the emulator model: ' + rb.split(': ', 1)[1]]
    app, meta = shot(shots, 'ortho_end'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, int(float(meta[1]) + float(meta[3])) + 150), f'purlin underside - rafter top {under[0] - top:+.2f} mm')
    # R12 at a C04 joint: the same view relative to that joint's cleat
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = R['bodies']
    rc = next(b for b in RB if st(b).get('name') == 'Cleat Angle' and st(b).get('amark') == 'R3022'); c = (VT(rc)[0].min(0) + VT(rc)[0].max(0)) / 2
    near = [b for b in RB if b.get('shape') and (VT(b)[0].min(0) < c + 700).all() and (VT(b)[0].max(0) > c - 700).all()]
    col = lambda b: (200, 60, 60) if st(b).get('name') == 'Cleat Angle' else (70, 110, 210) if st(b).get('name') == 'Purlin' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 150, 80)
    r12 = render(near, c, dv, dist, col)
    vid = Image.open(os.path.join(REPO, 'tests', 'steel', 'videos', 'C04', 'a5N_x5zrTYk_~50pct_cleat_zoom4x.png')).convert('RGB')
    return compose('C04', [('R12 (Tekla IFC), cleat at R3022, orthographic', r12), ('Tekla drawing R3022 (package)', tekla_page('R3022')), ('video a5N_x5zrTYk (cleat)', vid), ('app on the emulator, orthographic end view', app)],
                   'C04 purlin cleat L: R12 | Tekla drawing | video | app (default RAFTER set + Generation of purlins CC200-2-20-60 + Purlin cleat L)', ['Measured on the model the emulator built and saved (c04_workflow.ss):'] + ['! ' + m for m in meas])

def c14(shots):
    D = json.load(gzip.open(os.path.join(shots, 'c14_case.ss')))['doc']; B = {b['id']: b for b in D['bodies']}
    st = lambda b: b.get('st') or {}; c = next(c for c in D['stConns'] if c['type'] == 'T146')
    G, J = B[int(c['parts'][0])], B[int(c['parts'][1])]; jv = VT(J)[0]; gv = VT(G)[0]
    tab = next(b for b in D['bodies'] if st(b).get('conn') == c['id'] and st(b).get('name') == 'SHEAR TAB'); tv = VT(tab)[0]
    bo = next(b for b in D['bodies'] if st(b).get('conn') == c['id'] and st(b).get('kind') == 'bolts'); zs = sorted({round(p[2], 2) for p in st(bo)['pts']})
    jt = jv[:, 2].max()
    rb = subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'golden', 'geom_checks.py'), os.path.join(shots, 'c14_case.ss'), '--no-all-pairs'], capture_output=True, text=True).stdout.splitlines()[0]
    meas = [f'joist top - top bolt row {jt - zs[-1]:.1f} mm (R12 77.2), rows {zs[-1] - zs[0]:.1f} apart (R12 70)', f'tab: {jt - tv[:, 2].max():.1f} .. {jt - tv[:, 2].min():.1f} mm below the joist top (R12 47.2 .. 177.2)',
            f'bolts M{st(bo)["d"]:g} {st(bo)["grade"]} L{st(bo)["L"]:g} (R12 M16 8.8 L45)', 'rule B on the emulator model: ' + rb.split(': ', 1)[1]]
    app, meta = shot(shots, 'ortho_end'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, int(float(meta[1]) + float(meta[3])) + 260), f'joist top - top bolt {jt - zs[-1]:.1f} mm')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = R['bodies']
    rt = next(b for b in RB if st(b).get('name') == 'Shear Plate' and st(b).get('tprof') == 'FLT10*130' and st(b).get('amark') == 'EB4002'); cc = (VT(rt)[0].min(0) + VT(rt)[0].max(0)) / 2
    near = [b for b in RB if b.get('shape') and (VT(b)[0].min(0) < cc + 700).all() and (VT(b)[0].max(0) > cc - 700).all()]
    col = lambda b: (200, 60, 60) if st(b).get('name') == 'Shear Plate' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('MB') else (60, 150, 80)
    r12 = render(near, cc, dv, dist, col)
    vid = Image.open(os.path.join(REPO, 'tests', 'steel', 'videos', 'C14', 'MrhM4X9opLo_14m50s_bolts_tab_zoom.png')).convert('RGB')
    return compose('C14', [('R12 (Tekla IFC), tab at EB4002, orthographic', r12), ('Tekla drawing EB4002 (package)', tekla_page('EB4002')), ('video MrhM4X9opLo 14:50: Bolts tab, Top', vid), ('app on the emulator, orthographic end view', app)],
                   'C14 Shear plate (146), joist <- girder: R12 | Tekla drawing | video | app (the 146 dialog: Vertical measurement Top 77.2)', ['Measured on the model the emulator built and saved (c14_case.ss):'] + ['! ' + m for m in meas])

def help_pic(*guids):
    """Tekla help pictures (downloaded to build/help/ from help.trimble.com; not kept in the repo), side by side"""
    ims = [Image.open(os.path.join(REPO, 'build', 'help', f'{g}.png')).convert('RGB') for g in guids]; H = max(i.height for i in ims)
    out = Image.new('RGB', (sum(i.width for i in ims) + 20 * (len(ims) - 1), H), 'white'); x = 0
    for i in ims: out.paste(i, (x, 0)); x += i.width + 20
    return out

def rule_b(path): return subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'golden', 'geom_checks.py'), path, '--no-all-pairs'], capture_output=True, text=True).stdout.splitlines()[0].split(': ', 1)[1]

def c02(shots):
    D = json.load(gzip.open(os.path.join(shots, 'c02_case.ss')))['doc']; st = lambda b: b.get('st') or {}
    eh = next(c for c in D['stConns'] if c['type'] == 'Teh'); ep = next(c for c in D['stConns'] if c['type'] == 'T144'); B = {b['id']: b for b in D['bodies']}
    col = B[int(eh['parts'][0])]; cx = np.array(st(col)['p1'][:2], float)
    web = next(b for b in D['bodies'] if st(b).get('conn') == eh['id'] and st(b).get('name') == 'Web'); fl = next(b for b in D['bodies'] if st(b).get('conn') == eh['id'] and st(b).get('name') == 'Bottom flange')
    wv = VT(web)[0]; raf = B[int(eh['parts'][1])]; rd = np.array(st(raf)['p2'][:2], float) - np.array(st(raf)['p1'][:2], float); rd /= np.linalg.norm(rd)
    hx = (wv[:, :2] - cx) @ rd; sgn = 1 if np.abs(hx.max()) > np.abs(hx.min()) else -1; hx = hx * sgn
    L = hx.max(); xn = hx.min(); near = wv[np.abs(hx - xn) < 0.5]; Dp = near[:, 2].max() - near[:, 2].min()
    fv = VT(fl)[0]; bo = next(b for b in D['bodies'] if st(b).get('conn') == ep['id'] and st(b).get('kind') == 'bolts')
    meas = [f'haunch length from the column axis {L:.2f} mm (R12 2,000.00), depth at the column {Dp:.2f} mm (R12 82.93 / 82.90), starts {xn:.1f} from the axis = end plate back face (R12 180.0)',
            f'flange {np.ptp(fv[:, 1]):.1f} wide (R12 150), bolts M{st(bo)["d"]:g} {st(bo)["grade"]} L{st(bo)["L"]:g} (R12 M20 8.8 L60)', 'rule B on the emulator model: ' + rule_b(os.path.join(shots, 'c02_case.ss')),
            'R12 rebuild (web v70 and app): before 48 end plates MATCHED, 96 haunch parts MISSING  ->  after 144 / 144 MATCHED within 0.1 mm (worst 0.016), 384 / 384 bolts']
    app, meta = shot(shots, 'ortho_front'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), f'L {L:.1f} from the column axis,  D {Dp:.2f} at the column')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = R['bodies']
    rw = next(b for b in RB if str(b['id']) == '48'); cc = (VT(rw)[0].min(0) + VT(rw)[0].max(0)) / 2; off = cc - t
    near_ = [b for b in RB if b.get('shape') and (VT(b)[0].min(0) < cc + 2600).all() and (VT(b)[0].max(0) > cc - 2600).all()]
    colr = lambda b: (200, 60, 60) if str(b['id']) in ('47', '48') else (220, 160, 40) if str(b['id']) == '2239' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('C') else (60, 150, 80)
    r12 = render(near_, t + off, dv, dist, colr)
    return compose('C02', [('R12 (Tekla IFC), eave R3023 / C2017, orthographic', r12), ('Tekla drawing R3023 (package)', tekla_page('R3023')), ('Tekla 102 help, Picture tab (haunch length as Tekla 102; no eave video readable)', help_pic('707DEAAA-1114-4B38-829F-02812A94E415')), ('app on the emulator, orthographic front view', app)],
                   'C02 End plate (144) + C02h Eave haunch at the eave: R12 | Tekla drawing | Tekla help | app (dialogs: 144 Picture + Bolts; Eave haunch L 2000, D 82.91)', ['Measured on the model the emulator built and saved (c02_case.ss):'] + ['! ' + m for m in meas])

def c09(shots):
    D = json.load(gzip.open(os.path.join(shots, 'c09_case.ss')))['doc']; st = lambda b: b.get('st') or {}
    ep = next(c for c in D['stConns'] if c['type'] == 'T144'); hp = [b for b in D['bodies'] if st(b).get('conn') == ep['id'] and st(b).get('name') == 'HAUNCH_PLATE']
    epb = next(b for b in D['bodies'] if st(b).get('conn') == ep['id'] and st(b).get('name') == 'END PLATE'); bo = next(b for b in D['bodies'] if st(b).get('conn') == ep['id'] and st(b).get('kind') == 'bolts')
    bx = [(np.ptp(VT(h)[0][:, 0]), np.ptp(VT(h)[0][:, 2])) for h in hp]
    meas = [f'{len(hp)} haunch plates, box {", ".join(f"{a:.1f} x {b:.1f}" for a, b in bx)} mm (R12 58.5 x 60.0 and 58.5 x 56.7: b 60 along the end plate, h 60, chamfer 15)',
            f'end plate {np.ptp(VT(epb)[0][:, 0]):.1f} x {np.ptp(VT(epb)[0][:, 2]):.1f} (R12 265.9 x 71.6), bolts M{st(bo)["d"]:g} {st(bo)["grade"]} L{st(bo)["L"]:g} (R12 M16 8.8 L45, heads under the rafter flange)',
            'rule B on the emulator model: ' + rule_b(os.path.join(shots, 'c09_case.ss')),
            'R12 rebuild (web v70 and app): before 24 end plates NEAR 0.8 mm, 48 haunch plates MISSING  ->  after 72 / 72 MATCHED within 0.044 mm, 192 / 192 bolts']
    app, meta = shot(shots, 'ortho_front'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'haunch plates b 60, h 60, chamfer 15')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = R['bodies']
    re_ = next(b for b in RB if str(b['id']) == '1872'); cc = (VT(re_)[0].min(0) + VT(re_)[0].max(0)) / 2
    near_ = [b for b in RB if b.get('shape') and (VT(b)[0].min(0) < cc + 900).all() and (VT(b)[0].max(0) > cc - 900).all()]
    colr = lambda b: (200, 60, 60) if st(b).get('name') == 'HAUNCH_PLATE' else (220, 160, 40) if st(b).get('name') == 'End plate Post' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('PC') else (60, 150, 80)
    r12 = render(near_, cc, dv, dist, colr)
    return compose('C09', [('R12 (Tekla IFC), monitor post PC7001, orthographic', r12), ('Tekla drawing PC7001 (package)', tekla_page('PC7001')), ('Tekla 144 help: haunch plates, chamfers 1-4 (video frames blocked)', help_pic('EDF9C3E4-BCA0-4F18-B080-8B9C6A92AFA8', '6BFC0874-1B37-4A14-A4E9-212C4534F173')), ('app on the emulator, orthographic front view', app)],
                   'C09 End plate (144) Haunch tab at the monitor post: R12 | Tekla drawing | Tekla help | app (Haunch tab: Top / Bottom plate 8 x 60 x 60, chamfers 15)', ['Measured on the model the emulator built and saved (c09_case.ss):'] + ['! ' + m for m in meas])

def c13(shots, video=None):
    """C13: c13_case.ss (R12's joint through the dialog) and c13_stiff.ss (+ 144's Stiffeners tab: created, square, 10 x 70)"""
    D = json.load(gzip.open(os.path.join(shots, 'c13_case.ss')))['doc']; st = lambda b: b.get('st') or {}
    ep = next(c for c in D['stConns'] if c['type'] == 'T144'); kids = [b for b in D['bodies'] if st(b).get('conn') == ep['id']]
    epb = next(b for b in kids if st(b).get('name') == 'END PLATE'); hp = [b for b in kids if st(b).get('name') == 'HAUNCH_PLATE']; bo = next(b for b in kids if st(b).get('kind') == 'bolts')
    ev = VT(epb)[0]; hb = [np.ptp(VT(h)[0], axis=0) for h in hp]
    D2 = json.load(gzip.open(os.path.join(shots, 'c13_stiff.ss')))['doc']; ep2 = next(c for c in D2['stConns'] if c['type'] == 'T144')
    sf = [b for b in D2['bodies'] if st(b).get('conn') == ep2['id'] and st(b).get('name') == 'STIFFENER']; sb = [np.ptp(VT(b)[0], axis=0) for b in sf]
    meas = [f'end plate {np.ptp(ev[:, 2]):.1f} x {np.ptp(ev[:, 1]):.1f} x {np.ptp(ev[:, 0]):.1f} (R12 430 x 120 x 16), bolts M{st(bo)["d"]:g} {st(bo)["grade"]} L{st(bo)["L"]:g} x {st(bo).get("n", len(st(bo)["pts"]))} (R12 M16 8.8 L50 x 8)',
            f'girder-side Stiff. plates (144 Haunch tab): {", ".join(f"{a[0]:.1f} x {a[2]:.1f} x {a[1]:.1f}" for a in hb)} (R12 50 x 55 x 10, clip 15, chamfer 12.5)',
            f'144 Stiffeners tab (created, square, t 10, b 70): {len(sf)} stiffeners {", ".join(f"{a[0]:.0f} x {a[1]:.0f} x {a[2]:.0f}" for a in sb[:1])} (R12\'s own FS / NS there: 296 x 70 x 10, by Column with stiffeners (186))',
            'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c13_case.ss')) + ' | with stiffeners: ' + rule_b(os.path.join(shots, 'c13_stiff.ss')),
            'R12 rebuild (web v70 and app): before 0 / 6 end plates as 144 (read as Cap 39), 12 Stiff. MISSING  ->  after 6 / 6 end plates + 12 / 12 Stiff. at box 0.0, 48 / 48 bolts']
    app, meta = shot(shots, 'ortho_front'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'end plate 430, Stiff. 55 x 50, M16 L50')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = R['bodies']
    re_ = next(b for b in RB if str(b['id']) == '3001'); cc = (VT(re_)[0].min(0) + VT(re_)[0].max(0)) / 2
    near_ = [b for b in RB if b.get('shape') and (VT(b)[0].min(0) < cc + 1300).all() and (VT(b)[0].max(0) > cc - 1300).all()]
    colr = lambda b: (200, 60, 60) if st(b).get('name', '').strip() in ('Top Stiff.', 'Bot Stiff.') else (220, 160, 40) if st(b).get('name', '').strip() == 'End Plate' else (230, 230, 230) if st(b).get('name') in ('Top FS', 'Top NS', 'Bot FS', 'Bot Ns') else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('C') else (60, 150, 80)
    r12 = render(near_, cc + np.array([-400.0, 0, 0]), dv, dist, colr, W=1400, H=900)
    vid = Image.open(video).convert('RGB') if video and os.path.exists(video) else help_pic('6BFC0874-1B37-4A14-A4E9-212C4534F173')
    return compose('C13', [('R12 (Tekla IFC), C2015 / EB4002, orthographic', r12), ('Tekla drawing EB4002 (package)', tekla_page('EB4002')), ('video / Tekla help (see VIDEO.txt)', vid), ('app on the emulator, orthographic front view (landscape)', app)],
                   'C13 End plate (144) at the mezzanine girder -> column flange: R12 | Tekla drawing | video | app (144 Picture + Haunch + Bolts; Stiffeners tab)', ['Measured on the models the emulator built and saved (c13_case.ss, c13_stiff.ss):'] + ['! ' + m for m in meas])

def c20(shots, video=None):
    """C20 on R13: c20_case.ss (R13's joint C2021 / EB4007, the fixed girder, through the 186 dialog) and c20_b50.ss (Top NS b 50, Modify)"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; c = next(c for c in D['stConns'] if c['type'] == 'T186'); kids = [b for b in D['bodies'] if st(b).get('conn') == c['id']]
        sf = sorted([b for b in kids if st(b).get('name') == 'STIFFENER'], key=lambda b: (-VT(b)[0][:, 2].mean(), VT(b)[0][:, 1].mean()))
        tab = next(b for b in kids if st(b).get('name') == 'SHEAR TAB'); bo = next(b for b in kids if st(b).get('kind') == 'bolts')
        beam = next(b for b in D['bodies'] if st(b).get('kind') == 'member' and st(b).get('prof', '').startswith('BI324'))
        bv = VT(beam)[0]; fl = bv[np.abs(bv[:, 2] - 3838) > 151]; strip = 27921.0 - fl[:, 1].max(); wend = bv[:, 1].max()
        sz = lambda b: np.ptp(VT(b)[0], axis=0)
        return dict(stiff=[f'{sz(b)[2]:.1f} x {sz(b)[1]:.1f} x {sz(b)[0]:.1f}' for b in sf], tab=sz(tab), bolt=st(bo), strip=strip, wend=wend, by=sorted({round(p[1], 1) for p in st(bo)['pts']}))
    a = meas('c20_case.ss'); b = meas('c20_b50.ss')
    lines = [f'stiffeners (t x b x length along the column depth): {", ".join(a["stiff"])} (R13 Top / Bot NS / FS of C2021: 10 x 70 x 296; chamfer 5.6, K prep)',
             f'shear tab {a["tab"][0]:.1f} x {a["tab"][1]:.1f} x {a["tab"][2]:.1f} (R13 4514: 10 x 150 x 210), bolts M{a["bolt"]["d"]:g} {a["bolt"]["grade"]} L{a["bolt"]["L"]:g} x {a["bolt"].get("n", len(a["bolt"]["pts"]))} at y {" / ".join(f"{y:.0f}" for y in a["by"])} (R13 M16 8.8 L45 x 8 at y 27836 / 27896 = 25 / 85 from the welded edge, NC 4514)',
             f'beam end at y {a["wend"]:.1f}: the column web face (R13\'s web runs to 27,931, 10 mm past it through the C2021 web: Tekla\'s clash, 18,176 mm³; Picture 1 = -10 cut at the face)',
             f'beam flanges stripped to {a["strip"]:.1f} from the column web face (R13 90.0 = stiffener 70 + Picture 2 = 20)',
             f'after Top NS b 50 + Modify: {", ".join(b["stiff"])}; flange strip {b["strip"]:.1f} (50 + 20 = 70)',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c20_case.ss')).split(';')[0] + ' | after b 50: ' + rule_b(os.path.join(shots, 'c20_b50.ss')).split(';')[0],
             'R13 rebuild (web v70 and app vs R13, 0.1 mm): row 20 plates 92 / 92 (the 12 stiffeners R12 could not place included), bolts 176 / 176, member bodies 45 / 48 -> 48 / 48 (the EB4007 webs against Tekla\'s part less its clash)']
    app, meta = shot(shots, 'ortho_top'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'stiffeners 10 x 70, gap 2, tab 150, strip 90')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R13.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 1300).all() and (VT(b)[0].max(0) > t - 1300).all()]
    colr = lambda b: (230, 230, 230) if st(b).get('name') in ('Top FS', 'Top NS', 'Bot FS', 'Bot Ns') else (220, 160, 40) if st(b).get('name') == 'Shear Plate' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('C') else (60, 150, 80)
    r12 = render(near_, t, dv, dist, colr, W=1400, H=900)
    vid = Image.open(video or os.path.join(REPO, 'tests', 'steel', 'videos', 'C20', 'frames_lYG_CPzBR40', 'f_134.jpg')).convert('RGB'); vid = vid.resize((vid.width * 2, vid.height * 2))
    return compose('C20', [('R13 (Tekla IFC v3), C2021 / EB4007, plan, cut at +4300', r12), ('Tekla drawing EB4007 (Package_2)', tekla_page2('EB4007')), ('video lYG_CPzBR40 02:14: the 186 Stiffeners tab', vid), ('app on the emulator, orthographic plan (landscape)', app)],
                   'C20 / C12 on R13: Column with stiffeners (186) at the fixed girder EB4007: R13 | Tekla drawing | video | app (Picture + Plates + Stiffeners + Bolts tabs)', ['Measured on the models the emulator built and saved (c20_case.ss, c20_b50.ss):'] + ['! ' + m for m in lines])

def c05(shots, video=None):
    """C05: c05_case.ss (R12's node R3019 through the 20 dialog: HZ6014 + strut ST5008) and c05_e40.ss (HZ brace e 30 -> 40, Modify)"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; cs = [c for c in D['stConns'] if c['type'] == 'Ttg']; out = []
        for c in cs:
            kids = [b for b in D['bodies'] if st(b).get('conn') == c['id']]
            tg = next(b for b in kids if st(b).get('name') == 'TONGUE PLATE'); caps = [b for b in kids if st(b).get('name') == 'END CAP']; bo = next(b for b in kids if st(b).get('kind') == 'bolts')
            def sz(b):   # the plate's own extents (principal axes), not the world box of a rotated plate
                v = VT(b)[0]; c0 = v.mean(0); w_, vv = np.linalg.eigh((v - c0).T @ (v - c0)); n_ = vv[:, 0]; u_, w2 = vv[:, 1], vv[:, 2]; best = None
                for a_ in np.radians(np.arange(0, 180, 0.01)):   # the minimum-area box in the plate's plane (holes tilt the principal axes)
                    x_ = np.cos(a_) * u_ + np.sin(a_) * w2; y_ = np.cross(n_, x_); e_ = (np.ptp((v - c0) @ x_), np.ptp((v - c0) @ y_))
                    if best is None or e_[0] * e_[1] < best[0] * best[1]: best = e_
                return sorted(np.round([np.ptp((v - c0) @ n_), best[0], best[1]], 1))
            out.append(f"tube end {c['id']}: plate {' x '.join(str(x) for x in sz(tg))}, {len(caps)} end plates, bolts M{st(bo)['d']:g} L{st(bo)['L']:g} x {st(bo).get('n', len(st(bo)['pts']))}")
        return out
    a = meas('c05_case.ss'); b = meas('c05_e40.ss')
    lines = ['before the e change: ' + '; '.join(a), 'after HZ e 30 -> 40 + Modify: ' + '; '.join(b),
             'R12 (NC 6508 / 6512 / 1): plate 315 x 140 x 12 (285 x 140 x 12), holes d18 at 40 / 100 x 40 / 100 (30 / 80 x 45 / 95), end plates 44 x 100 x 5; M16 8.8 L50, grip 24',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c05_case.ss')).split(';')[0] + ' | after e 40: ' + rule_b(os.path.join(shots, 'c05_e40.ss')).split(';')[0],
             'R12 rebuild (web v70 and app): row 5 parts 0 -> 943 / 1,294 (the rest: crossing halves C07, own-assembly gusset nodes C06); app vs R12 plates 916 / 916, bolts 1,264 / 1,264, member bodies 632 / 632']
    app, meta = shot(shots, 'ortho_top'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'plates 12 x 140, 150 in the tube, end plates 5')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 1300).all() and (VT(b)[0].max(0) > t - 1300).all()]
    colr = lambda b: (230, 170, 40) if st(b).get('name', '').strip() == 'Connection Plate' else (235, 235, 235) if st(b).get('tprof') == 'FLT5*100' else (150, 90, 200) if st(b).get('name', '').strip() == 'Gusset Plate' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('R') else (60, 150, 80)
    r12 = render(near_, t + np.array([0, 0, 400.0]), dv, dist, colr, W=1400, H=900)
    vid = Image.open(video or os.path.join(REPO, 'tests', 'steel', 'videos', 'C05', 'frames_Z5SVpvwDdv8', 'f_660.jpg')).convert('RGB'); vid = vid.resize((vid.width * 2, vid.height * 2))
    return compose('C05', [('R12 (Tekla IFC), node on R3019, plan', r12), ('Tekla single-part drawing 6508 (package)', tekla_sp('6508')), ('video Z5SVpvwDdv8 11:00: Tube gusset (20), Brace conn tab', vid), ('app on the emulator, orthographic plan (landscape)', app)],
                   'C05 Tube gusset (20), the tube end: R12 | Tekla drawing | video | app (Picture + Gusset + Bolts tabs)', ['Measured on the models the emulator built and saved (c05_case.ss, c05_e40.ss):'] + ['! ' + m for m in lines])

def tekla_sp(mark):
    with zipfile.ZipFile(PKG) as z:
        n = next(x for x in z.namelist() if x.endswith(f'/Single Part Drawings/{mark} - Standard.pdf'))
        tmp = os.path.join(REPO, 'build', f'_{mark}_sp.pdf'); open(tmp, 'wb').write(z.read(n))
    out = tmp[:-4]; subprocess.run(['pdftoppm', '-png', '-r', '120', '-singlefile', tmp, out], check=True); os.remove(tmp); return Image.open(out + '.png').convert('RGB')

def c06(shots, video=None):
    """C06: c06_case.ss (R12's node R3019 with Gusset shape = Tekla) and c06_gd30.ss (HZ brace Picture 5 = 30, Modify)"""
    st = lambda b: b.get('st') or {}
    def outline(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; g = next(b for b in D['bodies'] if st(b).get('name') == 'GUSSET PLATE'); v = VT(g)[0]
        c0 = v.mean(0); w_, vv = np.linalg.eigh((v - c0).T @ (v - c0)); n_ = vv[:, 0]; best = None
        for a_ in np.radians(np.arange(0, 180, 0.01)):
            x_ = np.cos(a_) * vv[:, 1] + np.sin(a_) * vv[:, 2]; y_ = np.cross(n_, x_); e_ = (np.ptp((v - c0) @ x_), np.ptp((v - c0) @ y_))
            if best is None or e_[0] * e_[1] < best[0] * best[1]: best = e_
        return sorted(np.round(best, 1), reverse=True), st(g).get('conn')
    a, _ = outline('c06_case.ss'); b, _ = outline('c06_gd30.ss')
    lines = [f'recording case = 2 of the node\'s 4 braces (HZ6014, ST5008): gusset {a[0]} x {a[1]} x 12; the full node (+ HZ6004, ST5004) in R12_app.ss: 549.4 x 280.5 (R12 IFC 549.4 x 280.4 / NC 6532: PL12 549.34 x 280.39; outline (0,0) (549.34,0) (549.34,190.21) (426.53,257.42) (339.32,280.39) (199.32,280.39) ...)',
             f'after the HZ brace Picture 5 = 30 + Modify: gusset {b[0]} x {b[1]} x 12 (its edge 10 mm nearer the gusset\'s centre)',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c06_case.ss')).split(';')[0] + ' | after 5 = 30: ' + rule_b(os.path.join(shots, 'c06_gd30.ss')).split(';')[0],
             'R12 rebuild (web v70 and app): row 6 gussets 82 -> 233 / 250 at 0.1 mm (17 near: the gable / end-frame nodes, braces skewed out of the gusset plane); app vs R12 230 / 230']
    app, meta = shot(shots, 'ortho_top'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'gusset: edges 20 before the end plates')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 1300).all() and (VT(b)[0].max(0) > t - 1300).all()]
    colr = lambda b: (150, 90, 200) if st(b).get('name', '').strip() == 'Gusset Plate' else (230, 170, 40) if st(b).get('name', '').strip() == 'Connection Plate' else (235, 235, 235) if st(b).get('tprof') == 'FLT5*100' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('R') else (60, 150, 80)
    r12 = render(near_, t + np.array([0, 0, 400.0]), dv, dist, colr, W=1400, H=900)
    pic = Image.open(video or os.path.join(REPO, 'build', 'help', 'c20', '07.png')).convert('RGB'); pic = pic.resize((pic.width * 3, pic.height * 3))
    return compose('C06', [('R12 (Tekla IFC), node on R3019 (gusset 6532), plan', r12), ('Tekla single-part drawing 6532 (package)', tekla_sp('6532')), ('Tekla help: Tube gusset (20) Picture tab (dims 1-10; 5 = gusset to end plate)', pic), ('app on the emulator, orthographic plan (landscape)', app)],
                   'C06 Tube gusset (20), the gusset: R12 | Tekla drawing | Tekla help picture | app (Gusset tab: Gusset shape = Tekla)', ['Measured on the models the emulator built and saved (c06_case.ss, c06_gd30.ss):'] + ['! ' + m for m in lines])

def c07(shots, video=None):
    """C07: c07_case.ss (R12's roof crossing HZ6004 / HZ6002 / HZ6006 through the Tube crossing dialog) and c07_gd30.ss (Picture 5 = 30, Modify)"""
    st = lambda b: b.get('st') or {}
    def box(v):
        c0 = v.mean(0); w_, vv = np.linalg.eigh((v - c0).T @ (v - c0)); n_ = vv[:, 0]; best = None
        for a_ in np.radians(np.arange(0, 180, 0.01)):
            x_ = np.cos(a_) * vv[:, 1] + np.sin(a_) * vv[:, 2]; y_ = np.cross(n_, x_); e_ = (np.ptp((v - c0) @ x_), np.ptp((v - c0) @ y_))
            if best is None or e_[0] * e_[1] < best[0] * best[1]: best = e_
        return sorted(np.round(best, 1), reverse=True)
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; c = next(c for c in D['stConns'] if c['type'] == 'Ttgx'); kids = [b for b in D['bodies'] if st(b).get('conn') == c['id']]
        g = next(b for b in kids if st(b).get('name') == 'CROSSING GUSSET'); tg = [b for b in kids if st(b).get('name') == 'TONGUE PLATE']; caps = [b for b in kids if st(b).get('name') == 'END CAP']
        bo = [b for b in kids if st(b).get('kind') == 'bolts']; gb = box(VT(g)[0])
        return gb, f"gusset {gb[0]} x {gb[1]} x 12, {len(tg)} connection plates {' / '.join('x'.join(str(x) for x in box(VT(b)[0])) for b in tg)}, {len(caps)} end plates, bolts " + ', '.join(f"M{st(b)['d']:g} L{st(b)['L']:g} x {st(b).get('n', len(st(b)['pts']))}" for b in bo)
    (ga, a), (gb, b) = meas('c07_case.ss'), meas('c07_gd30.ss')
    lines = ['R12 / NC 6534: gusset PL12 572.73 x 330.06 (hexagon (0,130.82) (49.85,0) (425.18,0) (572.74,199.23) (522.89,330.06) (147.55,330.06)), 8 holes d18; plates 315 x 140 x 12; end plates 100 x 44 x 5; M16 8.8',
             'app: ' + a, f'after Picture 5 = 30 + Modify: gusset {gb[0]} x {gb[1]} x 12 (each half\'s edge 10 mm nearer the crossing)',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c07_case.ss')).split(';')[0] + ' | after 5 = 30: ' + rule_b(os.path.join(shots, 'c07_gd30.ss')).split(';')[0],
             'R12 rebuild (web v70 and app): row 7 crossing gussets 0 -> 52 / 52 at 0.1 mm, caps 48 / 66 (18 near, 0.1-1.7 mm, Tekla turned them 0.3 deg); app vs R12 parts 364 / 364, bolts 416 / 416']
    app, meta = shot(shots, 'ortho_top'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), f'crossing gusset {ga[0]} x {ga[1]}')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 1500).all() and (VT(b)[0].max(0) > t - 1500).all()]
    colr = lambda b: (150, 90, 200) if st(b).get('name', '').strip() == 'Gusset Plate' and str(st(b).get('tprof', '')).startswith('PL12') else (230, 170, 40) if st(b).get('name', '').strip() == 'Connection Plate' else (235, 235, 235) if str(st(b).get('tprof', '')).startswith(('FLT5', 'PL5')) else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 150, 80)
    r12 = render(near_, t + np.array([0, 0, 400.0]), dv, dist, colr, W=1400, H=900)
    pic = Image.open(video or os.path.join(REPO, 'build', 'help', 'c20', '07.png')).convert('RGB'); pic = pic.resize((pic.width * 3, pic.height * 3))
    return compose('C07', [('R12 (Tekla IFC), crossing HZ6004 (gusset 6534), plan', r12), ('Tekla single-part drawing 6534 (package)', tekla_sp('6534')), ('Tekla help: Tube gusset (20) Picture tab (5 = gusset to end plate)', pic), ('app on the emulator, orthographic plan (landscape)', app)],
                   'C07 Tube crossing (Tekla 20): R12 | Tekla drawing | Tekla help picture | app (Tube end = at the brace end)', ['Measured on the models the emulator built and saved (c07_case.ss, c07_gd30.ss):'] + ['! ' + m for m in lines])

def c01(shots, video=None):
    """C01 / C16: c01_case.ss (R12's C2020 base through the 1042 dialog: anchor rods as parts) and c01_hooky.ss (hook direction Y, Modify)"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; c = next(c for c in D['stConns'] if c['type'] == 'T1042'); kids = [b for b in D['bodies'] if st(b).get('conn') == c['id']]
        by = lambda n: [b for b in kids if st(b).get('name') == n]; bp = by('BASE PLATE')[0]; top = VT(bp)[0][:, 2].max(); bot = VT(bp)[0][:, 2].min()
        r = by('ANCHOR ROD')[0]; rv = VT(r)[0]; ext = np.ptp(rv[:, :2], 0)
        g = by('GROUT')[0]; gv = VT(g)[0]; gz0, gz1 = gv[:, 2].min(), gv[:, 2].max(); gb = np.ptp(gv[np.isclose(gv[:, 2], gz0)][:, :2], 0); gt = np.ptp(gv[np.isclose(gv[:, 2], gz1)][:, :2], 0)
        cp = by('CAST PLATE')[0]; cz = VT(cp)[0][:, 2]
        nz = ', '.join(f"{st(b).get('name').lower()} {VT(b)[0][:, 2].min() - top:.0f}..{VT(b)[0][:, 2].max() - top:.0f}" for b in sorted(by('WASHER')[:1] + by('NUT')[:1], key=lambda b: VT(b)[0][:, 2].min()))
        return (f"{len(by('ANCHOR ROD'))} rods {st(r).get('prof')}: top +{rv[:, 2].max() - top:.1f}, bottom {rv[:, 2].min() - top:.1f} from the plate top, hook {max(ext):.1f} x {min(ext):.1f} in plan",
                f"{nz} above the plate; grout {gz1 - gz0:.0f} thick, bottom {gb[0]:.0f} x {gb[1]:.0f}, top {gt[0]:.0f} x {gt[1]:.0f} (plate {np.ptp(VT(bp)[0][:, 0]):.0f} x {np.ptp(VT(bp)[0][:, 1]):.0f}); cast plate {cz.min() - bot:.0f} .. {cz.max() - bot:.0f} below the plate", ext)
    a1, a2, ea = meas('c01_case.ss'); b1, b2, eb = meas('c01_hooky.ss')
    lines = ['app (c01_case.ss): ' + a1, '   ' + a2, f"after Hook direction = Y + Modify (c01_hooky.ss): hook {eb[0]:.1f} x {eb[1]:.1f} in plan (X x Y)",
             'R12 / Tekla 1501: ROD20 600 overall, +50 above the plate, a 40, b 120, 1.53 kg; washer PD40*10 0..10, nut 10..30; grout PL30 with slopes (margin 30), cast plate PL4 30 below the plate',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c01_case.ss')).split(';')[0] + ' | after hook Y: ' + rule_b(os.path.join(shots, 'c01_hooky.ss')).split(';')[0],
             'R12 rebuild (web v70 and app): row 1 48 -> 720 / 720, row 16 4 -> 24 / 24 at 0.1 mm; app vs R12 744 / 744 parts, 923.41 kg = Tekla 923.41']
    app, meta = shot(shots, 'ortho_front'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'hooked ROD20, washer + nut, grout with slopes, cast plate')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 900).all() and (VT(b)[0].max(0) > t - 900).all()]
    colr = lambda b: (200, 60, 60) if st(b).get('name') == 'Anchor Bolt' else (230, 170, 40) if st(b).get('name') in ('NUT', 'WASHER') else (150, 150, 150) if st(b).get('name') == 'GROUT' else (150, 90, 200) if st(b).get('name') == 'CASTPLATE' else (60, 110, 200) if st(b).get('name') == 'Base Plate' else (60, 150, 80)
    r12 = render(near_, t, dv, dist, colr, W=1100, H=1100)   # cut at the rods' plane, as the app's section view
    pic = Image.open(video).convert('RGB') if video else tekla_page('1001')
    return compose('C01', [('R12 (Tekla IFC), base of C2020, front section', r12), ('Tekla single-part drawing 1501 (package)', tekla_sp('1501')), ('video / Tekla assembly drawing 1001', pic), ('app on the emulator, orthographic front (landscape)', app)],
                   'C01 / C16 Base plate 1042 / 1004: R12 | Tekla drawing | video | app (Anchor rods tab: Base plate with = Anchor rods)', ['Measured on the models the emulator built and saved (c01_case.ss, c01_hooky.ss):'] + ['! ' + m for m in lines])

def c18(shots, video=None):
    """C18: c18_case.ss (R12's lower flight: Stair treads in Tekla mode + a Stair end plate at the landing) and c18_ntr10.ss (10 treads, Modify)"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; tr = [b for b in D['bodies'] if st(b).get('name') == 'TREAD']; br = [b for b in D['bodies'] if st(b).get('name') == 'BRACKET']
        sp = [b for b in D['bodies'] if st(b).get('name') == 'STAIR PLATE']; bo = [b for b in D['bodies'] if st(b).get('kind') == 'bolts']
        t0 = sorted(tr, key=lambda b: VT(b)[0][:, 2].max())[:2]; z = [VT(b)[0][:, 2].max() for b in t0]; y = [VT(b)[0][:, 1].min() for b in t0]
        tb = np.ptp(VT(t0[0])[0], 0); bb = np.ptp(VT(br[0])[0], 0) if br else [0, 0, 0]
        return (f"{len(tr)} treads {st(t0[0]).get('prof')} {st(t0[0]).get('mat')} {tb[0]:.0f} x {tb[1]:.0f} x {tb[2]:.0f}, rise {z[1] - z[0]:.3f}, going {y[1] - y[0]:.2f}; {len(br)} brackets {st(br[0]).get('prof') if br else ''} {bb[1]:.0f} long",
                f"{len(sp)} stair plate(s) {', '.join(st(b).get('prof', '') for b in sp)}; bolts " + ', '.join(sorted({f"M{st(b)['d']:g} {st(b).get('grade')} L{st(b)['L']:g} x {st(b).get('n', len(st(b)['pts']))}" for b in bo})))
    a1, a2 = meas('c18_case.ss'); b1, _ = meas('c18_ntr10.ss')
    lines = ['app (c18_case.ss): ' + a1, '   ' + a2, 'after 10 treads + Modify (c18_ntr10.ss): ' + b1,
             'R12: 12 treads PL10*335.7 Grating 990 x 300 x 40, rise 156.667, going 309.92; L60*6 x 140 brackets, 2 M12 8.8 L35 each; landing plate FLT12*150 320 x 150, 2 x 4 M16 L45 through the post',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c18_case.ss')).split(';')[0] + ' | after 10 treads: ' + rule_b(os.path.join(shots, 'c18_ntr10.ss')).split(';')[0],
             'R13 rebuild (web v70 and app): row 18 81 -> 83 / 83 parts (+ the 2 counter plates FLT12*150 on EB4002, agent C18), 12 / 12 stringer pieces, 148 / 148 stair bolts; treads + brackets 141.22 kg = Tekla; each tread its own assembly (SGR9001 6.1)']
    app, meta = shot(shots, 'ortho_tread'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'U-pan grating tread on L60*6 brackets, 2 M12 each')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 900).all() and (VT(b)[0].max(0) > t - 900).all()]
    colr = lambda b: (150, 150, 150) if st(b).get('name') == 'THREAD' else (230, 170, 40) if st(b).get('name') == 'BRACKET' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200)
    r12 = render(near_, t + np.array([0, -500.0, 0]), dv, dist, colr, W=1100, H=1100)
    def tekla_file(rel):
        with zipfile.ZipFile(PKG) as z:
            n = next(x for x in z.namelist() if x.endswith('/' + rel)); tmp = os.path.join(REPO, 'build', '_c18.pdf'); open(tmp, 'wb').write(z.read(n))
        out = tmp[:-4]; subprocess.run(['pdftoppm', '-png', '-r', '120', '-singlefile', tmp, out], check=True); os.remove(tmp); return Image.open(out + '.png').convert('RGB')
    pic = Image.open(video).convert('RGB') if video else tekla_file('GA Drawings/9 - Stairs View.pdf')
    return compose('C18', [('R12 (Tekla IFC), first tread of the lower flight, section', r12), ('Tekla assembly drawing SGR9001: treads + brackets (package)', tekla_page('SGR9001')), ('Tekla GA 9 - Stairs View (package)', pic), ('app on the emulator, orthographic tread section (landscape)', app)],
                   'C18 Stairs as Tekla: R12 | Tekla drawing | Tekla GA | app (Stair treads: Treads = Tekla; Stair end plate)', ['Measured on the models the emulator built and saved (c18_case.ss, c18_ntr10.ss):'] + ['! ' + m for m in lines])

def c03(shots, video=None):
    """C03: c03_case.ss (R12's apex at R3008 through Apex haunch (106)) and c03_len1500.ss (haunch length 1500, Modify)"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; by = lambda n: [b for b in D['bodies'] if st(b).get('name') == n]
        ep = by('END PLATE'); web = by('APEX HAUNCH WEB'); fl = by('APEX HAUNCH FLANGE'); sf = by('APEX STIFFENER')
        ap = max(VT(b)[0][:, 0].max() for b in ep if VT(b)[0][:, 0].min() < 46280)   # the joint: the left plate's outer face
        w = [b for b in web if VT(b)[0][:, 0].min() < ap][0]; wv = VT(w)[0]; face = wv[:, 0].max(); atp = wv[np.isclose(wv[:, 0], face)][:, 2]
        out = f"haunch {ap - wv[:, 0].min():.1f} horizontal from the apex, {atp.max() - atp.min():.3f} plumb at the plate"
        if sf: s0 = [b for b in sf if VT(b)[0][:, 0].min() < ap][0]; sv = VT(s0)[0]; out += f"; stiffener {np.ptp(sv[:, 0]):.1f} long, {sv[:, 2].max() - sv[np.isclose(sv[:, 0], sv[:, 0].min())][:, 2].min():.2f} high at its far end, {np.ptp(sv[:, 1]):.0f} thick"
        return out, len(sf)
    (a, na), (b, nb) = meas('c03_case.ss'), meas('c03_len1500.ss')
    lines = ['app (c03_case.ss): ' + a, 'after Haunch length 1500 + Modify (c03_len1500.ss): ' + b,
             'R12 / Tekla: haunch 2000 horizontal, 83.373 plumb, flange ends plumb; 3515 FLT8*130 L2029, 3516 FLT10*150 L2016; 2504 Stiff. FLT10*60 length 88.0 (48 pcs)',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c03_case.ss')).split(';')[0] + ' | after 1500: ' + rule_b(os.path.join(shots, 'c03_len1500.ss')).split(';')[0],
             'R12 rebuild (web v70 and app): row 3 48 -> 192 / 192 at 0.1 mm; app vs R12 192 / 192, 1,885.92 kg = Tekla 1,885.92']
    app, meta = shot(shots, 'ortho_apex'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'end plate stiffeners FLT10*60 above the rafter')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 700).all() and (VT(b)[0].max(0) > t - 700).all()]
    colr = lambda b: (230, 170, 40) if st(b).get('name') == 'Stiff.' else (150, 90, 200) if st(b).get('name') == 'End Plate' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200)
    r12 = render(near_, t, dv, dist, colr, W=1100, H=1100)
    pic = Image.open(video).convert('RGB') if video else tekla_page('R3008')
    return compose('C03', [('R12 (Tekla IFC), apex at R3008, section', r12), ('Tekla single-part drawing 2504: Stiff. FLT10*60 (package)', tekla_sp('2504')), ('Tekla assembly drawing R3008 (package)', pic), ('app on the emulator, orthographic apex (landscape)', app)],
                   'C03 Apex haunch as Tekla 106: R12 | Tekla drawing | Tekla drawing | app (Apex haunch (106): Haunch = Tekla, Stiffeners)', ['Measured on the models the emulator built and saved (c03_case.ss, c03_len1500.ss):'] + ['! ' + m for m in lines])

def c17(shots, video=None):
    """C17: c17_case.ss (R12's gable column top EGC2001 under R3002 through Shear plate (146) as a hanger) and c17_v69face.ss (Main part face = v69)"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; tab = [b for b in D['bodies'] if st(b).get('name') == 'SHEAR TAB'][0]; tv = VT(tab)[0]
        bo = [b for b in D['bodies'] if st(b).get('kind') == 'bolts'][0]; zs = sorted({round(p[2], 2) for p in st(bo)['pts']}); ys = sorted({round(p[1], 2) for p in st(bo)['pts']})
        return f"tab y {tv[:, 1].min():.1f}..{tv[:, 1].max():.1f}, z {tv[:, 2].min():.2f}..{tv[:, 2].max():.2f}; bolts M{st(bo)['d']:g} L{st(bo)['L']:g} at y {ys}, z {zs}"
    a, b = meas('c17_case.ss'), meas('c17_v69face.ss')
    lines = ['app (c17_case.ss, Main part face = uphill web face): ' + a, 'after Main part face = v69 + Modify (c17_v69face.ss): ' + b,
             'R12 (PLATE 1094): tab y 15.0..135.0, z 7902.99..8095.26 (top on the sloped underside); bolts M16 L40 at y [45, 105], z [7942.99, 8002.99]',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c17_case.ss')).split(';')[0] + ' | after v69: ' + rule_b(os.path.join(shots, 'c17_v69face.ss')).split(';')[0],
             'R12 rebuild (web v70 and app): row 17 0 -> 16 / 16 at 0.1 mm (+64 bolts); app vs R12 16 / 16, 28.56 kg = Tekla 28.56']
    app, meta = shot(shots, 'ortho_front'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'hanger FLT10*120 under the rafter, 4 M16 L40')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 500).all() and (VT(b)[0].max(0) > t - 500).all()]
    colr = lambda b: (230, 170, 40) if st(b).get('tprof') == 'FLT10*120' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if st(b).get('amark', '').startswith('R') else (60, 150, 80)
    r12 = render(near_, t, dv, dist, colr, W=1100, H=1100)
    pic = Image.open(video).convert('RGB') if video else tekla_page('EG3501')
    return compose('C17', [('R12 (Tekla IFC), gable column top EGC2001 under R3002, front', r12), ('Tekla assembly drawing R3002 (package)', tekla_page('R3002')), ('Tekla assembly drawing EG3501 (package)', pic), ('app on the emulator, orthographic front (landscape)', app)],
                   'C17 Shear plate (146) as a hanger: R12 | Tekla drawing | Tekla drawing | app (Plates: Main part face = uphill web face)', ['Measured on the models the emulator built and saved (c17_case.ss, c17_v69face.ss):'] + ['! ' + m for m in lines])

def x02(shots, video=None):
    """X02: x02_case.ss (R12's eave column C2017 under R3023: 144 with Main part end fitted to the rafter's top face + Column cap plate, e 5.64) and x02_centred.ss"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; cap = [b for b in D['bodies'] if str(st(b).get('name', '')).lower() == 'cap plate'][0]; cv = VT(cap)[0]
        col = [b for b in D['bodies'] if st(b).get('name') == 'COLUMN'][0]; V = VT(col)[0]; x0, x1 = V[:, 0].min(), V[:, 0].max()
        zn, zf = V[V[:, 0] < x0 + 0.5][:, 2].max(), V[V[:, 0] > x1 - 0.5][:, 2].max()
        return f"column top z {zn:.2f} (x {x0:.1f}) .. {zf:.2f} (x {x1:.1f}); cap {st(cap).get('prof')} x {cv[:, 0].min():.1f}..{cv[:, 0].max():.1f}, z {cv[:, 2].min():.1f}..{cv[:, 2].max():.1f}"
    a, b = meas('x02_case.ss'), meas('x02_centred.ss')
    lines = ['app (x02_case.ss, 144 Main part end = fitted to the secondary\'s top face; cap e 5.64): ' + a, 'after the cap\'s far end emptied (centred) + Modify (x02_centred.ss): ' + b,
             'R12: column C2017 top z 7547.7 (x 52678.0) .. 7475.0 (x 52998.0); Cap Plate FLT8*150 (1990) x 52680.4..52994.3, z 7476.2..7555.0',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'x02_case.ss')).split(';')[0] + ' | centred: ' + rule_b(os.path.join(shots, 'x02_centred.ss')).split(';')[0],
             'R12 rebuild (web v70 and app): cap plates 0 -> 30 / 30 at 0.1 mm; 12 eave columns + 24 monitor posts fitted to the rafter top; columns -0.21 kg, posts +0.19 kg vs Tekla']
    app, meta = shot(shots, 'ortho_front'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'column top along the rafter top, cap FLT8*150 on it')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 700).all() and (VT(b)[0].max(0) > t - 700).all()]
    colr = lambda b: (230, 170, 40) if st(b).get('name') == 'Cap Plate' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 110, 200) if str(st(b).get('amark', '')).startswith('R') else (60, 150, 80)
    r12 = render(near_, t, dv, dist, colr, W=1100, H=1100)
    pic = Image.open(video).convert('RGB') if video else tekla_page('A2')
    return compose('X02', [('R12 (Tekla IFC), eave column C2017 under R3023, front', r12), ('Tekla assembly drawing C2017 (package)', tekla_page('C2017')), ('Tekla assembly drawing A2: the cap plate (package)', pic), ('app on the emulator, orthographic front (landscape)', app)],
                   'X02 Column tops: R12 | Tekla drawing | Tekla drawing | app (144: Main part end fitted; Column cap plate)', ['Measured on the models the emulator built and saved (x02_case.ss, x02_centred.ss):'] + ['! ' + m for m in lines])

def x01(app_ss):
    """X01: R12 rafter R3011 (frame y 11215) apex end vs the app's rebuild (R12_app.ss): the three plates and their ends; R3011 assembly drawing"""
    st = lambda b: b.get('st') or {}
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R12.ss')))['doc']; A = json.load(gzip.open(app_ss))['doc']
    t = np.array([33150.0, 11015.0, 8880.0]); dv = [0.0, -1.0, 0.0]; dist = 420.0   # target in front of the frame: nothing is cut
    pick = lambda D: [b for b in D['bodies'] if b.get('shape') and (VT(b)[0].min(0) < t + [600, 900, 600]).all() and (VT(b)[0].max(0) > t - [600, -100, 600]).all()]
    colr = lambda b: (230, 170, 40) if st(b).get('name') in ('Top flange', 'Bottom flange') else (60, 110, 200) if st(b).get('name') in ('Web', 'RAFTER') else (90, 90, 90) if st(b).get('kind') == 'bolts' else (150, 150, 150)
    r12 = render(pick(R), t, dv, dist, colr, W=1100, H=1100); app = render(pick(A), t, dv, dist, colr, W=1100, H=1100)
    label(r12, (30, 30), 'R12: web + flanges, plumb end at the plate face'); label(app, (30, 30), 'app: the rafter fitted to the plate face')
    c = json.load(open(os.path.join(REPO, 'tests', 'steel', 'golden', 'r12', 'compare_v69.json'))); bu = [m for m in c['members'] if m['kind'] == 'builtup']
    import collections; g = collections.defaultdict(lambda: [0, 0.0, 0.0])
    for m in bu: x = g[m['group']]; x[0] += 1; x[1] += m['kgR10']; x[2] += m['kgV69']
    lines = ['R12 rebuild (web v70 = app): built-up members ' + str(sum(1 for m in bu if m['status'] == 'MATCHED')) + ' / ' + str(len(bu)) + ' match at 0.1 mm (before X01: 102 / 198)',
             'weights by group, Tekla -> app: ' + '; '.join(f"{k} {v[0]}: {v[1]:.1f} -> {v[2]:.1f}" for k, v in sorted(g.items())),
             f"built-ups vs Tekla: +257.0 kg (v69: catalog kg/m x length) -> {sum(v[2] - v[1] for v in g.values()):+.1f} kg (three plates, each its solid without bolt holes)",
             'R3011 plates, Tekla / app: Web FLT8*200 83.05 / 83.05, Top flange FLT10*150 77.86 / 77.86, Bottom flange FLT10*150 77.86 / 77.86 kg']
    return compose('X01', [('R12 (Tekla IFC), rafter R3011 at the apex, front', r12), ('Tekla assembly drawing R3011 (package)', tekla_page('R3011')), ('app rebuild of R12 (R12_app.ss), same view', app)],
                   'X01 Built-ups as three plates with end cuts: R12 | Tekla drawing | app', ['Measured on R12 and the rebuilds:'] + ['! ' + m for m in lines])

def c08(shots, video=None):
    """C08: c08_case.ss (R13's tie rod TR8002 through purlins PU8008 / PU8009, Sag rod at purlin with Nuts / Washers off) and c08_nuts.ss (on)"""
    st = lambda b: b.get('st') or {}
    def meas(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; n = sum(1 for b in D['bodies'] if st(b).get('name') in ('NUT', 'WASHER'))
        rod = [b for b in D['bodies'] if st(b).get('prof') == 'ROD12'][0]; pur = [b for b in D['bodies'] if st(b).get('name') == 'Purlin']
        return f"{n} nut / washer parts; rod {st(rod).get('prof')}; purlin holes: " + ', '.join(str(len(VT(p)[0])) + ' vertices' for p in pur)
    a, b = meas('c08_case.ss'), meas('c08_nuts.ss')
    lines = ['app (c08_case.ss, Nuts / Washers off): ' + a, 'after Nuts / Washers on + Modify (c08_nuts.ss): ' + b,
             'R13: 140 tie rods ROD12 ("Tie Rod THREAD100MM"), no connection, bolt, nut or washer on them; the purlins drilled where the rods pass (220 / 220 purlins match)',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c08_case.ss')).split(';')[0] + ' | nuts on: ' + rule_b(os.path.join(shots, 'c08_nuts.ss')).split(';')[0],
             'R13 rebuild (web v70 and app): 1,120 v69 nut / washer parts Tekla does not have -> 0; -22.40 kg (64,025.41 -> 64,003.01 web, before C10 / C13)']
    app, meta = shot(shots, 'ortho_purlin'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'rod through the purlin web, no nut / washer (Tekla)')
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R13.ss')))['doc']; RB = [b for b in R['bodies'] if b.get('shape')]
    near_ = [b for b in RB if (VT(b)[0].min(0) < t + 400).all() and (VT(b)[0].max(0) > t - 400).all()]
    colr = lambda b: (230, 170, 40) if st(b).get('prof') == 'ROD12' else (60, 110, 200)
    r12 = render(near_, t, dv, dist, colr, W=1100, H=1100)
    pic = Image.open(video).convert('RGB') if video else tekla_page('PU8009')
    return compose('C08', [('R13 (Tekla IFC), rod TR8002 at purlin PU8008, along the purlin', r12), ('Tekla assembly drawing PU8008 (package)', tekla_page('PU8008')), ('Tekla assembly drawing PU8009 (package)', pic), ('app on the emulator, orthographic, along the purlin (landscape)', app)],
                   'C08 Sag rod at purlin: R13 | Tekla drawing | Tekla drawing | app (Parts: Nuts / Washers off)', ['Measured on the models the emulator built and saved (c08_case.ss, c08_nuts.ss):'] + ['! ' + m for m in lines])

def c06(shots, video=None):
    """C06 on R13 (agent TUBES): R13's gable node 3425 (column C 39693 / 75, strut ST5007 0.51 deg out of the wall, VL6014) with Gusset plane at a node = Tekla;
    c06_case.ss, then the strut's Picture 5 = 30 + Modify (c06_gd30.ss)"""
    st = lambda b: b.get('st') or {}
    def outline(v):
        c0 = v.mean(0); w_, vv = np.linalg.eigh((v - c0).T @ (v - c0)); n_ = vv[:, 0]; best = None
        for a_ in np.radians(np.arange(0, 180, 0.01)):
            x_ = np.cos(a_) * vv[:, 1] + np.sin(a_) * vv[:, 2]; y_ = np.cross(n_, x_); e_ = (np.ptp((v - c0) @ x_), np.ptp((v - c0) @ y_))
            if best is None or e_[0] * e_[1] < best[0] * best[1]: best = e_
        return sorted(np.round(best, 2), reverse=True), n_
    def gus(f):
        D = json.load(gzip.open(os.path.join(shots, f)))['doc']; g = next(b for b in D['bodies'] if st(b).get('name') == 'GUSSET PLATE'); return VT(g)[0]
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R13.ss')))['doc']; RB = {b['id']: b for b in R['bodies'] if b.get('shape')}
    ga, na = outline(gus('c06_case.ss')); gb, _ = outline(gus('c06_gd30.ss')); gr, nr = outline(VT(RB[3425])[0])
    ang = math.degrees(math.acos(min(1.0, abs(float(np.dot(na, nr))))))
    lines = [f'app (c06_case.ss): gusset {ga[0]} x {ga[1]} x 12; R13 gusset 3425 (mark 6509, PL12*223.1): {gr[0]} x {gr[1]}; the two planes {ang:.3f} deg apart (square to the strut ST5007)',
             f'after the strut\'s Picture 5 = 30 + Modify (c06_gd30.ss): gusset {gb[0]} x {gb[1]} x 12',
             'rule B on the emulator models: ' + rule_b(os.path.join(shots, 'c06_case.ss')).split(';')[0] + ' | after 5 = 30: ' + rule_b(os.path.join(shots, 'c06_gd30.ss')).split(';')[0],
             'R13 rebuild (web v70 and app, 0.1 mm): row 5 tube ends 1,239 -> 1,294 / 1,294; row 6 gussets 233 -> 244 / 250 (6 left at 0.126 mm: strut-first nodes, open); row 7 crossings 100 -> 118 / 118',
             'Tekla rules measured on R13 (PARITY.md C05 / C06 / C07): gusset plane square to the strut; plates turned to the gusset; plates\' plane through the first brace\'s middle; edge at the least end-plate gap 20']
    app, meta = shot(shots, 'ortho_wall'); t = np.array([float(x) for x in meta[4:7]]); dv = [float(x) for x in meta[7:10]]; dist = float(meta[10])
    label(app, (40, 140), 'gusset square to the strut, plates turned to it')
    near_ = [b for b in RB.values() if (VT(b)[0].min(0) < t + 1300).all() and (VT(b)[0].max(0) > t - 1300).all()]
    colr = lambda b: (150, 90, 200) if str(st(b).get('name', '')).strip() == 'Gusset Plate' else (230, 170, 40) if str(st(b).get('name', '')).strip() == 'Connection Plate' else (90, 90, 90) if st(b).get('kind') == 'bolts' else (60, 150, 80)
    r13 = render(near_, t, dv, dist, colr, W=1100, H=1100)
    pic = Image.open(video).convert('RGB') if video else shot(shots, 'r13_3d')[0]
    return compose('C06', [('R13 (Tekla IFC v3), gable node 3425 (gusset 6509), wall view', r13), ('Tekla assembly drawing 11 (Package_2): gusset 6509', tekla_page2('11')), ('app on the emulator, 3D', pic), ('app on the emulator, orthographic wall view (landscape)', app)],
                   'C06 on R13 Tube gusset (20) at the gable nodes: R13 | Tekla drawing | app 3D | app (Gusset tab: Gusset plane at a node = Tekla)', ['Measured on the models the emulator built and saved (c06_case.ss, c06_gd30.ss):'] + ['! ' + m for m in lines])

def c19_match(ss):
    """C19: every R13 stanchion against the model's stanchion on the same line (0.1 mm): top square at R13's top, foot on R13's foot plane"""
    R = json.load(gzip.open(os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R13.ss')))['doc']; M = json.load(gzip.open(ss))['doc']
    isS = lambda b: str((b.get('st') or {}).get('name', '')).upper() == 'STANCHION' and b.get('shape')
    ms = [b for b in M['bodies'] if isS(b)]; ok = 0; n = 0; bad = []
    for r in [b for b in R['bodies'] if isS(b)]:
        n += 1; RV = VT(r)[0]; c = (RV.min(0) + RV.max(0)) / 2
        m = next((b for b in ms if np.abs((VT(b)[0].min(0) + VT(b)[0].max(0)) / 2 - c)[:2].max() < 0.1 and abs(VT(b)[0][:, 2].max() - RV[:, 2].max()) < 0.1), None)
        if m is None: bad.append(r['id']); continue
        V = VT(m)[0]; mid = (RV[:, 2].max() + RV[:, 2].min()) / 2; f = RV[RV[:, 2] < mid]
        A = np.c_[np.ones(len(f)), f[:, 0], f[:, 1]]; co = np.linalg.lstsq(A, f[:, 2], rcond=None)[0]; g = V[V[:, 2] < mid]
        res = np.abs(g[:, 2] - np.c_[np.ones(len(g)), g[:, 0], g[:, 1]] @ co).max(); top = np.ptp(V[V[:, 2] > mid][:, 2])
        if res <= 0.1 and top <= 0.1 and abs(V[:, 2].min() - RV[:, 2].min()) <= 0.1: ok += 1
        else: bad.append(r['id'])
    return ok, n, bad

def c19(before, after, shots=None):
    """C19 railing welds: one stair (R13 lower flight, left railing SR9002 / HR9002) in R13 | the model before | after, side / post detail /
    front / 3D (orthographic renders of the saved .ss: before = main's R13_app.ss, after = this branch's); optional emulator stills (shots dir)
    -> docs/steel/parity/C19_before.png, docs/steel/parity/C19.png"""
    st = lambda b: b.get('st') or {}
    def nm(b): return str(st(b).get('name', '')).strip().upper()
    colr = lambda b: {'STRINGER': (60, 110, 200), 'STANCHION': (235, 150, 30), 'HAND RAIL': (60, 170, 90), 'HANDRAIL': (60, 170, 90), 'RAILING': (160, 90, 200), 'KNEE RAIL': (160, 90, 200)}.get(nm(b), (120, 120, 120))
    box = (np.array([500.0, 8200.0, -50.0]), np.array([640.0, 12100.0, 3100.0]))
    def pick(path):
        D = json.load(gzip.open(path))['doc']
        return [b for b in D['bodies'] if b.get('shape') and nm(b) in ('STRINGER', 'STANCHION', 'HAND RAIL', 'HANDRAIL', 'RAILING', 'KNEE RAIL') and (VT(b)[0].max(0) > box[0]).all() and (VT(b)[0].min(0) < box[1]).all()]
    d3 = np.array([-0.9, -1.1, 0.7]); d3 /= np.linalg.norm(d3)   # 3D: the target moved toward the camera (an orthographic view), so nothing is cut away
    views = [('side, the flight (section at the posts\' axis, x)', np.array([565.5, 10070.0, 1600.0]), (-1, 0, 0), 2300.0),
             ('front, along the flight (y)', np.array([565.5, 10070.0 - 6000.0, 1650.0]), (0, -1, 0), 1500.0),
             ('foot of post R13 808 (section): cut on the stringer top', np.array([565.5, 10435.0, 1300.0]), (-1, 0, 0), 170.0),
             ('top of post R13 808 (section): square at the rail axis', np.array([565.5, 10435.0, 2298.0]), (-1, 0, 0), 170.0),
             ('3D', np.array([565.5, 10070.0, 1600.0]) + d3 * 6000, tuple(d3), 2300.0)]
    def row(path):
        bs = pick(path); return [render(bs, t, d, dist, colr, W=760, H=1100) for _, t, d, dist in views]
    R13 = os.path.join(REPO, 'tests', 'steel', 'models', 'Frame_28x53m_R13.ss'); r13 = row(R13)
    def rb(path):
        r = subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'golden', 'geom_checks.py'), path], capture_output=True, text=True).stdout.splitlines()
        g = lambda k: sum(int(l.split()[0]) for l in r[1:] if k in l)
        return f"rule B (whole model): Stanchion / STRINGER {g('Stanchion CHS48*3 / STRINGER')}, Hand Rail / Stanchion {g('Hand Rail CHS48*3 / Stanchion')} (R13: 0 and 26), RAILING / Stanchion {g('RAILING PD50*5 / Stanchion')} (R13: 26)"
    out = []
    for tag, path in (('before', before), ('after', after)):
        ok, n, bad = c19_match(path); mo = row(path)
        W = 760; H = 1100; img = Image.new('RGB', (30 + len(views) * (W + 30), 100 + 2 * (H + 60) + 200), 'white'); d = ImageDraw.Draw(img)
        d.text((30, 16), f"C19 Railing welds ({tag}): R13 (Tekla IFC, top row) | the app's R13 rebuild {tag} C19 (bottom row), one stair: SR9002 / HR9002", font=FB, fill=(0, 0, 0))
        for i, (t, *_ ) in enumerate(views):
            x = 30 + i * (W + 30)
            for j, (lbl, im) in enumerate((('R13: ' + t, r13[i]), (f'app {tag}: ' + t, mo[i]))):
                y = 100 + j * (H + 60); img.paste(im, (x, y + 30)); d.rectangle((x, y + 30, x + W - 1, y + 30 + H - 1), outline=(160, 160, 160)); d.text((x, y), lbl, font=F, fill=(40, 40, 40))
        y = 100 + 2 * (H + 60) + 10
        for ln in [f"stanchions matching R13 (0.1 mm: top square at R13's top, foot on R13's foot plane, lowest foot point): {ok} / {n}", rb(path),
                   'R13: each stanchion welded to the stringer it stands on (a 2), foot cut on the stringer top flange, top square at the hand rail axis (1000 above the foot centre)']:
            d.text((30, y), ln, font=FB if ln.startswith('stanch') else F, fill=(190, 0, 0) if ln.startswith('stanch') else (0, 0, 0)); y += 44
        p = os.path.join(REPO, 'docs', 'steel', 'parity', 'C19_before.png' if tag == 'before' else 'C19.png'); img.save(p); print(p, img.size, ok, n); out.append(p)
    if shots:   # the emulator's stills beside R13: before (v69 railing) / after (Tekla railing)
        ims = [shot(shots, k)[0] for k in ('ortho_side_v69', 'ortho_side_tekla', 'ortho_foot_tekla', 'ortho_top_tekla')]
        compose('C19_emulator', [('R13 side', r13[0]), ('app, Railing (S77) v69', ims[0]), ('app, Railing (S77) Tekla', ims[1]), ('app Tekla: foot', ims[2]), ('app Tekla: top', ims[3])],
                'C19 Railing (S77) on the emulator: v69 -> Tekla (R13 values), orthographic stills', ['emulator models: c19_v69.ss, c19_tekla.ss'])
    return out

def t144(which, shots, video=None):
    """T144 two-video test (PARITY.md "T144 · End plate (144): the two-video test"): the video's frame | the app on the emulator (3D and
    orthographic), with the parts measured on the model the emulator built and saved (t144_v1.ss / t144_v2.ss)."""
    st = lambda b: b.get('st') or {}
    f = os.path.join(shots, f't144_{which}.ss'); D = json.load(gzip.open(f))['doc']
    def sz(b):   # the plate's own extents (principal axes)
        v = VT(b)[0]; c0 = v.mean(0); _, vv = np.linalg.eigh((v - c0).T @ (v - c0)); return sorted(np.round([np.ptp((v - c0) @ vv[:, i]) for i in range(3)], 1))
    parts = {}
    for b in D['bodies']:
        if st(b).get('kind') == 'conn': parts.setdefault(st(b).get('name'), []).append(' x '.join(f'{x:g}' for x in sz(b)))
    bo = [b for b in D['bodies'] if st(b).get('kind') == 'bolts']
    zs = sorted({round(p[2], 1) for b in bo for p in st(b)['pts']}, reverse=True); ys = sorted({round(p[1], 1) for b in bo for p in st(b)['pts']})
    lines = [f'{k}: ' + ', '.join(f'{v} ({n})' for v, n in sorted(((v, vs.count(v)) for v in set(vs)))) for k, vs in sorted(parts.items())]
    lines += [f"bolts: {', '.join(f'M{st(b)["d"]:g} L{st(b)["L"]:g} x {st(b).get("n")}' for b in bo)}; rows z {zs}; across y {ys}",
              'rule B on the emulator model: ' + rule_b(f).split(';')[0]]
    app3, _ = shot(shots, f'{which}_3d'); end, meta = shot(shots, 'ortho_end'); front, _ = shot(shots, 'ortho_front')
    label(end, (40, 140), 'end plate from the beam side')
    vid = Image.open(video).convert('RGB'); vid = vid.resize((vid.width * 2, vid.height * 2))
    src = {'v1': 'VLQiysAuEr4 (Mohamed Magdi) 24:50: the Bolts tab and the joint', 'v2': 'IBVnHuj1F-s (Civilianoo): the Stiffeners tab, chamfered stiffener'}[which]
    return compose(f't144_{which}', [(f'video {src}', vid), ('app on the emulator, 3D', app3), ('app, orthographic front', front), ('app, orthographic end', end)],
                   f'T144 End plate (144), video {which[1]}: video | app (built through the dialog with the video\'s values)', [f'Measured on t144_{which}.ss (the model the emulator built and saved):'] + ['! ' + m for m in lines])

def twovideo(code, which, shots, video, src):
    """Group 1 two-video composer for the End plate family (first used by T142; PARITY.md "T142 · Two sided end plate (142)"): the video's
    frame | the app on the emulator (3D, orthographic front and end), with every part measured on the model the emulator built and saved
    (<code>_<which>.ss): plate sizes on their own axes, bolt sizes / lengths / rows, rule B on that model."""
    st = lambda b: b.get('st') or {}; c = code.lower()
    f = os.path.join(shots, f'{c}_{which}.ss'); D = json.load(gzip.open(f))['doc']
    def sz(b):
        v = VT(b)[0]; c0 = v.mean(0); _, vv = np.linalg.eigh((v - c0).T @ (v - c0)); return sorted(np.round([np.ptp((v - c0) @ vv[:, i]) for i in range(3)], 1))
    parts = {}
    for b in D['bodies']:
        if st(b).get('kind') == 'conn': parts.setdefault(st(b).get('name'), []).append(' x '.join(f'{x:g}' for x in sz(b)))
    bo = [b for b in D['bodies'] if st(b).get('kind') == 'bolts']
    zs = sorted({round(p[2], 1) for b in bo for p in st(b)['pts']}, reverse=True); ys = sorted({round(p[1], 1) for b in bo for p in st(b)['pts']})
    lines = [f'{k}: ' + ', '.join(f'{v} ({n})' for v, n in sorted(((v, vs.count(v)) for v in set(vs)))) for k, vs in sorted(parts.items())]
    lines += [f"bolts: {', '.join(f'M{st(b)["d"]:g} L{st(b)["L"]:g} x {st(b).get("n")}' for b in bo)}; rows z {zs}; across y {ys}",
              'rule B on the emulator model: ' + rule_b(f).split(';')[0]]
    app3, _ = shot(shots, f'{which}_3d'); end, _ = shot(shots, f'ortho_end_{which}'); front, _ = shot(shots, f'ortho_front_{which}')
    two = code in ('T142', 'T115', 'T24', 'T34', 'T112')   # two-sided End plates: both end plates on one bolt group
    tee = code in ('T32', 'T32t')   # Welded tee (32): a tee, not an end plate (T32t: the same component from the Shear tabs catalog)
    stub = code == 'T119'   # Stub connection (119): a welded stub and two end plates
    dbl = code == 'T50'   # Double plate (50): column top, two rafters
    cp14 = code == 'T14'   # Column - 2 beams (14): end plates back to back, cap plates on the column top
    seat2 = code == 'T2'   # Seating cap plate (2): lower / upper cap plates bolted together
    bcp27 = code == 'T27'   # Bolted cap plate (27): one base plate under two beams
    epd = code == 'T1002'   # End plate detail (1002): one plate inside the member end
    cap = code == 'Tcap'   # Cap plate detail: one plate on the member end
    ca141 = code in ('T141', 'T143')   # Clip angle (141): two angles, Tekla's profiles / orientation
    seat30 = code == 'T30'   # Seating (30): crossing beams, bolts through both flanges, stiffeners in the beams
    seat39 = code == 'T39'   # Seating (39): the end plate on the column head under the beam, stiffeners in the column flange planes
    seat60 = code == 'T60'   # Seat type 5 (60): the seat angle on the main beam top flange under the secondary web
    knee40 = code in ('T40', 'T102')   # Haunch (40): the end plate on the column flange, the haunch under the rafter, column stiffeners
    crank41 = code == 'T41'   # Cranked beam (41): both members cut on the knee plane, two end plates bolted, plated haunches
    cap37 = code == 'T37'   # Seating cap (37): the cap on the column head, the end plate on the beam end, stiffeners
    sh146 = code in ('T146', 'T35', 'T129', 'T184', 'T187', 'T147', 'T186', 'T103')   # Shear plate simple (146): the R13 fix, two-video check; Shear Pl Simple (35): the skewed tab
    label(end, (40, 140), 'end: the forked plate in the rod plane beside the gusset, M16 through both' if code == 'T7t' else 'end: the plan gusset between the upper and lower clip angles, the angle brace lapped under it' if code == 'T60w' else 'end: the gusset between the clip angle pairs, the tube slotted on it' if code == 'T59' else 'end: the angle leg lapped on the gusset 12 in the corner, M20 through both' if code == 'T57' else 'end: the main diagonal and both halves lapped on the gusset 16, M20 through each' if code == 'T169' else 'end: the tee web on the tube axis lapped on the gusset 10, M20 through both' if code == 'T105' else 'end: the gusset 12 on the flange, the channel web lapped on it, M20 through both' if code == 'T11' else 'end: the second angle nested in the first (moved by 16), bolts through both legs' if code == 'T176' else 'across the beams: the angle pairs either side of the webs, L100*100*13' if code == 'T152' else 'across the faces: two gussets 12 on each face, splice plates 6 either side, M20' if code == 'T137' else 'along the rod: the turnbuckle 300 x D50, opening 120 x 30' if code == 'T126' else 'along the column: moose plates 10 x 180 (coped) and tab plates 10 x 180, 80 between the pairs, 2 M16 at 70' if code == 'T125' else 'along the pipes: the round base plate 10, 3 stiffeners (5 / 10), 3 M20 on the 300 bolt circle' if code == 'T124' else 'across the beams: flange plates 10 outside and inside the flanges, web plates 10 both sides' if code == 'T77' else 'across the column: web plates 15 x 280 both sides, flange plates 15 x 150 outside' if code == 'T42' else 'along the beams: the tab plate on the right of the webs (12 x 240 x 120), 2 x 2 M16' if code == 'T33t' else 'along the beams: the two end plates back to back (8 x 200 x 220), 3 x 2 M12' if code == 'T14j' else 'along the tubes: the end plate, the connection plate through it, the splice plates over / under it' if code == 'T6' else 'along the beam: the flange plates over / under the beam, the deck fill under the top plate, the column stiffeners level with the plates' if code == 'T134' else 'across the apex: the two end plates back to back, 5 rows x 2 M20 from 70 under the plate top' if code == 'T106' else 'along the rafter: the end plate 100 above / under on the column flange, 3 + 2 rows M16, the compression stiffener' if code == 'T102' else 'along the rafter: the two knee plates on the bisector, 4 rows x 2 M16 between the flanges' if crank41 else 'along the rafter: the end plate on the column flange, 2 + 2 bolt rows, the stiffeners across the column' if knee40 else 'along the main beam: the seat angle across the secondary web, 2 bolts down into the flange' if seat60 else 'along the main beam: the upper beam on it, its stiffeners' if seat30 else 'across the beam: the end plate on the column head, 2 bolt lines through the flange' if seat39 else 'across the beam: the end plate on the column flange, 2 bolt lines' if cap37 else 'end plate 1 from the beam side' if two else 'the tee from the beam side' if tee else 'end plate 2 from the beam side' if stub else 'the end plates across the rafters' if dbl else 'end plate 1 from the beam side, cap plates below' if cp14 else 'across the beam: lower and upper cap plates, bolts outside the flange' if seat2 else 'across the beams: base plate on the column, bolts through the flange' if bcp27 else 'onto the end plate: inside the flange edges' if epd else 'onto the cap plate: 15 beyond the section' if cap else 'the shear tab from the beam side' if sh146 else 'the clip angles from the beam side' if ca141 else 'end plate from the beam side')
    label(front, (40, 140), 'side: the gusset welded to the flange, the Part 1 plate on the D20 rod, 2 M16 at 50' if code == 'T7t' else 'plan: clip angles to the main and the secondary beam, 2 M20 each, 2 x 2 M20 in the brace' if code == 'T60w' else 'side: clip angles to the column and the beam, 2 M12 each, the hollow brace slot welded' if code == 'T59' else 'side: the gusset in the corner of the column and the base, 2 M20 along the leg, the brace 10 clear' if code == 'T57' else 'side: one gusset 450 x 450 with cut corners where the diagonals cross, 2 M20 on each arm' if code == 'T169' else 'side: the tee flange closing the tube, 2 x 2 M20 (60 across, 100 along, edges 40)' if code == 'T105' else 'side: the gusset welded to the column flange, 2 x 3 M20 (50 across, 100 along, edges 45)' if code == 'T11' else 'side: the 7" overlap, 2 x 2 M12 at 3" in the vertical leg' if code == 'T176' else 'side: 50 between the angles, 5 M16 at 60 through each web and across the gap' if code == 'T152' else 'side: the gussets split 10 at the joint, 3 bolts each side of the gap' if code == 'T137' else 'side: the rods cut back 100 apart, thread zones 100' if code == 'T126' else 'side: the moose plate 250 below the bolt origin, the cope, the D30 lifting hole, the tab plate on the upper column' if code == 'T125' else 'side: the base plates back to back, the pipes through them, the stiffeners on both pipes' if code == 'T124' else 'side: gap 5, 50 / 3 x 85 / 50 each part, web 3 rows at 85' if code == 'T77' else 'side: gap 20, web plates 300 / 300, web bolts 2 + 3 at 100, flange plates 800 with 2 at 300 each side' if code == 'T42' else 'side: 100 on the main part, 45 / 60 / 35 along, 25 / 70 / 25 up' if code == 'T33t' else 'side: the end plates from 50 under the top, one bolt group through both' if code == 'T14j' else 'side: the end plates, the connection plates 150 into the tube slots, splice plates 10 with 2 x 4 M20 each side' if code == 'T6' else 'side: the shear tab (3 M20), the flange plates with 3 x 2 M20 each, the Top / Bottom stiffeners in the column' if code == 'T134' else 'side: the apex, the plates from above the rafters to under the haunches (cut from IPE300), 900 horizontal / 250 plumb' if code == 'T106' else 'side: the haunch under the rafter, the column running on, the compression stiffener at the haunch flange' if code == 'T102' else 'side: the knee plane, the haunches 500 x 250 on the rafter and the column (web + flange plates 10)' if crank41 else 'side: the haunch (IPE200 cut) under the rafter, end plate 50 above / under, stiffeners, beam stiffener at the tip' if knee40 else 'along the secondary: the seat on the main flange, vertical leg past the tip, the secondary cut back' if seat60 else 'along the upper beam: the main beam under it, 2 x 2 bolts through both flanges' if seat30 else 'along the beam: end plate on the column head, 3 bolts, stiffeners over both column flanges' if seat39 else 'along the beam: cap on the column head (5 bolts), end plate down the column, stiffeners' if cap37 else 'along the frame line: both end plates, one bolt group' if two else 'along the frame line: tee flange on the main part, stem bolted to the web' if tee else 'along the frame line: stub plates, end plates 1 and 2, bolts' if stub else 'along the rafters: column end plates, beam end plates back to back, bolts' if dbl else 'along the beams: end plates back to back, cap plates on the slopes, column chamfered twice' if cp14 else 'along the beam: lower cap plate on the column, upper cap plate under the beam, bolted' if seat2 else 'along the beams: one base plate under both beam ends, bolt grid' if bcp27 else 'the column base: the plate inside the original length' if epd else 'the column top: the cap plate on the end' if cap else 'along the beam: the tab on the main part, bolts' if sh146 else 'along the beam: clip angle on the column face, bolts both legs' if ca141 else 'along the frame line: end plate, bolts, main part')
    vid = Image.open(video).convert('RGB'); vid = vid.resize((vid.width * 2, vid.height * 2))
    return compose(f'{c}_{which}', [(f'video {src}', vid), ('app on the emulator, 3D', app3), ('app, orthographic front', front), ('app, orthographic end', end)],
                   f'{code} two-video test, video {which[1]}: video | app (built through the dialog with the video\'s values)', [f'Measured on {c}_{which}.ss (the model the emulator built and saved):'] + ['! ' + m for m in lines])
T142_SRC = {'v1': '_Au1wpEDNzw (Bangladesh Civil Engineering) ~09:1x: the HEB300 / IPE300 members, catalog "Two sided end plate (142)" (YouTube still; no frame of the finished joint)',
            'v2': 'J2OINltOa4I (Gani sk) ~04:19: the finished 142 on the column web (YouTube still)'}

if __name__ == '__main__':
    os.makedirs(os.path.join(REPO, 'build'), exist_ok=True)
    {'C04': c04, 'C14': c14, 'C02': c02, 'C09': c09, 'C13': c13, 'C20': c20, 'C05': c05, 'C06': c06, 'C07': c07, 'C01': c01, 'C18': c18, 'C03': c03, 'C17': c17, 'X01': x01, 'X02': x02, 'C08': c08, 'C19': c19, 'T144_V1': lambda *a: t144('v1', *a), 'T144_V2': lambda *a: t144('v2', *a), 'T29_V1': lambda sh, v: twovideo('T29', 'v1', sh, v, '-rjRW7J65oA (Mohamed Magdi) 08:50, HD frame: the Bolts tab and the joint'), 'T29_V2': lambda sh, v: twovideo('T29', 'v2', sh, v, 'G7ILRDoE0GU (YounghoSsam) 04:03, HD frame: the presenter\'s detail drawing (120 x 230, 6 x M16)'), 'T101_V1': lambda sh, v: twovideo('T101', 'v1', sh, v, 'GhD-Ba6Mr2s (Dizar Smart) still: the frame the 101 joints are made in (YouTube still; no frame of the Bolts tab)'), 'T32_V1': lambda sh, v: twovideo('T32', 'v1', sh, v, 'YQsLNA3kXNM (Tritio Darma) 06:20, owner frame: the finished welded tee'), 'T32_V2': lambda sh, v: twovideo('T32', 'v2', sh, v, 'Jel5ROnXVHs (Gani sk) ~05:12, owner frame: the finished WT4X9 tee'), 'T142_V1': lambda sh, v: twovideo('T142', 'v1', sh, v, T142_SRC['v1']), 'T142_V2': lambda sh, v: twovideo('T142', 'v2', sh, v, T142_SRC['v2']), 'T146_V1': lambda sh, v: twovideo('T146', 'v1', sh, v, 'LYAoWG4MWF4 (Mohamed Magdi) 05:00, Scrape.do frame: the 150 x 150 tab, 2 x 2 bolts, Plates tab'), 'T146_V2': lambda sh, v: twovideo('T146', 'v2', sh, v, 'MrhM4X9opLo (FACE EDUCATION) 19:00, Scrape.do frame: 4 x 3 bolts on the column flange, Bolts tab'), 'TCAP_V1': lambda sh, v: twovideo('Tcap', 'v1', sh, v, 'PCsGOmzmrhU (Structural Arena) 06:30, Scrape.do frame: the cap plate on the I column, Parts t 8'), 'T1002_V1': lambda sh, v: twovideo('T1002', 'v1', sh, v, 'YHynbqogKD4 (Tritio Darma) 04:00, Scrape.do frame: the drawing, the 5000 column 4988 long with the 12 end plate; one video + Tekla\'s help page'), 'T27_V1': lambda sh, v: twovideo('T27', 'v1', sh, v, 'sgBzqi2n2Yg (Gani sk) 06:10, Apify HD frame: the base plate under the two beam ends, 2 x 4 bolts; one video + Tekla\'s help page'), 'T2_V1': lambda sh, v: twovideo('T2', 'v1', sh, v, 'JIeF2Tmq_r4 (Focus Tekla & Revit) 05:00, Apify HD frame: the presenter\'s PDF cap plate detail beside the Seating cap plate (2) Bolts tab'), 'T2_V2': lambda sh, v: twovideo('T2', 'v2', sh, v, 'osCPGIaVb_Y (DECODE BD) 09:10, Apify HD frame: the rafter on the column head, green symbol'), 'T14_V2': lambda sh, v: twovideo('T14', 'v2', sh, v, 'osCPGIaVb_Y (DECODE BD) 10:40, Apify HD frame: the apex elevation, end plates back to back, cap plates on the column top'), 'T14_V1': lambda sh, v: twovideo('T14', 'v1', sh, v, '4M8R0fyfyAY (Gani sk) 06:00, Scrape.do frame: the Column - 2 beam (14) Picture tab with the final values (2 plates)'), 'T50_V1': lambda sh, v: twovideo('T50', 'v1', sh, v, 'J3GIZNzDbNE (Mohamed Magdi) 09:40, Scrape.do frame: the finished double plate on the column top'), 'T50_V2': lambda sh, v: twovideo('T50', 'v2', sh, v, 'l_J6fReQnSI (Tritio Darma) 08:40, Scrape.do frame: the two rafters on the column top, end plates down to the column end plates'), 'T119_V1': lambda sh, v: twovideo('T119', 'v1', sh, v, 'mSadxBSb5kM (Gani sk) 09:59, Apify HD frame: plan view of the finished stub on the W16X50 column web (tapered top plate), the dialog'), 'T119_V2': lambda sh, v: twovideo('T119', 'v2', sh, v, 'zm2QFxS07Xs (Engr Maidul) 12:40, Scrape.do frame: the Bolts tab (M20, 2 x 2 at 75, bolts 2 3 deleted) and the stub on the ISMB400 flange'), 'T186_V1': lambda sh, v: twovideo('T186', 'v1', sh, v, 'lYG_CPzBR40 (KTS) thumbnail: the 186 dialog (Stiffeners tab, Stiffeners_NS_only) and the extended tab on the column web; one video + Tekla\'s help page'), 'T103_V1': lambda sh, v: twovideo('T103', 'v1', sh, v, 'HOsDhP9gHtg (Bright Data 720p frame 14:07): the Shear plate (103) dialog (Bolts tab: 3 rows at 60, first bolt 170.50 from the column centre line, 2 at 60, edge 40) and the plate on the column web between the beam flanges, the beam flanges cut back (5:38); one video, no help page'), 'T71_V1': lambda sh, v: twovideo('T71', 'v1', sh, v, '419IdVvVBvw (Gaming style) 0:58, Bright Data 720p frame: the W8X18 column on the W16X40 beam, the base plate on the beam flange, 4 bolts, the beam stiffener; the Parts tab (3/8", 1\'-1 3/4", 7")'), 'T71_V2': lambda sh, v: twovideo('T71', 'v2', sh, v, 'SbHbYS1mvSA (Gani sk) 7:18, Bright Data 720p frame: the finished joint, plate 1\'-10" x 8", 2 x 4 bolts, beam stiffeners under the column flanges, stiffeners 3 / 6'), 'T1042_V1': lambda sh, v: twovideo('T1042', 'v1', sh, v, 'sOIIUmpj7Mo (Gani sk) 6:12, Bright Data 720p frame: the W16X40 base plate, 6 hooked rods (3 x 2 at 5"), nuts and washers'), 'T1042_V2': lambda sh, v: twovideo('T1042', 'v2', sh, v, 'mF6ESX_rJ-A (BIM360.CONSTRUCCIONES) 9:58, Bright Data 1080p frame: the Tornillos grid (2 at 250 x 2 at 160) and the W8X18 base plate in plan, 4 rods ANCLAJE_M12 at the corners'), 'T102_V1': lambda sh, v: twovideo('T102', 'v1', sh, v, 'wBX6BCwW9bo (Mohamed Magdi) 3:30, HD frame: the Parts tab and the finished eaves haunch in 3D'), 'T124_V1': lambda sh, v: twovideo('T124', 'v1', sh, v, 'n7EGX8RSNlo (Tritio Darma) 5:30, HD frame: the Round joining plates (124) Bolts tab (M20, bolt circle 300, inner 180 / 180) and the joint in 3D'), 'T125_V1': lambda sh, v: twovideo('T125', 'v1', sh, v, 'Y8xp-cYg0AI (Gani sk) 02:30, 720p frame: the Moose splice dialog and the joint'), 'T105_V1': lambda sh, v: twovideo('T105', 'v1', sh, v, '_WuIr0fDUX4 (GEAR Channel) 4:00, Apify 640 x 360 frame: the Bolts 1 tab (M20, 2 at 60 across, 2 at 100 along, edges 40) and the CHS braces with tees bolted to the gusset on the column'), 'T169_V1': lambda sh, v: twovideo('T169', 'v1', sh, v, 'Mm-1xoz3NHY (TeklaBD) 2:40, Apify 640 x 360 frame: the Gusset tab (16 x 450 x 450, cut corners) and the gusset where the diagonals cross, 2 bolts on each arm'), 'T57_V1': lambda sh, v: twovideo('T57', 'v1', sh, v, 'r9Gx0rVV23Q 0:52, Apify 640 x 338 frame: the angle brace bolted (2 bolts) to the corner gusset on the column and its base'), 'T59_V1': lambda sh, v: twovideo('T59', 'v1', sh, v, 'k3SkZuodwIg (Gani sk) 9:36, Apify 640 x 360 frame: the gusset held to the column and the beam by clip angle pairs, the HSS brace slotted on it and welded'), 'T7T_V1': lambda sh, v: twovideo('T7t', 'v1', sh, v, 'En0dtRVaPmE (Tritio Darma) 4:37, Apify 640 x 360 frame: the gusset on the column flange, the forked plate (Part 1) on the rod lapped on it and bolted'), 'T60W_V1': lambda sh, v: twovideo('T60w', 'v1', sh, v, 'R_RklR-f7EY 0:20, Apify 640 x 338 frame: the plan gusset held to the W beam and the channel by upper and lower clip angles, the WT brace lapped on it with 2 x 2 bolts'), 'T11_V1': lambda sh, v: twovideo('T11', 'v1', sh, v, 'ypfHxv6esaE (GEAR Channel) 4:30, Bright Data 720p frame: the Brace bolts 1 tab (M20, 2 at 50 across, 3 at 100 along, edges 45) and the channel brace bolted to the gusset on the column flange'), 'T176_V1': lambda sh, v: twovideo('T176', 'v1', sh, v, 'Yi8AR6gH-3A (Gani sk) 4:00: the end view of the two angles, bolts in both legs (YouTube still)'), 'T152_V1': lambda sh, v: twovideo('T152', 'v1', sh, v, 'jAMouaT2uWk (Tritio Darma) 3:00, Bright Data 720p frame: the 2L Splice (152) Picture tab (50 between the angles, 100) and the angle pairs bolted through the webs and across the gap; one video + Tekla\'s help page'), 'T137_V1': lambda sh, v: twovideo('T137', 'v1', sh, v, 'AKEsGHn1eR0 (MJQ Machinery) 6:50, Bright Data 720p frame: the finished splice on the RHS250*150*8 columns, two gussets on each face with splice plates both sides, 3 bolts each side of the gap; one video + Tekla\'s help page'), 'T126_V1': lambda sh, v: twovideo('T126', 'v1', sh, v, '3CgJ6LdlP0w (HANNA TV1) 05:30, 720p frame: the Turnbuckle connection (126) Picture tab and the turnbuckle'), 'T77_V1': lambda sh, v: twovideo('T77', 'v1', sh, v, 'QSZ4cPNItjM (MJQ Machinery) 6:00, HD frame: the Splice connection (77) Web bolts tab (3 at 85, 50 / 3 x 85 / 50) and the splice in 3D'), 'T42_V1': lambda sh, v: twovideo('T42', 'v1', sh, v, 'ew1yPX1F9M4 (Tritio Darma) 13:00, HD frame: the Column splice (42) Web bolts tab (2 at 150 across, 3 / 2 at 100) and the splice in 3D'), 'T33T_V1': lambda sh, v: twovideo('T33t', 'v1', sh, v, 'l-pXMyTGMOc (MJQ Machinery) 6:40, HD frame: the Tab plate (33) Bolts tab (M16, 25 / 70 / 25, 45 / 2 x 60 / 35) and the plate in 3D'), 'T14J_V1': lambda sh, v: twovideo('T14j', 'v1', sh, v, 'QHVImAx8X1k (Tritio Darma) 9:00, HD frame: the Joining plates (14) Bolts tab (M12, 3 at 50 x 2 at 150, Middle) and the joint in 3D'), 'T6_V1': lambda sh, v: twovideo('T6', 'v1', sh, v, '_nhfBUY5IPw (Structural Arena) 14:40, HD frame: the Tube splice (6) Bolts tab (55 / 4 x 100 / 55 across, 55 / 2 x 100 along) and the finished splice in 3D'), 'T134_V1': lambda sh, v: twovideo('T134', 'v1', sh, v, 'Jp5LKPvpeoM (Gani sk) 2:30, HD frame: the Picture tab and the finished joint (flange plates bolted, the deck fill PL7/16X6 1/2)'), 'T106_V1': lambda sh, v: twovideo('T106', 'v1', sh, v, 'DowBas-ihFs (Mohamed Magdi) 6:30, HD frame: the Bolts tab (M20, 70 from the top, 5 at 100) and the finished apex in 3D'), 'T41_V1': lambda sh, v: twovideo('T41', 'v1', sh, v, 'jD-f8uQjg5c (Mohamed Magdi) 13:30, HD frame: the Parameters tab (haunches 500 x 250) and the finished knee in 3D'), 'T40_V1': lambda sh, v: twovideo('T40', 'v1', sh, v, 'NIm2RdvRTJ0 (Mohamed Magdi) 16:30, HD frame: the finished Haunch (40) on the IPE600 column with the Parameters tab'), 'T60_V1': lambda sh, v: twovideo('T60', 'v1', sh, v, 'ydbu5ZglvpE (Gani sk) 4:40, Bright Data 720p frame: the seat on the main beam top flange under the secondary web, 2 bolts; one video (help page 404)'), 'T39_V1': lambda sh, v: twovideo('T39', 'v1', sh, v, '9GSUvvBIFp0 (Tritio Darma) 5:30, Bright Data 720p frame: the end plate on the column head under the beam, 3 bolts, the stiffeners; one video + Tekla\'s help page'), 'T37_V1': lambda sh, v: twovideo('T37', 'v1', sh, v, 'nvHJyAEayok (Basecamp) 0:45, Bright Data 720p frame: the cap on the column head with 5 bolts, the end plate bolted down the column, the stiffeners; one video + Tekla\'s help page (conn_37_help)'), 'T30_V1': lambda sh, v: twovideo('T30', 'v1', sh, v, '5UnVVz5owo0 (Basecamp) 0:21, Bright Data 720p frame: the upper beam on the main beam, the sec stiffener, 2 x 2 bolts; one video + Tekla\'s help page (conn_30_help)'), 'T1068_V1': lambda sh, v: twovideo('T1068', 'v1', sh, v, '5snS7pxrrEM (Tekla Learning House) 7:30, Bright Data 720p frame: the tapered column on its base plate, 3 rods along with nuts and washers, grout with slope'), 'T1068_V2': lambda sh, v: twovideo('T1068', 'v2', sh, v, '4FP8oDzLAKw (DW) 8:10, Bright Data 720p frame: the PEB column base plate, 2 x 2 rods (Bolts tab 2 at 100 x 2 at 100, edges 120 / 42.5 at 6:38)'), 'T1047_V1': lambda sh, v: twovideo('T1047', 'v1', sh, v, 'hFtiwdb3eVs (Detailio) 12:15, Bright Data 720p frame: the Anchor rods tab (ROD3/4, heavy hex nut, USS washer, grout 1 1/2" with slope, rod 1\'-9 1/4", 2" above, hook 3") and the rods with the levelling nut'), 'T1047_V2': lambda sh, v: twovideo('T1047', 'v2', sh, v, 'evPQnGWCmUc (Engr Maidul) 9:16, Bright Data 720p frame: the Bolts tab (4 at 120 x 2 at 220) and the finished base, 8 hooked rods, stiffeners 3 6 7 8'), 'T1014_V1': lambda sh, v: twovideo('T1014', 'v1', sh, v, 'qaf63qsjFuU 5:34, Bright Data 720p frame: the HEB450 base, flange plates 4 pcs at the flange tips, web plates closing the H, 8 hooked rods (3 x 3 at 300 / 225, bolt 5 deleted)'), 'T1014_V2': lambda sh, v: twovideo('T1014', 'v2', sh, v, 'GTEllBic1K8 (Gani sk) 11:40, Bright Data 720p frame: the W12X53 base, web stiffeners 4" and chair plates 11" x 6", 2 x 4 anchor rods 1"'), 'T147_V1': lambda sh, v: twovideo('T147', 'v1', sh, v, 'GuJKYGDLnMw thumbnail (another upload of KYdjYuRgjAs): the presenter\'s detail, the tab welded under the top flange, 4 bolts at 3" typ., 1 1/2" min.; one video + Tekla\'s help page'), 'T187_V1': lambda sh, v: twovideo('T187', 'v1', sh, v, 'Ve2g3MATVwE (GEAR Channel): no frame of the joint (values read by Gemini without frames); Tekla help picture (conn_187_help)'), 'T184_V1': lambda sh, v: twovideo('T184', 'v1', sh, v, 'cOJ7ymAG2q0 (1:01) thumbnail: the Full depth (184) dialog (Plates tab 10) and the skewed joint; one video + Tekla\'s help page'), 'T129_V1': lambda sh, v: twovideo('T129', 'v1', sh, v, 'KdLpbvZPCx8 (Gani sk) thumbnail: the finished 129 joint (full depth tab, 3 bolts)'), 'T129_V2': lambda sh, v: twovideo('T129', 'v2', sh, v, '5D3UFfJ1fLA (Tritio Darma): no frame of the joint (values read by Gemini without frames); Tekla help picture (conn_129_help, Picture tab)'), 'T143_V1': lambda sh, v: twovideo('T143', 'v1', sh, v, 'Mpgzpn4P0GE (1:01) thumbnail: the 143 Bolts tab (4 at 3*3", 1 3/8", 3") and the joint; one video + Tekla\'s help page'), 'T141_V1': lambda sh, v: twovideo('T141', 'v1', sh, v, 'OqDUxVPyBg0 (The How\'s of Tekla Structures): no frame could be taken (Scrape.do stopped); Tekla help picture (conn_141_help, column flange); values read by Gemini without frames'), 'T141_V2': lambda sh, v: twovideo('T141', 'v2', sh, v, 'zrVMzn37N9M (Gani sk) thumbnail: the finished 141 joint on the column flange (L3X3X1/2, 3 bolts)'), 'T32T_V1': lambda sh, v: twovideo('T32t', 'v1', sh, v, 'YQsLNA3kXNM (Tritio Darma) 06:20, owner frame: the finished welded tee (T32t: placed from the Shear tabs catalog)'), 'T32T_V2': lambda sh, v: twovideo('T32t', 'v2', sh, v, 'Jel5ROnXVHs (Gani sk) ~05:12, owner frame: the finished WT4X9 tee (T32t: placed from the Shear tabs catalog)'), 'T35_V1': lambda sh, v: twovideo('T35', 'v1', sh, v, '4fnkuZZYnjs (Tritio Darma) 03:30, Scrape.do frame: the Bolts tab (size 12, 1 row) and the one-bolt tab on the column'), 'T35_V2': lambda sh, v: twovideo('T35', 'v2', sh, v, '0sJWxzgqeiA (Keyack Technology Solutions) 04:00, Scrape.do frame: the skewed tab, 4 bolts, the Bolts tab (4" from the main part)'), 'T34_V1': lambda sh, v: twovideo('T34', 'v1', sh, v, '837yJ6xiNrQ (Builder\'s Code MM, Tekla 2020) 04:30, Scrape.do frame: the finished joint, nuts on the near end plate (one bolt group); the only video (no help page: 34 renamed in Tekla 2023+)')}[sys.argv[1]](*sys.argv[2:])
