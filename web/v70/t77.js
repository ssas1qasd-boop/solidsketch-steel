  // == T77 == (main session, docs/steel/PARITY.md "T77 · Splice connection (77)"; video QSZ4cPNItjM (MJQ Machinery, Tekla 2021), help conn_77_help)
  // v69 built T77 through FAM.SP. Tekla's Splice connection (77) (help: "creates a splice between two beams or columns. The splice can be
  // bolted or welded, or bolted and welded ... only with I-shaped cross-sections"; objects: flange plates, web plates, deck plates, bolts,
  // welds): Picture the gap (5) and the gap type (Center fit: both parts cut by half; Offset fit: only the secondary / only the main part);
  // Parts top / bottom external and internal flange plates t / b / h, web plates, flange and web spacers (where the parts differ);
  // Parameters lifting hole (secondary / main side: diameter, from the web centre line, from the secondary end), web plates both / front /
  // back, flange plates bolted or welded, web plates bolted or welded (main) / bolted (secondary); Web bolts (vertical rows / spacing / edge,
  // along each part: the edge at the joint, count, spacing, the plate end edge) and Flange bolts (the gauge across the web, the edge, bolts
  // per side, along each part as the web). Video 1: ISMB300 beams, flange plates 10 (top / bottom, external and internal), web bolts M20
  // tolerance 2, 3 at 85 vertical with edges 50, 50 / 3 at 85 / 50 along each part; flange bolts M20, gauge 75, edge 45, 1 per side,
  // 50 / 3 at 85 / 50 along each part. New components only ('t77: 1'); older T77s keep v69's plates. Not built: deck plates (Deck plates tab),
  // the Weld prep tab, assemblies / workshop bolts, staggering, slotted holes.
  Object.assign(CONN.T77.def, { t77: 1, gap: 5, gapt: 'center', tte: '', bte: '', hte: '', tti: '', bti: '', hti: '', tbe: '', bbe: '', hbe: '', tbi: '', bbi: '', hbi: '',
    twp: '', bwp: '', hwp: '', fsp: '', wsp: '', lift: 'none', ld: 40, lv: 0, lh: 100, wside: 'Both', fatt: 'bolted', watt: 'bolted',
    bolt: 20, wposV: 0, wev: 50, wnr: 3, wpr: '85', weM: 50, woM: '', wnM: 3, wpM: '85', weS: '', woS: '', wnS: '', wpS: '',
    fbolt: '', fg: 75, fe: 45, fn: 1, fpa: '', feM: 50, foM: '', fnM: 3, fpM: '85', feS: '', foS: '', fnS: '', fpS: '' });
  Object.assign(ST_LBL, { t77: 'Splice connection (77) as Tekla (external / internal flange plates, web plates, spacers, bolted or welded)', gapt: 'Gap type',
    tte: 'Top ext flange plate thickness', tti: 'Top int flange plate thickness', tbe: 'Bottom ext flange plate thickness', tbi: 'Bottom int flange plate thickness',
    fsp: 'Flange spacer thickness', wsp: 'Web spacer thickness', lv: 'Lifting hole from the web centre line', lh: 'Lifting hole from the secondary end',
    fatt: 'Attach flange plates', watt: 'Attach web plates', wposV: 'Web bolts vertical position', wev: 'Web bolt vertical edge distance', wnr: 'Web bolts vertical', wpr: 'Web bolt vertical spacing',
    fg: 'Flange bolt gauge across the web', fe: 'Flange bolt edge distance', fn: 'Flange bolts per side', fpa: 'Flange bolt spacing across' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const along = p => [
      TKF(p + 'eM', '1', { at: [30, 90], dv: 50, tip: 'Bolt edge distance at the joint (main part)' }), TKF(p + 'oM', '2', { at: [15, 90], ph: 'as the joint edge', tip: 'Bolt edge distance at the plate end (main part)' }),
      TKF(p + 'nM', '3', { at: [20, 97], dv: 3, tip: 'Number of bolts along the main part' }), TKF(p + 'pM', '4', { type: 'list', at: [30, 97], ph: '85', tip: 'Bolt spacing along the main part' }),
      TKF(p + 'eS', '1', { at: [60, 90], ph: 'as main', tip: 'Bolt edge distance at the joint (secondary part)' }), TKF(p + 'oS', '2', { at: [75, 90], ph: 'as main', tip: 'Bolt edge distance at the plate end (secondary part)' }),
      TKF(p + 'nS', '3', { at: [62, 97], ph: 'as main', tip: 'Number of bolts along the secondary part' }), TKF(p + 'pS', '4', { type: 'list', at: [75, 97], ph: 'as main', tip: 'Bolt spacing along the secondary part' })];
    TKD.T77 = { help: 'conn_77_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('gap', '1', { at: [50, 50], dv: 5, tip: 'Gap between the main part and the secondary part' })],
        groups: [['Gap type', [TKF('gapt', 'Gap type', { type: 'sel', dv: 'center', opts: [tkOpt('center', 'Center fit'), tkOpt('offsetS', 'Offset fit: only the secondary part is cut'), tkOpt('offsetM', 'Offset fit: only the main part is cut')] })]]] },
      { name: 'Parts', parts: [['Top ext flange pl', 'FLANGE PLATE', { t: 'tte', b: 'bte', h: 'hte' }], ['Top int flange pl', 'FLANGE PLATE', { t: 'tti', b: 'bti', h: 'hti' }],
        ['Btm ext flange pl', 'FLANGE PLATE', { t: 'tbe', b: 'bbe', h: 'hbe' }], ['Btm int flange pl', 'FLANGE PLATE', { t: 'tbi', b: 'bbi', h: 'hbi' }], ['Plates', 'WEB PLATE', { t: 'twp', b: 'bwp', h: 'hwp' }]],
        groups: [['Spacers', [TKF('fsp', 'Flange spacers', { ph: 'the face difference', tip: 'Flange spacer thickness (where the parts differ in depth)' }), TKF('wsp', 'Web spacers', { ph: 'half the web difference', tip: 'Web spacer thickness (where the webs differ)' })]],
          offG('Not built', ['Create web connection as profiles'])] },
      { name: 'Parameters', groups: [['Lifting hole', [TKF('lift', 'Lifting hole creation', { type: 'sel', dv: 'none', opts: [tkOpt('none', 'Lifting hole is not created', 'off'), tkOpt('S', 'Lifting hole is created in the secondary part side'), tkOpt('M', 'Lifting hole is created in the main part side')] }),
          TKF('ld', '1 · Diameter of the lifting hole', { dv: 40 }), TKF('lv', '2 · From the centre line of the web', { dv: 0, tip: 'Vertical location of the lifting hole from the centre line of the web' }),
          TKF('lh', '3 · From the end of the secondary beam', { dv: 100, tip: 'Horizontal location of the lifting hole from the end of the secondary beam' })]],
          ['Web plate creation', [TKF('wside', 'Web plates', { type: 'sel', dv: 'Both', opts: [tkOpt('Both', 'Both web plates are created'), tkOpt('Front', 'Web plate is created on the front side'), tkOpt('Back', 'Web plate is created on the back side')] })]],
          ['Attach plates', [TKF('fatt', 'Attach flange plates to main and secondary parts', { type: 'sel', dv: 'bolted', opts: [tkOpt('bolted', 'Flange plates are bolted to the main and secondary parts'), tkOpt('welded', 'Flange plates are welded to the main and secondary parts')] }),
            TKF('watt', 'Attach web plates to main and secondary parts', { type: 'sel', dv: 'bolted', opts: [tkOpt('bolted', 'Web plates are bolted to the main and secondary parts'), tkOpt('welded', 'Web plates are welded/bolted to the main and secondary parts')] })]],
          offG('Not built', ['Workshop bolts', 'Loose parts assembly', 'Splice plate assembly'])] },
      T4.find(t => t.name === 'General'),
      { name: 'Web bolts', pic: 'bolts', dims: [TKF('wposV', '1', { at: [10, 20], dv: 0, tip: 'Dimension for vertical bolt group position (from the web centre line)' }), TKF('wev', '2', { at: [85, 20], dv: 50, tip: 'Bolt edge distance (vertical)' }),
        TKF('wnr', '3', { at: [80, 30], dv: 3, tip: 'Number of bolts (vertical)' }), TKF('wpr', '4', { type: 'list', at: [92, 30], ph: '85', tip: 'Bolt spacing (vertical)' })].concat(along('w')),
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Staggering of bolts', 'Bolting direction'])] },
      { name: 'Flange bolts', pic: 'bolts', dims: [TKF('fg', '1', { at: [10, 45], dv: 75, tip: 'Gauge between the bolt lines either side of the web' }), TKF('fe', '2', { at: [85, 15], dv: 45, tip: 'Bolt edge distance to the flange plate edge' }),
        TKF('fn', '3', { at: [80, 25], dv: 1, tip: 'Number of bolts across on each side of the web' }), TKF('fpa', '4', { type: 'list', at: [92, 25], ph: '60', tip: 'Bolt spacing across on each side of the web' })].concat(along('f')),
        groups: [['Flange bolt size', [TKF('fbolt', 'Bolt size', { ph: 'as the web bolts', tip: 'Flange bolt size (blank: the web bolt size)' })]], offG('Not built', ['Staggering of bolts', 'Bolt offset'])] },
      { name: 'Deck plates', groups: [offG('Not built', ['Deck plates'])] }, { name: 'Weld prep', groups: [offG('Not built', ['Weld backing bars', 'Weld access holes'])] },
      T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp77 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen77 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const yA = best.a.clone().sub(O).dot(Yd), yB = best.b.clone().sub(O).dot(Yd), g = num(q.gap, 5) * U, wb = num(q.bolt, 20), fb = num(q.fbolt, wb);
      // the gap: Center fit cuts both by half; Offset fit only the secondary (main end at the joint) or only the main part
      const gt = q.gapt === 'offsetS' ? 'S' : q.gapt === 'offsetM' ? 'M' : 'C', xa = gt === 'S' ? 0 : gt === 'M' ? -g : -g / 2, xb = xa + g;
      if (gt !== 'S' && g > 0) cut(A.id, F.box(xa, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); if (gt !== 'M' && g > 0) cut(B.id, F.box(-BIG, xb, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
      const alongs = (p, s) => { const sfx = s > 0 ? 'S' : 'M', n = Math.max(1, num(q[p + 'n' + sfx], num(q[p + 'nM'], 3)) | 0), ps = list(blank(q[p + 'p' + sfx]) ? q[p + 'pM'] : q[p + 'p' + sfx], n, 85);
        const e = num(q[p + 'e' + sfx], num(q[p + 'eM'], 50)) * U, eo = num(q[p + 'o' + sfx], num(q[p + 'oM'], e / U)) * U, x0 = s > 0 ? xb : xa, xs = [e]; for (const v of ps) xs.push(xs[xs.length - 1] + v * U);
        return { xs: xs.map(x => x0 + s * x), end: x0 + s * (xs[xs.length - 1] + eo) }; };
      const yc = (yA + yB) / 2, twA = MA.tw * U, twB = MB.tw * U, tw = Math.max(twA, twB), groups = [];
      // web spacers on the thinner web; web plates outside them (both / front / back)
      const wsp = num(q.wsp, Math.abs(twA - twB) / 2 / U) * U, thinW = twA < twB - 0.01 * U ? 'M' : twB < twA - 0.01 * U ? 'S' : '';
      const wM = alongs('w', -1), wS = alongs('w', 1), nr = Math.max(1, num(q.wnr, 3) | 0), pr = list(q.wpr, nr, 85), spr = pr.reduce((s, v) => s + v, 0) * U;
      const wy = [yc + spr / 2 + num(q.wposV, 0) * U]; for (const v of pr) wy.push(wy[wy.length - 1] - v * U);
      const ev = num(q.wev, 50) * U, twp = num(q.twp, 10) * U, w0 = wM.end, w1 = wS.end, wy0 = wy[wy.length - 1] - ev, wy1 = wy[0] + ev;
      const hw = num(q.hwp, NaN) * U, bw = num(q.bwp, NaN) * U, [x0, x1] = isFinite(hw) && hw > 0 ? [(w0 + w1) / 2 - hw / 2, (w0 + w1) / 2 + hw / 2] : [w0, w1], [y0, y1] = isFinite(bw) && bw > 0 ? [(wy0 + wy1) / 2 - bw / 2, (wy0 + wy1) / 2 + bw / 2] : [wy0, wy1];
      const wsd = q.wside === 'Front' ? [1] : q.wside === 'Back' ? [-1] : [1, -1];
      let wps = wsd.map(s => s > 0 ? F.box(x0, x1, y0, y1, tw / 2, tw / 2 + twp) : F.box(x0, x1, y0, y1, -tw / 2 - twp, -tw / 2)), wsps = [];
      if (thinW && wsp > 0.01 * U) for (const s of wsd) { const [a0, a1] = thinW === 'M' ? [x0, xa] : [xb, x1], tt = thinW === 'M' ? twA : twB; wsps.push(s > 0 ? F.box(a0, a1, y0, y1, tt / 2, tt / 2 + wsp) : F.box(a0, a1, y0, y1, -tt / 2 - wsp, -tt / 2)); }
      const zO = wsd.includes(1) ? tw / 2 + twp : -tw / 2 - twp, weldM = q.watt === 'welded';
      for (const [W, id, sd] of [[wM, A.id, 'M'], [wS, B.id, 'S']]) { if (weldM && sd === 'M') continue;
        const bl = []; for (const x of W.xs) for (const y of wy) bl.push(F.P(x, y, zO + Math.sign(zO) * 0.1 * U));
        const grip = wsd.length * twp + tw + 2 * U, BB = stBolts(bl, F.Z.clone().multiplyScalar(-Math.sign(zO)).toArray(), wb, grip, U);
        for (const hc of BB.holes) { wps = wps.map(p => p.subtract(hc)); wsps = wsps.map(p => p.subtract(hc)); cut(id, hc); } groups.push([BB, bl.length, grip / U + 2 * wb]); }
      // the lifting hole: through the web plates and the web, on the secondary (or main) side, from the secondary end
      if (q.lift === 'S' || q.lift === 'M') { const xl = q.lift === 'S' ? xb + num(q.lh, 100) * U : xa - num(q.lh, 100) * U, hc = stCyl(F.P(xl, yc + num(q.lv, 0) * U, -BIG / 100), F.Z.toArray(), num(q.ld, 40) / 2 * U, BIG / 50, 24);
        wps = wps.map(p => p.subtract(hc)); cut(q.lift === 'S' ? B.id : A.id, hc); }
      // flange plates: external over the flange, internal under it either side of the web; flange spacers on the shallower part
      const fM = alongs('f', -1), fS = alongs('f', 1), fn = Math.max(1, num(q.fn, 1) | 0), pa = list(q.fpa, fn, 60), fg = num(q.fg, 75) * U, fe = num(q.fe, 45) * U;
      const zl = [fg / 2]; for (const v of pa) zl.push(zl[zl.length - 1] + v * U); const zs = zl.map(z => -z).reverse().concat(zl), zOut = zl[zl.length - 1] + fe;
      const fl = [], sps = [], weldF = q.fatt === 'welded';
      for (const [s, kE, kI] of [[1, 'te', 'ti'], [-1, 'be', 'bi']]) {
        const oA = yA + s * MA.h / 2 * U, oB = yB + s * MB.h / 2 * U, out = s > 0 ? Math.max(oA, oB) : Math.min(oA, oB);
        const te = num(q['t' + kE], 10) * U, ti = num(q['t' + kI], 10) * U;
        const bE = num(q['b' + kE], NaN) * U, hE = num(q['h' + kE], NaN) * U, bI = num(q['b' + kI], NaN) * U, hI = num(q['h' + kI], NaN) * U;
        const ze = isFinite(bE) && bE > 0 ? bE / 2 : zOut, [e0, e1] = isFinite(hE) && hE > 0 ? [(fM.end + fS.end) / 2 - hE / 2, (fM.end + fS.end) / 2 + hE / 2] : [fM.end, fS.end];
        let ext = te > 0 ? (s > 0 ? F.box(e0, e1, out, out + te, -ze, ze) : F.box(e0, e1, out - te, out, -ze, ze)) : null;
        const ins = [], iIn = (tw / 2 + Math.max(MA.r || 0, MB.r || 0) * U + 2 * U), iOut = isFinite(bI) && bI > 0 ? iIn + bI : Math.min(zOut, Math.min(MA.b, MB.b) / 2 * U);
        const [i0, i1] = isFinite(hI) && hI > 0 ? [(fM.end + fS.end) / 2 - hI / 2, (fM.end + fS.end) / 2 + hI / 2] : [fM.end, fS.end];
        const parts = [[oA, MA, i0, xa, A.id, fM], [oB, MB, xb, i1, B.id, fS]];
        const yiA = oA - s * (MA.tf || 10) * U, yiB = oB - s * (MB.tf || 10) * U, one = Math.abs(yiA - yiB) < 0.5 * U;
        // internal plates either side of the web: one across the joint where the flanges' inner faces line up, else one on each part
        if (ti > 0) for (const zs2 of [1, -1]) { const inn = []; for (const [yi, a0, a1] of one ? [[yiA, i0, i1]] : [[yiA, i0, xa], [yiB, xb, i1]]) inn.push(s > 0 ? F.box(a0, a1, yi - ti, yi, zs2 * iIn, zs2 * iOut) : F.box(a0, a1, yi, yi + ti, zs2 * iIn, zs2 * iOut)); ins.push(inn); }
        // spacers: between the external plate and the shallower part's flange (the face difference), between its flange and the internal plates
        const spT = num(q.fsp, NaN) * U;
        for (const [o, M, a0, a1] of parts) { const t = isFinite(spT) && Math.abs(out - o) > 0.5 * U ? spT : Math.abs(out - o); if (t > 0.5 * U && te > 0) sps.push({ t, m: s > 0 ? F.box(a0, a1, o, o + t, -ze, ze) : F.box(a0, a1, o - t, o, -ze, ze) }); }
        if (!weldF) for (const [o, M, a0, a1, id, W] of parts) {
          const bl = []; for (const x of W.xs) for (const z of zs) bl.push(F.P(x, out + s * (te + 0.1 * U), z));
          const grip = te + Math.abs(out - o) + (M.tf || 10) * U + (ti > 0 ? ti : 0) + 2 * U, BB = stBolts(bl, Yd.clone().multiplyScalar(-s).toArray(), fb, grip, U);
          for (const hc of BB.holes) { if (ext) ext = ext.subtract(hc); for (const inn of ins) for (let k = 0; k < inn.length; k++) inn[k] = inn[k].subtract(hc); for (const sp of sps) sp.m = sp.m.subtract(hc); cut(id, hc); }
          groups.push([BB, bl.length, grip / U + 2 * fb]); }
        fl.push([ext, te, ins, ti]);
      }
      for (const p of wps) plate('WEB PLATE', p, twp / U);
      for (const p of wsps) plate('WEB SPACER', p, Math.round(wsp / U * 10) / 10);
      for (const [ext, te, ins, ti] of fl) { if (ext) plate('FLANGE PLATE', ext, te / U); for (const inn of ins) for (const p of inn) plate('FLANGE PLATE', p, ti / U); }
      for (const sp of sps) plate('FLANGE SPACER', sp.m, Math.round(sp.t / U * 10) / 10);
      for (const [BB, n, L] of groups) bolts(BB, n, L);
      const a = num(q.a, 6);
      if (weldF) { weld('Flange plates to main part', a, 2 * (2 * zOut + (xa - fM.end)) / U); weld('Flange plates to secondary part', a, 2 * (2 * zOut + (fS.end - xb)) / U); }
      if (weldM) weld('Web plates to main part', a, wsd.length * (2 * (xa - wM.end) + (y1 - y0)) / U);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T77' && X.c.q && +X.c.q.t77 === 1 && X.A && X.B && X.A.st && X.B.st) return gen77(X); return sp77(X); };
  }
