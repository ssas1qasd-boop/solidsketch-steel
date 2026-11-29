  // == T2 == (main session, docs/steel/PARITY.md "T2 · Seating cap plate (2)"; help conn_2_help)
  // v69 had T2 as the CP family's single cap plate on the column top with the beam's bottom flange bolted to it. Tekla's 2 (conn_2_help):
  // "connects a beam to the column head. The connection creates two plates, one welded to the bottom of the beam and one to the column head.
  // The plates are bolted together", plus an end plate at the beam end. Here: the lower cap plate on the column head and the upper cap plate
  // under the beam, both parallel to the beam's bottom (the column cut under them), bolted together; the end plate on the beam end, its outer
  // face at Picture 2 from the column's far edge (-10: 10 beyond it), from the upper cap plate's underside (+ Parameters 2) to the beam top
  // (- Parameters 1); a beam running on over the column gets neither end plate nor cut; no end plate when its thickness is blank (the beam end then at Picture 1 from the column's far edge). Parameters 3: the
  // cap plates beyond the column edges. Only for components saved after v70 ('t2: 1', a vertical main part); older models keep v69's plate.
  Object.assign(CONN.T2.def, { t2: 1, tl: 20, bl: '', hl: '', tu: 15, bu: '', hu: '', te: 10, be: '', d1: 0, d2: -10, p1: 0, p2: 0, p3: 0,
    rows: 2, pitch: '', e: 40, cols: 2, gauge: '' });   // the spacings blank: the upper cap plate's length less 2 x the edge distance / its width less 2 x max(35, 1.5 d)
  Object.assign(ST_LBL, { t2: 'Seating cap plate (2) as Tekla (two cap plates bolted together, end plate)', tl: 'Lower cap plate thickness', bl: 'Lower cap plate width', hl: 'Lower cap plate length',
    tu: 'Upper cap plate thickness', bu: 'Upper cap plate width', hu: 'Upper cap plate length', te: 'End plate thickness (blank = no end plate)', be: 'End plate width',
    d1: 'Beam end from the main part edge (no end plate)', d2: 'End plate edge from the main part edge (positive: towards the centre)', p1: 'End plate edge from the beam flange',
    p2: 'End plate edge from the upper cap plate', p3: 'Cap plates beyond the column edges' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    TKD.T2 = { help: 'conn_2_help', tabs: [
      { name: 'Picture', pic: 'seat', dims: [
        TKF('d1', '1', { at: [20, 30], tip: 'Cut distance of the secondary beam end from the main part edge (used when there is no end plate)' }),
        TKF('d2', '2', { at: [20, 60], dv: -10, tip: 'End plate edge distance from the main part edge (positive values move it towards the column centre)' })] },
      { name: 'Parts', parts: [['Lower cap plate', 'CAP PLATE', { t: 'tl', b: 'bl', h: 'hl' }], ['Upper cap plate', 'UPPER CAP PLATE', { t: 'tu', b: 'bu', h: 'hu' }],
        ['End plate', 'END PLATE', { t: 'te', b: 'be' }]] },
      { name: 'Parameters', pic: 'seat', dims: [
        TKF('p1', '1', { at: [70, 20], tip: 'End plate edge distance to the secondary part flange' }), TKF('p2', '2', { at: [70, 60], tip: 'End plate edge distance to the upper cap plate' }),
        TKF('p3', '3', { at: [40, 85], tip: 'Cap plate edge dimension (beyond the column edges)' })] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('e', '3', { at: [8, 18], tip: 'Bolt edge distance' }), TKF('rows', '4', { at: [8, 50], tip: 'Number of bolts along the beam' }),
        TKF('pitch', '5', { at: [8, 66], ph: 'auto', tip: 'Bolt spacing along the beam (blank = the upper cap plate length less 2 x the edge distance)' }),
        TKF('cols', '4', { at: [64, 95], tip: 'Number of bolts across the beam' }), TKF('gauge', '5', { at: [83, 95], ph: 'auto', tip: 'Bolt spacing across (blank = the cap plate width less 2 x max(35, 1.5 d))' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('Design')].filter(Boolean) };
  }
  {
    const cp2 = FAM.CP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const gen2 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; const BIG = v49Big();
      const M = stMF(A.st), R = stMF(X.B.st);
      const top = M.c1.z >= M.c2.z ? M.c1 : M.c2, low = top === M.c1 ? M.c2 : M.c1, Zd = top.clone().sub(low).normalize();
      if (Math.abs(Zd.z) < 0.8) return cp2(X);   // the main part is not a column: v69
      const far = R.c1.distanceTo(top) >= R.c2.distanceTo(top) ? R.c1 : R.c2, near = far === R.c1 ? R.c2 : R.c1;
      const Xd = far.clone().sub(top); Xd.addScaledVector(Zd, -Xd.dot(Zd)); if (Xd.length() < 1e-6) return cp2(X); Xd.normalize();
      const Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize(), F = stFrame3(top, Xd, Yd), FV = stFrame3(top, Xd, Zd);
      const ext = d => (Math.abs(M.eh.dot(d)) * M.h + Math.abs(M.es.dot(d)) * M.b), cX = ext(Xd) * U, cY = ext(Yd) * U;
      const d = far.clone().sub(near).normalize(), up = R.eh.clone().multiplyScalar(R.eh.dot(Zd) >= 0 ? 1 : -1);
      const bot = R.c1.clone().addScaledVector(up, -R.h / 2 * U), topP = R.c1.clone().addScaledVector(up, R.h / 2 * U), kz = 1 / Math.max(1e-6, Math.abs(up.dot(Zd)));
      const zAt = (P0, xp) => { const dx = d.dot(Xd); if (Math.abs(dx) < 1e-9) return P0.clone().sub(top).dot(Zd); const s = (xp - P0.clone().sub(top).dot(Xd)) / dx; return P0.clone().addScaledVector(d, s).sub(top).dot(Zd); };
      const quad = (xa, xb, za0, zb0, za1, zb1, W) => FV.poly([[xa, za0], [xb, zb0], [xb, zb1], [xa, za1]], -W / 2, W / 2);
      // a beam running on over the column (its near end more than a column depth beyond the far edge): no end plate, no cut
      const thru = near.clone().sub(top).dot(Xd) < -1.5 * cX;
      const tl = num(q.tl, 20) * U, tu = num(q.tu, 15) * U, teV = thru ? 0 : num(q.te, 0) * U, hasE = teV > 0, p3 = num(q.p3, 0) * U;
      const xeo = -cX / 2 + num(q.d2, -10) * U, xb = thru ? -BIG : hasE ? xeo + teV : -cX / 2 + num(q.d1, 0) * U;   // end plate outer face; the beam end
      const hl = num(q.hl, 0) * U, hu = num(q.hu, 0) * U;
      const xl0 = hl > 0 ? -hl / 2 : -cX / 2 - p3, xl1 = hl > 0 ? hl / 2 : cX / 2 + p3;           // lower cap plate along the beam
      const xu0 = hu > 0 ? -hu / 2 : Math.max(xb, xl0), xu1 = hu > 0 ? hu / 2 : cX / 2 + p3;        // upper cap plate: from the beam end (a given length: centred, as the lower one)
      const Wl = num(q.bl, 0) * U > 0 ? num(q.bl, 0) * U : cY + 2 * p3, Wu = num(q.bu, 0) * U > 0 ? num(q.bu, 0) * U : Wl;
      const zb = x => zAt(bot, x), ku = tu * kz, kl = tl * kz;
      let pu = quad(xu0, xu1, zb(xu0) - ku, zb(xu1) - ku, zb(xu0), zb(xu1), Wu);
      let pl = quad(xl0, xl1, zb(xl0) - ku - kl, zb(xl1) - ku - kl, zb(xl0) - ku, zb(xl1) - ku, Wl);
      // the bolts: through both cap plates, square to them, centred on the upper cap plate (heads under the lower plate)
      const tkL = q.blrule === 'tekla', e = num(q.e, 40) * U, Yi = new THREE.Vector3().crossVectors(Zd, d).normalize();
      const s = xp => (xp - bot.clone().sub(top).dot(Xd)) / d.dot(Xd), Fi = stFrame3(bot.clone().addScaledVector(d, s(0)), d, Yi);
      const sU0 = s(xu0) - s(0), sU1 = s(xu1) - s(0), sc = (sU0 + sU1) / 2, Lu = Math.abs(sU1 - sU0);
      const n = Math.max(1, num(q.rows, 2) | 0), pv = num(q.pitch, Math.max(0, (Lu - 2 * e) / U / Math.max(1, n - 1))) * U;
      const nc = Math.max(1, num(q.cols, 2) | 0), edg = Math.max(35, 1.5 * q.bolt), gg = num(q.gauge, Math.max(0, Math.min(Wu, Wl) / U - 2 * edg)) * U;
      const grip = tu + tl + (tkL ? 0 : 2 * U), bl = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < nc; j++) bl.push(Fi.P(sc + (i - (n - 1) / 2) * pv, (j - (nc - 1) / 2) * gg, -tu - tl - (tkL ? 0 : 0.1 * U)));
      const BB = stBolts(bl, up.toArray(), q.bolt, grip, U);
      for (const hc of BB.holes) { pu = pu.subtract(hc); pl = pl.subtract(hc); }
      // the column cut under the lower cap plate; the beam ends at its end plate (or at Picture 1)
      const H = 1e5 * U, zlb = x => zb(x) - ku - kl;
      cut(A.id, FV.poly([[-cX, zlb(-cX)], [cX, zlb(cX)], [cX, H], [-cX, H]], -BIG, BIG));
      if (!thru) cut(X.B.id, F.box(-BIG, xb, -BIG, BIG, -BIG, BIG));
      plate('CAP PLATE', pl, tl / U); plate('UPPER CAP PLATE', pu, tu / U);
      let ze = null;
      if (hasE) {   // the end plate: from the upper cap plate's underside (+ p2) to the beam top (- p1), across the beam (or its own width)
        const be = num(q.be, R.b) * U, zlo = x => zb(x) - ku + num(q.p2, 0) * U * kz, zhi = x => zAt(topP, x) - num(q.p1, 0) * U * kz;
        ze = [zlo(xeo), zhi(xeo)];
        plate('END PLATE', quad(xeo, xb, zlo(xeo), zlo(xb), zhi(xeo), zhi(xb), be), teV / U);
      }
      bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);
      const tmn = Math.min(...[tl, tu].concat(hasE ? [teV] : []).map(t => Math.round(t / U * 10) / 10)), aw = Math.min(+q.a || 6, Math.floor(0.7 * tmn * 10) / 10);
      const pt = (x, y, z) => F.P(x, y, z).toArray();
      weld('Lower cap plate to column', aw, 2 * (cX + cY) / U, [pt(-cX / 2, -cY / 2, 0), pt(cX / 2, -cY / 2, 0), pt(cX / 2, cY / 2, 0), pt(-cX / 2, cY / 2, 0)]);
      weld('Upper cap plate to beam', aw, 2 * R.b, [pt(xu0, -R.b / 2 * U, zb(xu0)), pt(xu1, -R.b / 2 * U, zb(xu1)), pt(xu1, R.b / 2 * U, zb(xu1)), pt(xu0, R.b / 2 * U, zb(xu0))]);
      if (ze) weld('Beam to end plate', aw, 2 * R.h + 4 * R.b, [pt(xb, -R.b / 2 * U, ze[0]), pt(xb, R.b / 2 * U, ze[0]), pt(xb, R.b / 2 * U, ze[1]), pt(xb, -R.b / 2 * U, ze[1])]);
      return X.out;
    };
    FAM.CP = X => X.c && X.c.type === 'T2' && X.c.q && +X.c.q.t2 === 1 && X.B && !X.B2 ? gen2(X) : cp2(X);
  }
