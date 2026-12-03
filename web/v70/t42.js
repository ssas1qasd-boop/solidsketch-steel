  // == T42 == (main session, docs/steel/PARITY.md "T42 · Column splice (42)"; video ew1yPX1F9M4 (Tritio Darma, Tekla 2021), help conn_42_help)
  // v69 built T42 through FAM.SP kind 'cover'. Tekla's Column splice (42) (help: "connects two columns (or beams) using splice plates bolted
  // to the flanges and webs of both parts. Shim plates are also created when the dimensions of the columns differ"; objects: web plates, flange
  // plates, shim plates, bolts): Picture 1 the gap between the parts (0), 2 the shim plate thickness (blank: the depth difference), 3 the web
  // plate length on the main / secondary part; Parts: web plates and flange plates t / b / h; Parameters: lifting hole (not created by
  // default; diameter, offset from the web plate centre line, distance to the plate end), web plates both / right / left; Web bolts and
  // Flange bolts tabs: across the web / flange (count, spacing), along each part (count, spacing, the edge distance at the joint and at the
  // plate end). Video 1: H-300X150X6.5X9 columns, gap 20, web plates 15 x 280 (300 on each part), flange plates 15 x 150 x 800; web bolts
  // M20 2 at 150 across, 2 rows at 100 on the main part, 3 at 100 on the secondary; flange bolts M20 2 at 80 across, 2 at 300 along each
  // part. New components only ('t42: 1'); older T42s keep v69's plates. Not built: staggering, slotted holes, the Analysis tab.
  Object.assign(CONN.T42.def, { t42: 1, gap: 0, tsh: '', lw1: '', lw2: '', twp: '', bwp: '', hwp: '', tfp: '', bfp: '', hfp: '', lift: 'none', ld: 40, lx: 0, ly: 60, wside: 'Both',
    bolt: 20, wnc: 2, wph: '', wnM: 2, wpM: '70', weM: 50, woM: '', wnS: '', wpS: '', weS: '', woS: '',
    fbolt: '', fnc: 2, fph: '', fnM: 2, fpM: '70', feM: 50, foM: '', fnS: '', fpS: '', feS: '', foS: '' });
  Object.assign(ST_LBL, { t42: 'Column splice (42) as Tekla (web / flange plates and bolts on each part, shim plates, lifting hole)', tsh: 'Shim plate thickness',
    lw1: 'Web plate on the main part', lw2: 'Web plate on the secondary part', bwp: 'Web plate width', hwp: 'Web plate height', bfp: 'Flange plate width', hfp: 'Flange plate height',
    lift: 'Lifting hole', ld: 'Lifting hole diameter', lx: 'Lifting hole offset from the web plate centre line', ly: 'Lifting hole to the plate end', wside: 'Web plates',
    wnc: 'Web bolts across', wph: 'Web bolt spacing across', wnM: 'Web bolts along (main)', wpM: 'Web bolt spacing (main)', weM: 'Web bolt edge at the joint (main)', woM: 'Web bolt edge at the plate end (main)',
    wnS: 'Web bolts along (secondary)', wpS: 'Web bolt spacing (secondary)', weS: 'Web bolt edge at the joint (secondary)', woS: 'Web bolt edge at the plate end (secondary)',
    fnc: 'Flange bolts across', fph: 'Flange bolt spacing across', fnM: 'Flange bolts along (main)', fpM: 'Flange bolt spacing (main)', feM: 'Flange bolt edge at the joint (main)', foM: 'Flange bolt edge at the plate end (main)',
    fnS: 'Flange bolts along (secondary)', fpS: 'Flange bolt spacing (secondary)', feS: 'Flange bolt edge at the joint (secondary)', foS: 'Flange bolt edge at the plate end (secondary)' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const along = (p, nm) => [
      TKF(p + 'nS', '1', { at: [80, 22], ph: 'as main', tip: 'Number of bolts along the secondary part' }), TKF(p + 'pS', '2', { type: 'list', at: [92, 22], ph: 'as main', tip: 'Bolt spacing along the secondary part (one value per space)' }),
      TKF(p + 'oS', '3', { at: [80, 8], ph: 'as the joint edge', tip: 'Bolt edge distance at the secondary end of the ' + nm }), TKF(p + 'eS', '3', { at: [80, 40], ph: 'as main', tip: 'Bolt edge distance at the joint (secondary part)' }),
      TKF(p + 'eM', '3', { at: [80, 58], dv: 50, tip: 'Bolt edge distance at the joint (main part)' }), TKF(p + 'nM', '1', { at: [80, 76], dv: 2, tip: 'Number of bolts along the main part' }),
      TKF(p + 'pM', '2', { type: 'list', at: [92, 76], ph: '70', tip: 'Bolt spacing along the main part (one value per space)' }), TKF(p + 'oM', '3', { at: [80, 92], ph: 'as the joint edge', tip: 'Bolt edge distance at the main end of the ' + nm })];
    TKD.T42 = { help: 'conn_42_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [
        TKF('gap', '1', { at: [20, 50], dv: 0, tip: 'Gap between the main part and the secondary part' }),
        TKF('tsh', '2', { at: [60, 8], ph: 'the depth difference', tip: 'Shim plate thickness (shims where the parts differ in depth)' }),
        TKF('lw2', '3', { at: [80, 35], ph: 'from the bolts', tip: 'Web plate dimension on the secondary part' }), TKF('lw1', '3', { at: [80, 65], ph: 'from the bolts', tip: 'Web plate dimension on the main part' })] },
      { name: 'Parts', parts: [['Web plates', 'WEB PLATE', { t: 'twp', b: 'bwp', h: 'hwp' }], ['Flange plates', 'FLANGE PLATE', { t: 'tfp', b: 'bfp', h: 'hfp' }]] },
      { name: 'Parameters', groups: [['Lifting hole', [TKF('lift', 'Lifting hole creation', { type: 'sel', dv: 'none', opts: [tkOpt('none', 'Lifting hole is not created', 'off'), tkOpt('yes', 'Lifting hole is created', 'on')] }),
          TKF('ld', '1 · Diameter of the lifting hole', { dv: 40 }), TKF('lx', '2 · Offset from the web plate centre line', { dv: 0 }),
          TKF('ly', '3 · From the hole centre to the plate end', { dv: 60, tip: 'Vertical dimension from the lifting hole centre to the plate end (secondary part)' })]],
          ['Web plates', [TKF('wside', 'Web plates', { type: 'sel', dv: 'Both', opts: [tkOpt('Both', 'Both web plates are created'), tkOpt('Right', 'Right side web plate is created'), tkOpt('Left', 'Left side web plate is created')] })]]] },
      T4.find(t => t.name === 'General'),
      { name: 'Web bolts', pic: 'bolts', dims: [TKF('wnc', '1', { at: [30, 10], dv: 2, tip: 'Number of bolts across the web' }), TKF('wph', '2', { type: 'list', at: [45, 10], ph: 'by the plate', tip: 'Bolt spacing across the web' })].concat(along('w', 'web plate')),
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Staggering of bolts'])] },
      { name: 'Flange bolts', pic: 'bolts', dims: [TKF('fnc', '1', { at: [30, 10], dv: 2, tip: 'Number of bolts across the flange' }), TKF('fph', '2', { type: 'list', at: [45, 10], ph: 'by the plate', tip: 'Bolt spacing across the flange' })].concat(along('f', 'flange plate')),
        groups: [['Flange bolt size', [TKF('fbolt', 'Bolt size', { ph: 'as the web bolts', tip: 'Flange bolt size (blank: the web bolt size)' })]], offG('Not built', ['Staggering of bolts'])] },
      T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const sp42 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen42 = X => {
      const { U, q, A, B, cut, plate, bolts } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const yA = best.a.clone().sub(O).dot(Yd), yB = best.b.clone().sub(O).dot(Yd), g = num(q.gap, 0) * U, wb = num(q.bolt, 20), fb = num(q.fbolt, wb);
      if (g > 0) { cut(A.id, F.box(-g / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); cut(B.id, F.box(-BIG, g / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); }
      // the bolts along each part: from the joint (edge at the joint, count, spacing); the plate end edge (blank: as the joint edge)
      const alongs = (p, s) => { const sfx = s > 0 ? 'S' : 'M', n = Math.max(1, num(q[p + 'n' + sfx], num(q[p + 'nM'], 2)) | 0), ps = list(blank(q[p + 'p' + sfx]) ? q[p + 'pM'] : q[p + 'p' + sfx], n, 70);
        const e = num(q[p + 'e' + sfx], num(q[p + 'eM'], 50)) * U, eo = num(q[p + 'o' + sfx], num(q[p + 'oM'], e / U)) * U, xs = [g / 2 + e]; for (const v of ps) xs.push(xs[xs.length - 1] + v * U);
        return { xs: xs.map(x => s * x), len: xs[xs.length - 1] + eo - g / 2 }; };
      const across = (n, v, d) => { const ps = list(v, n, d), sp = ps.reduce((s, x) => s + x, 0) * U, out = [-sp / 2]; for (const x of ps) out.push(out[out.length - 1] + x * U); return out; };
      // web plates: both sides of the webs (or one), across the clear depth of the shallower part
      const clr = M => (M.h - 2 * (M.tf || 0) - 2 * (M.r || 0)) * U, tw = Math.max(MA.tw, MB.tw) * U;
      const twp = num(q.twp, 10) * U, bwp = num(q.bwp, Math.max(50, Math.floor((Math.min(clr(MA), clr(MB)) / U - 10) / 10) * 10)) * U;
      const wM = alongs('w', -1), wS = alongs('w', 1), lM = num(q.lw1, wM.len / U) * U, lS = num(q.lw2, wS.len / U) * U;
      let x0 = -g / 2 - lM, x1 = g / 2 + lS; if (!blank(q.hwp) && +q.hwp > 0) { const h = +q.hwp * U, c = (x0 + x1) / 2; x0 = c - h / 2; x1 = c + h / 2; }
      const yc = (yA + yB) / 2, wsd = q.wside === 'Right' ? [1] : q.wside === 'Left' ? [-1] : [1, -1];
      let wps = wsd.map(s => s > 0 ? F.box(x0, x1, yc - bwp / 2, yc + bwp / 2, tw / 2, tw / 2 + twp) : F.box(x0, x1, yc - bwp / 2, yc + bwp / 2, -tw / 2 - twp, -tw / 2));
      const wy = across(Math.max(1, num(q.wnc, 2) | 0), q.wph, Math.max(30, Math.floor((bwp / U - 2 * 40) / 10) * 10)), zO = wsd.includes(1) ? tw / 2 + twp : -tw / 2 - twp;
      const wgrip = wsd.length * twp + tw + 2 * U, groups = [];
      for (const [W, id] of [[wM, A.id], [wS, B.id]]) { const bl = []; for (const x of W.xs) for (const y of wy) bl.push(F.P(x, yc + y, zO + Math.sign(zO) * 0.1 * U));
        const BB = stBolts(bl, F.Z.clone().multiplyScalar(-Math.sign(zO)).toArray(), wb, wgrip, U); for (const hc of BB.holes) { wps = wps.map(p => p.subtract(hc)); cut(id, hc); } groups.push([BB, bl.length, wgrip / U + 2 * wb]); }
      // the lifting hole: through the web plates, from the secondary end of the plates
      if (q.lift === 'yes') { const r = num(q.ld, 40) / 2 * U, hc = stCyl(F.P(x1 - num(q.ly, 60) * U, yc + num(q.lx, 0) * U, -BIG / 100), F.Z.toArray(), r, BIG / 50, 24); wps = wps.map(p => p.subtract(hc)); }
      // flange plates on the outer faces; shims on the shallower part (Picture 2, blank: the depth difference)
      const tfp = num(q.tfp, 15) * U, bfp = num(q.bfp, Math.min(MA.b, MB.b)) * U, fM = alongs('f', -1), fS = alongs('f', 1);
      let f0 = -g / 2 - fM.len, f1 = g / 2 + fS.len; if (!blank(q.hfp) && +q.hfp > 0) { const h = +q.hfp * U, c = (f0 + f1) / 2; f0 = c - h / 2; f1 = c + h / 2; }
      const fz = across(Math.max(1, num(q.fnc, 2) | 0), q.fph, Math.max(30, Math.floor((bfp / U - 2 * 35) / 10) * 10)), fl = [], shims = [];
      for (const s of [1, -1]) {
        const oA = s > 0 ? yA + MA.h / 2 * U : yA - MA.h / 2 * U, oB = s > 0 ? yB + MB.h / 2 * U : yB - MB.h / 2 * U, out = s > 0 ? Math.max(oA, oB) : Math.min(oA, oB);
        const dA = Math.abs(out - oA), dB = Math.abs(out - oB), tsh = num(q.tsh, NaN) * U, yP = out + s * (isFinite(tsh) && (dA > 0.5 * U || dB > 0.5 * U) ? tsh - Math.max(dA, dB) : 0);
        let pl = s > 0 ? F.box(f0, f1, yP, yP + tfp, -bfp / 2, bfp / 2) : F.box(f0, f1, yP - tfp, yP, -bfp / 2, bfp / 2);
        for (const [d, o, a0, a1] of [[dA, oA, f0, -g / 2], [dB, oB, g / 2, f1]]) { const t = Math.abs(yP - o); if (t > 0.5 * U) shims.push({ s, t, m: s > 0 ? F.box(a0, a1, o, yP, -bfp / 2, bfp / 2) : F.box(a0, a1, yP, o, -bfp / 2, bfp / 2) }); }
        for (const [W, id, M, o] of [[fM, A.id, MA, oA], [fS, B.id, MB, oB]]) { const bl = []; for (const x of W.xs) for (const z of fz) bl.push(F.P(x, yP + s * (tfp + 0.1 * U), z));
          const grip = Math.abs(yP + s * tfp - o) + (M.tf || 10) * U + 2 * U, BB = stBolts(bl, Yd.clone().multiplyScalar(-s).toArray(), fb, grip, U);
          for (const hc of BB.holes) { pl = pl.subtract(hc); cut(id, hc); for (const sh of shims) sh.m = sh.m.subtract(hc); } groups.push([BB, bl.length, grip / U + 2 * fb]); }
        fl.push(pl);
      }
      for (const p of wps) plate('WEB PLATE', p, twp / U);
      for (const p of fl) plate('FLANGE PLATE', p, tfp / U);
      for (const sh of shims) plate('SHIM PLATE', sh.m, Math.round(sh.t / U * 10) / 10);
      for (const [BB, n, L] of groups) bolts(BB, n, L);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T42' && X.c.q && +X.c.q.t42 === 1 && X.A && X.B && X.A.st && X.B.st) return gen42(X); return sp42(X); };
  }
