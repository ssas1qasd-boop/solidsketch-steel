  // == T14 == (main session, docs/steel/PARITY.md "T14 · Column - 2 beams (14)"; video 4M8R0fyfyAY (Gani sk, Tutorial 51), help conn_14_help_steel)
  // v69 had T14 as the CP family's cap plate: one plate on the column top, the beams' bottom flanges bolted to it. Tekla's 14 (conn_14_help_steel,
  // 2025; "Column - 2 beam (14)" in the video's 2021 catalog, next to the beam-beam "Joining plates (14)", a different component): two beams
  // resting on a column top. Plates 1 / 2: the beams' end plates, back to back over the column centre ("Bolts 1-2": horizontal through both);
  // plates 3 / 4: cap plates between the column and each beam ("Bolts 3" / "Bolts 4": through the cap plate and that beam's bottom flange).
  // "Plate 3 + 4": 2 plates (each under its beam, on the beam's slope; the column chamfered twice) or 1 plate (horizontal; the column fitted
  // square). Picture distances: end plate top / bottom beyond the beam's top / bottom edge, the gap between the end plates, the cap plates'
  // outer edge beyond the column edge (negative = inside) and their inner edge from the column centre. Only for components saved after v70
  // ('t14: 1', three parts); older models keep v69's cap plate.
  Object.assign(CONN.T14.def, { t14: 1, t1: 10, t2: 10, b1: '', h1: '', b2: '', h2: '', t3: 15, t4: 15, b3: '', b4: '', cpt: '2 plates',
    et1: 0, et2: 0, eb1: 0, eb2: 0, gep: 0, co3: 0, co4: 0, ci3: 0, ci4: 0,
    rows: 2, pitch: 70, pitches: '', e: 50, cols: 2, gauge: '', b3n: 2, b3p: 70, b3e: 40, b3c: 2, b3g: '', b4n: 2, b4p: 70, b4e: 40, b4c: 2, b4g: '' });   // spacing across blank = the width less 2 x max(35, 1.5 d)
  Object.assign(ST_LBL, { t14: 'Column - 2 beams (14) as Tekla (end plates + cap plates)', t1: 'Plate 1 (end plate, beam 1) thickness', t2: 'Plate 2 (end plate, beam 2) thickness',
    b1: 'Plate 1 width', h1: 'Plate 1 height', b2: 'Plate 2 width', h2: 'Plate 2 height', t3: 'Plate 3 (cap plate, beam 1) thickness', t4: 'Plate 4 (cap plate, beam 2) thickness',
    b3: 'Plate 3 width', b4: 'Plate 4 width', cpt: 'Plate 3 + 4', et1: 'Plate 1 top beyond the beam top', et2: 'Plate 2 top beyond the beam top', eb1: 'Plate 1 bottom beyond the beam bottom',
    eb2: 'Plate 2 bottom beyond the beam bottom', gep: 'Gap between the end plates', co3: 'Plate 3 beyond the column edge', co4: 'Plate 4 beyond the column edge',
    ci3: 'Plate 3 from the column centre', ci4: 'Plate 4 from the column centre', b3n: 'Bolts 3 along the beam', b3p: 'Bolts 3 spacing along', b3e: 'Bolts 3 edge distance (outer end)',
    b3c: 'Bolts 3 across', b3g: 'Bolts 3 spacing across', b4n: 'Bolts 4 along the beam', b4p: 'Bolts 4 spacing along', b4e: 'Bolts 4 edge distance (outer end)', b4c: 'Bolts 4 across', b4g: 'Bolts 4 spacing across' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const basic = () => [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]];
    const capBolts = (k, which) => ({ name: 'Bolts ' + which, pic: 'bolts', dims: [
      TKF(k + 'e', '3', { at: [8, 18], tip: 'Bolt edge distance from the cap plate\'s outer end' }), TKF(k + 'n', '4', { at: [8, 50], tip: 'Number of bolts along the beam' }),
      TKF(k + 'p', '5', { at: [8, 66], tip: 'Bolt spacing along the beam' }), TKF(k + 'c', '4', { at: [64, 95], tip: 'Number of bolts across the beam' }),
      TKF(k + 'g', '5', { at: [83, 95], ph: 'auto', tip: 'Bolt spacing across the beam (blank = the narrower of the beam flange and the cap plate, less 2 x max(35, 1.5 d))' })], groups: basic() });
    TKD.T14 = { help: 'conn_14_help_steel', tabs: [
      { name: 'Picture', pic: 'apex', dims: [
        TKF('et1', '1', { at: [8, 14], tip: 'Plate 1 top beyond the beam 1 top (negative = below)' }), TKF('et2', '1', { at: [88, 14], tip: 'Plate 2 top beyond the beam 2 top' }),
        TKF('eb1', '1', { at: [8, 42], tip: 'Plate 1 bottom beyond the beam 1 bottom' }), TKF('eb2', '1', { at: [88, 42], tip: 'Plate 2 bottom beyond the beam 2 bottom' }),
        TKF('gep', '2', { at: [48, 4], tip: 'Gap between the end plates' }),
        TKF('co3', '3', { at: [8, 80], tip: 'Plate 3 outer edge beyond the column edge (negative = inside)' }), TKF('co4', '3', { at: [88, 80], tip: 'Plate 4 outer edge beyond the column edge' }),
        TKF('ci3', '4', { at: [38, 94], tip: 'Plate 3 inner edge from the column centre' }), TKF('ci4', '4', { at: [58, 94], tip: 'Plate 4 inner edge from the column centre' })],
        groups: [['Plates', [TKF('t1', 'Plate 1 t'), TKF('b1', 'Plate 1 b', { ph: 'beam' }), TKF('h1', 'Plate 1 h', { ph: 'auto' }), TKF('t2', 'Plate 2 t'), TKF('b2', 'Plate 2 b', { ph: 'beam' }),
          TKF('h2', 'Plate 2 h', { ph: 'auto' }), TKF('t3', 'Plate 3 t'), TKF('b3', 'Plate 3 b', { ph: 'column' }), TKF('t4', 'Plate 4 t'), TKF('b4', 'Plate 4 b', { ph: 'column' }),
          TKF('cpt', 'Plate 3 + 4', { type: 'sel', opts: [tkOpt('2 plates', '2 plates'), tkOpt('1 plate', '1 plate')] })]]] },
      tab('General'),
      { name: 'Bolts 1-2', pic: 'bolts', dims: [
        TKF('e', '6', { at: [8, 18], tip: 'Vertical bolt group position: from the beam top to the uppermost bolt' }), TKF('rows', '4', { at: [8, 50], tip: 'Number of bolts, vertical' }),
        TKF('pitch', '5', { at: [8, 66], tip: 'Bolt spacing, vertical' }), TKF('pitches', '5', { type: 'list', at: [8, 34], tip: 'Bolt spacing, vertical (one value per space)', ph: 'e.g. 75 75' }),
        TKF('cols', '4', { at: [64, 95], tip: 'Number of bolts, horizontal' }), TKF('gauge', '5', { at: [83, 95], ph: 'auto', tip: 'Bolt spacing, horizontal (blank = the end plate width less 2 x max(35, 1.5 d))' })], groups: basic() },
      capBolts('b3', '3'), capBolts('b4', '4'), tkWeldsTab()].filter(Boolean) };
  }
  {
    const cp14 = FAM.CP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const gen14 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; const BIG = v49Big();
      const M = stMF(A.st), R1 = stMF(X.B.st), R2 = stMF(X.B2.st);
      const top = M.c1.z >= M.c2.z ? M.c1 : M.c2, low = top === M.c1 ? M.c2 : M.c1, Zd = top.clone().sub(low).normalize();
      const far = R => R.c1.distanceTo(top) >= R.c2.distanceTo(top) ? R.c1 : R.c2;
      const Xd = far(R1).clone().sub(top); Xd.addScaledVector(Zd, -Xd.dot(Zd)); if (Xd.length() < 1e-6) return cp14(X); Xd.normalize();
      if (far(R2).clone().sub(top).dot(Xd) > -1e-6) return cp14(X);   // the beams are not on opposite sides of the column: v69
      const Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize(), F = stFrame3(top, Xd, Yd);
      const ext = d => (Math.abs(M.eh.dot(d)) * M.h + Math.abs(M.es.dot(d)) * M.b), colX = ext(Xd), colY = ext(Yd), cX = colX * U, cY = colY * U;
      // a beam's outward unit axis, its up normal (in its web plane) and a point on its bottom face
      const geo = R => { const d = far(R).clone().sub(R.c1.distanceTo(top) < R.c2.distanceTo(top) ? R.c1 : R.c2).normalize();
        const up = R.eh.clone().multiplyScalar(R.eh.dot(Zd) >= 0 ? 1 : -1); return { R, d, up, bot: R.c1.clone().addScaledVector(up, -R.h / 2 * U), topP: R.c1.clone().addScaledVector(up, R.h / 2 * U) }; };
      const G1 = geo(R1), G2 = geo(R2);
      // the height (along Zd, from the column top) of a beam face at the vertical plane x = xp
      const zAt = (G, P0, xp) => { const dx = G.d.dot(Xd); if (Math.abs(dx) < 1e-9) return P0.clone().sub(top).dot(Zd); const s = (xp - P0.clone().sub(top).dot(Xd)) / dx; return P0.clone().addScaledVector(G.d, s).sub(top).dot(Zd); };
      const gep = num(q.gep, 0) * U, t1 = num(q.t1, 10) * U, t2 = num(q.t2, 10) * U, t3 = num(q.t3, 15) * U, t4 = num(q.t4, 15) * U;
      const x1i = gep / 2, x1o = x1i + t1, x2i = -gep / 2, x2o = x2i - t2;
      const one = String(q.cpt || '') === '1 plate';
      // the beams' vertical plane: x along Xd, y up (Zd); the plates are outlines in it extruded across (the same construction as the app)
      const FV = stFrame3(top, Xd, Zd), kz = G => 1 / Math.max(1e-6, Math.abs(G.up.dot(Zd)));   // kz: vertical size of a unit normal thickness
      const quad = (xa, xb, za0, zb0, za1, zb1, W) => FV.poly([[xa, za0], [xb, zb0], [xb, zb1], [xa, za1]], -W / 2, W / 2);
      // ---- plates 3 / 4: the cap plates
      const side = (G, sg, t, co, ci, bw) => {   // sg = +1 for beam 1 (+X), -1 for beam 2
        const xIn = sg * ci, xOut = sg * (cX / 2 + co), W = bw > 0 ? bw : cY + 2 * co, xa = Math.min(xIn, xOut), xb = Math.max(xIn, xOut), k = t * kz(G);
        const Yi = new THREE.Vector3().crossVectors(Zd, G.d).normalize();       // the bolt frame: x along the beam (outward), y across, z = up normal
        const s = xp => (xp - G.bot.clone().sub(top).dot(Xd)) / G.d.dot(Xd);
        const Fi = stFrame3(G.bot.clone().addScaledVector(G.d, s(0)), G.d, Yi), sIn = s(xIn) - s(0), sOut = s(xOut) - s(0);
        // on the beam's slope (top = the beam's bottom face), with vertical ends: the two plates meet at the column centre, never cross
        const za = zAt(G, G.bot, xa), zb = zAt(G, G.bot, xb);
        return { Fi, sIn, sOut, W, t, k, plate: quad(xa, xb, za - k, zb - k, za, zb, W) };
      };
      let S3 = null, S4 = null, zCap = 0;
      if (!one) { S3 = side(G1, 1, t3, num(q.co3, 0) * U, num(q.ci3, 0) * U, num(q.b3, 0) * U); S4 = side(G2, -1, t4, num(q.co4, 0) * U, num(q.ci4, 0) * U, num(q.b4, 0) * U); }
      else {   // 1 plate: horizontal, under the lower of the two beams' bottoms over the column
        const co = num(q.co3, 0) * U, W = num(q.b3, 0) * U > 0 ? num(q.b3, 0) * U : cY + 2 * co;
        zCap = Math.min(zAt(G1, G1.bot, 0), zAt(G1, G1.bot, cX / 2 + co), zAt(G2, G2.bot, 0), zAt(G2, G2.bot, -cX / 2 - co));
        S3 = { one: true, plate: F.box(-cX / 2 - co, cX / 2 + co, -W / 2, W / 2, zCap - t3, zCap), W, t: t3 };
      }
      // ---- plates 1 / 2: the end plates, vertical, back to back over the column centre, between the beam's bottom face - eb and top face + et
      // (both follow the beam's slope; h given: from the top down)
      const bw1 = num(q.b1, R1.b) * U, bw2 = num(q.b2, R2.b) * U, h1 = num(q.h1, 0) * U, h2 = num(q.h2, 0) * U;
      const epq = (G, xa, xb, et, eb, h, bw) => { const k = kz(G), zt = x => zAt(G, G.topP, x) + et * k, zb = x => h > 0 ? zt(x) - h * k : zAt(G, G.bot, x) - eb * k;
        return { z: [zb(xa), zb(xb), zt(xa), zt(xb)], m: quad(xa, xb, zb(xa), zb(xb), zt(xa), zt(xb), bw) }; };
      const E1 = epq(G1, x1i, x1o, num(q.et1, 0) * U, num(q.eb1, 0) * U, h1, bw1), E2 = epq(G2, x2o, x2i, num(q.et2, 0) * U, num(q.eb2, 0) * U, h2, bw2);
      const z1b = E1.z[1], z1t = E1.z[3], z2b = E2.z[0], z2t = E2.z[2];
      let ep1 = E1.m, ep2 = E2.m;
      // ---- Bolts 1-2: horizontal through both end plates (heads on plate 1's outer face)
      const tkL = q.blrule === 'tekla', bTop = Math.min(zAt(G1, G1.topP, x1o), zAt(G2, G2.topP, x2o));
      let n = Math.max(1, num(q.rows, 2) | 0); const ps = v49Pitches(q, n); if (String(q.pitches || '').trim()) n = ps.length + 1;
      const ys = [bTop - num(q.e, 50) * U]; for (let i = 1; i < n; i++) ys.push(ys[i - 1] - (ps[i - 1] || ps[ps.length - 1] || 70) * U);
      const edg = Math.max(35, 1.5 * q.bolt), nc = Math.max(1, num(q.cols, 2) | 0), gg = num(q.gauge, Math.max(0, Math.min(bw1, bw2) / U - 2 * edg)) * U;
      const grip12 = t1 + t2 + gep + (tkL ? 0 : 2 * U), bl12 = [];
      for (const z of ys) for (let j = 0; j < nc; j++) bl12.push(F.P(x1o + (tkL ? 0 : 0.1 * U), (j - (nc - 1) / 2) * gg, z));
      const B12 = stBolts(bl12, Xd.clone().negate().toArray(), q.bolt, grip12, U);
      for (const hc of B12.holes) { ep1 = ep1.subtract(hc); ep2 = ep2.subtract(hc); }
      // ---- Bolts 3 / 4: through the cap plate and the beam's bottom flange (heads under the cap plate)
      const capBolts = (S, G, Rr, k, bid) => {
        const nb = Math.max(1, num(q[k + 'n'], 2) | 0), pb = num(q[k + 'p'], 70) * U, eb = num(q[k + 'e'], 40) * U, cb = Math.max(1, num(q[k + 'c'], 2) | 0), gb = num(q[k + 'g'], Math.max(0, Math.min(Rr.b, S.W / U) - 2 * edg)) * U;
        const grip = S.t + Rr.tf * U + (tkL ? 0 : 2 * U), bl = [];
        let dir, P0;
        if (S.one) {   // 1 plate: vertical bolts along the beam's plan direction from the plate's outer end
          const sg = G === G1 ? 1 : -1, xo = sg * (cX / 2 + num(q.co3, 0) * U);
          for (let i = 0; i < nb; i++) for (let j = 0; j < cb; j++) bl.push(F.P(xo - sg * (eb + i * pb), (j - (cb - 1) / 2) * gb, zCap - S.t - (tkL ? 0 : 0.1 * U)));
          dir = Zd.toArray();
        } else {
          const sO = Math.max(S.sIn, S.sOut);
          for (let i = 0; i < nb; i++) for (let j = 0; j < cb; j++) bl.push(S.Fi.P(sO - eb - i * pb, (j - (cb - 1) / 2) * gb, -S.t - (tkL ? 0 : 0.1 * U)));
          dir = G.up.toArray();
        }
        const BB = stBolts(bl, dir, q.bolt, grip, U); for (const hc of BB.holes) cut(bid, hc);
        bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt); return BB;
      };
      const B3 = capBolts(S3, G1, R1, 'b3', X.B.id), B4 = capBolts(S4 || S3, G2, R2, 'b4', X.B2.id);
      // ---- cuts: the beams end on their end plates' outer faces; the column under the cap plate(s)
      cut(X.B.id, F.box(-BIG, x1o, -BIG, BIG, -BIG, BIG)); cut(X.B2.id, F.box(x2o, BIG, -BIG, BIG, -BIG, BIG));
      if (one) { cut(X.B.id, F.box(-BIG, BIG, -BIG, BIG, -BIG, zCap)); cut(X.B2.id, F.box(-BIG, BIG, -BIG, BIG, -BIG, zCap)); cut(A.id, F.box(-BIG, BIG, -BIG, BIG, zCap - t3, BIG)); }
      else {   // the column chamfered twice: above plate 3's underside on the +X side, above plate 4's underside on the -X side
        const zu = (S, G, x) => zAt(G, G.bot, x) - S.k, H = 1e5 * U;
        cut(A.id, FV.poly([[0, zu(S3, G1, 0)], [cX, zu(S3, G1, cX)], [cX, H], [0, H]], -BIG, BIG));
        cut(A.id, FV.poly([[-cX, zu(S4, G2, -cX)], [0, zu(S4, G2, 0)], [0, H], [-cX, H]], -BIG, BIG));
      }
      let p3 = S3.plate, p4 = S4 ? S4.plate : null;
      for (const hc of B3.holes) p3 = p3.subtract(hc); for (const hc of B4.holes) { if (p4) p4 = p4.subtract(hc); else p3 = p3.subtract(hc); }
      plate('END PLATE', ep1, t1 / U); plate('END PLATE', ep2, t2 / U); plate('CAP PLATE', p3, t3 / U); if (p4) plate('CAP PLATE', p4, t4 / U);
      bolts(B12, bl12.length, tkL ? tkBoltLen70(q.bolt, grip12 / U) : grip12 / U + 2 * q.bolt);
      const pt = (x, y, z) => F.P(x, y, z).toArray();
      // the welds no bigger than the rule check allows on the thinnest plate (0.7 t): thin inch plates (5/16") keep the joint green, as Tekla
      const tmn = Math.min(...[t1, t2, t3].concat(p4 ? [t4] : []).map(t => Math.round(t / U * 10) / 10)), aw = Math.min(+q.a || 6, Math.floor(0.7 * tmn * 10) / 10);
      weld('Cap plate to column', aw, 2 * (colX + colY), [pt(-cX / 2, -cY / 2, 0), pt(cX / 2, -cY / 2, 0), pt(cX / 2, cY / 2, 0), pt(-cX / 2, cY / 2, 0)]);
      for (const [xo, R, zb, zt] of [[x1o, R1, z1b, z1t], [x2o, R2, z2b, z2t]])
        weld('Beam to end plate', aw, 2 * R.h + 4 * R.b, [pt(xo, -R.b / 2 * U, zb), pt(xo, R.b / 2 * U, zb), pt(xo, R.b / 2 * U, zt), pt(xo, -R.b / 2 * U, zt)]);
      return X.out;
    };
    FAM.CP = X => X.c && X.c.type === 'T14' && X.c.q && +X.c.q.t14 === 1 && X.B && X.B2 ? gen14(X) : cp14(X);
  }
