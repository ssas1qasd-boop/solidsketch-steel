  // == T129 == (main session, docs/steel/PARITY.md "T129 · Beam with stiffener (129)"; help conn_129_help; videos KdLpbvZPCx8 (Gani sk),
  // 5D3UFfJ1fLA (Tritio Darma))
  // v69 had T129 as the generic ST tab with stiffener plates (a short tab on the main part's face). Tekla's 129 (help 2025, its Picture tab
  // pictures): "connects a beam to another beam with a bolted and welded shear tab": a FULL DEPTH shear tab welded to the main beam's web
  // between its flanges (2: the gap to the flanges), reaching out past the main flange edge under the secondary, the bolts there; its
  // lower edge runs diagonally from the bolt zone down to the main bottom flange, ending at 3 from the main flange edge; the secondary ends
  // at 1 beyond the main flange edge (no cope into the main part) and its bottom flange is stripped 4 beyond the tab where the tab crosses
  // it; chamfers at the tab's web corners (Plates tab). An optional beam stiffener on the main web's other side (Stiffeners tab).
  // Only for components saved after v70 ('t129: 1') on a main BEAM's web; older ones and other cases keep v69's tab.
  Object.assign(CONN.T129.def, { t129: 1, g1: 10, g2: 0, d3: '', strip: 20, tc: '', eh: '', refV: '', posV: '', stt: '' });
  Object.assign(ST_LBL, { t129: 'Beam with stiffener (129) as Tekla (full depth shear tab)', g1: 'Cut of the secondary part (beyond the main flange edge)', g2: 'Shear tab gap to the main part flanges', d3: 'Tab corner distance from the main flange edge',
    strip: 'Strip of the secondary flange beyond the tab', tc: 'Shear tab chamfer at the web corners', stt: 'Beam stiffener thickness (blank: none)' });
  {
    const T4 = TKD.T146.tabs, tab = n => T4.find(t => t.name === n), cp = t => Object.assign({}, t, { dims: (t.dims || []).slice(), groups: (t.groups || []).map(g => [g[0], g[1].slice()]) });
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T129 = { help: 'conn_129_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [
        TKF('g1', '1', { at: [60, 15], tip: 'Cut of the secondary part: its end beyond the main part flange edge', dv: 10 }),
        TKF('g2', '2', { at: [10, 20], tip: 'Shear tab gap to the main part flanges', dv: 0 }),
        TKF('d3', '3', { at: [40, 85], tip: 'Distance from the shear tab corner to the main part flange edge (blank: 10)', dv: '' }),
        TKF('strip', '4', { at: [60, 75], tip: 'Size of the strip made to the secondary part flange, from the shear tab edge', dv: 20 })],
        groups: [offG('Not built', ['Beam end cut options (square only)', 'Beam flange / web cut options'])] },
      { name: 'Plates', parts: [['Tab plate', 'SHEAR TAB', { t: 't' }]], groups: [['Shear tab chamfers', [TKF('tc', 'Chamfer at the web corners', { ph: 'root radius + 5' })]]] },
      { name: 'Stiffeners', parts: [['Stiffener', 'STIFFENER', { t: 'stt' }]], groups: [offG('Not built', ['Stiffener chamfers'])] },
      cp(tab('Bolts')), tab('General'), tab('Welds') ].filter(Boolean) };
  }
  {
    const st129 = FAM.ST, blank = v => v === '' || v === undefined || v === null;
    const gen129 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, Bm = X.B, J = stJoint(A, Bm), M = J.M, Bp = J.B, BIG = 60000 * U, m184 = X.c.type === 'T184';   // T184: Full depth (184), below
      if (Math.abs(M.a.z) >= 0.9 || J.flange || M.p.kind !== 'I') return st129(X);   // Tekla's 129 is beam to beam (a main beam's web)
      const xu = J.X.dot(J.u) || 1, xw = J.xFace, xTip = xw + (M.b / 2 - M.tw / 2) * U / xu;   // the main web face and flange edge along the secondary
      const ycM = J.Pc.clone().sub(J.E).dot(J.Y), hi = (M.h / 2 - M.tf) * U, g2 = (+q.g2 || 0) * U;
      const yT0 = ycM + hi - g2, yB = ycM - hi + (m184 && !blank(q.g3) ? +q.g3 * U : g2), hs = Bp.h / 2 * U, yT = Math.min(yT0, hs - (Bp.tf + (Bp.r || 0) + 2) * U);   // under the main and the secondary top flanges (clear of the secondary's root radius)
      const t = q.t * U, z0 = Bp.tw / 2 * U, sg = q.side === -1 ? -1 : 1, tc = (blank(q.tc) ? (M.r || 10) + 5 : +q.tc) * U;   // the chamfer clears the main part's root radius
      // bolts: in the secondary's clear web, beyond the main flange edge
      const nC = Math.max(1, q.cols | 0); let n = q.rows ? q.rows | 0 : Math.max(2, tkRows(Bp.h)); const room = (Bp.h - 2 * (Bp.tf + (Bp.r || 10) + 5)) * U;
      while (n > 1 && ((n - 1) * q.pitch + 2 * q.e) * U > room + 1e-9) n--;
      const sp = (n - 1) * q.pitch * U, e = q.e * U, eH = blank(q.eh) ? e : +q.eh * U; let top = sp / 2;
      { const pv = blank(q.posV) ? NaN : +q.posV; if (q.refV === 'Top' && isFinite(pv)) top = hs - pv * U; else if (q.refV === 'Below' && isFinite(pv)) top = -hs + pv * U + sp; else if (q.refV === 'Middle') top = sp / 2 - (isFinite(pv) ? pv : 0) * U; }
      const xs = m184 ? xw + (blank(q.g1) ? 20 : +q.g1) * U / xu : xTip + (blank(q.g1) ? 10 : +q.g1) * U, xb0 = xs + eH, x1 = xb0 + (nC - 1) * q.pitchH * U + eH;
      const yo = Math.max(top - sp - e, yB + tc), xd = m184 ? x1 : Math.min(xTip - (blank(q.d3) ? 10 : +q.d3) * U, x1 - 1 * U);
      const F = stFrame3(J.E, J.X, J.Y);
      // a secondary skewed in plan (as T35): the tab reaches back past the web face and is clipped on it
      const s29 = Math.abs(J.Zb.dot(M.es)), sk = s29 > 0.0017 && s29 < 0.9987, xwb = sk ? xw - (z0 + t) * s29 / Math.sqrt(1 - s29 * s29) - 1 * U : xw;
      let tabM = F.poly(m184 ? [[xwb, yB + tc], [xw + tc, yB], [x1, yB], [x1, yT], [xw + tc, yT], [xwb, yT - tc]] : [[xwb, yB + tc], [xw + tc, yB], [xd, yB], [x1, yo], [x1, yT], [xw + tc, yT], [xwb, yT - tc]], Math.min(sg * z0, sg * (z0 + t)), Math.max(sg * z0, sg * (z0 + t)));
      if (sk) { const Fb = stFrame3(J.P(J.xFace, 0, 0), M.es.clone().multiplyScalar(Math.sign(J.X.dot(M.es)) || 1), J.Y); tabM = tabM.subtract(Fb.box(-BIG, 0, -BIG, BIG, -BIG, BIG)); }
      const bl = []; for (let j = 0; j < nC; j++) for (let i = 0; i < n; i++) bl.push(J.P(xb0 + j * q.pitchH * U, top - i * q.pitch * U, sg * (z0 + t + 0.1 * U)));
      const grip = t + Bp.tw * U + 2 * U, BB = stBolts(bl, J.Zb.clone().multiplyScalar(-sg).toArray(), q.bolt, grip, U);
      for (const hc of BB.holes) { tabM = tabM.subtract(hc); cut(Bm.id, hc); }
      // the secondary: square at 1 beyond the main flange edge; its bottom flange stripped to the tab's outer edge + 4 where the tab reaches below it
      if (m184) {   // T184: the secondary cut from the main web (1) and coped into the main part (v69's copes; a skew: parallel to the web, as T35)
        if (sk) { const Fb = stFrame3(J.P(J.xFace, 0, 0), M.es.clone().multiplyScalar(Math.sign(J.X.dot(M.es)) || 1), J.Y), g1 = (blank(q.g1) ? 20 : +q.g1) * U; cut(Bm.id, Fb.box(-BIG, g1, -BIG, BIG, -BIG, BIG));
          if (J.cope) { const cL = (M.b / 2 - M.tw / 2) * U + 15 * U; if (hs > J.yTop - 10 * U) cut(Bm.id, Fb.box(-BIG, cL, J.yTop - 10 * U, BIG, -BIG, BIG)); if (-hs < J.yBot + 10 * U) cut(Bm.id, Fb.box(-BIG, cL, -BIG, J.yBot + 10 * U, -BIG, BIG)); } }
        else J.cutEnd(xs, cut, Bm.id); }
      else if (sk) { const Fb = stFrame3(J.P(J.xFace, 0, 0), M.es.clone().multiplyScalar(Math.sign(J.X.dot(M.es)) || 1), J.Y); cut(Bm.id, Fb.box(-BIG, (M.b / 2 - M.tw / 2) * U + (blank(q.g1) ? 10 : +q.g1) * U, -BIG, BIG, -BIG, BIG)); }   // skewed: parallel to the main web
      else cut(Bm.id, J.box(-BIG, xs, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
      const yBf = -hs + Bp.tf * U; if (yB < yBf) cut(Bm.id, J.box(-BIG, x1 + (blank(q.strip) ? 20 : +q.strip) * U, -hs - 1 * U, yBf + ((Bp.r || 0) + 1) * U, -BIG / 10, BIG / 10));
      if (yT0 > hs - Bp.tf * U) { /* tops flush: the secondary's top flange sits on the main top flange level (no cut needed: it ends at xs, past the flange) */ }
      plate('SHEAR TAB', tabM, q.t); bolts(BB, bl.length, grip / U + 2 * q.bolt);
      weld('Shear tab to main part', q.a, 2 * ((yT - yB) + (xd - xw)) / U, [[xw, yB, sg * z0], [xw, yT, sg * z0], [xw, yT, sg * (z0 + t)], [xw, yB, sg * (z0 + t)]].map(v => J.P(v[0], v[1], v[2]).toArray()));
      // the optional beam stiffener: on the main web's other side, in the tab's plane, between the flanges (web corners chamfered)
      const stt = blank(q.stt) ? 0 : +q.stt * U;
      if (stt > 0) { const xm = xw - M.tw * U / xu, xe = xm - (M.b / 2 - M.tw / 2 - 5) * U / xu;
        plate('STIFFENER', F.poly([[xm, yB + tc], [xm - tc, yB], [xe, yB], [xe, yT0], [xm - tc, yT0], [xm, yT0 - tc]], Math.min(sg * z0, sg * z0 + sg * stt), Math.max(sg * z0, sg * z0 + sg * stt)), +q.stt); }
      return X.out;
    };
    FAM.ST = X => X.c && ((X.c.type === 'T129' && +X.q.t129 === 1) || (X.c.type === 'T184' && +X.q.t184 === 1)) && X.B && !X.B2 ? gen129(X) : st129(X);
  }
  // == T184 == Full depth (184) (docs/steel/PARITY.md "T184"; help conn_184_help; video cOJ7ymAG2q0, whose thumbnail is a frame of the dialog):
  // "connects two beams with a full depth shear tab, welded to the main beam web and flanges, bolted to the secondary web; a stiffener on
  // the other side of the main web optional". v69 had the ST tab with 'full' and an always-on stiffener. Built by the T129 generator above in
  // its 184 mode: the secondary cut 1 from the main web (default 20) and coped into the main part; the tab a rectangle between the main
  // flanges (2 / 3: the gaps to the top / bottom flange), web corners chamfered; no stiffener unless given. Only for components saved after
  // v70 ('t184: 1') on a main beam's web.
  Object.assign(CONN.T184.def, { t184: 1, g1: 20, g2: 0, g3: '', strip: 10, tc: '', eh: '', refV: '', posV: '', stt: '' });
  Object.assign(ST_LBL, { t184: 'Full depth (184) as Tekla (tab between the main flanges, secondary coped)', g3: 'Shear tab gap to the main part bottom flange' });
  { const T = { help: 'conn_184_help', tabs: TKD.T129.tabs.map(t => Object.assign({}, t, { dims: (t.dims || []).slice(), groups: (t.groups || []).map(g => [g[0], g[1].slice()]) })) };
    const pic = T.tabs.find(t => t.name === 'Picture'); pic.dims = [TKF('g1', '1', { at: [60, 15], tip: 'Cut of the secondary part, from the main part web', dv: 20 }), TKF('g2', '2', { at: [10, 20], tip: 'Shear tab gap to the main part top flange', dv: 0 }),
      TKF('g3', '3', { at: [10, 85], tip: 'Shear tab gap to the main part bottom flange (blank = 2)', dv: '' }), TKF('strip', '4', { at: [60, 75], tip: 'Strip of the secondary flange from the shear tab edge', dv: 10 })];
    TKD.T184 = T; }
