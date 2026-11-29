  // == T50 == (main session, docs/steel/PARITY.md "T50 · Double plate (50)"; videos J3GIZNzDbNE (Mohamed Magdi) and l_J6fReQnSI (Tritio Darma))
  // v69 had T50 as an End plate with a front plate on ONE secondary (EP family, double: 1, picks main + secondary). Tekla's 50
  // (conn_50_help): "connects two beams and a column with double end plates": at a column top where two rafters meet (picks: column,
  // rafter, rafter): a lower column end plate on the column, an upper column end plate on it ("Web Bolts" vertical through both); the two
  // rafters' beam end plates back to back over the column centre, standing on the upper plate ("Flange Blt" horizontal through both;
  // video 2 frame 8:40, video 1 frames 1:15 / 6:45 / 9:40). Picture 2: the beam end plate's top from the beam's top (-20), 4 the distance
  // between the beam end plates (0), 5 between the column end plates (0), 6 the lower column end plate's edge beyond the column (10).
  // Not built: stiffeners and ear plates (no frame shows their shape; video 1 removes its ear plate, t 0). Only components saved after v70
  // ('t50: 1', three parts); older models keep v69's end plate.
  Object.assign(CONN.T50, { parts: CONN.T142.parts.slice() });   // the standard 'mss' pick prompts (main part, secondary part 1, secondary part 2)
  { const e = TK.find(x => x.n === '50'); if (e) e.pk = 'mss'; }
  Object.assign(CONN.T50.def, { t50: 1, tb: 10, tc: 10, cpb: '', cph: '', ts: 10, p2: -20, p4: 0, p5: 0, p6: 10, pw: '',
    rows: 0, pitch: 70, pitches: '', e: 35, side: 30, wbolt: '', wnx: 2, wsx: '', wny: 2, wsy: '' });   // gauge (90) and the grip rule stay v69's: the one-secondary path (older / two-part T50) is unchanged
  Object.assign(ST_LBL, { t50: 'Double plate (50) as Tekla (column top, two rafters)', tb: 'Beam end plates thickness', tc: 'Column end plates thickness', cpb: 'Column end plates width',
    cph: 'Column end plates length', ts: 'Stiffener plates thickness (not built)', p2: 'Beam end plate top from the beam top', p4: 'Distance between the beam end plates',
    p5: 'Distance between the column end plates', p6: 'Lower column end plate edge beyond the column', pw: 'Beam end plate width', wbolt: 'Web bolts size',
    wnx: 'Web bolts along the rafters', wsx: 'Web bolt spacing along the rafters', wny: 'Web bolts across', wsy: 'Web bolt spacing across' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    TKD.T50 = { help: 'conn_50_help', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('p2', '2', { at: [78, 12], dv: -20, tip: 'Distance from the top of the beam end plate to the beam upper edge' }),
        TKF('p4', '4', { at: [50, 40], dv: 0, tip: 'Distance between the beam end plates' }),
        TKF('p5', '5', { at: [80, 70], dv: 0, tip: 'Distance between the column end plates' }),
        TKF('p6', '6', { at: [50, 95], dv: 10, tip: 'Distance between the lower column end plate edge and the column edge' })],
        groups: [offG('Not built', ['1 · Stiffener plate width', '3 · Stiffener height'])] },
      { name: 'Parts', parts: [['Beam end plates', 'END PLATE', { t: 'tb', b: 'pw' }], ['Column end plates', 'COLUMN END PLATE', { t: 'tc', b: 'cpb', h: 'cph' }]],
        groups: [offG('Not built', ['Stiffener plates', 'Ear plates'])] },
      { name: 'Parameters', groups: [offG('Not built (ear plates and stiffener chamfers)', ['1 · Ear plate upper edge', '2 · Ear plate holes', '3 · Hole spacing', '4 · Edge distance', '5 · Upper edge distance', '6 · Hole diameter', 'Stiffener chamfer 1 / 2', 'Ear plate position'])] },
      tab('General'),
      { name: 'Flange Blt', pic: 'bolts', dims: [
        TKF('e', '1', { at: [8, 18], tip: 'Distance from the top of the beam end plate to the uppermost bolt' }),
        TKF('rows', '2', { at: [8, 50], tip: 'Number of bolts, vertical (0 = auto)' }),
        TKF('pitch', '3', { at: [8, 66], tip: 'Bolt spacing, vertical' }),
        TKF('pitches', '3', { type: 'list', at: [8, 34], tip: 'Bolt spacing, vertical (one value per space)', ph: 'e.g. 120' }),
        TKF('gauge', '4', { at: [64, 95], ph: 'auto', tip: 'Bolt spacing, horizontal (blank = the plate width less 2 x the edge distance)' }),
        TKF('side', '5', { at: [83, 95], tip: 'Bolt edge distance, horizontal' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Web Bolts', groups: [['Bolts through the column end plates', [TKF('wbolt', 'Bolt size (blank = the Flange Blt size)'), TKF('wnx', 'Number of bolts along the rafters'),
        TKF('wsx', 'Bolt spacing along the rafters (blank = clear of the column flanges)'), TKF('wny', 'Number of bolts across'), TKF('wsy', 'Bolt spacing across (blank = clear of the column web)')]]] },
      tab('Design'), { name: 'Analysis', groups: [offG('Analysis', ['Use UDL', '% of UDL', 'Connection code'])] }].filter(Boolean) };
  }
  {
    const ep50 = FAM.EP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const gen50 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; const BIG = v49Big();
      const M = stMF(A.st), R1 = stMF(X.B.st), R2 = stMF(X.B2.st);
      const top = M.c1.z >= M.c2.z ? M.c1 : M.c2, low = top === M.c1 ? M.c2 : M.c1, Zd = top.clone().sub(low).normalize();
      const far = R => R.c1.distanceTo(top) >= R.c2.distanceTo(top) ? R.c1 : R.c2;
      const Xd = far(R1).clone().sub(top); Xd.addScaledVector(Zd, -Xd.dot(Zd)); if (Xd.length() < 1e-6) return ep50(X); Xd.normalize();
      if (far(R2).clone().sub(top).dot(Xd) > -1e-6) return ep50(X);   // the rafters are not on opposite sides of the column: v69
      const Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize(), F = stFrame3(top, Xd, Yd);   // F: x along rafter 1, y across, z up
      const ext = d => (Math.abs(M.eh.dot(d)) * M.h + Math.abs(M.es.dot(d)) * M.b);   // the column's size along a direction (mm)
      const colX = ext(Xd), colY = ext(Yd), hAlongX = Math.abs(M.eh.dot(Xd)) >= Math.abs(M.es.dot(Xd));
      const tc = num(q.tc, 10) * U, tb = num(q.tb, 10) * U, p4 = num(q.p4, 0) * U, p5 = num(q.p5, 0) * U, p6 = num(q.p6, 10);
      const bw = num(q.pw, Math.max(R1.b, R2.b)) * U, Lx = num(q.cph, colX + 2 * p6) * U, Wy = num(q.cpb, Math.max(colY + 2 * p6, bw / U)) * U;
      const zL = tc, zU0 = tc + p5, zU = zU0 + tc, x1o = p4 / 2 + tb, x2o = p4 / 2 + tb;
      // a rafter's top at the vertical plane x = xp (its four corner lines)
      const topAt = (R, xp) => { const d = R.c2.clone().sub(R.c1).normalize(); let zt = -Infinity;
        for (const sh of [-1, 1]) for (const ss of [-1, 1]) { const C = R.c1.clone().addScaledVector(R.eh, sh * R.h / 2 * U).addScaledVector(R.es, ss * R.b / 2 * U);
          const dx = d.dot(Xd); if (Math.abs(dx) < 1e-9) continue; const s = (xp - C.clone().sub(top).dot(Xd)) / dx; zt = Math.max(zt, C.clone().addScaledVector(d, s).sub(top).dot(Zd)); }
        return zt; };
      const p2 = num(q.p2, -20) * U, zt1 = topAt(R1, x1o) + p2, zt2 = topAt(R2, -x2o) + p2;
      // the flange bolts: horizontal, through end plate 1 and end plate 2 (heads on end plate 1's outer face)
      const zt = Math.min(zt1, zt2), e = num(q.e, 35) * U, side = num(q.side, 30); let n = num(q.rows, 0) | 0;
      // count blank: as many rows as fit the end plate's height below its top edge distance (at the given spacing; else Tekla's row rule)
      if (n < 1) { const pv = +q.pitch > 0 ? +q.pitch * U : 0; n = pv > 0 ? Math.max(1, Math.floor((zt - zU - 2 * e) / pv + 1e-9) + 1) : Math.max(2, tkRows((zt - zU) / U)); }
      const ps = v49Pitches(q, n); if (String(q.pitches || '').trim()) n = ps.length + 1;
      const ys = [zt - e]; for (let i = 1; i < n; i++) ys.push(ys[i - 1] - (ps[i - 1] || ps[ps.length - 1] || 70) * U);
      const g = num(q.gauge, bw / U - 2 * side) * U, tkL = q.blrule === 'tekla';
      const gripF = 2 * tb + p4 + (tkL ? 0 : 2 * U), blF = []; for (const z of ys) for (const y of [-g / 2, g / 2]) blF.push(F.P(x1o + (tkL ? 0 : 0.1 * U), y, z));
      const BF = stBolts(blF, Xd.clone().negate().toArray(), q.bolt, gripF, U);
      // the web bolts: vertical, through the upper and the lower column end plate, in the column's open quadrants by default
      const wd = num(q.wbolt, q.bolt), nx = Math.max(1, num(q.wnx, 2) | 0), ny = Math.max(1, num(q.wny, 2) | 0);
      const dH = Math.max(60, M.h - 2 * (M.tf + 35)), dB = Math.max(M.tw + 60, M.b / 2);
      const sx = num(q.wsx, hAlongX ? dH : dB) * U, sy = num(q.wsy, hAlongX ? dB : dH) * U;
      const gripW = 2 * tc + p5 + (tkL ? 0 : 2 * U), blW = [];
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) blW.push(F.P((i - (nx - 1) / 2) * sx, (j - (ny - 1) / 2) * sy, zU + (tkL ? 0 : 0.1 * U)));
      const BW = stBolts(blW, Zd.clone().negate().toArray(), wd, gripW, U);
      let cpL = F.box(-Lx / 2, Lx / 2, -Wy / 2, Wy / 2, 0, zL), cpU = F.box(-Lx / 2, Lx / 2, -Wy / 2, Wy / 2, zU0, zU);
      let ep1 = F.box(p4 / 2, x1o, -bw / 2, bw / 2, zU, zt1), ep2 = F.box(-x2o, -p4 / 2, -bw / 2, bw / 2, zU, zt2);
      for (const hc of BF.holes) { ep1 = ep1.subtract(hc); ep2 = ep2.subtract(hc); }
      for (const hc of BW.holes) { cpL = cpL.subtract(hc); cpU = cpU.subtract(hc); }
      // the rafters end on their end plates' outer faces
      cut(X.B.id, F.box(-BIG, x1o, -BIG, BIG, -BIG, BIG)); cut(X.B2.id, F.box(-x2o, BIG, -BIG, BIG, -BIG, BIG));
      plate('COLUMN END PLATE', cpL, tc / U); plate('COLUMN END PLATE', cpU, tc / U); plate('END PLATE', ep1, tb / U); plate('END PLATE', ep2, tb / U);
      bolts(BF, blF.length, tkL ? tkBoltLen70(q.bolt, gripF / U) : gripF / U + 2 * q.bolt);
      bolts(BW, blW.length, tkL ? tkBoltLen70(wd, gripW / U) : gripW / U + 2 * wd, wd);
      const pt = (x, y, z) => F.P(x, y, z).toArray();
      weld('Column end plate to column', q.a, 2 * (colX + colY), [pt(-colX / 2 * U, -colY / 2 * U, 0), pt(colX / 2 * U, -colY / 2 * U, 0), pt(colX / 2 * U, colY / 2 * U, 0), pt(-colX / 2 * U, colY / 2 * U, 0)]);
      for (const [xo, R, zz] of [[x1o, R1, zt1], [-x2o, R2, zt2]]) {
        weld('Beam to end plate', q.a, 2 * R.h + 4 * R.b, [pt(xo, -R.b / 2 * U, zU), pt(xo, R.b / 2 * U, zU), pt(xo, R.b / 2 * U, zz), pt(xo, -R.b / 2 * U, zz)]);
        weld('End plate to column end plate', q.a, 2 * bw / U, [pt(xo, -bw / 2, zU), pt(xo, bw / 2, zU)]);
      }
      return X.out;
    };
    FAM.EP = X => X.c && X.c.type === 'T50' && X.c.q && +X.c.q.t50 === 1 && X.B && X.B2 ? gen50(X) : ep50(X);
  }
