  // == T40 == (main session, docs/steel/PARITY.md "T40 · Haunch (40)"; two videos: NIm2RdvRTJ0 (Mohamed Magdi, Tekla 2026, mm), -c3tamBHRT4 (Civilianoo))
  // v69 built T40 as the v34 eaves knee with CONN.knee's defaults whatever the dialog said (end plate 20 down to 15 under the haunch, 4 x 2
  // bolts spread evenly, a haunch cut from the rafter's own section hanging under its web line, the column always cut under a 15 cap
  // plate, stiffeners at the rafter's bottom flange and the haunch flange).
  // Tekla's Haunch (40) (video 1: Parameters End plate 20, Add. stiffener 10, Compr. stiffener 10, Cap plate 0, Diagonal stiffener 0,
  // Beam stiffener 10, chamfers b / c 5; Picture: end plate 50 above the rafter and 50 under the haunch; Haunch tab: haunch profile IPE200,
  // L2 1500, H2 200; Bolts M20, upper group from the plate top, lower group from the plate bottom, Middle across):
  // the end plate on the column flange, the haunch cut from the haunch profile (its flange on the haunch's lower edge, its web above it),
  // H2 plumb under the rafter at the end plate, L2 horizontal from the end plate; column stiffeners at the rafter's top flange (Add.)
  // and at the haunch flange (Compr.), with the web-side chamfers; the diagonal stiffener between them; the beam stiffener square to the
  // rafter at the haunch tip; the column cut with a cap plate only where it ends at the joint (video 2), kept where it runs on (video 1).
  // Not built (recorded in PARITY.md): Rafter bolt stiffener, Top plate, Morris stiffener, the closure plate, the Extra plates,
  // Chamfers, Open beam and Analysis tabs, the haunch types other than Default.
  // Only for components saved after v70 ('t40: 1') on a vertical column and a rafter that is not vertical; v69's knee stays for the
  // others (51, 102 and old 40s).
  Object.assign(CONN.T40.def, { t40: 1, bolt: 20, grade: '8.8', a: 6, ept: 20, epb: '', ext1: '', ext2: '', ast: '', cst: '', dst: 0, bst: 0, cpt: '', chb: 0, chc: 0,
    hprof: '', hL2: '', hH2: '', nu: 2, su: '90', du: '', nl: 2, sl: '90', dl: '', bg: 100 });
  Object.assign(ST_LBL, { t40: 'Haunch (40) as Tekla (haunch from a profile, column stiffeners, bolt groups from the plate ends)', ept: 'End plate thickness', epb: 'End plate width',
    ext1: 'End plate above the rafter', ext2: 'End plate under the haunch', ast: 'Add. stiffener', cst: 'Compr. stiffener', dst: 'Diagonal stiffener', bst: 'Beam stiffener', cpt: 'Cap plate',
    chb: 'Stiffener chamfer b', chc: 'Stiffener chamfer c', hprof: 'Haunch profile', hL2: 'Haunch length L2', hH2: 'Haunch height H2', nu: 'Upper bolt rows', su: 'Upper row spacing',
    du: 'Upper group from the plate top', nl: 'Lower bolt rows', sl: 'Lower row spacing', dl: 'Lower group from the plate bottom', bg: 'Bolt gauge' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T40 = { help: 'conn_40_help', tabs: [
      { name: 'Picture', pic: 'apex', dims: [
        TKF('ext1', 'Top', { at: [80, 18], ph: '10', tip: 'End plate above the rafter top (at the column face)' }),
        TKF('ext2', 'Bottom', { at: [80, 82], ph: '15', tip: 'End plate under the haunch' }),
        TKF('epb', 'Width', { at: [50, 95], ph: 'auto', tip: 'End plate width (blank: the rafter flange + 20)' })] },
      { name: 'Parameters', parts: [['End plate', 'END PLATE', { t: 'ept', b: 'epb' }], ['Add. stiffener', 'STIFFENER', { t: 'ast' }], ['Compr. stiffener', 'STIFFENER', { t: 'cst' }],
        ['Cap plate', 'CAP PLATE', { t: 'cpt' }], ['Diagonal stiffener', 'DIAGONAL STIFFENER', { t: 'dst' }], ['Beam stiffener', 'BEAM STIFFENER', { t: 'bst' }]],
        groups: [['Stiffener chamfers', [TKF('chb', 'b', { dv: 0, tip: 'Chamfer along the column flange (web side corners)' }), TKF('chc', 'c', { dv: 0, tip: 'Chamfer along the column web' })]],
          offG('Not built', ['Rafter bolt stiffener', 'Top plate', 'Morris stiffener'])] },
      tab('General'),
      { name: 'Haunch', groups: [['Haunch', [TKF('hprof', 'Haunch prof', { type: 'text', ph: 'rafter', tip: 'Profile the haunch is cut from (blank: the rafter profile)' }),
        TKF('hL2', 'L2', { ph: 'span / 20', tip: 'Haunch length, horizontal from the end plate' }), TKF('hH2', 'H2', { ph: 'rafter h', tip: 'Haunch height under the rafter at the end plate (plumb)' })]],
        offG('Not built', ['Closure plate', 'Haunch type (only Default)'])] },
      { name: 'Extra plates', groups: [offG('Not built', ['Web plate', 'Bolt plates'])] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('nu', 'Rows', { at: [20, 25], dv: 2, tip: 'Bolt rows in the upper group' }), TKF('su', 'Spacing', { type: 'list', at: [40, 25], ph: '90', tip: 'Upper group row spacing, one value per space; n*s repeats s n times' }),
        TKF('du', 'Top', { at: [20, 10], ph: 'auto', tip: 'Plate top to the first upper row (blank: the top extension + rafter flange + 50)' }),
        TKF('nl', 'Rows', { at: [20, 75], dv: 2, tip: 'Bolt rows in the lower group' }), TKF('sl', 'Spacing', { type: 'list', at: [40, 75], ph: '90', tip: 'Lower group row spacing (upward)' }),
        TKF('dl', 'Below', { at: [20, 90], ph: 'auto', tip: 'Plate bottom to the first lower row (blank: the bottom extension + haunch flange + 50)' }),
        TKF('bg', 'Gauge', { at: [60, 95], dv: 100, tip: 'Bolt gauge, Middle (limited to the column flange less 50)' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('Design')].filter(Boolean) };
  }
  {
    const ha40 = FAM.HA, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    // a polygon in (s, y) of frame F, from z0 up to z1 (horizontal plates)
    const hz = (F, poly, z0, z1) => C.placeInFrame(C.extrudeRegions([{ outer: poly, holes: [] }], z1 - z0)[0], { origin: stLP(F, 0, z0, 0).toArray(), u: F.h.toArray(), v: F.y.toArray(), n: F.Z.toArray() });
    // clip a convex polygon by a half-plane n . p <= c
    const clip = (P, n, c) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = n[0] * a[0] + n[1] * a[1] - c, db = n[0] * b[0] + n[1] * b[1] - c;
      if (da <= 0) o.push(a); if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
    const gen40 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X; const cs = A.st, rs = B.st; if (!cs || !rs) return null;
      const ca = V3(cs.p2).sub(V3(cs.p1)), ra = V3(rs.p2).sub(V3(rs.p1)); if (ca.length() < 1e-6 || ra.length() < 1e-6) return null;
      if (Math.abs(ca.normalize().z) < 0.995 || Math.abs(ra.normalize().z) > 0.7) return null;
      // the v69 knee frame: s along the rafter (horizontal), z up, y across
      const MA = stMF(cs); if (MA.p.kind !== 'I') return null; const ctop = MA.c1.z >= MA.c2.z ? MA.c1 : MA.c2, top = [ctop.x, ctop.y, ctop.z];
      const near = V3(rs.p1).distanceTo(V3(top)) <= V3(rs.p2).distanceTo(V3(top)); const r0 = near ? rs.p1 : rs.p2, r1 = near ? rs.p2 : rs.p1;
      const F = stLF([top[0], top[1], 0], [r1[0] - r0[0], r1[1] - r0[1]]); const run = Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) || 1, tanp = (r1[2] - r0[2]) / run, cosp = Math.cos(Math.atan(tanp)), sinp = tanp * cosp;
      if (Math.abs(MA.eh.dot(F.h)) < 0.999) return null;   // the rafter square onto the column flange (else v69's knee)
      const rp = stProf(rs.prof) || {}, ch = MA.h * U, cb = MA.b * U, ctf = MA.tf * U, ctw = MA.tw * U, cr = MA.r || 0;
      const rh = (rp.h || 400) * U, rb = (rp.b || 180) * U, rtf = (rp.tf || 13) * U, rtw = (rp.tw || 8.6) * U, rhv = rh / cosp;
      const sOff = (V3(r0).clone().sub(V3([top[0], top[1], 0]))).dot(F.h); const zTop = s => r0[2] + (s - sOff) * tanp + (rs.depth === 'Front' ? rhv : rs.depth === 'Middle' ? rhv / 2 : 0), zBot = s => zTop(s) - rhv;
            // the end plate and the haunch (from the haunch profile, blank: the rafter's)
      const tp = num(q.ept, 20) * U, sf = ch / 2, se = sf + tp, e1 = num(q.ext1, 10) * U, e2 = num(q.ext2, 15) * U, pw = num(q.epb, rb / U + 20) * U;
      const hp = (!blank(q.hprof) && stProf(String(q.hprof).trim())) || rp, hpl = blank(q.hprof) && num(q.hvt, 0) > 0;   // v70 T102: vertical / horizontal haunch plates
      const hw = hpl ? num(q.hvt, 0) : hp.tw || rp.tw || 9, hf = hpl ? num(q.hht, hp.tf || rp.tf || 13) : hp.tf || rp.tf || 13, hb = (hp.b || rp.b || 180) * U;
      const H2 = num(q.hH2, rp.h || 400) * U, L2 = num(q.hL2, Math.round((S.stGen ? S.stGen.span : 20000) / 20)) * U, hx = se + L2;
      if (!(H2 > 0 && L2 > 0)) return null;
      const zb0 = zBot(se), m = (zBot(hx) - (zb0 - H2)) / (hx - se), hfv = hf * U * Math.sqrt(1 + m * m), xi = se + (H2 - hfv) * (hx - se) / H2;
      const zPt = Math.max(zTop(sf), zTop(se)) + e1, zPb = zb0 - H2 - e2;
      cut(B.id, stBoxL(F, -50000 * U, se, -50000 * U, 50000 * U, -2000 * U, 2000 * U));   // the rafter stops at the end plate
      // the column: cut under its cap plate only where it ends at the joint
      const zc = zTop(sf), ends = top[2] <= zc + rhv / 2, capT = num(q.cpt, 15) * U;
      if (ends) { cut(A.id, stBoxL(F, -2000 * U, 2000 * U, zc - capT, zc + 20000 * U, -2000 * U, 2000 * U)); if (capT > 0) plate('CAP PLATE', stBoxL(F, -ch / 2 - 10 * U, ch / 2, zc - capT, zc, -cb / 2 - 10 * U, cb / 2 + 10 * U), capT / U); }
      let ep = stBoxL(F, sf, se, zPb, zPt, -pw / 2, pw / 2);
      // bolts: the upper group down from the plate top, the lower group up from the plate bottom, Middle across at the gauge
      const nu = Math.max(0, num(q.nu, 2) | 0), nl = Math.max(0, num(q.nl, 2) | 0), g = Math.min(num(q.bg, 100) * U, cb - 50 * U) / 2;
      const zs = []; { let z = zPt - num(q.du, (e1 + rtf) / U + 50) * U; const su = list(q.su, Math.max(nu, 1), 90); if (nu > 0) { zs.push(z); for (const s of su) zs.push(z -= s * U); } }
      { let z = zPb + num(q.dl, e2 / U + hf + 50) * U; const sl = list(q.sl, Math.max(nl, 1), 90); if (nl > 0) { zs.push(z); for (const s of sl) zs.push(z += s * U); } }
      const bl = []; for (const z of zs) for (const y of [-g, g]) bl.push(stLP(F, se + 0.1 * U, z, y));
      if (bl.length) { const grip = tp + ctf + 2 * U, BB = stBolts(bl, F.h.clone().negate().toArray(), q.bolt, grip, U); for (const hc of BB.holes) { ep = ep.subtract(hc); cut(A.id, hc); }
        plate('END PLATE', ep, tp / U); bolts(BB, bl.length, q.blrule === 'tekla' ? tkBoltLen70(q.bolt, grip / U) : (tp + ctf) / U + 2 * q.bolt); }
      else plate('END PLATE', ep, tp / U);
      plate('HAUNCH WEB', stPrism(F, [[se, zb0], [xi, zBot(xi)], [se, zb0 - H2 + hfv]], -hw / 2 * U, hw / 2 * U), hw);
      plate('HAUNCH FLANGE', stPrism(F, [[se, zb0 - H2], [hx, zBot(hx)], [xi, zBot(xi)], [se, zb0 - H2 + hfv]], -hb / 2, hb / 2), hf);
      // column stiffeners at the rafter top flange (Add.) and at the haunch flange (Compr.), the web-side corners chamfered b x c
      const a = ch / 2 - ctf, w0 = ctw / 2, w1 = cb / 2 - 5 * U, cb2 = Math.max(num(q.chb, 0), cr) * U, cc2 = Math.max(num(q.chc, 0), cr) * U;
      const ch2 = cc2 > 0 || cb2 > 0, side = sy => sy > 0 ? (ch2 ? [[-a, w0 + cc2], [-a + cb2, w0], [a - cb2, w0], [a, w0 + cc2], [a, w1], [-a, w1]] : [[-a, w0], [a, w0], [a, w1], [-a, w1]])
        : (ch2 ? [[-a, -w1], [a, -w1], [a, -w0 - cc2], [a - cb2, -w0], [-a + cb2, -w0], [-a, -w0 - cc2]] : [[-a, -w1], [a, -w1], [a, -w0], [-a, -w0]]);
      const ts = [], tA0 = num(q.ast, 12) * U, zu = ends ? Math.min(zTop(sf) - rtf / 2, zc - capT - tA0 / 2) : zTop(sf) - rtf / 2, zl = zb0 - H2 + hfv / 2, tA = tA0, tC = num(q.cst, 12) * U;
      for (const [zz, t] of [[zu, tA], [zl, tC]]) if (t > 0) for (const sy of [-1, 1]) { plate('STIFFENER', hz(F, side(sy), zz - t / 2, zz + t / 2), t / U); ts.push(t); }
      // the diagonal stiffener in the column web panel, from the upper stiffener at the far flange to the lower one at the rafter side
      const td = num(q.dst, 0) * U; let nd = 0;
      if (td > 0) { const z1 = zu - tA / 2, z2 = zl + tC / 2; if (z1 - z2 > td) { const P1 = [-a, z1], P2 = [a, z2], L = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]), d = [(P2[0] - P1[0]) / L, (P2[1] - P1[1]) / L], n = [-d[1], d[0]], c0 = n[0] * P1[0] + n[1] * P1[1];
        let P = [[-a, z2], [a, z2], [a, z1], [-a, z1]]; P = clip(P, n, c0 + td / 2); P = clip(P, [-n[0], -n[1]], -(c0 - td / 2));
        if (P.length >= 3) for (const sy of [-1, 1]) { let m = stPrism(F, P, sy > 0 ? w0 : -w1, sy > 0 ? w1 : -w0);   // snipes clear of the column's root radius at both ends
          for (const e of [-1, 1]) m = m.subtract(stBoxL(F, e > 0 ? a - cb2 : -a - 1 * U, e > 0 ? a + 1 * U : -a + cb2, z2 - 1 * U, z1 + 1 * U, sy > 0 ? w0 - 1 * U : -w0 - cc2, sy > 0 ? w0 + cc2 : -w0 + 1 * U));
          plate('DIAGONAL STIFFENER', m, td / U); nd++; } } }
      // the beam stiffener pair square to the rafter at the haunch tip
      const tb = num(q.bst, 0) * U; let nbs = 0;
      if (tb > 0) { const C0 = [hx, zBot(hx)], dv = [cosp, sinp], nv = [-sinp, cosp], at = (k, sg) => [C0[0] + nv[0] * k + dv[0] * sg * tb / 2, C0[1] + nv[1] * k + dv[1] * sg * tb / 2];
        const P = [at(rtf, -1), at(rtf, 1), at(rh - rtf, 1), at(rh - rtf, -1)];
        const rr = (rp.r || 0) * U, band = (k0, k1) => [at(k0, -2), at(k0, 2), at(k1, 2), at(k1, -2)];   // snipes clear of the rafter's root radius
        for (const sy of [-1, 1]) { let m = stPrism(F, P, sy > 0 ? rtw / 2 : -rb / 2 + 5 * U, sy > 0 ? rb / 2 - 5 * U : -rtw / 2);
          if (rr > 0) for (const [k0, k1] of [[rtf - 1 * U, rtf + rr], [rh - rtf - rr, rh - rtf + 1 * U]]) m = m.subtract(stPrism(F, band(k0, k1), sy > 0 ? rtw / 2 - 1 * U : -rtw / 2 - rr, sy > 0 ? rtw / 2 + rr : -rtw / 2 + 1 * U));
          plate('BEAM STIFFENER', m, tb / U); nbs++; } }
      const a5 = Math.min(5, +q.a || 5), loop = [[se, zTop(se), -rb / 2], [se, zTop(se), rb / 2], [se, zb0 - H2, hb / 2], [se, zb0 - H2, -hb / 2]].map(v => stLP(F, v[0], v[1], v[2]).toArray());
      weld('Rafter + haunch to end plate', +q.a || 6, (rp.P || 1.4) * 1000 + 2 * H2 / U + hb / U, loop); weld('Haunch to rafter', a5, 2 * L2 / U);
      if (ends && capT > 0) weld('Cap plate to column', a5, (MA.p.P || 1.5) * 1000);
      if (ts.length) weld('Stiffeners', a5, ts.length * 2 * ((ch - 2 * ctf) + (cb - ctw) / 2) / U);
      if (nd) weld('Diagonal stiffeners', a5, nd * 2 * Math.hypot(2 * a, zu - zl) / U);
      if (nbs) weld('Beam stiffeners', a5, nbs * 2 * ((rh - 2 * rtf) + (rb - rtw) / 2) / U);
      return X.out || true;
    };
    window.v70Gen40 = gen40;   // T102 (Eaves haunch) runs on this generator with its own dialog (web/v70/t102.js)
    FAM.HA = X => { if (X.c && X.c.type === 'T40' && X.c.q && +X.c.q.t40 === 1 && X.B) { const r = gen40(X); if (r !== null) return r === true ? undefined : r; } return ha40(X); };
  }
