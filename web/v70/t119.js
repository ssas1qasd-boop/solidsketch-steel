  // == T119 == (main session, docs/steel/PARITY.md "T119 · Stub connection (119)"; videos mSadxBSb5kM (Gani sk) and zm2QFxS07Xs (Engr Maidul))
  // v69 had T119 as an End plate with one "STUB PLATE" in front of it (EP family, stub: 1). Tekla's 119 (conn_119_help, 2025) is a STUB:
  // a short piece of I-section built from a top plate, a bottom plate and a middle plate, welded to the main part, ending in end plate 1;
  // end plate 2 is welded to the secondary and bolted to end plate 1. Column stiffeners at the stub's flange levels ("Full", default).
  //   Picture: 1 the distance from the main part to the first end plate (default 100), 2 the distance between the end plates (default 0),
  //   5 the stub's size from the main part's centre line to the first end plate's outer face (blank = from 1), 6 the top / bottom plate
  //   width (blank = the secondary's flange width). Parts: top / bottom / middle plate thickness (blank = the secondary's flange / web),
  //   end plate 1 / 2 t, b, h (blank: t = the End plate value, b = the secondary's width, h = its depth). Parameters: stiffener creation
  //   (Full = the column stiffeners of End plate 144, C13). Bolts: through both end plates, vertical reference Top / Middle / Below, rows,
  //   spacing, edge distance; horizontal spacing (2 or 4 across), edge. Only components saved after v70 ('t119: 1'); older models keep v69.
  Object.assign(CONN.T119.def, { t119: 1, d1: 100, d2: 0, off: '', tsl: 88.9, cht: 'line', ch1: '', ch2: '', cm1: '', cm2: '', p5: '', pw: '', ttp: '', tbp: '', tmp: '', tp: 20, tp2: '', pb1: '', ph1: '', pb2: '', ph2: '',
    refV: 'Middle', posV: '', rows: 0, pitch: 70, pitches: '', e: 35, eb: '', cols: 2, gauge: 90, side: 30, scr: 'auto', blrule: 'tekla' });
  Object.assign(ST_LBL, { t119: 'Stub connection (119) as Tekla (welded stub, two end plates)', d1: 'Distance from the main part to the first end plate', d2: 'Distance between the end plates',
    p5: 'Stub size from the main part centre line', off: 'Offset of the top and bottom plate from the main part web', tsl: 'Straight length of the top / bottom plate before end plate 1 (stub on a web)', cht: 'Chamfer type', ch1: 'Top / bottom plate chamfer, horizontal', ch2: 'Top / bottom plate chamfer, vertical', cm1: 'Middle plate chamfer, horizontal', cm2: 'Middle plate chamfer, vertical', pw: 'Top / bottom plate width', ttp: 'Top plate thickness', tbp: 'Bottom plate thickness', tmp: 'Middle plate thickness',
    tp2: 'End plate 2 thickness', pb1: 'End plate 1 width (b)', ph1: 'End plate 1 height (h)', pb2: 'End plate 2 width (b)', ph2: 'End plate 2 height (h)' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    TKD.T119 = { help: 'conn_119_help', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('d1', '1', { at: [60, 12], dv: 100, tip: 'Distance from the column to the first end plate (minimum distance when the secondary web is not square to the column)' }),
        TKF('d2', '2', { at: [78, 12], dv: 0, tip: 'Distance between the end plates' }),
        TKF('p5', '5', { at: [50, 95], ph: 'auto', tip: 'Size of the stub as distance from the main part centre line to the outer edge of the first end plate (blank = from 1)' }),
        TKF('pw', '6', { at: [70, 95], ph: 'auto', tip: 'Width of the top and bottom plate (blank = the secondary\'s flange width)' }),
        TKF('tsl', '7', { at: [86, 30], dv: 88.9, tip: 'Stub on a web: the top / bottom plates fill the clear width between the main part\'s flanges at the web and taper to their width; straight this long before end plate 1 (video 1 measures 3 1/2")' }),
        TKF('off', '4', { at: [30, 95], ph: 'auto', tip: 'Offset of the top and bottom plate from the main part web (blank: 0 on a column flange; into a beam web, past the flange tips + 10)' })],
        groups: [offG('Not used', ['3 · Gap between the end plate and the beam web'])] },
      { name: 'Parts', parts: [['Top plate', 'TOP PLATE', { t: 'ttp' }], ['Bottom plate', 'BOTTOM PLATE', { t: 'tbp' }], ['Middle plate', 'MIDDLE PLATE', { t: 'tmp' }],
        ['End plate 1', 'END PLATE', { t: 'tp', b: 'pb1', h: 'ph1' }], ['End plate 2', 'END PLATE', { t: 'tp2', b: 'pb2', h: 'ph2' }]],
        groups: [offG('Not used', ['Upper haunches', 'Lower haunches', 'Top stiffener', 'Bottom stiffener', 'Middle stiffener', 'End plate 1 vertical offset'])] },
      { name: 'Parameters', groups: [['Stiffeners', [TKF('scr', 'Stiffener creation', { type: 'sel', dv: 'auto', opts: [tkOpt('auto', 'Full', 'on'), tkOpt('both', 'Full, both sides of the main part', 'on'), tkOpt('none', 'No stiffeners', 'off')],
        note: 'Full: the column stiffeners at the stub\'s flange levels (End plate 144\'s Stiffeners, C13), for a column with the stub on its flange' })]],
        ['Chamfers (at the main part)', [TKF('cht', 'Chamfer type', { type: 'sel', dv: 'line', opts: [tkOpt('line', 'Line chamfer'), tkOpt('none', 'No chamfer')] }),
          TKF('ch1', 'Top and bottom plates: 1 horizontal'), TKF('ch2', 'Top and bottom plates: 2 vertical'), TKF('cm1', 'Middle plate: 1 horizontal'), TKF('cm2', 'Middle plate: 2 vertical')]],
        offG('Not used', ['Stiffener gap 1 / 2', 'Stiffener positions 1 / 2', 'Convex / concave arc chamfer'])] },
      tab('General'),
      { name: 'Top/bottom plate', groups: [offG('Not used', ['1 · Distance from the beam\'s exterior face to the front stiffener', '2 · Front stiffener angle'])] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('posV', '2', { at: [8, 18], ph: 'auto', tip: 'Dimension for vertical bolt group position, from the reference 1 (Top / Middle / Below)' }),
        TKF('pitches', '7', { type: 'list', at: [8, 34], tip: 'Bolt spacing, vertical (one value per space)', ph: 'e.g. 70 70' }),
        TKF('rows', '6', { at: [8, 50], tip: 'Number of bolts, vertical (0 = auto)' }),
        TKF('pitch', '7', { at: [8, 66], tip: 'Bolt spacing, vertical (one value for all spaces)' }),
        TKF('e', '4', { at: [8, 82], tip: 'Bolt edge distance, vertical (upper)' }),
        TKF('eb', '4', { at: [8, 90], ph: 'auto', tip: 'Bolt edge distance, vertical (lower; blank = the upper)' }),
        TKF('cols', '6', { at: [30, 95], tip: 'Number of bolts, horizontal', type: 'sel', opts: [tkOpt(2, '2'), tkOpt(4, '4')] }),
        TKF('gauge', '7', { at: [64, 95], tip: 'Bolt spacing, horizontal' }),
        TKF('side', '5', { at: [83, 95], tip: 'Bolt edge distance, horizontal' })],
        groups: [['Bolt group', [TKF('refV', '1 · Vertical measurement', { type: 'sel', dv: 'Middle', opts: [tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] }),
          TKF('bdel', '8 · Bolts to be deleted', { type: 'list', ph: 'e.g. 2 3' })]],
          ['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Analysis', groups: [offG('Analysis', ['Use UDL', '% of UDL', 'Connection code'])] }].filter(Boolean) };
  }
  {
    const ep119 = FAM.EP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const gen119 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; const Bm = X.B, BIG = v49Big();
      const J = stJoint(A, Bm), Bp = J.B, M = J.M, { u, O } = ep70Face(J); const xu = J.X.dot(u) || 1;
      let FY = Bp.eh.clone().addScaledVector(u, -Bp.eh.dot(u)); if (FY.length() < 1e-6) FY = J.Y.clone().addScaledVector(u, -J.Y.dot(u)); FY.normalize();
      const FZ = new THREE.Vector3().crossVectors(u, FY).normalize(), Ff = stFrame3(O, u, FY);
      const onFace = p => { const s = p.clone().sub(O).dot(u) / xu; return p.clone().addScaledVector(J.X, -s); };
      const cs = []; for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const p = onFace(O.clone().addScaledVector(Bp.eh, sy * Bp.h / 2 * U).addScaledVector(Bp.es, sz * Bp.b / 2 * U)); cs.push([p.clone().sub(O).dot(FY), p.clone().sub(O).dot(FZ)]); }
      const yT = Math.max(...cs.map(c => c[0])), yB = Math.min(...cs.map(c => c[0])), zC = (Math.max(...cs.map(c => c[1])) + Math.min(...cs.map(c => c[1]))) / 2;
      // the stub: top / bottom plate (the secondary's flanges by default), middle plate (its web), from the main part's face to end plate 1
      const tT = num(q.ttp, Bp.tf) * U, tB = num(q.tbp, Bp.tf) * U, tM = num(q.tmp, Bp.tw) * U, bw = num(q.pw, Bp.b) * U;
      const tp1 = num(q.tp, 20) * U, tp2 = num(q.tp2, tp1 / U) * U, d2 = num(q.d2, 0) * U;
      const face = (J.flange ? M.h / 2 : M.tw / 2) * U;   // the main part's centre line to the face the stub sits on
      let d1 = num(q.d1, 100) * U; if (!blank(q.p5) && isFinite(+q.p5)) d1 = Math.max(tT, +q.p5 * U - face - tp1);
      // Picture 4: the top / bottom plates start this far from the main part's web; into a beam web (coped) they start past the flange tips
      // + 10 and the middle plate stays clear of the flanges and web rounding where it passes them (as the cope); the stub is then at least
      // the offset + 50 long
      const k = Math.max(0.2, Math.abs(J.Y.dot(FY))), cg = Math.max(10, (M.r || 0) + 1) * U;
      const xo = !blank(q.off) && isFinite(+q.off) ? +q.off * U : J.cope ? ((M.b - M.tw) / 2 + 10) * U : 0;
      if (J.cope) d1 = Math.max(d1, xo + 50 * U);
      const x1 = d1 + tp1, x2 = x1 + d2, x3 = x2 + tp2;
      const yc = (yT + yB) / 2;
      // bolts: through end plate 2 and end plate 1 (heads on end plate 2's back face), vertical reference on the secondary
      const e = num(q.e, 35) * U, eb = num(q.eb, num(q.e, 35)) * U; let n = num(q.rows, 0) | 0;
      if (n < 1) n = Math.max(2, tkRows((yT - yB) / U));
      const ps = v49Pitches(q, n); if (String(q.pitches || '').trim()) n = ps.length + 1; const sp = v58Span(ps, n, q) * U, pv = num(q.posV, NaN);
      let top; if (q.refV === 'Top') top = yT - (isFinite(pv) ? pv : e / U) * U; else if (q.refV === 'Below') top = yB + (isFinite(pv) ? pv : e / U) * U + sp; else top = yc + sp / 2 - (isFinite(pv) ? pv : 0) * U;
      const ys = [top]; for (let i = 1; i < n; i++) ys.push(ys[i - 1] - (ps[i - 1] || ps[ps.length - 1] || 70) * U);
      const nc = (q.cols | 0) === 4 ? 4 : 2, g = num(q.gauge, 90) * U, g2 = (+q.gauge2 || num(q.gauge, 90)) * U;
      const zs = nc === 4 ? [-g / 2 - g2, -g / 2, g / 2, g / 2 + g2] : [-g / 2, g / 2];
      const tkL = q.blrule === 'tekla', grip = tp1 + d2 + tp2 + (tkL ? 0 : 2 * U), bl = [];
      // end plates: b / h blank = the larger of the secondary's width / depth and the bolt group + its edge distances (video 1: 3 at 5"
      // + 4" edges = 18" on a 16" W16X50), centred on the bolts vertically and on the secondary across; own keys (web/v70/t144.js
      // resizes END PLATE parts when epb / eph are set)
      const sd = num(q.side, 30) * U, yHi = ys[0] + e, yLo = ys[ys.length - 1] - eb, wB = zs[zs.length - 1] - zs[0] + 2 * sd;
      const hh = Math.max(yT - yB, yHi - yLo), ycp = Math.max(yT - yB, yHi - yLo) === yT - yB ? yc : (yHi + yLo) / 2;
      const b1 = num(q.pb1, Math.max(Bp.b * U, wB) / U) * U, b2 = num(q.pb2, b1 / U) * U, h1 = num(q.ph1, hh / U) * U, h2 = num(q.ph2, h1 / U) * U;
      const yc1 = blank(q.ph1) ? ycp : yc, yc2 = blank(q.ph2) && blank(q.ph1) ? ycp : yc;
      for (const y of ys) for (const z of zs) bl.push(Ff.P(x3 + (tkL ? 0 : 0.1 * U), y, zC + z));
      const BB = stBolts(bl, u.clone().negate().toArray(), q.bolt, grip, U);
      // on a main part's web with flanges either side (a column web; video 1, frame 9:59): the top / bottom plates fill the clear width between
      // the flanges (inside the root radius) at the web and taper to their own width, straight for 'tsl' before end plate 1
      const onWeb = !J.flange && !J.cope, W0 = onWeb ? Math.max(bw, (M.h - 2 * (M.tf + (M.r || 0))) * U) : bw, xt = Math.max(xo, d1 - num(q.tsl, 88.9) * U);
      const PF = stFrame3(O, u, FZ), outline = W0 > bw + 1e-6 ? [[xo, zC - W0 / 2], [xt, zC - bw / 2], [d1, zC - bw / 2], [d1, zC + bw / 2], [xt, zC + bw / 2], [xo, zC + W0 / 2]] : [[xo, zC - bw / 2], [d1, zC - bw / 2], [d1, zC + bw / 2], [xo, zC + bw / 2]];
      // Parameters chamfers (line chamfer; blank = none): the top / bottom plates' two corners at the main part (1 along the stub, 2 across), the
      // middle plate's two corners at the main part (1 along the stub, 2 up / down; video 2: 10 x 10 each)
      const chm = (poly, i, a, b) => { const n = poly.length, P = poly[i], N = poly[(i + 1) % n], Q = poly[(i + n - 1) % n];
        const to = (R, d) => { const dx = R[0] - P[0], dy = R[1] - P[1], L = Math.hypot(dx, dy) || 1; return [P[0] + dx / L * Math.min(d, L / 2), P[1] + dy / L * Math.min(d, L / 2)]; };
        return poly.slice(0, i).concat([to(Q, b), to(N, a)], poly.slice(i + 1)); };
      const lc = q.cht !== 'none', c1 = lc ? num(q.ch1, 0) * U : 0, c2 = lc ? num(q.ch2, 0) * U : 0, m1 = lc ? num(q.cm1, 0) * U : 0, m2 = lc ? num(q.cm2, 0) * U : 0;
      let out2 = outline; if (c1 > 0 && c2 > 0) { out2 = chm(out2, out2.length - 1, c2, c1); out2 = chm(out2, 0, c1, c2); }
      let top1 = PF.poly(out2, -yT, -(yT - tT)), bot1 = PF.poly(out2, -(yB + tB), -yB);   // PF: z = -FY
      const MF = stFrame3(O, u, FY); let mo = [[xo, yB + tB], [d1, yB + tB], [d1, yT - tT], [xo, yT - tT]]; if (m1 > 0 && m2 > 0 && xo === 0) { mo = chm(mo, 3, m2, m1); mo = chm(mo, 0, m1, m2); }
      let mid1 = MF.poly(mo, zC - tM / 2, zC + tM / 2);   // MF: z = FZ
      if (xo > 0) { const m0 = J.cope ? Math.max(yB + tB, (J.yBot + cg) / k) : yB + tB, m1 = J.cope ? Math.min(yT - tT, (J.yTop - cg) / k) : yT - tT; if (m1 > m0) mid1 = stUnion([mid1, Ff.box(0, xo, m0, m1, zC - tM / 2, zC + tM / 2)]); }
      let ep1 = Ff.box(d1, x1, yc1 - h1 / 2, yc1 + h1 / 2, zC - b1 / 2, zC + b1 / 2), ep2 = Ff.box(x2, x3, yc2 - h2 / 2, yc2 + h2 / 2, zC - b2 / 2, zC + b2 / 2);
      for (const hc of BB.holes) { ep1 = ep1.subtract(hc); ep2 = ep2.subtract(hc); }
      // the secondary ends on end plate 2's back face; coped into a beam web
      cut(Bm.id, Ff.box(-BIG, x3, -BIG, BIG, -BIG, BIG));
      if (J.cope) { const hb = Bp.h / 2 * U; if (hb > J.yTop - 10 * U) cut(Bm.id, J.box(-BIG, J.xFace + J.copeL, J.yTop - 10 * U, BIG / 10, -BIG / 10, BIG / 10)); if (-hb < J.yBot + 10 * U) cut(Bm.id, J.box(-BIG, J.xFace + J.copeL, -BIG / 10, J.yBot + 10 * U, -BIG / 10, BIG / 10)); }
      plate('TOP PLATE', top1, tT / U); plate('BOTTOM PLATE', bot1, tB / U); plate('MIDDLE PLATE', mid1, tM / U);
      plate('END PLATE', ep1, tp1 / U); plate('END PLATE', ep2, tp2 / U);
      bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);
      const pt = (x, y, z) => Ff.P(x, y, z).toArray();
      weld('Stub to main part', q.a, (2 * W0 + 2 * (yT - yB - tT - tB)) / U, [pt(0, yB, zC - W0 / 2), pt(0, yT, zC - W0 / 2), pt(0, yT, zC + W0 / 2), pt(0, yB, zC + W0 / 2)]);
      weld('Stub to end plate', q.a, (2 * bw + 2 * (yT - yB - tT - tB)) / U, [pt(d1, yB, zC - bw / 2), pt(d1, yT, zC - bw / 2), pt(d1, yT, zC + bw / 2), pt(d1, yB, zC + bw / 2)]);
      weld('Beam to end plate', q.a, (2 * (yT - yB) + 4 * Bp.b * U) / U, [pt(x3, yB, zC - Bp.b * U / 2), pt(x3, yT, zC - Bp.b * U / 2), pt(x3, yT, zC + Bp.b * U / 2), pt(x3, yB, zC + Bp.b * U / 2)]);
      // Parameters "Full": the column stiffeners at the stub's flange levels (End plate 144's C13 stiffeners; 'auto' = a column, stub on its flange)
      if (q.scr === 'auto' || q.scr === 'both') stiff70(X, Bm);
      return X.out;
    };
    FAM.EP = X => X.c && X.c.type === 'T119' && X.c.q && +X.c.q.t119 === 1 && X.B && !X.B2 ? gen119(X) : ep119(X);
  }
