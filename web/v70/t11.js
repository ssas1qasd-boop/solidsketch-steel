  // == T11 == (main session, docs/steel/PARITY.md "T11 · Bolted gusset (11)"; video ypfHxv6esaE (GEAR Channel, "Use to Bolted gusset -11"), help det_bracing_bolted_gusset 2025)
  // v69 built T11 through FAM.GU's generic gusset. Tekla's Bolted gusset (11) (help: "connects 1 to 10 braces to a beam or column using a
  // gusset plate, which is bolted or welded to the beam or column. The braces are bolted to the gusset plate"): the gusset in the plane of the
  // brace and the main part's face normal, welded to the face it meets; each brace cut back clear of the main part (Picture: the distance
  // between the main part and the brace) and lapped on the gusset with its flat back (an angle's leg, a channel's web, a flange), bolted
  // through both: Brace bolts tab, bolts across the brace (number, spacing, position Middle / Top / Bottom with the edge distance and an
  // offset) and along it (number, spacing, the edge distance to the brace end), staggering (types 1 / 2 as v69's bolt groups), Delete; the
  // gusset outline around the brace laps (Picture: the gusset edge distance beyond the brace, the gusset beyond the brace on the face), the
  // second brace (selection order: the main part, then brace 1, brace 2) on the same gusset with Brace bolts 2.
  // Video 1: one brace on a column flange; Brace bolts 1: M20 7990, tolerance 2, 2 across at 50, 3 along at 100, edges 45 / 45, Middle 0
  // (3:00 - 4:30). New components only ('t11: 1') with open-section braces; older T11s and hollow braces keep v69's gusset. Not built: clip
  // angles / connection plates / the gap to the main part, gusset bolts, seal plates and slotted hollow braces, stiffeners, chamfers, more
  // than two braces, the Analysis tab.
  Object.assign(CONN.T11.def, { t11: 1, a: 6, gt11: 12, bd11: 20, ge11: 40, gf11: 15, bp11: 'middle', bo11: 0, bn11: 2, bsp11: '50', be11: 45,
    ln11: 3, lsp11: '100', le11: 45, st11: 0, del11: '', bn211: '', bsp211: '', ln211: '', lsp211: '', del211: '' });
  Object.assign(ST_LBL, { t11: 'Bolted gusset (11) as Tekla (the gusset welded to the main part, the braces lapped on it and bolted)',
    gt11: 'Gusset plate thickness', bd11: 'Distance between the main part and the brace', ge11: 'Gusset edge distance beyond the brace',
    gf11: 'Gusset beyond the brace on the main part face', bp11: 'Brace bolts: position across', bo11: 'Brace bolts: offset across',
    bn11: 'Brace bolts: number across', bsp11: 'Brace bolts: spacing across', be11: 'Brace bolts: edge distance across (top / bottom)',
    ln11: 'Brace bolts: number along', lsp11: 'Brace bolts: spacing along', le11: 'Brace bolts: edge distance to the brace end', st11: 'Staggering of bolts',
    del11: 'Brace bolts: delete', bn211: 'Brace bolts 2: number across', bsp211: 'Brace bolts 2: spacing across', ln211: 'Brace bolts 2: number along',
    lsp211: 'Brace bolts 2: spacing along', del211: 'Brace bolts 2: delete' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T11 = { help: 'det_bracing_bolted_gusset', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('bd11', '5', { at: [30, 60], dv: 20, tip: 'Distance between the main part and the brace' }),
        TKF('ge11', '6', { at: [70, 30], dv: 40, tip: 'Gusset edge distance beyond the brace (each side, and past the last bolt row)' }),
        TKF('gf11', '3', { at: [20, 85], dv: 15, tip: 'Gusset plate beyond the brace on the main part face (each end of the welded edge)' })] },
      { name: 'Gusset', groups: [['Plates', [TKF('gt11', 'Gusset thickness', { dv: 12 })]], offG('Not built', ['Clip angles', 'Connection plates', 'Gap to the main part'])] },
      { name: 'Brace bolts 1', groups: [['Bolts across the brace', [TKF('bp11', 'Position', { type: 'sel', dv: 'middle', opts: [tkOpt('middle', 'Middle'), tkOpt('top', 'Top'), tkOpt('bottom', 'Bottom')] }),
          TKF('bo11', 'Offset', { dv: 0 }), TKF('bn11', 'Number of bolts', { dv: 2 }), TKF('bsp11', 'Bolt spacing', { dv: '50' }), TKF('be11', 'Edge distance (Top / Bottom)', { dv: 45 })]],
        ['Bolts along the brace', [TKF('ln11', 'Number of bolts', { dv: 3 }), TKF('lsp11', 'Bolt spacing', { dv: '100' }), TKF('le11', 'Edge distance to the brace end', { dv: 45 }),
          TKF('del11', 'Delete', { ph: 'bolt numbers', tip: 'Bolt numbers run from left to right and from top to bottom' })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')],
        ['Staggering', [TKF('st11', 'Staggering of bolts', { type: 'sel', dv: 0, opts: [tkOpt(0, 'Not staggered'), tkOpt(1, 'Staggered type 1'), tkOpt(2, 'Staggered type 2'), tkOpt(3, 'Staggered type 3'), tkOpt(4, 'Staggered type 4')] })]],
        offG('Not built', ['Slotted holes'])] },
      { name: 'Brace bolts 2', groups: [['Brace 2', [TKF('bn211', 'Number across', { ph: 'as brace 1' }), TKF('bsp211', 'Spacing across', { ph: 'as brace 1' }),
        TKF('ln211', 'Number along', { ph: 'as brace 1' }), TKF('lsp211', 'Spacing along', { ph: 'as brace 1' }), TKF('del211', 'Delete', { ph: 'bolt numbers' })]]] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const gu11 = FAM.GU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const hull = P => { const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
      for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of s.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const open = st => { const p = stProf(st.prof) || {}; return p.kind !== 'O' && p.kind !== 'R' && !!stSection(p); };
    // the brace's flat back facing ±g: the section side whose support edge is the longest; its offset, the face's middle and width, the wall thickness behind it
    const lapFace = (M, p, g) => {
      const sec = stSection(p), gv = [g.dot(M.es), g.dot(M.eh)], gl = Math.hypot(gv[0], gv[1]) || 1, G2 = [gv[0] / gl, gv[1] / gl], P2 = [-G2[1], G2[0]];
      let best = null;
      for (const sg of [1, -1]) {
        const pr = sec.outer.map(q => sg * (q[0] * G2[0] + q[1] * G2[1])), m = Math.max(...pr), on = sec.outer.filter((q, i) => pr[i] >= m - 0.01).map(q => q[0] * P2[0] + q[1] * P2[1]);
        // the solid contact: the edges lying on that line (a channel's flange tips touch at two short edges, its web back along the whole depth)
        let c = 0; sec.outer.forEach((q, i) => { const j = (i + 1) % sec.outer.length; if (pr[i] >= m - 0.01 && pr[j] >= m - 0.01) c += Math.hypot(sec.outer[j][0] - q[0], sec.outer[j][1] - q[1]); });
        // the turn of the section against g: the edge at the contact whose normal is closest to g (1 = a face square to g)
        let ct = 0; sec.outer.forEach((q, i) => { const j = (i + 1) % sec.outer.length; if (!(pr[i] >= m - 0.01 || pr[j] >= m - 0.01)) return; const ex = sec.outer[j][0] - q[0], ey = sec.outer[j][1] - q[1], el = Math.hypot(ex, ey); if (el < 1e-9) return;
          ct = Math.max(ct, Math.abs((ey * G2[0] - ex * G2[1]) / el)); });
        if (!best || c > best.c + 0.01) best = { sg, off: m, c, ct, w: Math.max(...on) - Math.min(...on), mid: (Math.max(...on) + Math.min(...on)) / 2 };
      }
      // the wall behind the face: the first polygon crossing inward from the face's middle
      const o = [best.mid * P2[0] + best.sg * best.off * G2[0], best.mid * P2[1] + best.sg * best.off * G2[1]], dir = [-best.sg * G2[0], -best.sg * G2[1]]; let tb = Infinity;
      for (let i = 0; i < sec.outer.length; i++) { const a = sec.outer[i], b = sec.outer[(i + 1) % sec.outer.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dir[0] * ey - dir[1] * ex; if (Math.abs(den) < 1e-12) continue;
        const t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den, u = ((a[0] - o[0]) * dir[1] - (a[1] - o[1]) * dir[0]) / den; if (t > 0.01 && u >= -1e-9 && u <= 1 + 1e-9) tb = Math.min(tb, t); }
      return { sg: best.sg, off: best.off, ct: best.ct, w: best.w, mid: best.mid, tb: isFinite(tb) ? tb : (p.t || p.tw || 8), pw: M.es.clone().multiplyScalar(P2[0]).addScaledVector(M.eh, P2[1]) };
    };
    const gen11 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, braces = [X.B, X.B2].filter(Boolean), BIG = 60000 * U;
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), tg = num(q.gt11, 12) * U, a = num(q.a, 6), ge = num(q.ge11, 40) * U;
      let G = null, zc = 0; const uv = [], groups = [], holes = [];
      braces.forEach((Br, k) => {
        const MA = stMF(A.st), MB = stMF(Br.st), pB = stProf(Br.st.prof) || {};
        const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); }, near = dl(MB.c1) <= dl(MB.c2);
        const E = near ? MB.c1 : MB.c2, d = (near ? MB.c2 : MB.c1).clone().sub(E).normalize();
        const FA = stFaceToward(A.st, E, d), n = FA.n, F0 = FA.Pc.clone().addScaledVector(n, FA.off * U), dn = d.dot(n);
        const W = E.clone().addScaledVector(d, F0.clone().sub(E).dot(n) / (Math.abs(dn) > 1e-9 ? dn : 1));
        if (!G) { let g = new THREE.Vector3().crossVectors(d, n); if (g.length() < 1e-6) g = MA.a.clone(); g.normalize(); G = stFrame3(W, new THREE.Vector3().crossVectors(n, g).normalize(), n.clone()); }
        const g = G.Z, pIn = new THREE.Vector3().crossVectors(g, d).normalize(), L = lapFace(MB, pB, g);
        // the lap face: outward normal (world), its plane in the gusset frame; the gusset's mid-plane on it (brace 1 sets it)
        const G2 = [g.dot(MB.es), g.dot(MB.eh)], gl = Math.hypot(G2[0], G2[1]) || 1, faceN = MB.es.clone().multiplyScalar(L.sg * G2[0] / gl).addScaledVector(MB.eh, L.sg * G2[1] / gl);
        const zDir = faceN.dot(g) < 0 ? -1 : 1, zFace = W.clone().addScaledVector(faceN, L.off * U).sub(G.O).dot(g), tb = L.tb * U;
        if (k === 0) zc = zFace + zDir * tg / 2;
        // the brace end clear of the main part
        const w2 = (Math.abs(pIn.dot(MB.eh)) * MB.h + Math.abs(pIn.dot(MB.es)) * MB.b) / 2 * U, sinT = Math.max(0.15, Math.abs(dn)), cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
        const te = (w2 * cosT + num(q.bd11, 20) * U) / sinT;
        // the bolts: rows across the brace face (along pIn), columns along the brace from its end
        const sfx = k === 0 ? '' : '2', pick = (key, d0) => blank(q[key + sfx + '11']) ? q[key + '11'] : q[key + sfx + '11'];
        const nA = Math.max(1, num(pick('bn'), 2) | 0), spA = list(pick('bsp'), nA, 50), nL = Math.max(1, num(pick('ln'), 3) | 0), spL = list(pick('lsp'), nL, 100);
        const le = num(q.le11, 45) * U, be = num(q.be11, 45) * U, pq = L.pw.dot(pIn) < 0 ? -1 : 1, qc = L.mid * pq * U, qw = L.w * U;
        const totA = spA.reduce((s, v) => s + v, 0) * U, pos = q.bp11 || 'middle', off = num(q.bo11, 0) * U;
        const r0 = (pos === 'top' ? qc + qw / 2 - be : pos === 'bottom' ? qc - qw / 2 + be + totA : qc + totA / 2) + off, rs = [r0]; for (const s of spA) rs.push(rs[rs.length - 1] - s * U);
        const xs = [te + le]; for (const s of spL) xs.push(xs[xs.length - 1] + s * U); const tEnd = xs[xs.length - 1] + le;
        const del = new Set(String(blank(q['del' + sfx + '11']) ? '' : q['del' + sfx + '11']).split(/[\s,;]+/).filter(Boolean).map(Number)), stg = num(q.st11, 0) | 0;
        let keep = []; rs.forEach((r, i) => xs.forEach((x, j) => { if (del.has(i * xs.length + j + 1)) return; if (stg === 1 && (i + j) % 2) return; if (stg === 2 && !((i + j) % 2)) return; keep.push([r, x]); }));
        if (!keep.length) rs.forEach(r => xs.forEach(x => keep.push([r, x])));
        const at = (r, x, z) => { const P = W.clone().addScaledVector(d, x).addScaledVector(pIn, r); return P.addScaledVector(g, z - P.clone().sub(G.O).dot(g)); };
        const zv = g.clone().multiplyScalar(zDir), bl = keep.map(([r, x]) => at(r, x, zFace - zDir * (tb + 0.1 * U)));
        // a section turned about its axis against the gusset (TS56's flat bars in a skewed bay: one corner on the gusset): the hole reaches through the whole tilted face
        const cT = L.ct, rMax = Math.max(...rs.map(r => Math.abs(r - qc))), ext = cT > 0.999999 ? 0 : (rMax + (bolt + tol) / 2 * U) * Math.sqrt(Math.max(0, 1 - cT * cT)) / Math.max(cT, 0.2);
        for (const [r, x] of keep) { const h = stCyl(at(r, x, zFace - zDir * (tb + 1 * U + ext)), zv.toArray(), (bolt + tol) / 2 * U, tb + tg + 2 * U + ext, 24); cut(Br.id, h); holes.push(h); }
        groups.push([stBolts(bl, zv.toArray(), bolt, tb + tg, U), bl.length, (tb + tg) / U + 2 * bolt]);
        cut(Br.id, stBox3(W, d, pIn, -BIG, te, -5000 * U, 5000 * U, -5000 * U, 5000 * U));
        // the gusset outline: around the lap (the face width plus the edge distance, from the brace end to the last row plus the edge distance)
        for (const s of [te - 10 * U, tEnd]) for (const r of [qc - qw / 2 - ge, qc + qw / 2 + ge]) { const P = W.clone().addScaledVector(d, s).addScaledVector(pIn, r).sub(G.O); uv.push([P.dot(G.X), P.dot(G.Y)]); }
      });
      const gf = num(q.gf11, 15) * U, u0 = Math.min(...uv.map(p => p[0])) - gf, u1 = Math.max(...uv.map(p => p[0])) + gf;
      const pts = hull(uv.map(p => [p[0], Math.max(0, p[1])]).concat([[u0, 0], [u1, 0]]));
      plate('GUSSET', G.poly(pts, zc - tg / 2, zc + tg / 2).subtract(stUnion(holes)), tg / U);
      for (const [BB, nb, Lb] of groups) bolts(BB, nb, Lb, bolt);
      weld('Gusset to main part', a, 2 * (u1 - u0) / U);
    };
    FAM.GU = X => { if (X.c && X.c.type === 'T11' && X.c.q && +X.c.q.t11 === 1 && X.A && X.B && X.A.st && X.B.st && open(X.B.st) && (!X.B2 || open(X.B2.st))) return gen11(X); return gu11(X); };
  }
