  // == T59 == (main session, docs/steel/PARITY.md "T59 · Hollow brace wraparound gusset (59)"; video k3SkZuodwIg (Gani sk, "Tekla Structures
  // Tutorial 104 | Bracing Connection in Tekla"), help det_bracing_hollow_brace_wraparound_gusset 2025)
  // v69 built T59 through FAM.GU's generic corner tube gusset (picks: main part 1, main part 2, brace). Tekla's Hollow brace wraparound gusset
  // (59): a gusset in the corner of two parts (as Corner bolted gusset (57): the main part, the brace, then the secondary part that forms the
  // corner), not welded but held to each part by a pair of clip angles, one each side of the gusset (Gusset conn 1: to the main part, Gusset
  // conn 2: to the secondary part), bolted through both angles and the gusset and through each angle's other leg and the part; the gusset
  // clear of the parts (Picture: the gaps); the hollow brace cut clear of both parts and slotted onto the gusset, welded along the slot
  // (Brace conn). Video (frames 3:36 - 9:36, Apify 640 x 360; imperial): an HSS brace into the corner of a column and a beam, L4X4X3/8 clip
  // angles (L3X3X1/4 picked at 5:36), Gusset conn 1: 1/2" bolts, 3 at 2 1/2" (6:36), Gusset conn 2: 2 at 2 1/2" (8:36), the finished joint with
  // 2 bolts in each pair of angles and the brace slot welded 3/16" (9:36). New components only ('t59: 1') with a hollow brace; older T59s keep
  // v69's gusset and their pick order. Not built: bolts in the brace slot, the gusset shape options, notches, chamfers, more than one brace,
  // stiffeners, slotted holes, the Analysis tab.
  Object.assign(CONN.T59, { parts: ['main part (the first part of the corner)', 'brace', 'secondary part (the second part of the corner)'] });
  Object.assign(CONN.T59.def, { t59: 1, gt59: 10, ga59: 10, gc59: 10, bd59: 10, bd259: 10, ge59: 15, ls59: 150, aw59: 5, ap59: 'L100*100*10',
    an59: 2, as59: '64', ae59: 38, ag59: 55, af59: 55, an259: '', as259: '' });
  Object.assign(ST_LBL, { t59: 'Hollow brace wraparound gusset (59) as Tekla (the gusset held to both corner parts by bolted clip angles, the hollow brace slotted on it)',
    gt59: 'Gusset plate thickness', ga59: 'Gap between the gusset plate edge and the main part', gc59: 'Gap between the gusset plate edge and the secondary part',
    bd59: 'Distance between the brace and the main part', bd259: 'Distance between the brace and the secondary part', ge59: 'Gusset edge distance beyond the brace',
    ls59: 'Slot length (the gusset inside the brace)', aw59: 'Brace to gusset weld size', ap59: 'Clip angle profile', an59: 'Gusset conn 1: number of bolts',
    as59: 'Gusset conn 1: bolt spacing', ae59: 'Clip angle bolts: edge distance', ag59: 'Clip angle bolts: gauge on the gusset leg (from the part face)',
    af59: 'Clip angle bolts: gauge on the part leg (from the gusset face)', an259: 'Gusset conn 2: number of bolts', as259: 'Gusset conn 2: bolt spacing' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T59 = { help: 'det_bracing_hollow_brace_wraparound_gusset', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('ga59', '1', { at: [20, 90], dv: 10, tip: 'Gap distance between the gusset plate edge and the main part' }),
        TKF('bd259', '2', { at: [70, 25], dv: 10, tip: 'Edge distance between the clip angles on the secondary part and the brace' }),
        TKF('bd59', '4', { at: [30, 60], dv: 10, tip: 'Edge distance between the brace and the clip angles on the main part' }),
        TKF('gc59', '5', { at: [80, 10], dv: 10, tip: 'Gap distance between the gusset plate edge and the secondary part' }),
        TKF('ge59', 'e', { at: [75, 70], dv: 15, tip: 'Gusset edge distance beyond the brace' })] },
      { name: 'Gusset', groups: [['Plates', [TKF('gt59', 'Gusset thickness', { dv: 10 })]], offG('Not built', ['Gusset plate shape', 'Brace notch', 'Inner corner chamfer'])] },
      { name: 'Brace conn', groups: [['Slot', [TKF('ls59', 'Slot length', { dv: 150 }), TKF('aw59', 'Weld size', { dv: 5 })]], offG('Not built', ['Bolts in the slot', 'Seal plate'])] },
      { name: 'Gusset conn 1', groups: [['Clip angles', [TKF('ap59', 'L profile', { dv: 'L100*100*10' }), TKF('ag59', 'Gauge on the gusset leg', { dv: 55 }), TKF('af59', 'Gauge on the part leg', { dv: 55 })]],
        ['Bolts', [TKF('an59', 'Number of bolts', { dv: 2 }), TKF('as59', 'Bolt spacing', { dv: '64' }), TKF('ae59', 'Edge distance', { dv: 38 })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Slotted holes'])] },
      { name: 'Gusset conn 2', groups: [['Bolts', [TKF('an259', 'Number of bolts', { ph: 'as conn 1' }), TKF('as259', 'Bolt spacing', { ph: 'as conn 1' })]]] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const gu59 = FAM.GU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const hull = P => { const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
      for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of s.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const clip = (P, f) => { const o = []; P.forEach((p, i) => { const q2 = P[(i + 1) % P.length], fp = f(p), fq = f(q2); if (fp >= 0) o.push(p); if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); o.push([p[0] + t * (q2[0] - p[0]), p[1] + t * (q2[1] - p[1])]); } }); return o; };
    const hollow = st => { const p = stProf(st.prof) || {}; return p.kind === 'O' || p.kind === 'R'; };
    const lsz = s => { const m = /^L(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)$/.exec(String(s || '')); return m ? [+m[1], +m[2], +m[3]] : [100, 100, 10]; };
    const gen59 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, Br = X.B, C = X.B2, BIG = 60000 * U;
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), tg = num(q.gt59, 10) * U, rh = (bolt + tol) / 2 * U;
      const MA = stMF(A.st), MB = stMF(Br.st);
      const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); }, near = dl(MB.c1) <= dl(MB.c2);
      const E = near ? MB.c1 : MB.c2, d = (near ? MB.c2 : MB.c1).clone().sub(E).normalize();
      // the corner (as t57.js): both faces toward the brace, the corner plane (normal g), the corner line point O
      const FA = stFaceToward(A.st, E, d), FC = stFaceToward(C.st, E, d), nA = FA.n.clone(), nC = FC.n.clone();
      const PA = FA.Pc.clone().addScaledVector(nA, FA.off * U), PC = FC.Pc.clone().addScaledVector(nC, FC.off * U);
      let g = new THREE.Vector3().crossVectors(nA, nC); if (g.length() < 1e-6) g = new THREE.Vector3().crossVectors(d, nA); g.normalize();
      const k = nA.dot(nC), ra = -E.clone().sub(PA).dot(nA), rc = -E.clone().sub(PC).dot(nC), det = 1 - k * k || 1, al = (ra - k * rc) / det, be = (rc - k * ra) / det;
      const O = E.clone().addScaledVector(nA, al).addScaledVector(nC, be);
      let Yv = new THREE.Vector3().crossVectors(g, nA); if (Yv.dot(nC) < 0) { g.negate(); Yv.negate(); }
      const G = stFrame3(O, nA, Yv.normalize()), pIn = new THREE.Vector3().crossVectors(g, d).normalize();
      // the gusset's mid-plane through the brace axis (the slot centred in the tube)
      const zc = E.clone().sub(G.O).dot(g), atZ = (P, z) => P.clone().addScaledVector(g, z - P.clone().sub(G.O).dot(g));
      const w2 = (Math.abs(pIn.dot(MB.eh)) * MB.h + Math.abs(pIn.dot(MB.es)) * MB.b) / 2 * U;
      const clear = (n, P, bd) => { const dn = d.dot(n), sinT = Math.max(0.15, Math.abs(dn)), cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT)); return P.clone().sub(E).dot(n) / (Math.abs(dn) > 1e-9 ? dn : 1) + (w2 * cosT + bd) / sinT; };
      // the brace distances are measured from the clip angles' gusset legs (they stand La1 off each face)
      const La1e = lsz(q.ap59)[0] * U;
      const te = Math.max(clear(nA, PA, La1e + num(q.bd59, 10) * U), clear(nC, PC, La1e + num(q.bd259, 10) * U)), Ls = num(q.ls59, 150) * U, ge = num(q.ge59, 15) * U;
      // the brace: cut back to te, slotted for the gusset (through both walls, 1 mm clear each side, 2 mm beyond the gusset end)
      cut(Br.id, stBox3(E, d, pIn, -BIG, te, -5000 * U, 5000 * U, -5000 * U, 5000 * U));
      cut(Br.id, stBox3(atZ(E, zc), d, pIn, te - 1 * U, te + Ls + 2 * U, -5000 * U, 5000 * U, -(tg / 2 + 1 * U), tg / 2 + 1 * U));
      // the gusset outline: the slot part beyond the tube sides, the footprints on both faces long enough for the clip angles, clipped to the gaps
      const [la1, la2, ta0] = lsz(q.ap59), La1 = la1 * U, La2 = la2 * U, ta = ta0 * U, ae = num(q.ae59, 38) * U;
      const conn = c => { const n = Math.max(1, num(c === 2 && !blank(q.an259) ? q.an259 : q.an59, 2) | 0), sp = list(c === 2 && !blank(q.as259) ? q.as259 : q.as59, n, 64).map(v => v * U);
        const tot = sp.reduce((s, v) => s + v, 0), off = [-tot / 2]; for (const s of sp) off.push(off[off.length - 1] + s); return { off, La: tot + 2 * ae }; };
      const K1 = conn(1), K2 = conn(2);
      const ga = num(q.ga59, 10) * U, gcp = num(q.gc59, 10) * U, c2 = [nC.dot(G.X), nC.dot(G.Y)], cl = Math.hypot(c2[0], c2[1]) || 1; c2[0] /= cl; c2[1] /= cl;
      const lap = []; for (const s of [te - 10 * U, te + Ls]) for (const r of [-(w2 + ge), w2 + ge]) { const P = E.clone().addScaledVector(d, s).addScaledVector(pIn, r).sub(G.O); lap.push([P.dot(G.X), P.dot(G.Y)]); }
      const c0 = [ga, (gcp - ga * c2[0]) / c2[1]], tC = [c2[1], -c2[0]], tCs = tC[0] < 0 ? [-tC[0], -tC[1]] : tC;
      const onC = p => { const e = p[0] * c2[0] + p[1] * c2[1] - gcp; return [p[0] - c2[0] * e, p[1] - c2[1] * e]; };
      const yA = Math.max(Math.max(...lap.map(p => p[1])), c0[1] + La1 + K1.La + 20 * U), sC = Math.max(Math.max(...lap.map(p => { const pc = onC(p); return (pc[0] - c0[0]) * tCs[0] + (pc[1] - c0[1]) * tCs[1]; })), La1 + K2.La + 20 * U);
      const pA = [ga, yA], pC = [c0[0] + tCs[0] * sC, c0[1] + tCs[1] * sC];
      const pts = clip(clip(hull([c0, pA, pC].concat(lap)), p => p[0] - ga), p => p[0] * c2[0] + p[1] * c2[1] - gcp);
      // the clip angles on each face: a pair, one each side of the gusset, centred on the gusset's footprint beyond the other part's angles
      const ag = num(q.ag59, 55) * U, af = num(q.af59, 55) * U, gHoles = [], groups = [], angles = [];
      const face = (F, n, t3, s0, s1, K, part) => {
        const Pf = O.clone(), mid = (s0 + s1) / 2, base = atZ(Pf.clone().addScaledVector(t3, mid), zc), tf = (F === PA ? FA.t : FC.t) * U;
        const P = (u, v, w) => base.clone().addScaledVector(t3, u).addScaledVector(n, v).addScaledVector(g, w);
        const gb = K.off.map(o => P(o, ag, -(tg / 2 + ta + 0.1 * U)));   // through angle, gusset, angle (along g)
        const gh = K.off.map(o => stCyl(P(o, ag, -(tg / 2 + ta + 1 * U)), g.toArray(), rh, tg + 2 * ta + 2 * U, 24)); gHoles.push(...gh);
        groups.push([stBolts(gb, g.toArray(), bolt, tg + 2 * ta, U), gb.length, (tg + 2 * ta) / U + 2 * bolt]);
        for (const s of [-1, 1]) {
          const Lg = La1, Lf = La2;
          // the leg on the gusset: along t3 (La), from the face out (Lg), thickness ta beside the gusset; the leg on the part: thickness ta on the face, out along g (Lf)
          const o1 = P(0, 0, s * (tg / 2 + ta / 2)), o2 = P(0, ta / 2, s * (tg / 2 + Lf / 2));
          const m1 = stBox3(o1, t3, n, -K.La / 2, K.La / 2, 0, Lg, -ta / 2, ta / 2), m2 = stBox3(o2, t3, n, -K.La / 2, K.La / 2, -ta / 2, ta / 2, -Lf / 2, Lf / 2);
          const fb = K.off.map(o => P(o, ta + 0.1 * U, s * (tg / 2 + af)));
          const fh = K.off.map(o => stCyl(P(o, ta + 1 * U, s * (tg / 2 + af)), n.clone().negate().toArray(), rh, ta + tf + 2 * U, 24));
          for (const h of fh) cut(part.id, h);
          groups.push([stBolts(fb, n.clone().negate().toArray(), bolt, ta + tf, U), fb.length, (ta + tf) / U + 2 * bolt]);
          angles.push([m1.add(m2), gh.concat(fh)]);
        }
      };
      face(PA, nA, G.Y.clone(), c0[1] + La1 + 10 * U, yA, K1, A);
      const t3C = G.X.clone().multiplyScalar(tCs[0]).addScaledVector(G.Y, tCs[1]);
      face(PC, nC, t3C, La1 + 10 * U, sC, K2, C);
      plate('GUSSET', G.poly(pts, zc - tg / 2, zc + tg / 2).subtract(stUnion(gHoles)), tg / U);
      for (const [m, hs] of angles) plate('CLIP ANGLE', m.subtract(stUnion(hs)), ta0, q.ap59 || 'L100*100*10');
      for (const [BB, nb, Lb] of groups) bolts(BB, nb, Lb, bolt);
      weld('Brace to gusset', num(q.aw59, 5), 4 * Ls / U);
    };
    FAM.GU = X => { if (X.c && X.c.type === 'T59' && X.c.q && +X.c.q.t59 === 1 && X.A && X.B && X.B2 && X.A.st && X.B.st && X.B2.st && hollow(X.B.st)) return gen59(X); return gu59(X); };
  }
