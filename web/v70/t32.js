  // == T32 == (main session, docs/steel/PARITY.md "T32 · Welded tee (32)"; videos YQsLNA3kXNM (Tritio Darma) and Jel5ROnXVHs (Gani sk))
  // v69 had T32 as "Simple end plate (32)" (an EP-family end plate). Tekla's 32 is a WELDED TEE (conn_32_help, 2025): "connects a beam to a
  // column or to another beam using a T-shaped piece of an I-profile welded to the main part and bolted to the secondary beam web".
  // Picture 1 / 2: the tee's edge distance from the secondary's top / bottom (blank = the bolt group + the edge distance 3 of the bolts);
  // 3: the gap between the main part and the secondary part (default 10). Parts: the tee profile (default the secondary's profile, cut in
  // half: flange b x tf on the main part's face, stem tw beside the secondary web). Parameters: tee on the left / right side of the web.
  // Secondary bolts: through the stem and the secondary web; vertical reference Top / Middle / Below with its distance, rows, spacing, edge
  // distance 3; horizontal: the distance from the main part's face (the tee flange) to the first bolt column (video 2: "plate to first bolt
  // distance", 2"), columns, spacing, the far edge distance (blank = the edge distance 3). The stem runs from the flange to the far edge; the
  // tee stays inside the secondary's clear depth (it lies beside the web, between the flanges) and, into a beam web, clear of the main part's
  // flanges and web rounding. Primary bolts (tee flange to the main part) are listed, not used: both videos weld the flange (video 2's final
  // 3D shows no bolts in it). Only components saved after v70 ('t32: 1'); older models keep v69's end plate.
  Object.assign(CONN.T32, { label: 'Welded tee', tekla: 'Welded tee (32)' });
  { const e = TK.find(x => x.n === '32'); if (e) e.name = 'Welded tee'; }
  Object.assign(CONN.T32.def, { t32: 1, tprof: '', tside: 'left', gap: 10, ext: '', extb: '', refV: 'Middle', posV: '', rows: 2, pitch: 100, pitches: '', e: 35, cols: 1, hx: 50, gauge: 60, he: '', a: 6 });
  Object.assign(ST_LBL, { t32: 'Welded tee (32) as Tekla', tprof: 'Tee profile', tside: 'Tee part position', hx: 'Horizontal distance from the main part to the first bolt', he: 'Horizontal edge distance (far side)' });
  {
    const ep32 = FAM.EP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const gen32 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; const Bm = X.B, BIG = v49Big();
      const J = stJoint(A, Bm), Bp = J.B, { u, O, skew } = ep70Face(J); const xu = J.X.dot(u) || 1;
      let FY = Bp.eh.clone().addScaledVector(u, -Bp.eh.dot(u)); if (FY.length() < 1e-6) FY = J.Y.clone().addScaledVector(u, -J.Y.dot(u)); FY.normalize();
      const FZ = new THREE.Vector3().crossVectors(u, FY).normalize(), Ff = stFrame3(O, u, FY);
      const onFace = p => { const s = p.clone().sub(O).dot(u) / xu; return p.clone().addScaledVector(J.X, -s); };
      const cs = []; for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const p = onFace(O.clone().addScaledVector(Bp.eh, sy * Bp.h / 2 * U).addScaledVector(Bp.es, sz * Bp.b / 2 * U)); cs.push([p.clone().sub(O).dot(FY), p.clone().sub(O).dot(FZ)]); }
      const yT = Math.max(...cs.map(c => c[0])), yB = Math.min(...cs.map(c => c[0])), zC = (Math.max(...cs.map(c => c[1])) + Math.min(...cs.map(c => c[1]))) / 2, k = Math.max(0.2, Math.abs(J.Y.dot(FY)));
      // the tee: q.tprof (an I-profile; blank or not an I = the secondary's own profile)
      const P0 = blank(q.tprof) ? null : stProf(String(q.tprof)); const P = P0 && P0.kind === 'I' ? P0 : Bp;
      const bt = P.b * U, tft = P.tf * U, tws = P.tw * U, sg = q.tside === 'right' ? -1 : 1, gap = num(q.gap, 10) * U, e = num(q.e, 35) * U;
      // the secondary bolts
      const n = Math.max(1, num(q.rows, 2) | 0); const ps = v49Pitches(q, n); const sp = v58Span(ps, n, q) * U, pv = num(q.posV, NaN);
      let top; if (q.refV === 'Middle') top = (yT + yB) / 2 + sp / 2 - (isFinite(pv) ? pv : 0) * U; else if (q.refV === 'Below') top = yB + (isFinite(pv) ? pv : num(q.e, 35)) * U + sp; else top = yT - (isFinite(pv) ? pv : num(q.e, 35)) * U;
      const ys = [top]; for (let i = 1; i < n; i++) ys.push(ys[i - 1] - (ps[i - 1] || ps[ps.length - 1] || 70) * U);
      const nc = Math.max(1, num(q.cols, 1) | 0), g = num(q.gauge, 60) * U, hx = num(q.hx, 50) * U, he = num(q.he, num(q.e, 35)) * U;
      const xs = []; for (let j = 0; j < nc; j++) xs.push(hx + j * g);
      // the tee's height: Picture 1 / 2 or the bolts + e; inside the secondary's clear depth; into a beam web: clear of the main part's flanges
      let y1 = blank(q.ext) ? Math.max(...ys) + e : yT - num(q.ext, 0) * U, y0 = blank(q.extb) ? Math.min(...ys) - e : yB + num(q.extb, 0) * U;
      const rS = (Bp.tf + (Bp.r || 0)) * U; y1 = Math.min(y1, yT - rS / k); y0 = Math.max(y0, yB + rS / k);
      if (J.cope) { const cg = Math.max(10, (J.M.r || 0) + 1) * U; y1 = Math.min(y1, (J.yTop - cg) / k); y0 = Math.max(y0, (J.yBot + cg) / k); }
      // the stem lies against the secondary web: in the face frame for a beam square to the face; for a beam skewed in plan (owner
      // 2026-11-28) in the beam's own horizontal direction, the flange still on the face. The stem starts half-way into the flange
      // (one part with it), so it never passes the face.
      let S = Ff, zc0 = zC; if (skew) { const Xh = J.X.clone().addScaledVector(FY, -J.X.dot(FY)).normalize(); S = stFrame3(O, Xh, FY); zc0 = 0; }
      const zw0 = zc0 + sg * Bp.tw / 2 * U, zw1 = zw0 + sg * tws, zm = (zw0 + zw1) / 2, sxu = S.X.dot(u) || 1;
      const xs0 = Math.max(...[zw0, zw1].map(z => (tft / 2 - z * S.Z.dot(u)) / sxu)), xEnd = xs[xs.length - 1] + he;
      const zs = S.P(xs0, 0, zm).sub(O).dot(FZ);
      let tee = stUnion([Ff.box(0, tft, y0, y1, zs - bt / 2, zs + bt / 2), S.box(xs0, xEnd, y0, y1, Math.min(zw0, zw1), Math.max(zw0, zw1))]);
      // bolts: heads on the stem's outer face, through the stem and the secondary web (Tekla grip = the stack)
      const tkL = q.blrule === 'tekla', grip = tws + Bp.tw * U + (tkL ? 0 : 2 * U), bax = S.Z.clone().multiplyScalar(-sg), bl = [];
      for (const y of ys) for (const x of xs) bl.push(S.P(x, y, zw1 + sg * (tkL ? 0 : 0.1 * U)));
      const BB = stBolts(bl, bax.toArray(), q.bolt, grip, U); for (const hc of BB.holes) { tee = tee.subtract(hc); cut(Bm.id, hc); }
      // the secondary ends at the gap (or behind the tee flange when that is thicker), parallel to the main part's face; coped into a beam web
      cut(Bm.id, Ff.box(-BIG, Math.max(gap, tft), -BIG, BIG, -BIG, BIG));
      if (J.cope) { const hb = Bp.h / 2 * U; if (hb > J.yTop - 10 * U) cut(Bm.id, J.box(-BIG, J.xFace + J.copeL, J.yTop - 10 * U, BIG / 10, -BIG / 10, BIG / 10)); if (-hb < J.yBot + 10 * U) cut(Bm.id, J.box(-BIG, J.xFace + J.copeL, -BIG / 10, J.yBot + 10 * U, -BIG / 10, BIG / 10)); }
      plate('TEE', tee, P.tw, 'T' + (P0 && P0.kind === 'I' ? String(q.tprof) : Bm.st.prof));
      bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);
      weld('Tee to main part', q.a, 2 * ((y1 - y0) + bt) / U, [[0, y0, zs - bt / 2], [0, y1, zs - bt / 2], [0, y1, zs + bt / 2], [0, y0, zs + bt / 2]].map(v => Ff.P(v[0], v[1], v[2]).toArray()));
      return X.out;
    };
    FAM.EP = X => X.c && X.c.type === 'T32' && X.c.q && +X.c.q.t32 === 1 && X.B && !X.B2 ? gen32(X) : ep32(X);
  }
  Object.defineProperty(TKD, 'T32', { configurable: true, enumerable: true, get() {   // Tekla's Welded tee (32) tabs
    const T4 = TKD.T144.tabs, tab = n => T4.find(x => x.name === n), bt = tab('Bolts'), grp = n => (bt.groups.find(x => x[0] === n) || [n, []])[1];
    const off = l => l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }));
    const pitchList = (bt.dims || []).find(d => d.k === 'pitches') || {};
    return { help: 'conn_32_help', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('ext', '1', { at: [53, 17], tip: 'Tee part edge distance from the secondary part top (blank = the bolts + their edge distance)', ph: 'auto' }),
        TKF('extb', '2', { at: [53, 79], tip: 'Tee part edge distance from the secondary part bottom (blank = the bolts + their edge distance)', ph: 'auto' }),
        TKF('gap', '3', { at: [18, 95], dv: 10, tip: 'Gap between the main part and the secondary part' })] },
      { name: 'Parts', groups: [['Tee part', [TKF('tprof', 'Profile', { type: 'list', ph: 'the secondary part profile', note: 'An I-profile, cut in half: its flange is welded to the main part, its web bolted to the secondary web' })].concat(off(['Pos_No', 'Material', 'Name', 'Finish']))]] },
      { name: 'Parameters', groups: [['Tee part position', [TKF('tside', 'Tee part position', { type: 'sel', dv: 'left', opts: [tkOpt('left', 'Tee part is on the left side', 'left'), tkOpt('right', 'Tee part is on the right side', 'right')] })]]] },
      tab('General'),
      { name: 'Primary bolts', groups: [['Primary bolts', off(['Bolt group (tee flange to the main part): the flange is welded in SolidSketch'])]] },
      { name: 'Secondary bolts', pic: 'bolts', dims: [
        TKF('posV', '7', { at: [8, 18], tip: 'Dimension for vertical bolt group position, from the reference 6', ph: '50' }),
        TKF('pitches', '5', Object.assign({ type: 'list', at: [8, 34], tip: 'Bolt spacing, vertical (one value per space)' }, { get: pitchList.get, set: pitchList.set })),
        TKF('rows', '4', { at: [8, 50], tip: 'Number of bolts, vertical' }),
        TKF('e', '3', { at: [8, 82], tip: 'Bolt edge distance, vertical (bolt centre to the tee part\'s upper and lower edges)' }),
        TKF('hx', '2', { at: [30, 95], tip: 'Horizontal distance from the main part (the tee flange) to the first bolt column' }),
        TKF('cols', '4', { at: [50, 95], tip: 'Number of bolts, horizontal' }),
        TKF('gauge', '5', { at: [64, 95], tip: 'Bolt spacing, horizontal' }),
        TKF('he', '3', { at: [83, 95], tip: 'Bolt edge distance, horizontal (the last column to the tee stem\'s end; blank = the vertical edge distance)', ph: 'auto' })],
        groups: [['Bolt group', [TKF('refV', '6 · Vertical measurement', { type: 'sel', dv: 'Middle', opts: [tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] })]],
          ['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('Design'), { name: 'Analysis', groups: [['Analysis', off(['Analysis'])]] }, tab('Welds')].filter(Boolean) };
  } });
  // Owner 2026-12-03: the tee goes in the assembly of the part it is welded to, the MAIN part, as Tekla does (both videos weld the tee
  // flange to the main part; this generator only welds it there, its primary bolts are listed, not used). Was: with the secondary (EP rule).
  { const own32 = stOwner; stOwner = function (c, name, ix) {
      if (c && c.type === 'T32' && name === 'TEE' && +((c.q || {}).t32) === 1) return c.parts[0];
      return own32(c, name, ix); }; }
