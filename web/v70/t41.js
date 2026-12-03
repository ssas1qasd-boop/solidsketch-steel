  // == T41 == (main session, docs/steel/PARITY.md "T41 · Cranked beam (41)"; video jD-f8uQjg5c (Mohamed Magdi, Tekla 2026, mm))
  // v69 built T41 as the WF mitre: both members cut on the knee's bisector plane (and a mitre plate only with tp > 0), no bolts.
  // Tekla's Cranked beam (41) (video: Parts Plate 20, Sec plate 20, Vert / Horiz haunch pl 10; Parameters haunch 500 x 250 on the rafter and
  // on the column; Bolts M16 Middle / Middle): both members cut on the knee plane, an end plate on each, bolted through both; plated haunches
  // (a web plate and a flange plate, or cut from a haunch profile) under the secondary and on the main part's inner face; a stiffener in
  // each member at its haunch tip. Not built (recorded): Chamfers, Holes, Analysis tabs, slotted holes, haunch types other than Default.
  // Only for components saved after v70 ('t41: 1') on two I members whose webs lie in the plane of the knee; v69's mitre otherwise.
  Object.assign(CONN.T41.def, { t41: 1, bolt: 20, grade: '8.8', a: 6, tp1: 20, tp2: 20, eo: '', ei: '', pwb: '', plb: '', nr: 4, rs: '', nc: 2, gg: 100, cl: 40,
    hL1: '', hD1: '', hL2: '', hD2: '', hprof: '', hvt: 10, hht: 10, cst: 0, bst: 0 });
  Object.assign(ST_LBL, { t41: 'Cranked beam (41) as Tekla (end plates on the knee plane, bolted, plated haunches)', tp1: 'Plate thickness (main part)', tp2: 'Sec plate thickness',
    eo: 'Plate beyond the outer corner', ei: 'Plate beyond the inner corner / haunch', pwb: 'Plate width', plb: 'Plate length along the knee', nr: 'Bolt rows', rs: 'Bolt row spacing', nc: 'Bolts across', gg: 'Bolt gauge',
    cl: 'Bolt clearance from the flanges', hL1: 'Haunch length (secondary)', hD1: 'Haunch depth (secondary)', hL2: 'Haunch length (main part)', hD2: 'Haunch depth (main part)',
    hvt: 'Vert haunch plate', hht: 'Horiz haunch plate', cst: 'Column stiffener', bst: 'Beam stiffener' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T41 = { help: 'conn_41_help', tabs: [
      { name: 'Picture', pic: 'apex', dims: [
        TKF('eo', 'Outer', { at: [70, 15], ph: '10', tip: 'End plates beyond the outer corner of the knee' }),
        TKF('ei', 'Inner', { at: [70, 85], ph: '10', tip: 'End plates beyond the inner corner (or the haunch)' }),
        TKF('pwb', 'Width', { at: [30, 95], ph: 'auto', tip: 'End plate width (blank: the wider flange + 20)' }), TKF('plb', 'Length', { at: [90, 50], ph: 'auto', tip: 'End plate length along the knee, centred (blank: from the outer corner to the inner corner / haunch with the extensions)' })] },
      { name: 'Parts', parts: [['Plate', 'END PLATE', { t: 'tp1', b: 'plb', h: 'pwb' }], ['Sec plate', 'SEC END PLATE', { t: 'tp2' }], ['Vert haunch pl', 'HAUNCH WEB', { t: 'hvt' }],
        ['Horiz haunch pl', 'HAUNCH FLANGE', { t: 'hht' }], ['Column stiffener', 'COLUMN STIFFENER', { t: 'cst' }], ['Beam stiffener', 'BEAM STIFFENER', { t: 'bst' }]],
        groups: [['Haunch', [TKF('hprof', 'Haunch prof', { type: 'text', ph: 'plates', tip: 'A profile to cut the haunches from (blank: the haunch plates)' })]], offG('Not built', ['Haunch prof 2 (same as Haunch prof)'])] },
      { name: 'Parameters', groups: [['Haunch on the secondary', [TKF('hL1', 'Length', { ph: 'none', tip: 'Along the secondary\'s inner face from the knee plane' }), TKF('hD1', 'Depth', { ph: 'none', tip: 'Along the knee plane beyond the inner face' })]],
        ['Haunch on the main part', [TKF('hL2', 'Length', { ph: 'none' }), TKF('hD2', 'Depth', { ph: 'none' })]]] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('nr', 'Rows', { at: [20, 40], dv: 4, tip: 'Bolt rows along the knee plate, between the flanges' }), TKF('rs', 'Spacing', { type: 'list', at: [40, 40], ph: 'even', tip: 'Row spacing, one value per space, the group centred between the flanges (blank: even between the flange clearances)' }),
        TKF('cl', 'Clearance', { at: [20, 15], dv: 40, tip: 'First / last row from the flanges\' inner faces' }),
        TKF('nc', 'Across', { at: [60, 90], dv: 2, tip: 'Bolts across (Middle)' }), TKF('gg', 'Gauge', { at: [80, 90], dv: 100, tip: 'Bolt gauge across (limited to the narrower flange less 50)' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Chamfers', groups: [offG('Not built', ['Plate chamfers'])] },
      tab('Design')].filter(Boolean) };
  }
  {
    const wf41 = FAM.WF, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    // 2D: the point where the line P + t d meets the line Q + s e
    const meet = (P, d, Q, e) => { const den = d[0] * e[1] - d[1] * e[0]; if (Math.abs(den) < 1e-12) return null; const t = ((Q[0] - P[0]) * e[1] - (Q[1] - P[1]) * e[0]) / den; return [P[0] + d[0] * t, P[1] + d[1] * t]; };
    const gen41 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X; const MA = stMF(A.st), MB = stMF(B.st); if (MA.p.kind !== 'I' || MB.p.kind !== 'I') return null;
      const n = new THREE.Vector3().crossVectors(MA.a, MB.a); if (n.length() < 0.05) return null; n.normalize();
      if (Math.abs(MA.eh.dot(n)) > 0.01 || Math.abs(MB.eh.dot(n)) > 0.01) return null;   // both webs in the plane of the knee
      const w0 = MA.c1.clone().sub(MB.c1), b = MA.a.dot(MB.a), dd = MA.a.dot(w0), ee = MB.a.dot(w0), den = (1 - b * b) || 1e-9;
      const PA = MA.c1.clone().addScaledVector(MA.a, (b * ee - dd) / den), PB = MB.c1.clone().addScaledVector(MB.a, (ee - b * dd) / den); if (PA.distanceTo(PB) > 1 * U) return null; const J0 = PA.clone().add(PB).multiplyScalar(0.5);
      const dA = (MA.c1.distanceTo(J0) > MA.c2.distanceTo(J0) ? MA.c1 : MA.c2).clone().sub(J0).normalize(), dB = (MB.c1.distanceTo(J0) > MB.c2.distanceTo(J0) ? MB.c1 : MB.c2).clone().sub(J0).normalize();
      const nb = dA.clone().sub(dB).normalize(), wv = new THREE.Vector3().crossVectors(n, nb).normalize(), F = stFrame3(J0, nb, wv);   // x: the plane normal toward A, y: along the plate, z: across
      const v2 = v => [v.dot(nb), v.dot(wv)], a2 = v2(dA), b2 = v2(dB);
      // each member's inner side (toward the other member), in 2D
      const perp = (d, o) => { const k = o[0] * d[0] + o[1] * d[1], p = [o[0] - k * d[0], o[1] - k * d[1]], l = Math.hypot(p[0], p[1]); return [p[0] / l, p[1] / l]; };
      const pA = perp(a2, b2), pB = perp(b2, a2);
      const onPlane = (P, d) => [0, P[1] - P[0] * d[1] / d[0]];   // the member face line P + t d at x = 0
      const hA = MA.h * U, hB = MB.h * U, tfA = MA.tf * U, tfB = MB.tf * U;
      const face = (p, d, k) => onPlane([p[0] * k, p[1] * k], d);
      const QAi = face(pA, a2, hA / 2), QAo = face(pA, a2, -hA / 2), QBi = face(pB, b2, hB / 2), QBo = face(pB, b2, -hB / 2);
      const sIn = Math.sign(QAi[1] - QAo[1]) || 1;   // +y or -y toward the inner corner
      const yOut = sIn > 0 ? Math.min(QAo[1], QBo[1]) : Math.max(QAo[1], QBo[1]), yIn = sIn > 0 ? Math.max(QAi[1], QBi[1]) : Math.min(QAi[1], QBi[1]);
      // the flanges' inner faces on the plane (the bolts' clear zone)
      const cOut = sIn > 0 ? Math.max(face(pA, a2, -hA / 2 + tfA)[1], face(pB, b2, -hB / 2 + tfB)[1]) : Math.min(face(pA, a2, -hA / 2 + tfA)[1], face(pB, b2, -hB / 2 + tfB)[1]);
      const cIn = sIn > 0 ? Math.min(face(pA, a2, hA / 2 - tfA)[1], face(pB, b2, hB / 2 - tfB)[1]) : Math.max(face(pA, a2, hA / 2 - tfA)[1], face(pB, b2, hB / 2 - tfB)[1]);
      // haunches: 1 on the secondary (B), 2 on the main part (A)
      const hp = !blank(q.hprof) ? stProf(String(q.hprof).trim()) : null, vt = (hp ? hp.tw : num(q.hvt, 10)) * U, ht = (hp ? hp.tf : num(q.hht, 10)) * U, hbw = (hp ? hp.b : Math.min(MA.b, MB.b)) * U;
      const H = [[num(q.hL1, 0) * U, num(q.hD1, 0) * U, QBi, b2, pB, B, 'B'], [num(q.hL2, 0) * U, num(q.hD2, 0) * U, QAi, a2, pA, A, 'A']].filter(h => h[0] > 0 && h[1] > 0 && vt > 0);
      const t1 = num(q.tp1, 20) * U, t2 = num(q.tp2, 20) * U;
      let yHi = yIn; for (const [, D, Q, d, , , side] of H) { const x0 = side === 'A' ? t1 : -t2, y = Q[1] + x0 * d[1] / d[0] + sIn * D; yHi = sIn > 0 ? Math.max(yHi, y) : Math.min(yHi, y); }
      const eo = num(q.eo, 10) * U, ei = num(q.ei, 10) * U, pw = num(q.pwb, Math.max(MA.b, MB.b) + 20) * U;
      let y0 = yOut - sIn * eo, y1 = yHi + sIn * ei; const BIG = v49Big();
      if (!blank(q.plb) && num(q.plb, 0) > 0) { const ym = (y0 + y1) / 2, l = num(q.plb, 0) * U; y0 = ym - sIn * l / 2; y1 = ym + sIn * l / 2; }   // Parts b: the plate length, centred on the knee
      cut(A.id, F.box(-BIG, t1, -BIG, BIG, -BIG, BIG)); cut(B.id, F.box(-t2, BIG, -BIG, BIG, -BIG, BIG));
      let e1 = F.box(0, t1, y0, y1, -pw / 2, pw / 2), e2 = F.box(-t2, 0, y0, y1, -pw / 2, pw / 2);
      // bolts: rows along the plate in the clear zone between the flanges, nc across at the gauge
      const nr = Math.max(0, num(q.nr, 4) | 0), nc = Math.max(0, num(q.nc, 2) | 0), cl = num(q.cl, 40) * U, g = Math.min(num(q.gg, 100) * U, Math.min(MA.b, MB.b) * U - 50 * U);
      const z0 = cOut + sIn * cl, zEnd = cIn - sIn * cl, ys = [];
      if (nr > 0) { if (blank(q.rs)) for (let i = 0; i < nr; i++) ys.push(nr > 1 ? z0 + (zEnd - z0) * i / (nr - 1) : (z0 + zEnd) / 2); else { const sp = list(q.rs, nr, 90).map(v => v * U), tot = sp.reduce((a, b) => a + b, 0); let y = (z0 + zEnd) / 2 - sIn * tot / 2; ys.push(y); for (const s of sp) ys.push(y += sIn * s); } }
      const zs = []; for (let i = 0; i < nc; i++) zs.push(nc > 1 ? -g / 2 + g * i / (nc - 1) : 0);
      const bl = []; for (const y of ys) for (const z of zs) bl.push(F.P(t1 + 0.1 * U, y, z));
      if (bl.length) { const grip = t1 + t2 + 2 * U, BB = stBolts(bl, nb.clone().negate().toArray(), q.bolt, grip, U); for (const hc of BB.holes) { e1 = e1.subtract(hc); e2 = e2.subtract(hc); }
        plate('END PLATE', e1, t1 / U); plate('SEC END PLATE', e2, t2 / U); bolts(BB, bl.length, q.blrule === 'tekla' ? tkBoltLen70(q.bolt, grip / U) : (t1 + t2) / U + 2 * q.bolt); }
      else { plate('END PLATE', e1, t1 / U); plate('SEC END PLATE', e2, t2 / U); }
      // the plated haunches: the web triangle (inner face, tip, the plane at depth D), the flange plate inside the hypotenuse
      const tips = [];
      for (const [L, D, Q, d, p, M, side] of H) {
        const x0 = side === 'A' ? t1 : -t2, Qx = [x0, Q[1] + x0 * d[1] / d[0]], Tt = [Qx[0] + d[0] * L, Qx[1] + d[1] * L], Pd = [x0, Qx[1] + sIn * D];
        const hyp = [Tt[0] - Pd[0], Tt[1] - Pd[1]], hl = Math.hypot(hyp[0], hyp[1]); let m = [-hyp[1] / hl, hyp[0] / hl]; if ((Qx[0] - Pd[0]) * m[0] + (Qx[1] - Pd[1]) * m[1] < 0) m = [-m[0], -m[1]];
        const Pi = [Pd[0] + m[0] * ht, Pd[1] + m[1] * ht], Pdi = meet(Pi, hyp, Pd, [0, 1]), Ti = meet(Pi, hyp, Qx, d); if (!Pdi || !Ti) continue;
        plate('HAUNCH WEB', F.poly([Qx, Ti, Pdi], -vt / 2, vt / 2), vt / U);
        plate('HAUNCH FLANGE', F.poly([Pd, Tt, Ti, Pdi], -hbw / 2, hbw / 2), ht / U); tips.push([Tt, d, p, M, side]); }
      // stiffeners square to the member at its haunch tip (no haunch on that side: at the knee's inner corner, clear of the plate), sniped clear of the root radius
      for (const [Q, d, p, side] of [[QBi, b2, pB, 'B'], [QAi, a2, pA, 'A']]) { if (tips.some(t => t[4] === side)) continue;
        const x0 = side === 'A' ? t1 : -t2, tS = num(side === 'A' ? q.cst : q.bst, 0) * U; if (!(tS > 0)) continue;
        const Qx = [x0, Q[1] + x0 * d[1] / d[0]]; tips.push([[Qx[0] + d[0] * tS / 2, Qx[1] + d[1] * tS / 2], d, p, side === 'A' ? A : B, side]); }
      const nst = { A: 0, B: 0 };
      for (const [Tt, d, p, M, side] of tips) {
        const MM = side === 'A' ? MA : MB, t = (side === 'A' ? num(q.cst, 0) : num(q.bst, 0)) * U; if (!(t > 0)) continue;
        const h = MM.h * U, tf = MM.tf * U, tw = MM.tw * U, bb = MM.b * U, r = (MM.r || 0) * U, C = [Tt[0] - p[0] * h / 2, Tt[1] - p[1] * h / 2];   // the axis point at the tip
        const at = (k, sg) => [C[0] + p[0] * k + d[0] * sg * t / 2, C[1] + p[1] * k + d[1] * sg * t / 2];
        const P = [at(-h / 2 + tf, -1), at(-h / 2 + tf, 1), at(h / 2 - tf, 1), at(h / 2 - tf, -1)];
        for (const sz of [-1, 1]) { let mm = F.poly(P, sz > 0 ? tw / 2 : -bb / 2 + 5 * U, sz > 0 ? bb / 2 - 5 * U : -tw / 2);
          if (r > 0) for (const [k0, k1] of [[-h / 2 + tf - 1 * U, -h / 2 + tf + r], [h / 2 - tf - r, h / 2 - tf + 1 * U]]) mm = mm.subtract(F.poly([at(k0, -2), at(k0, 2), at(k1, 2), at(k1, -2)], sz > 0 ? tw / 2 - 1 * U : -tw / 2 - r, sz > 0 ? tw / 2 + r : -tw / 2 + 1 * U));
          plate(side === 'A' ? 'COLUMN STIFFENER' : 'BEAM STIFFENER', mm, t / U); nst[side]++; } }
      const a5 = Math.min(5, +q.a || 5);
      weld('Main part to plate', +q.a || 6, (MA.p.P || 1.4) * 1000); weld('Secondary to sec plate', +q.a || 6, (MB.p.P || 1.4) * 1000);
      for (const [L, D] of H) weld('Haunch', a5, 2 * (L + D) / U);
      if (nst.A) weld('Column stiffeners', a5, nst.A * 2 * ((MA.h - 2 * MA.tf) + (MA.b - MA.tw) / 2));
      if (nst.B) weld('Beam stiffeners', a5, nst.B * 2 * ((MB.h - 2 * MB.tf) + (MB.b - MB.tw) / 2));
      return X.out || true;
    };
    FAM.WF = X => { if (X.c && X.c.type === 'T41' && X.c.q && +X.c.q.t41 === 1 && X.B) { const r = gen41(X); if (r !== null) return r === true ? undefined : r; } return wf41(X); };
  }
