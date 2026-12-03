  // == T125 == (main session, docs/steel/PARITY.md "T125 · Moose splice (125)"; video Y8xp-cYg0AI (Gani sk, Tekla 2021), help help_125_2025)
  // v69 built T125 through FAM.SP kind 'cover' (flange and web cover plates). Tekla's Moose splice (125) (help: "creates a column field
  // splice that includes connection plates and lifting holes"; objects: tab plate, moose plate, bolts, welds; main = lower column, secondary
  // = upper column): on each flange face of the column, two plate pairs either side of the web plane (Picture 2: the clearance between the
  // plates), each pair a moose plate welded to the lower column (coped at the column side below the joint, its outer strip carrying the
  // bolts above the joint) and a tab plate welded to the upper column beside it (Picture 1: the clearance between the tab plate and the
  // moose plate); Bolts tab: horizontal / vertical bolt edge from the moose plate edge, the number of bolts and spacing, the moose plate
  // edge from the cope, the moose plate length from the bolt origin, lifting holes (column web: location / tolerance; moose plates: tolerance
  // / location); Rat holes tab (None / Both / Top / Bottom; Standard, Drilled hole or Quarter circle); Parameters: the vertical and
  // horizontal bolt group location. Video 1: PL10*180 moose and tab plates, 80 between the plates, 2 M16 at 70 (edges 30), bolts 40 from
  // the plate edge, the moose plate 250 below the bolt origin, the cope 100 below it, the bolt origin 64 above the joint, a D30 lifting hole
  // 100 above the moose plate bottom (drawing 4:00). New components only ('t125: 1'); older T125s keep v69's cover plates.
  // Not built: slotted holes, the Analysis tab.
  Object.assign(CONN.T125.def, { t125: 1, a: 6, mt: 10, mb: 180, mh: '', tt: 10, tb: 180, th: '', cl1: 0, cl2: 80, beh: 40, bev: 30, bn: 2, bsp: '70', bce: 100,
    bml: 250, wlv: '', wlt: 0, mlt: '', mlv: 100, rh: 'none', rt: 'std', rd: 30, rhh: 50, rc: 30, rr: 15, pv: 64, ph: '' });
  Object.assign(ST_LBL, { t125: 'Moose splice (125) as Tekla (moose plates on the lower column, tab plates on the upper column, lifting holes)',
    mt: 'Moose plate thickness', mb: 'Moose plate width', mh: 'Moose plate height', tt: 'Tab plate thickness', tb: 'Tab plate width', th: 'Tab plate height',
    cl1: 'Clearance between the tab plate and the moose plate', cl2: 'Clearance between the plates', beh: 'Horizontal bolt edge distance from the moose plate edge',
    bev: 'Vertical bolt edge distance from the moose plate edge', bn: 'Number of bolts', bsp: 'Bolt spacing', bce: 'Moose plate edge distance from the cope',
    bml: 'Moose plate length from the bolt group origin', wlv: 'Lifting hole in the column web: vertical location', wlt: 'Lifting hole in the column web: tolerance',
    mlt: 'Lifting hole in the moose plates: tolerance', mlv: 'Lifting hole in the moose plates: vertical location', rh: 'Weld access holes', rt: 'Weld access hole type',
    rd: 'Weld access hole diameter', rhh: 'Weld access hole height', rc: 'Weld access hole centre from the part edge', rr: 'Weld access hole radius',
    pv: 'Vertical bolt group location', ph: 'Horizontal bolt group location' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T125 = { help: 'conn_125_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('cl1', '1', { at: [80, 30], dv: 0, tip: 'Clearance between the tab plate and the moose plate' }),
        TKF('cl2', '2', { at: [80, 60], dv: 80, tip: 'Clearance between the plates (the two plate pairs on a flange)' })] },
      { name: 'Parts', parts: [['Tab plate', 'TAB PLATE', { t: 'tt', b: 'tb', h: 'th' }], ['Moose plate', 'MOOSE PLATE', { t: 'mt', b: 'mb', h: 'mh' }]] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('beh', '1', { at: [85, 20], dv: 40, tip: 'Horizontal bolt edge distance from the moose plate edge' }),
        TKF('bev', '2', { at: [85, 10], dv: 30, tip: 'Vertical bolt edge distance from the moose plate edge' }),
        TKF('bn', '3', { at: [10, 20], dv: 2, tip: 'Number of bolts' }),
        TKF('bsp', '4', { at: [10, 30], dv: '70', tip: 'Bolt spacing (a value for each space: 3 bolts, 2 values)' }),
        TKF('bce', '5', { at: [10, 50], dv: 100, tip: 'Moose plate edge distance from the cope (below the bolt group origin)' }),
        TKF('bml', '6', { at: [10, 75], dv: 250, tip: 'Moose plate length from the bolt group origin' })],
        groups: [['Lifting holes', [TKF('wlv', 'Column web: vertical location', { ph: 'none', tip: 'Vertical location of the lifting hole in the column web (below the joint; blank: no hole)' }),
          TKF('wlt', 'Column web: tolerance', { dv: 0, tip: 'Lifting hole tolerance for the column web hole (the hole is the bolt size + the tolerance)' }),
          TKF('mlt', 'Moose plate: tolerance', { ph: 'bolt tolerance', tip: 'Lifting hole tolerance for the moose plate hole (the hole is the bolt size + the tolerance)' }),
          TKF('mlv', 'Moose plate: vertical location', { dv: 100, tip: 'Vertical location of the lifting hole in the moose plates (above the moose plate bottom)' })]],
          ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Slotted holes'])] },
      T4.find(t => t.name === 'General'),
      { name: 'Rat holes', groups: [['Weld access holes', [
        TKF('rh', 'Location', { type: 'sel', dv: 'none', opts: [tkOpt('none', 'None'), tkOpt('both', 'Both'), tkOpt('top', 'Top'), tkOpt('bottom', 'Bottom')] }),
        TKF('rt', 'Type', { type: 'sel', dv: 'std', opts: [tkOpt('std', 'Standard (1)'), tkOpt('drill', 'Drilled hole (2)'), tkOpt('quarter', 'Quarter circle (3)')] }),
        TKF('rd', 'Standard: hole diameter', { dv: 30 }), TKF('rhh', 'Standard / drilled: hole height', { dv: 50 }),
        TKF('rc', 'Drilled: hole centre from the part edge', { dv: 30 }), TKF('rr', 'Drilled / quarter circle: hole radius', { dv: 15 })]]] },
      { name: 'Parameters', groups: [['Bolt group location', [TKF('pv', 'Vertical bolt group location', { dv: 64, tip: 'From the joint up to the bolt group origin (the lowest bolt)' }),
        TKF('ph', 'Horizontal bolt group location', { ph: 'moose plate width - horizontal edge', tip: 'From the column flange face to the bolt column' })]]] },
      T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp125 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const ccw = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], r = pts[(i + 1) % pts.length]; s += p[0] * r[1] - r[0] * p[1]; } return s < 0 ? pts.slice().reverse() : pts; };
    const gen125 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const yA = best.a.clone().sub(O).dot(Yd), yB = best.b.clone().sub(O).dot(Yd), bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3);
      const mt = num(q.mt, 10) * U, mb = num(q.mb, 180) * U, tt = num(q.tt, 10) * U, tb = num(q.tb, 180) * U, c1 = num(q.cl1, 0) * U, c2 = num(q.cl2, 80) * U;
      const eh = num(q.beh, 40) * U, ev = num(q.bev, 30) * U, n = Math.max(1, num(q.bn, 2) | 0), sp = list(q.bsp, n, 70), pv = num(q.pv, 64) * U, uB = num(q.ph, mb / U - eh / U) * U;
      const xs = [pv]; for (const v of sp) xs.push(xs[xs.length - 1] + v * U); const xTop = xs[xs.length - 1] + ev;
      // the moose plate: from the bolt origin less its length (or the plate height from the top) up to the top bolt + the edge, coped at the
      // column side from the cope edge (below the bolt origin) up, leaving the outer strip (twice the horizontal edge) that carries the bolts
      const xBot = blank(q.mh) || !(+q.mh > 0) ? pv - num(q.bml, 250) * U : xTop - num(q.mh, 0) * U, xC = pv - num(q.bce, 100) * U, uC = Math.max(0, mb - 2 * eh);
      const xT0 = pv - ev, xT1 = blank(q.th) || !(+q.th > 0) ? xTop : xT0 + num(q.th, 0) * U;
      const lD = (bolt + num(q.mlt, tol)) * U, lX = xBot + num(q.mlv, 100) * U, a = num(q.a, 6), groups = [], moose = [], tabs = [];
      for (const f of [1, -1]) {
        const oA = yA + f * MA.h / 2 * U, oB = yB + f * MB.h / 2 * U, Y = (o, u) => o + f * u;
        for (const s of [1, -1]) {
          const zM0 = s * c2 / 2, zM1 = s * (c2 / 2 + mt), zT0 = s * (c2 / 2 + mt + c1), zT1 = s * (c2 / 2 + mt + c1 + tt);
          const pts = uC > 0.01 * U && xC < xTop - 0.01 * U ? [[xBot, Y(oA, 0)], [xBot, Y(oA, mb)], [xTop, Y(oA, mb)], [xTop, Y(oA, uC)], [xC, Y(oA, uC)], [xC, Y(oA, 0)]]
            : [[xBot, Y(oA, 0)], [xBot, Y(oA, mb)], [xTop, Y(oA, mb)], [xTop, Y(oA, 0)]];
          let m = F.poly(ccw(pts), zM0, zM1), t = F.box(xT0, xT1, oB, Y(oB, tb), zT0, zT1);
          // the moose plate lifting hole: below the cope, on the bolt column
          m = m.subtract(stCyl(F.P(lX, Y(oA, uB), Math.min(zM0, zM1) - 1 * U), F.Z.toArray(), lD / 2, mt + 2 * U, 24));
          // the grip is the plates (the clearance between them is air); the holes run through both plates and the clearance
          const bl = xs.map(x => F.P(x, Y(oA, uB), zT1 + s * 0.1 * U)), grip = mt + tt + 2 * U, BB = stBolts(bl, F.Z.clone().multiplyScalar(-s).toArray(), bolt, grip, U);
          for (const x of xs) { const hc = stCyl(F.P(x, Y(oA, uB), zT1 + s * 1 * U), F.Z.clone().multiplyScalar(-s).toArray(), (bolt + tol) / 2 * U, mt + c1 + tt + 2 * U, 24); m = m.subtract(hc); t = t.subtract(hc); }
          moose.push(m); tabs.push(t); groups.push([BB, bl.length, (mt + c1 + tt) / U + 2 * bolt]);
        }
      }
      for (const m of moose) plate('MOOSE PLATE', m, mt / U);
      for (const t of tabs) plate('TAB PLATE', t, tt / U);
      // the lifting hole in the lower column web (below the joint)
      if (!blank(q.wlv) && isFinite(+q.wlv)) cut(A.id, stCyl(F.P(-num(q.wlv, 0) * U, yA, -BIG / 100), F.Z.toArray(), (bolt + num(q.wlt, 0)) / 2 * U, BIG / 50, 24));
      // the weld access holes in the web at the column ends, against each flange (Both / Top = the upper column / Bottom = the lower column)
      const rh = q.rh || 'none';
      for (const [P, M, y0, sx, on] of [[B, MB, yB, 1, rh === 'both' || rh === 'top'], [A, MA, yA, -1, rh === 'both' || rh === 'bottom']]) {
        if (!on) continue; const zw = ((M.tw || 10) / 2 + (M.r || 0) + 2) * U;
        for (const f of [1, -1]) {
          const yi = y0 + f * (M.h / 2 - (M.tf || 10)) * U, Y = u => yi - f * u;
          // the quarter circle: centred on the web / flange corner at the column end, in the web only
          if (q.rt === 'quarter') { const r = num(q.rr, 15) * U, pts = [[-sx * 1 * U, Y(0)]]; for (let i = 0; i <= 12; i++) { const th = i * Math.PI / 24; pts.push([sx * r * Math.cos(th), Y(r * Math.sin(th))]); }
            pts.push([-sx * 1 * U, Y(r)]); cut(P.id, F.poly(ccw(pts), -zw, zw)); continue; }
          if (q.rt === 'drill') { const r = num(q.rr, 15) * U, xc = num(q.rc, 30) * U; cut(P.id, F.box(-sx * 1 * U, sx * num(q.rhh, 50) * U, Y(0), Y(r), -zw, zw)); cut(P.id, stCyl(F.P(sx * xc, Y(r), -zw), F.Z.toArray(), r, 2 * zw, 24)); continue; }
          const d = num(q.rd, 30) * U, hh = Math.max(d / 2, num(q.rhh, 50) * U);
          cut(P.id, F.box(-sx * 1 * U, sx * (hh - d / 2), Y(0), Y(d), -zw, zw)); cut(P.id, stCyl(F.P(sx * (hh - d / 2), Y(d / 2), -zw), F.Z.toArray(), d / 2, 2 * zw, 24));
        }
      }
      for (const [BB, nb, L] of groups) bolts(BB, nb, L);
      weld('Moose plate to lower column', a, 4 * 2 * (xC - xBot) / U);
      weld('Tab plate to upper column', a, 4 * 2 * (xT1 - xT0) / U);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T125' && X.c.q && +X.c.q.t125 === 1 && X.A && X.B && X.A.st && X.B.st) return gen125(X); return sp125(X); };
  }
