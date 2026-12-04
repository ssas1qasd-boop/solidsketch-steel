  // == T105 == (main session, docs/steel/PARITY.md "T105 · Portal bracing (105)"; video _WuIr0fDUX4 (GEAR Channel, "Use to Portal bracing-105"), help portal_bracing 2025)
  // v69 built T105 through FAM.GU's tube gusset (the tube slotted onto the gusset). Tekla's Portal bracing (105) (help: "connects up to 3
  // hollow braces to a beam or column using a gusset plate and tees ... Braces are bolted to the gusset plate using tees"; the braces in one
  // plane): the gusset welded to the main part's face in the plane of the braces; each brace cut square and closed by the tee flange (a plate
  // across the brace end, welded round the tube), the tee web (Parts: two plates when no tee profile is given) in the gusset plane on the
  // brace axis, lapped on the gusset (Parameters: tee position on the gusset, left / right) and bolted through both: Bolts tab, bolts across
  // the web (edge distances, number, spacing) and along it (the edge distance from the web end, number, spacing), staggering; the tee length
  // / depth (Parameters: tee dimensions; blank = from the bolts); the gusset edge kept short of the tee flange (Picture 1: the tee edge
  // dimension from the gusset edge); brace 2 (third pick) with Bolts 2.
  // Video 1: a CHS brace on a column flange; Bolts 1: M20, tolerance 2.00, across 2 at 60 (edges 40 / 40), along 2 at 100 (edge 40) (2:30,
  // 4:00; Apify 640 x 360 frames). New components only ('t105: 1') with hollow braces; older T105s and open braces keep v69's gusset. Not
  // built: a tee profile (T or a cut I), minimum cut angle, bolt group alignment, gusset positions other than by distances, gusset
  // chamfers, the third brace (Bolts 3), slotted holes, the Analysis tab.
  Object.assign(CONN.T105.def, { t105: 1, a: 6, gt105: 10, tw105: 10, tf105: 10, fo105: 10, tl105: '', td105: '', bd105: 20, gp105: 10, ge105: 30, gf105: 15,
    tp105: 'left', bn105: 2, bsp105: '60', be105: 40, ln105: 2, lsp105: '100', le105: 40, st105: 0, bn2105: '', bsp2105: '', ln2105: '', lsp2105: '' });
  Object.assign(ST_LBL, { t105: 'Portal bracing (105) as Tekla (the gusset welded to the main part, tees on the hollow brace ends bolted to it)',
    gt105: 'Gusset plate thickness', tw105: 'Tee web thickness', tf105: 'Tee flange thickness', fo105: 'Tee flange beyond the brace (each side)',
    tl105: 'Tee length (blank = from the bolts)', td105: 'Tee depth (blank = from the bolts)', bd105: 'Distance between the main part and the tee',
    gp105: 'Tee edge dimension from the gusset edge', ge105: 'Gusset edge distance beyond the tee', gf105: 'Gusset beyond the tees on the main part face',
    tp105: 'Tee position on the gusset', bn105: 'Bolts: number across', bsp105: 'Bolts: spacing across', be105: 'Bolts: edge distance across',
    ln105: 'Bolts: number along', lsp105: 'Bolts: spacing along', le105: 'Bolts: edge distance along', st105: 'Staggering of bolts',
    bn2105: 'Bolts 2: number across', bsp2105: 'Bolts 2: spacing across', ln2105: 'Bolts 2: number along', lsp2105: 'Bolts 2: spacing along' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T105 = { help: 'portal_bracing', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('gp105', '1', { at: [60, 40], dv: 10, tip: 'Tee edge dimension from the gusset plate edge' }),
        TKF('bd105', '5', { at: [30, 60], dv: 20, tip: 'Distance between the main part and the tee web' }),
        TKF('ge105', '6', { at: [70, 30], dv: 30, tip: 'Gusset edge distance beyond the tee web' })] },
      { name: 'Parts', groups: [['Gusset', [TKF('gt105', 'Thickness', { dv: 10 })]], ['Tee flange', [TKF('tf105', 'Thickness', { dv: 10 }), TKF('fo105', 'Beyond the brace', { dv: 10 })]],
        ['Tee web', [TKF('tw105', 'Thickness', { dv: 10 })]], offG('Not built', ['Tee profile'])] },
      { name: 'Parameters', groups: [['Tee', [TKF('tp105', 'Tee position on the gusset', { type: 'sel', dv: 'left', opts: [tkOpt('left', 'Left'), tkOpt('right', 'Right')] }),
          TKF('tl105', 'Tee length', { ph: 'from the bolts' }), TKF('td105', 'Tee depth', { ph: 'from the bolts' })]],
        offG('Not built', ['Min. cut angle', 'Bolt group alignment', 'Gusset chamfer', 'Gusset position on the main part'])] },
      { name: 'Bolts 1', groups: [['Bolt group dimensions', [TKF('bn105', 'Number across', { dv: 2 }), TKF('bsp105', 'Spacing across', { dv: '60' }), TKF('be105', 'Edge distance across', { dv: 40 }),
          TKF('ln105', 'Number along', { dv: 2 }), TKF('lsp105', 'Spacing along', { dv: '100' }), TKF('le105', 'Edge distance along', { dv: 40 })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')],
        ['Staggering', [TKF('st105', 'Staggering of bolts', { type: 'sel', dv: 0, opts: [tkOpt(0, 'Not staggered'), tkOpt(1, 'Staggered type 1'), tkOpt(2, 'Staggered type 2'), tkOpt(3, 'Staggered type 3'), tkOpt(4, 'Staggered type 4')] })]],
        offG('Not built', ['Slotted holes'])] },
      { name: 'Bolts 2', groups: [['Brace 2', [TKF('bn2105', 'Number across', { ph: 'as bolts 1' }), TKF('bsp2105', 'Spacing across', { ph: 'as bolts 1' }),
        TKF('ln2105', 'Number along', { ph: 'as bolts 1' }), TKF('lsp2105', 'Spacing along', { ph: 'as bolts 1' })]]] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const gu105 = FAM.GU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const hull = P => { const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
      for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of s.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const hollow = st => { const p = stProf(st.prof) || {}; return p.kind === 'O' || p.kind === 'R'; };
    const gen105 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, braces = [X.B, X.B2].filter(Boolean), BIG = 60000 * U;
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), a = num(q.a, 6), tg = num(q.gt105, 10) * U, tw = num(q.tw105, 10) * U, tf = num(q.tf105, 10) * U, fo = num(q.fo105, 10) * U;
      const zs = q.tp105 === 'right' ? -1 : 1, zg = zs * (tw + tg) / 2, ge = num(q.ge105, 30) * U, gp = num(q.gp105, 10) * U;
      let G = null; const uv = [], groups = [], holes = [], tw2 = [];
      braces.forEach((Br, k) => {
        const MA = stMF(A.st), MB = stMF(Br.st), pB = stProf(Br.st.prof) || {};
        const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); }, near = dl(MB.c1) <= dl(MB.c2);
        const E = near ? MB.c1 : MB.c2, d = (near ? MB.c2 : MB.c1).clone().sub(E).normalize();
        const FA = stFaceToward(A.st, E, d), n = FA.n, F0 = FA.Pc.clone().addScaledVector(n, FA.off * U), dn = d.dot(n);
        const W = E.clone().addScaledVector(d, F0.clone().sub(E).dot(n) / (Math.abs(dn) > 1e-9 ? dn : 1));
        if (!G) { let g = new THREE.Vector3().crossVectors(d, n); if (g.length() < 1e-6) g = MA.a.clone(); g.normalize(); G = stFrame3(W, new THREE.Vector3().crossVectors(n, g).normalize(), n.clone()); }
        const g = G.Z, pIn = new THREE.Vector3().crossVectors(g, d).normalize(), B = stFrame3(W, d, pIn);   // B: x along the brace from the face, y across in the gusset plane, z = g
        const z0 = W.clone().sub(G.O).dot(g);   // the brace axis in the gusset frame (0 for braces in one plane)
        const sfx = k === 0 ? '' : '2', pick = key => blank(q[key + sfx + '105']) ? q[key + '105'] : q[key + sfx + '105'];
        const nA = Math.max(1, num(pick('bn'), 2) | 0), spA = list(pick('bsp'), nA, 60), nL = Math.max(1, num(pick('ln'), 2) | 0), spL = list(pick('lsp'), nL, 100);
        const be = num(q.be105, 40) * U, le = num(q.le105, 40) * U, totA = spA.reduce((s, v) => s + v, 0) * U, totL = spL.reduce((s, v) => s + v, 0) * U;
        const dep = num(q.td105, 0) > 0 ? num(q.td105, 0) * U : totA + 2 * be, Lt = num(q.tl105, 0) > 0 ? num(q.tl105, 0) * U : totL + 2 * le;
        // the tee web's end clear of the main part, the tee flange behind it, the brace cut square behind the flange
        const sinT = Math.max(0.15, Math.abs(dn)), cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT)), te = (dep / 2 * cosT + num(q.bd105, 20) * U) / sinT, s1 = te + Lt;
        const half = dir => (Math.abs(dir.dot(MB.eh)) * MB.h + Math.abs(dir.dot(MB.es)) * MB.b) / 2 * U, fy = half(pIn) + fo, fz = half(g) + fo;
        cut(Br.id, stBox3(W, d, pIn, -BIG, s1 + tf, -5000 * U, 5000 * U, -5000 * U, 5000 * U));
        plate('TEE', B.box(s1, s1 + tf, -fy, fy, z0 - fz, z0 + fz), tf / U);
        tw2.push([B, te, s1, dep, z0]);
        weld('Tee flange to brace', a, (pB.kind === 'O' ? Math.PI * MB.h : 2 * (MB.h + MB.b)));
        weld('Tee web to tee flange', a, 2 * dep / U);
        // the bolts: rows across the web (centred on the brace axis), columns from the web end
        const rs = [totA / 2]; for (const s of spA) rs.push(rs[rs.length - 1] - s * U);
        const xs = [te + le]; for (const s of spL) xs.push(xs[xs.length - 1] + s * U);
        const stg = num(q.st105, 0) | 0; let keep = []; rs.forEach((r, i) => xs.forEach((x, j) => { if (stg === 1 && (i + j) % 2) return; if (stg === 2 && !((i + j) % 2)) return; keep.push([r, x]); }));
        if (!keep.length) rs.forEach(r => xs.forEach(x => keep.push([r, x])));
        const zv = g.clone().multiplyScalar(zs), bl = keep.map(([r, x]) => B.P(x, r, z0 - zs * (tw / 2 + 0.1 * U)));
        for (const [r, x] of keep) holes.push(stCyl(B.P(x, r, z0 - zs * (tw / 2 + 1 * U)), zv.toArray(), (bolt + tol) / 2 * U, tw + tg + 2 * U, 24));
        groups.push([stBolts(bl, zv.toArray(), bolt, tw + tg, U), bl.length, (tw + tg) / U + 2 * bolt]);
        // the gusset outline: around the tee web, short of the tee flange
        for (const s of [te - 10 * U, s1 - gp]) for (const r of [-dep / 2 - ge, dep / 2 + ge]) { const P = W.clone().addScaledVector(d, s).addScaledVector(pIn, r).sub(G.O); uv.push([P.dot(G.X), P.dot(G.Y)]); }
      });
      const hu = stUnion(holes);
      for (const [B, te, s1, dep, z0] of tw2) plate('TEE', B.box(te, s1, -dep / 2, dep / 2, z0 - tw / 2, z0 + tw / 2).subtract(hu), tw / U);
      const gf = num(q.gf105, 15) * U, u0 = Math.min(...uv.map(p => p[0])) - gf, u1 = Math.max(...uv.map(p => p[0])) + gf;
      const pts = hull(uv.map(p => [p[0], Math.max(0, p[1])]).concat([[u0, 0], [u1, 0]]));
      plate('GUSSET', G.poly(pts, zg - tg / 2, zg + tg / 2).subtract(hu), tg / U);
      for (const [BB, nb, Lb] of groups) bolts(BB, nb, Lb, bolt);
      weld('Gusset to main part', a, 2 * (u1 - u0) / U);
    };
    FAM.GU = X => { if (X.c && X.c.type === 'T105' && X.c.q && +X.c.q.t105 === 1 && X.A && X.B && X.A.st && X.B.st && hollow(X.B.st) && (!X.B2 || hollow(X.B2.st))) return gen105(X); return gu105(X); };
  }
