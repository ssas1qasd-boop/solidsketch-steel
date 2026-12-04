  // == T7t == (main session, docs/steel/PARITY.md "T7t · Tensioner (7)"; video En0dtRVaPmE (Tritio Darma, "TUTORIAL TEKLA STRUCTURE - COMPONENT
  // TENSIONER 7", 12:36), help det_bracing_tensioner 2025 (tests/steel/videos/T7t/help_7_2025.txt))
  // v69 built T7t through FAM.GU's 'fork' kind: two lugs straddling a gusset with a pin, the rod screwed into a fork body. Tekla's Tensioner (7)
  // (help: "connects a column or a beam to a brace with a forked plate or a flat plate"; use for: "Forked plate is welded to a bracing rod and
  // bolted to a gusset plate. The gusset plate is welded to the main part."): selection order the main part (column or beam), then the brace;
  // one gusset welded to the main part's face in the plane of the rod (Plate tab: thickness; bolt edge distances 50), one forked plate (Fork tab:
  // Part 1 with a circular end around the bolt, Part 2 a simple plate) in the rod's plane, the rod end slotted onto it and welded, the plate
  // lapped on the gusset and bolted through both (Bolts tab). Video (frames 3:47 - 8:47, Apify 640 x 360): the gusset on the purple column's
  // flange, the forked plate (Part 1) on the green rod lapped on it with one bolt (4:37 - 6:17), two bolts along the rod at 7:57 - 8:47. New
  // components only ('t7t: 1') with a round bar brace (D / RD / ROD); older T7ts keep v69's fork. Not built: the tensioner (turnbuckle) and
  // extra tensioners, the end plate option, the gusset chamfers and shapes, the gusset width / height overrides, the UDA and Analysis tabs.
  Object.assign(CONN.T7t.def, { t7t: 1, gt7t: 12, ge7t: 50, bh7t: 70, ft7t: 12, fw7t: 80, fs7t: 'part1', fe7t: 40, fl7t: 110, lw7t: 80, sd7t: 1, nb7t: 1, pb7t: '60', a7t: 6 });
  Object.assign(ST_LBL, { t7t: 'Tensioner (7) as Tekla (a forked plate welded to the rod, lapped on a gusset welded to the main part, bolted)',
    gt7t: 'Gusset plate thickness', ge7t: 'Gusset bolt edge distance', bh7t: 'Distance from the main part face to the first bolt', ft7t: 'Forked plate thickness',
    fw7t: 'Forked plate width', fs7t: 'Forked plate shape', fe7t: 'Forked plate end distance (Part 2)', fl7t: 'Last bolt to the rod end', lw7t: 'Rod on the forked plate (weld length)',
    sd7t: 'Gusset side of the forked plate', nb7t: 'Number of bolts (along the rod)', pb7t: 'Bolt spacing', a7t: 'Weld size' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T7t = { help: 'det_bracing_tensioner', tabs: [
      { name: 'Plate', groups: [['Gusset plate', [TKF('gt7t', 'Thickness', { dv: 12 }), TKF('ge7t', 'Bolt edge distance', { dv: 50 }), TKF('bh7t', 'Main part face to the first bolt', { dv: 70 })]],
        ['Welds', [TKF('a7t', 'Weld size', { dv: 6 })]], offG('Not built', ['Gusset plate shape', 'Chamfer shape', 'Chamfer dimensions', 'Width / height'])] },
      { name: 'Fork', groups: [['Forked plate', [TKF('fs7t', 'Shape', { type: 'sel', dv: 'part1', opts: [tkOpt('part1', 'Part 1 (circular end)'), tkOpt('part2', 'Part 2 (simple plate)')] }),
          TKF('ft7t', 'Thickness', { dv: 12 }), TKF('fw7t', 'Width', { dv: 80 }), TKF('fe7t', 'End distance (Part 2)', { dv: 40 }), TKF('fl7t', 'Last bolt to the rod end', { dv: 110 }), TKF('lw7t', 'Rod on the plate', { dv: 80 })]]] },
      { name: 'Parameters', groups: [['Position', [TKF('sd7t', 'Gusset side', { type: 'sel', dv: 1, opts: [tkOpt(1, 'Side 1'), tkOpt(-1, 'Side 2')] })]], offG('Not built', ['End plate'])] },
      T4.find(t => t.name === 'General'),
      { name: 'Bolts', groups: [['Bolt group', [TKF('nb7t', 'Number of bolts', { dv: 1 }), TKF('pb7t', 'Bolt spacing', { dv: '60' })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Tensioner', groups: [offG('Not built', ['Tensioner 1', 'Part B', 'Cut part B in fork', 'Tensioner 1 add to secondary'])] },
      { name: 'Extra tensioners', groups: [offG('Not built', ['Extra tensioners'])] }].filter(Boolean) };
  }
  {
    const gu7t = FAM.GU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const hull = P => { const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
      for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
      for (const p of s.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
    const clip = (P, f) => { const o = []; P.forEach((p, i) => { const q2 = P[(i + 1) % P.length], fp = f(p), fq = f(q2); if (fp >= 0) o.push(p); if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); o.push([p[0] + t * (q2[0] - p[0]), p[1] + t * (q2[1] - p[1])]); } }); return o; };
    const rod = st => /^(?:D|RD|ROD)\s*\d+(?:\.\d+)?$/i.test(String(st.prof || '').trim());
    const gen7t = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, Br = X.B, BIG = 60000 * U;
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), rh = (bolt + tol) / 2 * U, a = num(q.a7t, 6);
      const tg = num(q.gt7t, 12) * U, ge = num(q.ge7t, 50) * U, bh = num(q.bh7t, 70) * U, tp = num(q.ft7t, 12) * U, fw = num(q.fw7t, 80) * U, fe = num(q.fe7t, 40) * U;
      const fl = num(q.fl7t, 110) * U, lw = num(q.lw7t, 80) * U, side = num(q.sd7t, 1) < 0 ? -1 : 1, nb = Math.max(1, num(q.nb7t, 1) | 0), sp = list(q.pb7t, nb, 60);
      const MA = stMF(A.st), MB = stMF(Br.st);
      const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); }, near = dl(MB.c1) <= dl(MB.c2);
      const E = near ? MB.c1 : MB.c2, d = (near ? MB.c2 : MB.c1).clone().sub(E).normalize();
      // the main part's face toward the rod; the rod axis meets it at O
      const F = stFaceToward(A.st, E, d), n = F.n.clone(), PA = F.Pc.clone().addScaledVector(n, F.off * U);
      const dn = d.dot(n), sinT = Math.max(0.15, Math.abs(dn)), O = E.clone().addScaledVector(d, PA.clone().sub(E).dot(n) / (Math.abs(dn) > 1e-9 ? dn : 1));
      // the gusset plane holds the face normal and the rod; the forked plate lies in the rod's plane beside it
      let g = new THREE.Vector3().crossVectors(n, d); if (g.length() < 1e-6) g = new THREE.Vector3().crossVectors(MA.a, n); g.normalize();
      const pIn = new THREE.Vector3().crossVectors(g, d).normalize();
      const ss = [bh / sinT]; for (const s of sp) ss.push(ss[ss.length - 1] + s * U); const s1 = ss[0], sL = ss[ss.length - 1], sR = sL + fl;
      // the bolts: through the forked plate and the gusset (along side * g)
      const zv = g.clone().multiplyScalar(side), holes = [], bl = [];
      for (const s of ss) { const P = O.clone().addScaledVector(d, s);
        bl.push(P.clone().addScaledVector(zv, -(tp / 2 + 0.1 * U)));
        holes.push(stCyl(P.clone().addScaledVector(zv, -(tp / 2 + 1 * U)), zv.toArray(), rh, tp + tg + 2 * U, 24)); }
      // the rod: cut back to the rod end and slotted for the forked plate (1 mm clear beyond the plate, 0.5 mm each side)
      cut(Br.id, stBox3(O, d, pIn, -BIG, sR, -5000 * U, 5000 * U, -5000 * U, 5000 * U));
      cut(Br.id, stBox3(O, d, pIn, sR - 1 * U, sR + lw + 1 * U, -5000 * U, 5000 * U, -(tp / 2 + 0.5 * U), tp / 2 + 0.5 * U));
      // the forked plate (frame: x along the rod, y across in its plane): Part 1 a circular end around the first bolt, Part 2 a simple plate
      const Fp = stFrame3(O, d, pIn), fp = [];
      if ((q.fs7t || 'part1') === 'part2') fp.push([s1 - fe, -fw / 2], [sR + lw, -fw / 2], [sR + lw, fw / 2], [s1 - fe, fw / 2]);
      else { fp.push([sR + lw, -fw / 2], [sR + lw, fw / 2]); for (let i = 0; i <= 12; i++) { const t = Math.PI / 2 + Math.PI * i / 12; fp.push([s1 + fw / 2 * Math.cos(t), fw / 2 * Math.sin(t)]); } }
      // the gusset (frame: x out from the face, y along the face in the rod's plane), offset beside the forked plate
      const Yv = new THREE.Vector3().crossVectors(g, n).normalize(), G = stFrame3(O.clone().addScaledVector(zv, (tp + tg) / 2), n, Yv);
      const dX = d.dot(n), dY = d.dot(Yv), b2 = ss.map(s => [s * dX, s * dY]), gp = [];
      for (const [x, y] of b2) for (const [u, v] of [[-ge, -ge], [ge, -ge], [ge, ge], [-ge, ge]]) { gp.push([x + u, y + v]); gp.push([0, y + v]); }
      const pts = clip(clip(hull(gp), p => p[0]), p => sL + ge - (p[0] * dX + p[1] * dY));
      const foot = pts.filter(p => Math.abs(p[0]) < 0.01 * U).map(p => p[1]), lenF = foot.length >= 2 ? Math.max(...foot) - Math.min(...foot) : 0;
      plate('GUSSET', G.poly(pts, -tg / 2, tg / 2).subtract(stUnion(holes)), tg / U);
      plate('FORKED PLATE', Fp.poly(fp, -tp / 2, tp / 2).subtract(stUnion(holes)), tp / U);
      bolts(stBolts(bl, zv.toArray(), bolt, tp + tg, U), bl.length, (tp + tg) / U + 2 * bolt, bolt);
      weld('Gusset to main part', a, 2 * lenF / U); weld('Rod to forked plate', a, 2 * lw / U);
    };
    FAM.GU = X => { if (X.c && X.c.type === 'T7t' && X.c.q && +X.c.q.t7t === 1 && X.A && X.B && X.A.st && X.B.st && rod(X.B.st)) return gen7t(X); return gu7t(X); };
  }
