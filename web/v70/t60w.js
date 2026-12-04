  // == T60w == (main session, docs/steel/PARITY.md "T60w · Wraparound gusset cross (60)"; video R_RklR-f7EY ("Tekla Bracing - Wraparound Gusset
  // Cross Connection (60)", 0:59), help det_bracing_wraparound_gusset_cross 2025)
  // v69 built T60w through FAM.GU's generic corner gusset (picks: main part 1, main part 2, brace). Tekla's Wraparound gusset cross (60) (help:
  // connects 1 to 10 braces to a gusset plate where two or three parts meet to form a corner, with clip angles or connection plates):
  // selection order the main part (the first part of the corner), the brace(s), the secondary part that forms the corner (then, if needed, the
  // column to wrap around); one gusset in the corner plane, clear of both parts (Picture 1 / 5: the gaps), held to each part by clip angles
  // (Gusset tab: Upper clip angle and Lower clip angle, one each side of the gusset, or one side only), bolted through the angles and the gusset
  // (Gusset conn 1: to the main part, Gusset conn 2: to the secondary part) and through each angle's other leg and the part; the brace cut back
  // clear of the clip angles (Picture 4 / 2) and lapped on the gusset (Gusset plate position on brace), bolted through both (Brace bolts 1:
  // number / spacing / edge distance). Video (frames 0:00 - 0:56, Apify 640 x 338; imperial): a plan bracing, WT6X15 braces into the corners of
  // a W beam and C8X11.5 channels, each gusset PL1/2 held by L3X3X3/8 upper and lower clip angles on both parts (0:32), 4 bolts in each brace
  // (two across, two along, 0:20). New components only ('t60w: 1') with an open brace; older T60ws keep v69's gusset and their pick order. Not
  // built: connection plates, the wrapped column (the sixth pick), seal plates, brace notches, round cuts, gusset shape / corner angle / edge
  // length, notch and chamfer types, more than one brace (the app picks three parts), clip angle orientation, attachment type (welded legs),
  // slotted holes, staggering, the Analysis tab.
  Object.assign(CONN.T60w, { parts: ['main part (the first part of the corner)', 'brace', 'secondary part (the second part of the corner)'] });
  Object.assign(CONN.T60w.def, { t60w: 1, gt60w: 12, ga60w: 10, gc60w: 10, bd60w: 10, bd260w: 10, ge60w: 15, cs60w: 'both', ap60w: 'L100*100*10',
    an60w: 2, as60w: '64', ae60w: 38, ag60w: 55, af60w: 55, an260w: '', as260w: '', bn60w: 2, bsp60w: '60', ln60w: 2, lsp60w: '70', le60w: 40 });
  Object.assign(ST_LBL, { t60w: 'Wraparound gusset cross (60) as Tekla (the gusset held to both corner parts by bolted clip angles, the brace lapped on it and bolted)',
    gt60w: 'Gusset plate thickness', ga60w: 'Gap between the gusset plate edge and the main part', gc60w: 'Gap between the gusset plate edge and the secondary part',
    bd60w: 'Distance between the brace and the main part', bd260w: 'Distance between the brace and the secondary part', ge60w: 'Gusset edge distance beyond the brace',
    cs60w: 'Clip angles: sides of the gusset', ap60w: 'Clip angle profile', an60w: 'Gusset conn 1: number of bolts', as60w: 'Gusset conn 1: bolt spacing',
    ae60w: 'Clip angle bolts: edge distance', ag60w: 'Clip angle bolts: gauge on the gusset leg (from the part face)', af60w: 'Clip angle bolts: gauge on the part leg (from the gusset face)',
    an260w: 'Gusset conn 2: number of bolts', as260w: 'Gusset conn 2: bolt spacing', bn60w: 'Brace bolts: number across', bsp60w: 'Brace bolts: spacing across',
    ln60w: 'Brace bolts: number along', lsp60w: 'Brace bolts: spacing along', le60w: 'Brace bolts: edge distance to the brace end' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T60w = { help: 'det_bracing_wraparound_gusset_cross', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('ga60w', '1', { at: [20, 90], dv: 10, tip: 'Gap distance between the gusset plate edge and the main part' }),
        TKF('bd260w', '2', { at: [70, 25], dv: 10, tip: 'Edge distance between the clip angles on the secondary part and the brace' }),
        TKF('bd60w', '4', { at: [30, 60], dv: 10, tip: 'Edge distance between the brace and the clip angles on the main part' }),
        TKF('gc60w', '5', { at: [80, 10], dv: 10, tip: 'Gap distance between the gusset plate edge and the secondary part' }),
        TKF('ge60w', 'e', { at: [75, 70], dv: 15, tip: 'Gusset edge distance beyond the brace' })] },
      { name: 'Gusset', groups: [['Plates', [TKF('gt60w', 'Gusset thickness', { dv: 12 }), TKF('ap60w', 'Upper / Lower clip angle', { dv: 'L100*100*10' })]],
        ['Gusset plate connection', [TKF('cs60w', 'Clip angles', { type: 'sel', dv: 'both', opts: [tkOpt('both', 'Both sides of the gusset'), tkOpt('upper', 'Upper clip angle only'), tkOpt('lower', 'Lower clip angle only')] })]],
        offG('Not built', ['Connection plates', 'Clip angle orientation', 'Erection clearance', 'Gusset plate shape', 'Gusset plate position on brace', 'Notch angle', 'Notch chamfer type'])] },
      { name: 'Brace conn', groups: [offG('Not built', ['Seal plate', 'Brace notch', 'Round cut in bracing'])] },
      { name: 'Gusset conn 1', groups: [['Clip angle bolts', [TKF('an60w', 'Number of bolts', { dv: 2 }), TKF('as60w', 'Bolt spacing', { dv: '64' }), TKF('ae60w', 'Edge distance', { dv: 38 }),
          TKF('ag60w', 'Gauge on the gusset leg', { dv: 55 }), TKF('af60w', 'Gauge on the part leg', { dv: 55 })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Slotted holes', 'Clip angle attachment type', 'Staggering of bolts'])] },
      { name: 'Gusset conn 2', groups: [['Clip angle bolts', [TKF('an260w', 'Number of bolts', { ph: 'as conn 1' }), TKF('as260w', 'Bolt spacing', { ph: 'as conn 1' })]]] },
      { name: 'Brace bolts 1', groups: [['Bolts across the brace', [TKF('bn60w', 'Number of bolts', { dv: 2 }), TKF('bsp60w', 'Bolt spacing', { dv: '60' })]],
        ['Bolts along the brace', [TKF('ln60w', 'Number of bolts', { dv: 2 }), TKF('lsp60w', 'Bolt spacing', { dv: '70' }), TKF('le60w', 'Edge distance to the brace end', { dv: 40 })]],
        offG('Not built', ['Bolt distance', 'Slotted holes', 'Staggering of bolts'])] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const gu60w = FAM.GU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const hull = P => { const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
      for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of s.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const clip = (P, f) => { const o = []; P.forEach((p, i) => { const q2 = P[(i + 1) % P.length], fp = f(p), fq = f(q2); if (fp >= 0) o.push(p); if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); o.push([p[0] + t * (q2[0] - p[0]), p[1] + t * (q2[1] - p[1])]); } }); return o; };
    const open = st => { const p = stProf(st.prof) || {}; return p.kind !== 'O' && p.kind !== 'R' && !!stSection(p); };
    const lsz = s => { const m = /^L(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)$/.exec(String(s || '')); return m ? [+m[1], +m[2], +m[3]] : [100, 100, 10]; };
    // the brace's flat back facing ±g (as t57.js)
    const lapFace = (M, p, g) => {
      const sec = stSection(p), gv = [g.dot(M.es), g.dot(M.eh)], gl = Math.hypot(gv[0], gv[1]) || 1, G2 = [gv[0] / gl, gv[1] / gl], P2 = [-G2[1], G2[0]];
      let best = null;
      for (const sg of [1, -1]) {
        const pr = sec.outer.map(q => sg * (q[0] * G2[0] + q[1] * G2[1])), m = Math.max(...pr), on = sec.outer.filter((q, i) => pr[i] >= m - 0.01).map(q => q[0] * P2[0] + q[1] * P2[1]);
        let c = 0; sec.outer.forEach((q, i) => { const j = (i + 1) % sec.outer.length; if (pr[i] >= m - 0.01 && pr[j] >= m - 0.01) c += Math.hypot(sec.outer[j][0] - q[0], sec.outer[j][1] - q[1]); });
        if (!best || c > best.c + 0.01) best = { sg, off: m, c, w: Math.max(...on) - Math.min(...on), mid: (Math.max(...on) + Math.min(...on)) / 2 };
      }
      const o = [best.mid * P2[0] + best.sg * best.off * G2[0], best.mid * P2[1] + best.sg * best.off * G2[1]], dir = [-best.sg * G2[0], -best.sg * G2[1]]; let tb = Infinity;
      for (let i = 0; i < sec.outer.length; i++) { const a = sec.outer[i], b = sec.outer[(i + 1) % sec.outer.length], ex = b[0] - a[0], ey = b[1] - a[1], den = dir[0] * ey - dir[1] * ex; if (Math.abs(den) < 1e-12) continue;
        const t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den, u = ((a[0] - o[0]) * dir[1] - (a[1] - o[1]) * dir[0]) / den; if (t > 0.01 && u >= -1e-9 && u <= 1 + 1e-9) tb = Math.min(tb, t); }
      const faceN = M.es.clone().multiplyScalar(best.sg * G2[0]).addScaledVector(M.eh, best.sg * G2[1]), pw = M.es.clone().multiplyScalar(P2[0]).addScaledVector(M.eh, P2[1]);
      return { off: best.off, w: best.w, mid: best.mid, tb: isFinite(tb) ? tb : (p.t || p.tw || 8), faceN, pw };
    };
    const gen60w = X => {
      const { U, q, A, cut, plate, bolts } = X, Br = X.B, C = X.B2, BIG = 60000 * U;
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), tg = num(q.gt60w, 12) * U, rh = (bolt + tol) / 2 * U;
      const MA = stMF(A.st), MB = stMF(Br.st), pB = stProf(Br.st.prof) || {};
      const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); }, near = dl(MB.c1) <= dl(MB.c2);
      const E = near ? MB.c1 : MB.c2, d = (near ? MB.c2 : MB.c1).clone().sub(E).normalize();
      // the corner (as t57.js / t59.js): both faces toward the brace, the corner plane (normal g), the corner line point O
      const FA = stFaceToward(A.st, E, d), FC = stFaceToward(C.st, E, d), nA = FA.n.clone(), nC = FC.n.clone();
      const PA = FA.Pc.clone().addScaledVector(nA, FA.off * U), PC = FC.Pc.clone().addScaledVector(nC, FC.off * U);
      let g = new THREE.Vector3().crossVectors(nA, nC); if (g.length() < 1e-6) g = new THREE.Vector3().crossVectors(d, nA); g.normalize();
      const k = nA.dot(nC), ra = -E.clone().sub(PA).dot(nA), rc = -E.clone().sub(PC).dot(nC), det = 1 - k * k || 1, al = (ra - k * rc) / det, be = (rc - k * ra) / det;
      const O = E.clone().addScaledVector(nA, al).addScaledVector(nC, be);
      let Yv = new THREE.Vector3().crossVectors(g, nA); if (Yv.dot(nC) < 0) { g.negate(); Yv.negate(); }
      const G = stFrame3(O, nA, Yv.normalize()), pIn = new THREE.Vector3().crossVectors(g, d).normalize(), L = lapFace(MB, pB, g);
      // the gusset lapped on the brace's flat back
      const zDir = L.faceN.dot(g) < 0 ? -1 : 1, zFace = E.clone().addScaledVector(L.faceN, L.off * U).sub(G.O).dot(g), tb = L.tb * U, zc = zFace + zDir * tg / 2;
      const atZ = (P, z) => P.clone().addScaledVector(g, z - P.clone().sub(G.O).dot(g));
      const w2 = (Math.abs(pIn.dot(MB.eh)) * MB.h + Math.abs(pIn.dot(MB.es)) * MB.b) / 2 * U;
      const clear = (n, P, bd) => { const dn = d.dot(n), sinT = Math.max(0.15, Math.abs(dn)), cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT)); return P.clone().sub(E).dot(n) / (Math.abs(dn) > 1e-9 ? dn : 1) + (w2 * cosT + bd) / sinT; };
      // the brace distances are measured from the clip angles' gusset legs (they stand La1 off each face)
      const [la1, la2, ta0] = lsz(q.ap60w), La1 = la1 * U, La2 = la2 * U, ta = ta0 * U, ae = num(q.ae60w, 38) * U;
      const te = Math.max(clear(nA, PA, La1 + num(q.bd60w, 10) * U), clear(nC, PC, La1 + num(q.bd260w, 10) * U)), ge = num(q.ge60w, 15) * U;
      // the brace bolts: across the flat back (centred), along from the cut end
      const nX = Math.max(1, num(q.bn60w, 2) | 0), spX = list(q.bsp60w, nX, 60), nL = Math.max(1, num(q.ln60w, 2) | 0), spL = list(q.lsp60w, nL, 70), le = num(q.le60w, 40) * U;
      const pq = L.pw.dot(pIn) < 0 ? -1 : 1, qc = L.mid * pq * U, qw = L.w * U, totX = spX.reduce((s, v) => s + v, 0) * U;
      const rs = [qc + totX / 2]; for (const s of spX) rs.push(rs[rs.length - 1] - s * U);
      const xs = [te + le]; for (const s of spL) xs.push(xs[xs.length - 1] + s * U); const tEnd = xs[xs.length - 1] + le;
      const at = (r, x, z) => atZ(E.clone().addScaledVector(d, x).addScaledVector(pIn, r), z), zv = g.clone().multiplyScalar(zDir);
      const gHoles = [], groups = [], angles = [];
      const bl = []; for (const r of rs) for (const x of xs) {
        bl.push(at(r, x, zFace - zDir * (tb + 0.1 * U)));
        const h = stCyl(at(r, x, zFace - zDir * (tb + 1 * U)), zv.toArray(), rh, tb + tg + 2 * U, 24); cut(Br.id, h); gHoles.push(h);
      }
      groups.push([stBolts(bl, zv.toArray(), bolt, tb + tg, U), bl.length, (tb + tg) / U + 2 * bolt]);
      cut(Br.id, stBox3(E, d, pIn, -BIG, te, -5000 * U, 5000 * U, -5000 * U, 5000 * U));
      // the gusset outline: the lap with its edge distance, the footprints on both faces long enough for the clip angles, clipped to the gaps
      const conn = c => { const n = Math.max(1, num(c === 2 && !blank(q.an260w) ? q.an260w : q.an60w, 2) | 0), sp = list(c === 2 && !blank(q.as260w) ? q.as260w : q.as60w, n, 64).map(v => v * U);
        const tot = sp.reduce((s, v) => s + v, 0), off = [-tot / 2]; for (const s of sp) off.push(off[off.length - 1] + s); return { off, La: tot + 2 * ae }; };
      const K1 = conn(1), K2 = conn(2);
      const ga = num(q.ga60w, 10) * U, gcp = num(q.gc60w, 10) * U, c2 = [nC.dot(G.X), nC.dot(G.Y)], cl = Math.hypot(c2[0], c2[1]) || 1; c2[0] /= cl; c2[1] /= cl;
      const lap = []; for (const s of [te - 10 * U, tEnd]) for (const r of [qc - qw / 2 - ge, qc + qw / 2 + ge]) { const P = E.clone().addScaledVector(d, s).addScaledVector(pIn, r).sub(G.O); lap.push([P.dot(G.X), P.dot(G.Y)]); }
      const c0 = [ga, (gcp - ga * c2[0]) / c2[1]], tC = [c2[1], -c2[0]], tCs = tC[0] < 0 ? [-tC[0], -tC[1]] : tC;
      const onC = p => { const e = p[0] * c2[0] + p[1] * c2[1] - gcp; return [p[0] - c2[0] * e, p[1] - c2[1] * e]; };
      const yA = Math.max(Math.max(...lap.map(p => p[1])), c0[1] + La1 + K1.La + 20 * U), sC = Math.max(Math.max(...lap.map(p => { const pc = onC(p); return (pc[0] - c0[0]) * tCs[0] + (pc[1] - c0[1]) * tCs[1]; })), La1 + K2.La + 20 * U);
      const pA = [ga, yA], pC = [c0[0] + tCs[0] * sC, c0[1] + tCs[1] * sC];
      const pts = clip(clip(hull([c0, pA, pC].concat(lap)), p => p[0] - ga), p => p[0] * c2[0] + p[1] * c2[1] - gcp);
      // the clip angles on each face: upper and lower (one each side of the gusset) or one side only, centred on the gusset's footprint
      const ag = num(q.ag60w, 55) * U, af = num(q.af60w, 55) * U, cs = q.cs60w || 'both';
      const sides = cs === 'upper' ? [1] : cs === 'lower' ? [-1] : [-1, 1];   // upper: the side away from the brace
      const face = (isA, n, t3, s0, s1, K, part) => {
        const mid = (s0 + s1) / 2, base = atZ(O.clone().addScaledVector(t3, mid), zc), tf = (isA ? FA.t : FC.t) * U;
        const P = (u, v, w) => base.clone().addScaledVector(t3, u).addScaledVector(n, v).addScaledVector(g, w);
        const zs = sides.map(s => s * zDir), z0 = Math.min(...zs) < 0 ? -(tg / 2 + ta) : -tg / 2, z1 = Math.max(...zs) > 0 ? tg / 2 + ta : tg / 2, grip = z1 - z0;
        const gb = K.off.map(o => P(o, ag, z0 - 0.1 * U));   // through the angle(s) and the gusset (along g)
        const gh = K.off.map(o => stCyl(P(o, ag, z0 - 1 * U), g.toArray(), rh, grip + 2 * U, 24)); gHoles.push(...gh);
        groups.push([stBolts(gb, g.toArray(), bolt, grip, U), gb.length, grip / U + 2 * bolt]);
        for (const s of zs) {
          const o1 = P(0, 0, s * (tg / 2 + ta / 2)), o2 = P(0, ta / 2, s * (tg / 2 + La2 / 2));
          const m1 = stBox3(o1, t3, n, -K.La / 2, K.La / 2, 0, La1, -ta / 2, ta / 2), m2 = stBox3(o2, t3, n, -K.La / 2, K.La / 2, -ta / 2, ta / 2, -La2 / 2, La2 / 2);
          const fb = K.off.map(o => P(o, ta + 0.1 * U, s * (tg / 2 + af)));
          const fh = K.off.map(o => stCyl(P(o, ta + 1 * U, s * (tg / 2 + af)), n.clone().negate().toArray(), rh, ta + tf + 2 * U, 24));
          for (const h of fh) cut(part.id, h);
          groups.push([stBolts(fb, n.clone().negate().toArray(), bolt, ta + tf, U), fb.length, (ta + tf) / U + 2 * bolt]);
          angles.push([m1.add(m2), gh.concat(fh)]);
        }
      };
      face(true, nA, G.Y.clone(), c0[1] + La1 + 10 * U, yA, K1, A);
      const t3C = G.X.clone().multiplyScalar(tCs[0]).addScaledVector(G.Y, tCs[1]);
      face(false, nC, t3C, La1 + 10 * U, sC, K2, C);
      plate('GUSSET', G.poly(pts, zc - tg / 2, zc + tg / 2).subtract(stUnion(gHoles)), tg / U);
      for (const [m, hs] of angles) plate('CLIP ANGLE', m.subtract(stUnion(hs)), ta0, q.ap60w || 'L100*100*10');
      for (const [BB, nb, Lb] of groups) bolts(BB, nb, Lb, bolt);
    };
    FAM.GU = X => { if (X.c && X.c.type === 'T60w' && X.c.q && +X.c.q.t60w === 1 && X.A && X.B && X.B2 && X.A.st && X.B.st && X.B2.st && open(X.B.st)) return gen60w(X); return gu60w(X); };
  }
