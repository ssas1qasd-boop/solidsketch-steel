  // == T169 == (main session, docs/steel/PARITY.md "T169 · Central gusset (169)"; video Mm-1xoz3NHY (TeklaBD, "Connection- Central Gusset (169)"), help conn_169 2025)
  // v69 built T169 through FAM.GU's generic bolted gusset at a face. Tekla's Central gusset (169) (help: "connects 1 to 4 braces to a beam or
  // column using a gusset plate, which is bolted or welded to the beam or column. The braces are bolted to the gusset plate"): one gusset
  // (Gusset tab: thickness, width, height; the shape with cut corners) centred where the braces meet the main part, in the braces' plane,
  // its edges level / plumb; the main part lapped on it and bolted (Connection type: Bolted) or welded to it; each brace ending clear of the
  // main part (Picture: the distance between the braces) and lapped on the gusset beside the main part, bolted (Brace bolts: number, spacing,
  // edge distance from the brace end). Video: two diagonals crossing, the second in two halves (main part = the continuous diagonal, braces 1
  // and 2 = the halves), gusset 16 x 450 x 450 with cut corners, seal plate 12 (not built: open braces), 2 bolts on each of the 4 arms
  // (2:40; Apify 640 x 360). New components only ('t169: 1') with open-section parts; older T169s keep v69's gusset. Not built: seal plates
  // and slotted hollow braces, brace notches, the gusset on a flange / moved in z / y, braces 3 and 4, the Analysis tab.
  Object.assign(CONN.T169, { parts: CONN.T142.parts.slice() });   // the 'mss' pick prompts (main part = the continuous diagonal, braces 1 and 2 = the halves; video 0:30)
  { const e = TK.find(x => x.n === '169'); if (e) e.pk = 'mss'; }
  Object.assign(CONN.T169.def, { t169: 1, a: 6, gt169: 16, gw169: 450, gh169: 450, gc169: 100, ct169: 'bolted', gap169: 20, n169: 2, sp169: '70', le169: 40,
    nm169: '', spm169: '', n2169: '', sp2169: '' });
  Object.assign(ST_LBL, { t169: 'Central gusset (169) as Tekla (one gusset where the braces meet, the main part and the braces lapped on it and bolted)',
    gt169: 'Gusset plate thickness', gw169: 'Gusset plate width', gh169: 'Gusset plate height', gc169: 'Gusset plate corner cut',
    ct169: 'Connection type (gusset to the main part)', gap169: 'Distance between the braces and the main part', n169: 'Brace bolts: number',
    sp169: 'Brace bolts: spacing', le169: 'Brace bolts: edge distance to the brace end', nm169: 'Main part bolts: number (each side)',
    spm169: 'Main part bolts: spacing', n2169: 'Brace bolts 2: number', sp2169: 'Brace bolts 2: spacing' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T169 = { help: 'conn_169_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('gap169', '1', { at: [40, 50], dv: 20, tip: 'Distance between the braces (each brace end clear of the main part)' })] },
      { name: 'Gusset', groups: [['Plates', [TKF('gt169', 'Gusset thickness', { dv: 16 }), TKF('gw169', 'Gusset width', { dv: 450 }), TKF('gh169', 'Gusset height', { dv: 450 }), TKF('gc169', 'Corner cut', { dv: 100 })]],
        ['Connection', [TKF('ct169', 'Connection type', { type: 'sel', dv: 'bolted', opts: [tkOpt('bolted', 'Bolted'), tkOpt('welded', 'Welded')] })]],
        offG('Not built', ['Seal plate', 'Brace notch', 'Gusset plate position on the brace'])] },
      { name: 'Brace bolts 1', groups: [['Bolts', [TKF('n169', 'Number of bolts', { dv: 2 }), TKF('sp169', 'Bolt spacing', { dv: '70' }), TKF('le169', 'Edge distance to the brace end', { dv: 40 })]],
        ['Main part bolts', [TKF('nm169', 'Number (each side)', { ph: 'as the braces' }), TKF('spm169', 'Spacing', { ph: 'as the braces' })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Slotted holes'])] },
      { name: 'Brace bolts 2', groups: [['Brace 2', [TKF('n2169', 'Number of bolts', { ph: 'as brace 1' }), TKF('sp2169', 'Bolt spacing', { ph: 'as brace 1' })]]] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const gu169 = FAM.GU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const open = st => { const p = stProf(st.prof) || {}; return p.kind !== 'O' && p.kind !== 'R' && !!stSection(p); };
    // the flat back facing ±g (as t11.js): sg, offset, middle, the wall behind it
    const lapFace = (M, p, g) => {
      const sec = stSection(p), gv = [g.dot(M.es), g.dot(M.eh)], gl = Math.hypot(gv[0], gv[1]) || 1, G2 = [gv[0] / gl, gv[1] / gl], P2 = [-G2[1], G2[0]];
      let best = null;
      for (const sg of [1, -1]) {
        const pr = sec.outer.map(q => sg * (q[0] * G2[0] + q[1] * G2[1])), m = Math.max(...pr);
        let c = 0; sec.outer.forEach((q, i) => { const j = (i + 1) % sec.outer.length; if (pr[i] >= m - 0.01 && pr[j] >= m - 0.01) c += Math.hypot(sec.outer[j][0] - q[0], sec.outer[j][1] - q[1]); });
        const on = sec.outer.filter((q, i) => pr[i] >= m - 0.01).map(q => q[0] * P2[0] + q[1] * P2[1]);
        if (!best || c > best.c + 0.01) best = { sg, off: m, c, mid: (Math.max(...on) + Math.min(...on)) / 2 };
      }
      const o = [best.mid * P2[0] + best.sg * best.off * G2[0], best.mid * P2[1] + best.sg * best.off * G2[1]], dir = [-best.sg * G2[0], -best.sg * G2[1]]; let tb = Infinity;
      for (let i = 0; i < sec.outer.length; i++) { const a = sec.outer[i], b = sec.outer[(i + 1) % sec.outer.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dir[0] * ey - dir[1] * ex; if (Math.abs(den) < 1e-12) continue;
        const t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den, u = ((a[0] - o[0]) * dir[1] - (a[1] - o[1]) * dir[0]) / den; if (t > 0.01 && u >= -1e-9 && u <= 1 + 1e-9) tb = Math.min(tb, t); }
      const faceN = M.es.clone().multiplyScalar(best.sg * G2[0]).addScaledVector(M.eh, best.sg * G2[1]), pw = M.es.clone().multiplyScalar(P2[0]).addScaledVector(M.eh, P2[1]);
      return { off: best.off, mid: best.mid, tb: isFinite(tb) ? tb : (p.t || p.tw || 8), faceN, pw };
    };
    const gen169 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, braces = [X.B, X.B2].filter(Boolean);
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), a = num(q.a, 6), tg = num(q.gt169, 16) * U, BIG = 60000 * U;
      const MA = stMF(A.st), pA = stProf(A.st.prof) || {}, M1 = stMF(X.B.st);
      const dl = (M, P) => { const v = P.clone().sub(M.c1); return v.addScaledVector(M.a, -v.dot(M.a)).length(); };
      const E1 = dl(MA, M1.c1) <= dl(MA, M1.c2) ? M1.c1 : M1.c2;
      // the centre: the main axis point nearest brace 1's near end; the plane of the main part and brace 1
      const O = MA.c1.clone().addScaledVector(MA.a, E1.clone().sub(MA.c1).dot(MA.a));
      const d1 = (E1 === M1.c1 ? M1.c2 : M1.c1).clone().sub(E1).normalize();
      let g = new THREE.Vector3().crossVectors(MA.a, d1); if (g.length() < 1e-6) g = MA.eh.clone(); g.normalize();
      let Xg = new THREE.Vector3().crossVectors(g, new THREE.Vector3(0, 0, 1)); if (Xg.length() < 1e-6) Xg = MA.a.clone(); Xg.normalize();
      const G = stFrame3(O, Xg, new THREE.Vector3().crossVectors(g, Xg).normalize());   // G.Z = g
      const LA = lapFace(MA, pA, g), zDir = LA.faceN.dot(g) < 0 ? -1 : 1, zFace = O.clone().addScaledVector(LA.faceN, LA.off * U).sub(G.O).dot(g), zc = zFace + zDir * tg / 2;
      const wA = (Math.abs(new THREE.Vector3().crossVectors(g, MA.a).normalize().dot(MA.eh)) * MA.h + Math.abs(new THREE.Vector3().crossVectors(g, MA.a).normalize().dot(MA.es)) * MA.b) / 2 * U;
      const holes = [], groups = [], le = num(q.le169, 40) * U, gap = num(q.gap169, 20) * U; let te1 = null;
      const zv = g.clone().multiplyScalar(zDir), atZ = (P, z) => P.clone().addScaledVector(g, z - P.clone().sub(G.O).dot(g));
      const group = (pts, tb, cutId) => {   // bolts through the part wall (tb) and the gusset, the head on the part side
        for (const P of pts) { const h = stCyl(atZ(P, zFace - zDir * (tb + 1 * U)), zv.toArray(), (bolt + tol) / 2 * U, tb + tg + 2 * U, 24); cut(cutId, h); holes.push(h); }
        const bl = pts.map(P => atZ(P, zFace - zDir * (tb + 0.1 * U))); groups.push([stBolts(bl, zv.toArray(), bolt, tb + tg, U), bl.length, (tb + tg) / U + 2 * bolt]);
      };
      braces.forEach((Br, k) => {
        const MB = stMF(Br.st), pB = stProf(Br.st.prof) || {}, near = dl(MA, MB.c1) <= dl(MA, MB.c2), E = near ? MB.c1 : MB.c2, d = (near ? MB.c2 : MB.c1).clone().sub(E).normalize();
        const W = O.clone().addScaledVector(MA.a, E.clone().sub(O).dot(MA.a));   // the brace's start on the main axis (O for braces meeting at one point)
        const nIn = new THREE.Vector3().crossVectors(g, MA.a).normalize(), dn = d.dot(nIn), pIn = new THREE.Vector3().crossVectors(g, d).normalize();
        const LB = lapFace(MB, pB, g), w2 = (Math.abs(pIn.dot(MB.eh)) * MB.h + Math.abs(pIn.dot(MB.es)) * MB.b) / 2 * U, sinT = Math.max(0.15, Math.abs(dn)), cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
        const te = (w2 * cosT + wA + gap) / sinT; if (te1 === null) te1 = te;
        const sfx = k === 0 ? '' : '2', nb = Math.max(1, num(blank(q['n' + sfx + '169']) ? q.n169 : q['n' + sfx + '169'], 2) | 0), sp = list(blank(q['sp' + sfx + '169']) ? q.sp169 : q['sp' + sfx + '169'], nb, 70);
        const pq = LB.pw.dot(pIn) < 0 ? -1 : 1, rc = LB.mid * pq * U, xs = [te + le]; for (const s of sp) xs.push(xs[xs.length - 1] + s * U);
        cut(Br.id, stBox3(W, d, pIn, -BIG, te, -5000 * U, 5000 * U, -5000 * U, 5000 * U));
        group(xs.map(x => W.clone().addScaledVector(d, x).addScaledVector(pIn, rc)), LB.tb * U, Br.id);
      });
      // the main part: bolted on both sides of the centre at brace 1's distances (Connection type Bolted), or welded
      if (q.ct169 !== 'welded') {
        const nm = Math.max(1, num(blank(q.nm169) ? q.n169 : q.nm169, 2) | 0), spm = list(blank(q.spm169) ? q.sp169 : q.spm169, nm, 70), pA2 = new THREE.Vector3().crossVectors(g, MA.a).normalize();
        const rcA = LA.mid * (LA.pw.dot(pA2) < 0 ? -1 : 1) * U, xs = [te1 + le]; for (const s of spm) xs.push(xs[xs.length - 1] + s * U);
        group([-1, 1].flatMap(sd => xs.map(x => O.clone().addScaledVector(MA.a, sd * x).addScaledVector(pA2, rcA))), LA.tb * U, A.id);
      }
      const gw = num(q.gw169, 450) * U / 2, gh = num(q.gh169, 450) * U / 2, gc = Math.min(num(q.gc169, 100) * U, gw, gh);
      const pts = [[-gw + gc, -gh], [gw - gc, -gh], [gw, -gh + gc], [gw, gh - gc], [gw - gc, gh], [-gw + gc, gh], [-gw, gh - gc], [-gw, -gh + gc]];
      plate('GUSSET', G.poly(pts, zc - tg / 2, zc + tg / 2).subtract(stUnion(holes)), tg / U);
      for (const [BB, nb, Lb] of groups) bolts(BB, nb, Lb, bolt);
      if (q.ct169 === 'welded') weld('Gusset to main part', a, 4 * Math.min(gw, gh) / U);
    };
    FAM.GU = X => { if (X.c && X.c.type === 'T169' && X.c.q && +X.c.q.t169 === 1 && X.A && X.B && X.A.st && X.B.st && open(X.A.st) && open(X.B.st) && (!X.B2 || open(X.B2.st))) return gen169(X); return gu169(X); };
  }
