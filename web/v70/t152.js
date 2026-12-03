  // == T152 == (main session, docs/steel/PARITY.md "T152 · 2L Splice (152)"; video jAMouaT2uWk (Tritio Darma, Tekla 2021), help help_152_2025)
  // v69 built T152 through FAM.SP's generic cover plates. Tekla's 2L Splice (152) (help: "connects a beam to a beam, or a column to a column
  // with welded and bolted L profile angles"; objects: L profiles, flange plates, bolts, welds): at each beam end an angle pair, one either
  // side of the web, the web legs bolted through the web (Primary bolts on the main part, Secondary bolts on the secondary part), the
  // outstanding legs facing each other across the gap (Picture 1: the distance between the angles) and bolted through both across it; the
  // angles end the edge distance (Picture 2) from the beam edges; Parts: Secondary side L / Primary side L profiles, top / bottom flange plates
  // (made when a thickness is entered) welded over the flanges with the overlaps of the Parameters tab; Parameters: main / secondary angle
  // longest leg perpendicular or parallel to the web, angle location (far and near / near / far).
  // Video 1: Picture 50 between the angles, 100 edge distance; Primary side L L100X100X13; bolts M16 tolerance 5 both groups, primary spacing
  // 60, workshop (3:00 - 6:00); 5 bolt rows (the picture). New components only ('t152: 1'); older T152s keep v69's plates.
  // Not built: the main / secondary fitting types other than square, the angle orientation to the symbol (stored), slotted holes, Analysis.
  Object.assign(CONN.T152.def, { t152: 1, a: 6, gl52: 50, ed52: '', mf52: 'square', sf52: 'square', ao52: 'secondary', ppL52: 'L100*100*10', psL52: '',
    tt52: '', tb52: '', bt52: '', bb52: '', o152: 100, o252: 100, o352: 100, o452: 100, ma52: 'perp', sa52: 'perp', al52: 'both',
    sv52: '', sn52: 3, ssp52: '70', se52: 40, pb52: '', pt52: '', pv52: '', pn52: '', psp52: '', pe52: '' });
  Object.assign(ST_LBL, { t152: '2L Splice (152) as Tekla (angle pairs on both beam ends bolted to the webs and to each other across the gap, flange plates)',
    gl52: 'Distance between the L profile angles', ed52: 'L profile angle edge distance from the beam edge', mf52: 'Main part fitting type', sf52: 'Secondary part fitting type',
    ao52: 'Angle orientation', ppL52: 'Primary side L', psL52: 'Secondary side L', tt52: 'Top flange plate thickness', tb52: 'Top flange plate width',
    bt52: 'Bottom flange plate thickness', bb52: 'Bottom flange plate width', o152: 'Top plate overlap on the main part', o252: 'Top plate overlap on the secondary part',
    o352: 'Bottom plate overlap on the main part', o452: 'Bottom plate overlap on the secondary part', ma52: 'Main part angle', sa52: 'Secondary part angle', al52: 'Angle location',
    sv52: 'Secondary bolts: vertical bolt group position', sn52: 'Secondary bolts: number of bolts', ssp52: 'Secondary bolts: bolt spacing', se52: 'Secondary bolts: edge distance',
    pb52: 'Primary bolts: bolt size', pt52: 'Primary bolts: tolerance', pv52: 'Primary bolts: horizontal bolt group position', pn52: 'Primary bolts: number of bolts',
    psp52: 'Primary bolts: bolt spacing', pe52: 'Primary bolts: edge distance' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const fit = k => TKF(k, k === 'mf52' ? 'Main part fitting type' : 'Secondary part fitting type', { type: 'sel', dv: 'square', opts: [tkOpt('square', 'Square fitting'), tkOpt('bevel', 'Bevel'), tkOpt('conn', 'Connection')] });
    const leg = (k, l) => TKF(k, l, { type: 'sel', dv: 'perp', opts: [tkOpt('perp', 'Longest leg perpendicular to the beam web'), tkOpt('par', 'Longest leg parallel with the beam web')] });
    TKD.T152 = { help: 'conn_152_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('gl52', '1', { at: [50, 10], dv: 50, tip: 'Distance between the L profile angles (their outstanding legs)' }),
        TKF('ed52', '2', { at: [50, 90], ph: 'flange + root radius + 5', tip: 'L profile angle edge distance from the beam edge (top and bottom)' })],
        groups: [['Fitting', [fit('mf52'), fit('sf52'), TKF('ao52', 'Angle orientation', { type: 'sel', dv: 'secondary', opts: [tkOpt('secondary', 'Angles aligned with the secondary part'), tkOpt('main', 'Angles aligned with the main part'), tkOpt('symbol', 'Angles aligned with the connection symbol')] })]]] },
      { name: 'Parts', parts: [['Top Flg plate', 'FLANGE PLATE', { t: 'tt52', b: 'tb52' }], ['Btm Flg plate', 'FLANGE PLATE', { t: 'bt52', b: 'bb52' }]],
        groups: [['Angles', [TKF('psL52', 'Secondary side L', { ph: 'as the primary side', tip: 'Angle profile, e.g. L100*100*10' }), TKF('ppL52', 'Primary side L', { dv: 'L100*100*10' })]]] },
      { name: 'Bolts', groups: [['Secondary bolts', [TKF('sv52', '1 · Vertical bolt group position', { ph: 'centred', tip: 'From the top of the angle to the first bolt row' }),
          TKF('sn52', '2 · Number of bolts', { dv: 3 }), TKF('ssp52', '3 · Bolt spacing', { dv: '70' }), TKF('se52', '4 · Bolt edge distance', { dv: 40, tip: 'From the bolt to the toe of the leg' })]],
        ['Primary bolts', [TKF('pb52', 'Bolt size', { ph: 'as the secondary bolts' }), TKF('pt52', 'Tolerance', { ph: 'as the secondary bolts' }),
          TKF('pv52', '1 · Horizontal bolt group position', { ph: 'leg - edge', tip: 'From the back of the outstanding leg to the bolt line on the main part web' }),
          TKF('pn52', '2 · Number of bolts', { ph: 'as the secondary' }), TKF('psp52', '3 · Bolt spacing', { ph: 'as the secondary' }), TKF('pe52', '4 · Bolt edge distance', { ph: 'as the secondary' })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Slotted holes'])] },
      T4.find(t => t.name === 'General'),
      { name: 'Parameters', groups: [['Flange plate overlap', [TKF('o152', '1 · Top plate overlap on the main part', { dv: 100 }), TKF('o252', '2 · Top plate overlap on the secondary part', { dv: 100 }),
          TKF('o352', '3 · Bottom plate overlap on the main part', { dv: 100 }), TKF('o452', '4 · Bottom plate overlap on the secondary part', { dv: 100 })]],
        ['Angles', [leg('ma52', 'Main part angle'), leg('sa52', 'Secondary part angle'),
          TKF('al52', 'Angle location', { type: 'sel', dv: 'both', opts: [tkOpt('both', 'Far and near side'), tkOpt('near', 'Near side'), tkOpt('far', 'Far side')] })]]] },
      T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp152 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v, pos = v => !blank(v) && +v > 0;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const ccw = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], r = pts[(i + 1) % pts.length]; s += p[0] * r[1] - r[0] * p[1]; } return s < 0 ? pts.slice().reverse() : pts; };
    const angle = s => { const m = /^L\s*([\d.]+)\s*[*xX]\s*([\d.]+)\s*[*xX]\s*([\d.]+)$/i.exec(String(s || '').trim()); return m ? { a: +m[1], b: +m[2], t: +m[3] } : null; };
    const gen152 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const Fa = stFrame3(O, Xd, F.Z), yA = best.a.clone().sub(O).dot(Yd), yB = best.b.clone().sub(O).dot(Yd);
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), pbolt = num(q.pb52, bolt), ptol = num(q.pt52, pbolt === bolt ? tol : pbolt <= 24 ? 2 : 3), a = num(q.a, 6);
      const g = num(q.gl52, 50) * U, prP = angle(q.ppL52) || { a: 100, b: 100, t: 10 }, prS = angle(q.psL52) || prP;
      const sides = q.al52 === 'near' ? [1] : q.al52 === 'far' ? [-1] : [1, -1];
      // the beams cut back square to the backs of the outstanding legs
      cut(A.id, F.box(-g / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); cut(B.id, F.box(-BIG, g / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
      const sN = Math.max(1, num(q.sn52, 3) | 0), sSp = list(q.ssp52, sN, 70), sE = num(q.se52, 40) * U;
      const pN = Math.max(1, num(q.pn52, sN) | 0), pSp = blank(q.psp52) ? list(q.ssp52, pN, 70) : list(q.psp52, pN, 70), pE = num(q.pe52, sE / U) * U;
      const groups = [], angs = [];
      // the bolts across the gap: the secondary bolt rows, at the edge distance from the toe of the shorter outstanding leg (both legs carry them)
      const LoOf = (pr, lk) => (lk === 'par' ? Math.min(pr.a, pr.b) : Math.max(pr.a, pr.b)) * U, edS = num(q.ed52, (MB.tf || 10) + (MB.r || 0) + 5) * U, LaS = Math.max(10 * U, MB.h * U - 2 * edS);
      const totS = sSp.reduce((s, v) => s + v, 0) * U, ysG = [yB + (blank(q.sv52) ? totS / 2 : LaS / 2 - num(q.sv52, 0) * U)]; for (const v of sSp) ysG.push(ysG[ysG.length - 1] - v * U);
      const wG = (MB.tw || 8) * U / 2 + Math.min(LoOf(prP, q.ma52), LoOf(prS, q.sa52)) - sE;
      for (const [P, M, pr, d, y0, lk, isMain] of [[A, MA, prP, -1, yA, q.ma52, true], [B, MB, prS, 1, yB, q.sa52, false]]) {
        const t = pr.t * U, lo = Math.max(pr.a, pr.b) * U, sh = Math.min(pr.a, pr.b) * U, Lo = lk === 'par' ? sh : lo, Lw = lk === 'par' ? lo : sh;   // the outstanding / web leg
        const ed = num(q.ed52, (M.tf || 10) + (M.r || 0) + 5) * U, La = Math.max(10 * U, M.h * U - 2 * ed), tw = (M.tw || 8) * U, xb = d * g / 2, w0 = tw / 2;
        // the bolt rows: centred on the angle, or from its top (vertical bolt group position)
        const n = isMain ? pN : sN, sp = isMain ? pSp : sSp, tot = sp.reduce((s, v) => s + v, 0) * U, ys = [];
        const yTop = y0 + (blank(q.sv52) ? tot / 2 : La / 2 - num(q.sv52, 0) * U); ys.push(yTop); for (const v of sp) ys.push(ys[ys.length - 1] - v * U);
        const e = isMain ? pE : sE, xw = isMain && !blank(q.pv52) ? xb + d * num(q.pv52, 0) * U : xb + d * (Lw - e), bd = isMain ? pbolt : bolt, bt = isMain ? ptol : tol;
        for (const s of sides) {
          const pts = ccw([[xb, s * w0], [xb, s * (w0 + Lo)], [xb + d * t, s * (w0 + Lo)], [xb + d * t, s * (w0 + t)], [xb + d * Lw, s * (w0 + t)], [xb + d * Lw, s * w0]]);
          // the angle: the L section in the (along, across the web) plane, its length up the web
          let m = C.placeInFrame(C.extrudeRegions([{ outer: pts.map(p => [p[0], -p[1]]).reverse(), holes: [] }], La)[0], { origin: F.P(0, y0 - La / 2, 0).toArray(), u: Xd.toArray(), v: F.Z.clone().multiplyScalar(-1).toArray(), n: Yd.toArray() });
          // the web leg holes (web bolts) and the outstanding leg holes (the bolts across the gap)
          for (const yy of ys) { m = m.subtract(stCyl(F.P(xw, yy, -(w0 + t + 1 * U)), F.Z.toArray(), (bd + bt) / 2 * U, tw + 2 * t + 2 * U, 24));
          }
          for (const yy of ysG) m = m.subtract(stCyl(F.P(xb + d * (t + 1 * U), yy, s * wG), Xd.clone().multiplyScalar(-d).toArray(), (bolt + tol) / 2 * U, t + 2 * U, 24));
          angs.push([m, pr, s]);
        }
        // the web bolts through the web and the angles' web legs (head on the near side angle)
        const s0 = sides[0], grip = tw + sides.length * t, zh = s0 * (w0 + t) + s0 * 0.1 * U, bl = ys.map(yy => F.P(xw, yy, sides.length === 2 ? zh : (s0 > 0 ? w0 + t + 0.1 * U : -(w0 + t) - 0.1 * U)));
        for (const yy of ys) cut(P.id, stCyl(F.P(xw, yy, -(w0 + 1 * U)), F.Z.toArray(), (bd + bt) / 2 * U, tw + 2 * U, 24));
        groups.push([stBolts(bl, F.Z.clone().multiplyScalar(-s0).toArray(), bd, grip, U), bl.length, grip / U + 2 * bd, bd]);
      }
      // the bolts across the gap: through both outstanding legs (head on the main side)
      { const tP = prP.t * U, tS = prS.t * U;
        for (const s of sides) { const bl = ysG.map(yy => F.P(-g / 2 - tP - 0.1 * U, yy, s * wG));
          groups.push([stBolts(bl, Xd.toArray(), bolt, tP + tS, U), bl.length, (tP + tS + g) / U + 2 * bolt, bolt]); } }
      for (const [m, pr] of angs) plate('ANGLE', m, pr.t, 'L' + pr.a + '*' + pr.b + '*' + pr.t);
      // the flange plates over the flanges across the gap (made when a thickness is entered), welded to both beams
      const fl = [];
      for (const [tk, bk, oM, oS, f] of [[q.tt52, q.tb52, q.o152, q.o252, 1], [q.bt52, q.bb52, q.o352, q.o452, -1]]) {
        if (!pos(tk)) continue; const tf = +tk * U, bw = num(bk, MA.b) * U, x0 = -g / 2 - num(oM, 100) * U, x1 = g / 2 + num(oS, 100) * U, yf = yA + f * MA.h / 2 * U;
        plate('FLANGE PLATE', F.box(x0, x1, Math.min(yf, yf + f * tf), Math.max(yf, yf + f * tf), -bw / 2, bw / 2), +tk); fl.push([f > 0 ? 'Top flange plate to beams' : 'Bottom flange plate to beams', 2 * ((x1 - x0) - g) / U]);
      }
      for (const [BB, nb, L, d] of groups) bolts(BB, nb, L, d);
      for (const [nm, len] of fl) weld(nm, a, len);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T152' && X.c.q && +X.c.q.t152 === 1 && X.A && X.B && X.A.st && X.B.st) return gen152(X); return sp152(X); };
  }
