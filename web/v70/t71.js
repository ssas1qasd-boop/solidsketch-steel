  // == T71 == (main session, docs/steel/PARITY.md "T71 · U.S. Base plate connection (71)"; two videos, inch)
  // v69 had T71 as the BP family's column-foot base plate (one pick, the column). Tekla's 71 (video 1 419IdVvVBvw, video 2 SbHbYS1mvSA):
  // "Pick main part" = the BEAM, "Pick secondary part (at the maximum 1)" = the COLUMN standing on it. The base plate lies on the beam's
  // top flange under the column (Parts: b = along the beam, h = across it), bolted through the beam's top flange (Bolts: across the beam
  // 'cols' at 'gauge', along it 'rows' at the spacing list 'pitch', e.g. "152.4 177.8 152.4"); beam web stiffeners (Beam Stiff) on both
  // sides of the beam web under the column flanges, their web-side corners chamfered; column stiffeners 3 / 6 (Stiffeners: positions) on
  // the column's web line outside its flanges, the inner bottom corner chamfered. The column is cut at the plate's top. Only for
  // components saved after v70 ('t71: 1') with two parts (beam, column); one pick (the column) keeps v69's base plate.
  Object.assign(CONN.T71.def, { t71: 1, bp: '', hp: '', pext: 75, rows: 2, pitch: '', cols: 2, gauge: '', e: 40, bst: 10, bsb: '', bsh: '', bsc: 15,
    spos: '', tcs: 6, bcs: '', hcs: 100, ccs: 25 });
  Object.assign(CONN.T71, { parts: ['main part', 'secondary part'] });   // Tekla: "Pick main part" (the beam), "Pick secondary part (at the maximum 1)" (the column)
  Object.assign(ST_LBL, { t71: 'U.S. Base plate (71) as Tekla (column on a beam: plate on the beam flange, beam stiffeners)', bp: 'Plate length along the beam (blank = column + 2 x extension)',
    hp: 'Plate width across the beam (blank = beam flange width)', pext: 'Plate beyond the column (blank length)', bst: 'Beam stiffener thickness (0 = none)', bsb: 'Beam stiffener width (blank = to the flange edge less 3)',
    bsh: 'Beam stiffener height (blank = between the flanges)', bsc: 'Beam stiffener chamfer', spos: 'Column stiffener positions (3 6: on the web line outside the flanges)',
    tcs: 'Column stiffener thickness', bcs: 'Column stiffener length (blank = to the plate end)', hcs: 'Column stiffener height', ccs: 'Column stiffener chamfer' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    TKD.T71 = { help: 'conn_71_help', tabs: [
      { name: 'Picture', pic: 'base', dims: [TKF('ccs', '3 · 6 chamfer', { at: [20, 30], dv: 25, tip: 'Column stiffeners 3 and 6: chamfer at the column flange and the plate' }),
        TKF('bsc', 'Beam stiffener chamfer', { at: [20, 60], dv: 15, tip: 'Beam stiffeners: chamfer at the beam web and flanges' })] },
      { name: 'Parts', parts: [['Plate', 'BASE PLATE', { t: 't', b: 'bp', h: 'hp' }], ['Stiffeners 3,6,7,8', 'STIFFENER', { t: 'tcs', b: 'bcs', h: 'hcs' }],
        ['Beam Stiff', 'BEAM STIFFENER', { t: 'bst', b: 'bsb', h: 'bsh' }]] },
      { name: 'Parameters', pic: 'base', dims: [TKF('pext', 'Plate beyond the column', { at: [20, 30], dv: 75 })] },
      { name: 'Stiffeners', pic: 'base', dims: [TKF('spos', 'Stiffener positions (1-8)', { type: 'list', at: [20, 30], ph: 'e.g. 3 6' })] },
      { name: 'Beam Stiff', pic: 'base', dims: [TKF('bsc', 'Chamfer', { at: [20, 30], dv: 15 })] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('cols', 'Across the beam', { at: [64, 40], tip: 'Number of bolts across the beam' }), TKF('gauge', 'spacing', { at: [83, 40], ph: 'auto', tip: 'Bolt spacing across (blank = the plate width less 2 x max(35, 1.5 d))' }),
        TKF('rows', 'Along the beam', { at: [8, 90], tip: 'Number of bolts along the beam' }), TKF('pitch', 'spacings', { type: 'list', at: [30, 90], ph: 'auto', tip: 'Bolt spacings along the beam, e.g. 152.4 177.8 152.4 (blank = the plate length less 2 x the edge distance)' }),
        TKF('e', 'Edge distance', { at: [8, 66], dv: 40 })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('Design')].filter(Boolean) };
  }
  {
    const bp71 = FAM.BP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list71 = (s, n, dflt) => { const out = []; for (const tok of String(blank(s) ? '' : s).trim().split(/[\s,]+/)) { if (!tok) continue; const m = /^(\d+)\*(-?\d+(?:\.\d+)?)$/.exec(tok); if (m) for (let i = 0; i < +m[1]; i++) out.push(+m[2]); else if (isFinite(+tok)) out.push(+tok); }
      if (!out.length) for (let i = 0; i < n - 1; i++) out.push(dflt); while (out.length < n - 1) out.push(out[out.length - 1]); return out.slice(0, Math.max(0, n - 1)); };
    const gen71 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; const BIG = v49Big();
      const M = stMF(A.st), R = stMF(X.B.st); const Zd = new THREE.Vector3(0, 0, 1);
      if (Math.abs(M.a.z) > 0.2 || Math.abs(R.a.z) < 0.8) return bp71(X);   // the main part is not a level beam, or the secondary not a column: v69
      const Pc = R.c1.z <= R.c2.z ? R.c1 : R.c2, Xd = M.a.clone().setZ(0).normalize(), Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize();
      const up = M.eh.clone().multiplyScalar(M.eh.dot(Zd) >= 0 ? 1 : -1), s0 = Pc.clone().sub(M.c1).dot(M.a), Q = M.c1.clone().addScaledVector(M.a, s0).addScaledVector(up, M.h / 2 * U);
      const O = Pc.clone(); O.z = Q.z; const F = stFrame3(O, Xd, Yd), yW = Q.clone().sub(O).dot(Yd);   // yW: the beam web line in the plate frame
      const E = R.eh.clone().setZ(0); if (E.length() < 1e-6) return bp71(X); E.normalize(); const along = Math.abs(E.dot(Xd)) > 0.5;
      const cX = (along ? R.h : R.b) * U, tfc = along ? R.tf * U : 0;
      const t = num(q.t, 25) * U, Lp = num(q.bp, 0) > 0 ? +q.bp * U : cX + 2 * num(q.pext, 75) * U, Wp = num(q.hp, 0) > 0 ? +q.hp * U : M.b * U;
      let bp = F.box(-Lp / 2, Lp / 2, -Wp / 2, Wp / 2, 0, t);
      // the bolts: through the plate and the beam's top flange, centred on the column
      const d = +q.bolt || 20, n = Math.max(1, num(q.rows, 2) | 0), nc = Math.max(1, num(q.cols, 2) | 0), e = num(q.e, 40) * U, edg = Math.max(35, 1.5 * d);
      const ps = list71(q.pitch, n, n > 1 ? (Lp - 2 * e) / U / (n - 1) : 0).map(v => v * U), Ls = ps.reduce((a, b) => a + b, 0);
      const gg = num(q.gauge, Math.max(0, Wp / U - 2 * edg)) * U, tkL = q.blrule === 'tekla', grip = t + M.tf * U + (tkL ? 0 : 2 * U), bl = [];
      for (let i = 0, x = -Ls / 2; i < n; x += ps[i] || 0, i++) for (let j = 0; j < nc; j++) bl.push(F.P(x, (j - (nc - 1) / 2) * gg, t + (tkL ? 0 : 0.1 * U)));
      const BB = stBolts(bl, [0, 0, -1], d, grip, U);
      for (const hc of BB.holes) { bp = bp.subtract(hc); cut(A.id, hc); }
      cut(X.B.id, F.box(-BIG, BIG, -BIG, BIG, -BIG, t));   // the column ends on the plate
      plate('BASE PLATE', bp, t / U);
      bolts(BB, bl.length, tkL ? tkBoltLen70(d, grip / U) : grip / U + 2 * d);
      const tw = M.tw * U, zT = -M.tf * U, zB = -(M.h - M.tf) * U, aw = Math.min(+q.a || 6, Math.floor(0.7 * Math.min(t / U, M.tw, M.tf) * 10) / 10);
      weld('Column to base plate', aw, (R.p.P || 1.5) * 1000);
      // beam stiffeners: both sides of the beam web, under the column flanges (centre lines); chamfered at the web-flange corners (never less than the root radius)
      const ts = num(q.bst, 10) * U;
      if (ts > 0) { const bw = num(q.bsb, 0) > 0 ? +q.bsb * U : Math.max(10 * U, (M.b - M.tw) / 2 * U - 3 * U), hh = num(q.bsh, 0) > 0 ? Math.min(+q.bsh * U, zT - zB) : zT - zB, c = Math.min(Math.max(num(q.bsc, 15), (M.r || 0) + 0.5) * U, bw / 2, hh / 2);   /* at least the root radius (+0.5): the fillet runs r down the web */
        for (const xs of [-(cX / 2 - tfc / 2), cX / 2 - tfc / 2]) { const FS = stFrame3(F.P(xs, 0, 0), Yd, Zd);
          for (const sg of [1, -1]) { const y0 = yW + sg * tw / 2, y1 = yW + sg * (tw / 2 + bw), za = zT, zb = zT - hh;
            plate('BEAM STIFFENER', FS.poly([[y0, za - c], [y0 + sg * c, za], [y1, za], [y1, zb], [y0 + sg * c, zb], [y0, zb + c]].map(p => p), -ts / 2, ts / 2), ts / U);
            weld('Beam stiffener to beam', Math.min(aw, Math.floor(0.7 * Math.min(ts / U, M.tw) * 10) / 10), 2 * (hh + 2 * bw) / U); } } }
      // column stiffeners 3 / 6: on the column web line, outside the flanges (towards the plate ends); chamfered at the flange and the plate
      const pos = String(blank(q.spos) ? '' : q.spos).split(/[\s,]+/).filter(Boolean).map(Number);
      const tcs = num(q.tcs, 6) * U, hc = num(q.hcs, 100) * U;
      for (const p of pos.filter(p => p === 3 || p === 6)) { const sg = p === 3 ? -1 : 1, L0 = cX / 2, L1 = num(q.bcs, 0) > 0 ? L0 + +q.bcs * U : Lp / 2, c = Math.min(num(q.ccs, 25) * U, (L1 - L0) / 2, hc / 2);
        const dir = along ? Xd : Yd, FC = stFrame3(O, dir, Zd);
        if (L1 - L0 > 1 * U) { plate('STIFFENER', FC.poly([[sg * L0, t + c], [sg * (L0 + c), t], [sg * L1, t], [sg * L1, t + hc], [sg * L0, t + hc]], -tcs / 2, tcs / 2), tcs / U);
          weld('Column stiffener to column and plate', Math.min(aw, Math.floor(0.7 * tcs / U * 10) / 10), 2 * ((L1 - L0) + hc) / U); } }
      return X.out;
    };
    FAM.BP = X => X.c && X.c.type === 'T71' && X.c.q && +X.c.q.t71 === 1 && X.B && !X.B2 ? gen71(X) : bp71(X);
  }
