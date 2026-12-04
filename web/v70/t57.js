  // == T57 == (main session, docs/steel/PARITY.md "T57 · Corner bolted gusset (57)"; video r9Gx0rVV23Q ("Tekla Angle Bracing - Corner Bolted Gusset
  // connection", 0:59), help det_bracing_corner_bolted_gusset 2025)
  // v69 built T57 through FAM.GU's generic corner gusset (picks: main part 1, main part 2, brace). Tekla's Corner bolted gusset (57) (help:
  // "connects 1 to 10 braces to the corner where two parts meet, using a gusset plate. Welds the gusset plate to the first selected part"):
  // selection order the main part (the first part of the corner), the brace(s), then the secondary part that forms the corner; one gusset in
  // the corner plane, its edges on both corner faces (Picture 1 / 5: the gaps to the main part and to the secondary part), welded to the
  // secondary part (Gusset tab default) or the main part or both; the brace cut back clear of both parts (Picture 4: the distance from the
  // main part, 2: from the secondary part) and lapped on the gusset with its flat back, bolted through both (Brace bolts: number / spacing
  // across, position, number / spacing along, the edge distance to the brace end, staggering); the gusset around the lap (the edge distance
  // beyond the brace) and along each face (beyond the lap). Video: an angle brace into the corner of a column and its base, the gusset with
  // 10 everywhere on the Picture tab (0:20), 2 bolts along the leg (0:52). New components only ('t57: 1'); older T57s keep v69's gusset and
  // their pick order. Not built: clip angles (Angle bolts tab), stiffeners, notches, round cuts, chamfers, corner angle / edge length, the
  // gusset weight optimisation, more than one brace (the app picks three parts), slotted holes, the Analysis tab.
  Object.assign(CONN.T57, { parts: ['main part (the first part of the corner)', 'brace', 'secondary part (the second part of the corner)'] });
  Object.assign(CONN.T57.def, { t57: 1, gt57: 12, ga57: 0, gc57: 0, bd57: 10, bd257: 10, ge57: 10, gf57: 10, gw57: 'secondary', bp57: 'middle', bo57: 0,
    bn57: 1, bsp57: '50', be57: 30, ln57: 2, lsp57: '70', le57: 40, st57: 0 });
  Object.assign(ST_LBL, { t57: 'Corner bolted gusset (57) as Tekla (one gusset in the corner, welded, the brace lapped on it and bolted)',
    gt57: 'Gusset plate thickness', ga57: 'Gap between the gusset plate edge and the main part', gc57: 'Gap between the gusset plate edge and the secondary part',
    bd57: 'Distance between the brace and the main part', bd257: 'Distance between the brace and the secondary part', ge57: 'Gusset edge distance beyond the brace',
    gf57: 'Gusset beyond the brace along each corner face', gw57: 'Gusset welding', bp57: 'Brace bolts: position across', bo57: 'Brace bolts: offset across',
    bn57: 'Brace bolts: number across', bsp57: 'Brace bolts: spacing across', be57: 'Brace bolts: edge distance across (top / bottom)', ln57: 'Brace bolts: number along',
    lsp57: 'Brace bolts: spacing along', le57: 'Brace bolts: edge distance to the brace end', st57: 'Staggering of bolts' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T57 = { help: 'det_bracing_corner_bolted_gusset', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('ga57', '1', { at: [20, 90], dv: 0, tip: 'Gap distance between the gusset plate edge and the main part' }),
        TKF('bd257', '2', { at: [70, 25], dv: 10, tip: 'Edge distance between the secondary part and the brace' }),
        TKF('bd57', '4', { at: [30, 60], dv: 10, tip: 'Edge distance between the brace and the main part' }),
        TKF('gc57', '5', { at: [80, 10], dv: 0, tip: 'Gap distance between the gusset plate edge and the secondary part' }),
        TKF('ge57', 'e', { at: [75, 70], dv: 10, tip: 'Gusset edge distance beyond the brace' }),
        TKF('gf57', 'f', { at: [10, 40], dv: 10, tip: 'Gusset beyond the brace along each corner face' })] },
      { name: 'Gusset', groups: [['Plates', [TKF('gt57', 'Gusset thickness', { dv: 12 })]],
        ['Gusset welding', [TKF('gw57', 'Gusset welding', { type: 'sel', dv: 'secondary', opts: [tkOpt('secondary', 'Welded to the secondary part'), tkOpt('main', 'Welded to the main part'), tkOpt('both', 'Welded to the main part and the secondary part')] })]],
        offG('Not built', ['Corner angle', 'Edge length', 'Gusset plate shape', 'Brace notch', 'Round cut', 'Inner corner chamfer'])] },
      { name: 'Stiffeners', groups: [offG('Not built', ['Stiffener 1', 'Stiffener 2'])] },
      { name: 'Brace bolts 1', groups: [['Bolts across the brace', [TKF('bp57', 'Position', { type: 'sel', dv: 'middle', opts: [tkOpt('middle', 'Middle'), tkOpt('top', 'Top'), tkOpt('bottom', 'Bottom')] }),
          TKF('bo57', 'Offset', { dv: 0 }), TKF('bn57', 'Number of bolts', { dv: 1 }), TKF('bsp57', 'Bolt spacing', { dv: '50' }), TKF('be57', 'Edge distance (Top / Bottom)', { dv: 30 })]],
        ['Bolts along the brace', [TKF('ln57', 'Number of bolts', { dv: 2 }), TKF('lsp57', 'Bolt spacing', { dv: '70' }), TKF('le57', 'Edge distance to the brace end', { dv: 40 })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')],
        ['Staggering', [TKF('st57', 'Staggering of bolts', { type: 'sel', dv: 0, opts: [tkOpt(0, 'Not staggered'), tkOpt(1, 'Staggered type 1'), tkOpt(2, 'Staggered type 2')] })]],
        offG('Not built', ['Slotted holes', 'Bolt distance'])] },
      { name: 'Angle bolts', groups: [offG('Not built', ['Clip angles', 'Angle bolts'])] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const gu57 = FAM.GU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const hull = P => { const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
      for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of s.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const open = st => { const p = stProf(st.prof) || {}; return p.kind !== 'O' && p.kind !== 'R' && !!stSection(p); };
    // the brace's flat back facing ±g (as t11.js): sg, offset, width, middle, the wall behind it, the section's turn against g
    const lapFace = (M, p, g) => {
      const sec = stSection(p), gv = [g.dot(M.es), g.dot(M.eh)], gl = Math.hypot(gv[0], gv[1]) || 1, G2 = [gv[0] / gl, gv[1] / gl], P2 = [-G2[1], G2[0]];
      let best = null;
      for (const sg of [1, -1]) {
        const pr = sec.outer.map(q => sg * (q[0] * G2[0] + q[1] * G2[1])), m = Math.max(...pr), on = sec.outer.filter((q, i) => pr[i] >= m - 0.01).map(q => q[0] * P2[0] + q[1] * P2[1]);
        let c = 0, ct = 0; sec.outer.forEach((q, i) => { const j = (i + 1) % sec.outer.length, ex = sec.outer[j][0] - q[0], ey = sec.outer[j][1] - q[1], el = Math.hypot(ex, ey);
          if (pr[i] >= m - 0.01 && pr[j] >= m - 0.01) c += el; if ((pr[i] >= m - 0.01 || pr[j] >= m - 0.01) && el > 1e-9) ct = Math.max(ct, Math.abs((ey * G2[0] - ex * G2[1]) / el)); });
        if (!best || c > best.c + 0.01) best = { sg, off: m, c, ct, w: Math.max(...on) - Math.min(...on), mid: (Math.max(...on) + Math.min(...on)) / 2 };
      }
      const o = [best.mid * P2[0] + best.sg * best.off * G2[0], best.mid * P2[1] + best.sg * best.off * G2[1]], dir = [-best.sg * G2[0], -best.sg * G2[1]]; let tb = Infinity;
      for (let i = 0; i < sec.outer.length; i++) { const a = sec.outer[i], b = sec.outer[(i + 1) % sec.outer.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dir[0] * ey - dir[1] * ex; if (Math.abs(den) < 1e-12) continue;
        const t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den, u = ((a[0] - o[0]) * dir[1] - (a[1] - o[1]) * dir[0]) / den; if (t > 0.01 && u >= -1e-9 && u <= 1 + 1e-9) tb = Math.min(tb, t); }
      const faceN = M.es.clone().multiplyScalar(best.sg * G2[0]).addScaledVector(M.eh, best.sg * G2[1]), pw = M.es.clone().multiplyScalar(P2[0]).addScaledVector(M.eh, P2[1]);
      return { off: best.off, ct: best.ct, w: best.w, mid: best.mid, tb: isFinite(tb) ? tb : (p.t || p.tw || 8), faceN, pw };
    };
    const gen57 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, Br = X.B, C = X.B2, BIG = 60000 * U;
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), tg = num(q.gt57, 12) * U, a = num(q.a, 6);
      const MA = stMF(A.st), MC = stMF(C.st), MB = stMF(Br.st), pB = stProf(Br.st.prof) || {};
      // the brace end at the corner: the end nearer the main part's axis
      const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); }, near = dl(MB.c1) <= dl(MB.c2);
      const E = near ? MB.c1 : MB.c2, d = (near ? MB.c2 : MB.c1).clone().sub(E).normalize();
      // the two corner faces toward the brace, the corner plane (normal g) and the corner line point O nearest the brace end
      const FA = stFaceToward(A.st, E, d), FC = stFaceToward(C.st, E, d), nA = FA.n.clone(), nC = FC.n.clone();
      const PA = FA.Pc.clone().addScaledVector(nA, FA.off * U), PC = FC.Pc.clone().addScaledVector(nC, FC.off * U);
      let g = new THREE.Vector3().crossVectors(nA, nC); if (g.length() < 1e-6) g = new THREE.Vector3().crossVectors(d, nA); g.normalize();
      const k = nA.dot(nC), ra = -E.clone().sub(PA).dot(nA), rc = -E.clone().sub(PC).dot(nC), det = 1 - k * k || 1, al = (ra - k * rc) / det, be = (rc - k * ra) / det;
      const O = E.clone().addScaledVector(nA, al).addScaledVector(nC, be);
      let Yv = new THREE.Vector3().crossVectors(g, nA); if (Yv.dot(nC) < 0) { g.negate(); Yv.negate(); }
      const G = stFrame3(O, nA, Yv.normalize());   // G.X = nA (away from the main part), G.Y toward the secondary part's face normal, G.Z = g
      const pIn = new THREE.Vector3().crossVectors(g, d).normalize(), L = lapFace(MB, pB, g);
      const zDir = L.faceN.dot(g) < 0 ? -1 : 1, zFace = E.clone().addScaledVector(L.faceN, L.off * U).sub(G.O).dot(g), tb = L.tb * U, zc = zFace + zDir * tg / 2;
      // the brace end clear of both corner faces
      const w2 = (Math.abs(pIn.dot(MB.eh)) * MB.h + Math.abs(pIn.dot(MB.es)) * MB.b) / 2 * U;
      const clear = (n, P, bd) => { const dn = d.dot(n), sinT = Math.max(0.15, Math.abs(dn)), cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT)); return P.clone().sub(E).dot(n) / (Math.abs(dn) > 1e-9 ? dn : 1) + (w2 * cosT + bd) / sinT; };
      const te = Math.max(clear(nA, PA, num(q.bd57, 10) * U), clear(nC, PC, num(q.bd257, 10) * U));
      // the bolts: rows across the brace face (along pIn), columns along the brace from its end
      const nX = Math.max(1, num(q.bn57, 1) | 0), spX = list(q.bsp57, nX, 50), nL = Math.max(1, num(q.ln57, 2) | 0), spL = list(q.lsp57, nL, 70);
      const le = num(q.le57, 40) * U, bE = num(q.be57, 30) * U, pq = L.pw.dot(pIn) < 0 ? -1 : 1, qc = L.mid * pq * U, qw = L.w * U, ge = num(q.ge57, 10) * U;
      const totX = spX.reduce((s, v) => s + v, 0) * U, pos = q.bp57 || 'middle', off = num(q.bo57, 0) * U;
      const r0 = (pos === 'top' ? qc + qw / 2 - bE : pos === 'bottom' ? qc - qw / 2 + bE + totX : qc + totX / 2) + off, rs = [r0]; for (const s of spX) rs.push(rs[rs.length - 1] - s * U);
      const xs = [te + le]; for (const s of spL) xs.push(xs[xs.length - 1] + s * U); const tEnd = xs[xs.length - 1] + le, stg = num(q.st57, 0) | 0;
      let keep = []; rs.forEach((r, i) => xs.forEach((x, j) => { if (stg === 1 && (i + j) % 2) return; if (stg === 2 && !((i + j) % 2)) return; keep.push([r, x]); }));
      if (!keep.length) rs.forEach(r => xs.forEach(x => keep.push([r, x])));
      const at = (r, x, z) => { const P = E.clone().addScaledVector(d, x).addScaledVector(pIn, r); return P.addScaledVector(g, z - P.clone().sub(G.O).dot(g)); };
      const zv = g.clone().multiplyScalar(zDir), bl = keep.map(([r, x]) => at(r, x, zFace - zDir * (tb + 0.1 * U))), holes = [];
      const cT = L.ct, rMax = Math.max(...rs.map(r => Math.abs(r - qc))), ext = cT > 0.999999 ? 0 : (rMax + (bolt + tol) / 2 * U) * Math.sqrt(Math.max(0, 1 - cT * cT)) / Math.max(cT, 0.2);
      for (const [r, x] of keep) { const h = stCyl(at(r, x, zFace - zDir * (tb + 1 * U + ext)), zv.toArray(), (bolt + tol) / 2 * U, tb + tg + 2 * U + ext, 24); cut(Br.id, h); holes.push(h); }
      cut(Br.id, stBox3(E, d, pIn, -BIG, te, -5000 * U, 5000 * U, -5000 * U, 5000 * U));
      // the gusset outline (corner frame): the lap with its edge distance, its footprints on both faces (beyond by gf), the corner point
      const ga = num(q.ga57, 0) * U, gcp = num(q.gc57, 0) * U, gf = num(q.gf57, 10) * U, c2 = [nC.dot(G.X), nC.dot(G.Y)], cl = Math.hypot(c2[0], c2[1]) || 1; c2[0] /= cl; c2[1] /= cl;
      const lap = []; for (const s of [te - 10 * U, tEnd]) for (const r of [qc - qw / 2 - ge, qc + qw / 2 + ge]) { const P = E.clone().addScaledVector(d, s).addScaledVector(pIn, r).sub(G.O); lap.push([P.dot(G.X), P.dot(G.Y)]); }
      const c0 = [ga, (gcp - ga * c2[0]) / c2[1]], tC = [c2[1], -c2[0]], tCs = tC[0] < 0 ? [-tC[0], -tC[1]] : tC;   // along the secondary face, away from the main part
      const onC = p => { const e = p[0] * c2[0] + p[1] * c2[1] - gcp; return [p[0] - c2[0] * e, p[1] - c2[1] * e]; };
      const yA = Math.max(...lap.map(p => p[1])) + gf, sC = Math.max(...lap.map(p => { const pc = onC(p); return (pc[0] - c0[0]) * tCs[0] + (pc[1] - c0[1]) * tCs[1]; })) + gf;
      const pA = [ga, yA], pC = [c0[0] + tCs[0] * sC, c0[1] + tCs[1] * sC];
      // clipped to both corner faces (and their gaps): x >= ga, p . c2 >= gc
      const clip = (P, f) => { const o = []; P.forEach((p, i) => { const q2 = P[(i + 1) % P.length], fp = f(p), fq = f(q2); if (fp >= 0) o.push(p); if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); o.push([p[0] + t * (q2[0] - p[0]), p[1] + t * (q2[1] - p[1])]); } }); return o; };
      const pts = clip(clip(hull([c0, pA, pC].concat(lap)), p => p[0] - ga), p => p[0] * c2[0] + p[1] * c2[1] - gcp);
      plate('GUSSET', G.poly(pts, zc - tg / 2, zc + tg / 2).subtract(stUnion(holes)), tg / U);
      bolts(stBolts(bl, zv.toArray(), bolt, tb + tg, U), bl.length, (tb + tg) / U + 2 * bolt, bolt);
      const lenA = (yA - c0[1]) / U, lenC = sC / U, gw = q.gw57 || 'secondary';
      if (gw === 'secondary' || gw === 'both') weld('Gusset to secondary part', a, 2 * lenC);
      if (gw === 'main' || gw === 'both') weld('Gusset to main part', a, 2 * lenA);
    };
    FAM.GU = X => { if (X.c && X.c.type === 'T57' && X.c.q && +X.c.q.t57 === 1 && X.A && X.B && X.B2 && X.A.st && X.B.st && X.B2.st && open(X.B.st)) return gen57(X); return gu57(X); };
  }
