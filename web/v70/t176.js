  // == T176 == (main session, docs/steel/PARITY.md "T176 · Parallel L profiles (176)"; video Yi8AR6gH-3A (Gani sk, Tekla Structures Tutorial 54), help help_176_2025)
  // v69 built T176 through FAM.SP's generic cover plates. Tekla's Parallel L profiles (176) (help: "bolts together two L profiles that are
  // connected from end to end, overlap at one end, or that are separated with a gap"; objects created: Bolts only): the parts are fitted to an
  // overlap (Picture 1, the overlap length) and bolted with two bolt groups, one through the upper part of the L (the vertical leg, bolts
  // across it) and one through the lower part (the horizontal leg); the other profile sits moved up by the L thickness (nested inside the
  // main part, as the help's note asks). Picture: horizontal / vertical chamfer of the leg toes at the part ends. Bolts tab per group: edge
  // distance from the leg toe, number of bolts and spacing across the leg, the edge distances, number and spacing along the profile, Delete
  // (bolt numbers left to right, top to bottom); bolt basic properties; staggering (types 1 / 2 as v69's bolt groups; 3 / 4 not staggered, as v69).
  // Video 1: 2 rows at 3" (edge 2") and 2 columns at 3" (edges 2" / 2") in both legs, so a 7" overlap; the lower group's edge 1 15/16" (10:00).
  // New components only ('t176: 1') between two angles; older T176s and other profiles keep v69's plates. Not built: lengthening a part that ends short of the overlap (the fitting
  // only cuts), slotted holes (round holes are cut), the Analysis tab.
  Object.assign(CONN.T176.def, { t176: 1, ov76: '', chh76: 0, chv76: 0, ue76: 35, un76: 1, usp76: '50', uh176: 40, uh276: 40, uhn76: 2, uhsp76: '70', udel76: '',
    le76: '', ln76: '', lsp76: '', lh176: '', lh276: '', lhn76: '', lhsp76: '', ldel76: '', st76: 0 });
  Object.assign(ST_LBL, { t176: 'Parallel L profiles (176) as Tekla (the two angles fitted to an overlap and bolted through both legs, no plates)',
    ov76: 'Overlap length', chh76: 'Horizontal chamfer dimension', chv76: 'Vertical chamfer dimension',
    ue76: 'Upper bolts: edge distance from the leg toe', un76: 'Upper bolts: number of bolts across the leg', usp76: 'Upper bolts: bolt spacing across the leg',
    uh176: 'Upper bolts: edge distance at the secondary end', uh276: 'Upper bolts: edge distance at the main end', uhn76: 'Upper bolts: number of bolts along the profile',
    uhsp76: 'Upper bolts: bolt spacing along the profile', udel76: 'Upper bolts: delete',
    le76: 'Lower bolts: edge distance from the leg toe', ln76: 'Lower bolts: number of bolts across the leg', lsp76: 'Lower bolts: bolt spacing across the leg',
    lh176: 'Lower bolts: edge distance at the secondary end', lh276: 'Lower bolts: edge distance at the main end', lhn76: 'Lower bolts: number of bolts along the profile',
    lhsp76: 'Lower bolts: bolt spacing along the profile', ldel76: 'Lower bolts: delete', st76: 'Staggering of bolts' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const G = (p, h, up) => [h, [TKF(p + 'e76', '1 · Bolt edge distance', up ? { dv: 35, tip: 'From the toe of the main part\'s leg to the first bolt row' } : { ph: 'as the upper bolts' }),
      TKF(p + 'n76', '2 · Number of bolts', up ? { dv: 1 } : { ph: 'as the upper bolts' }), TKF(p + 'sp76', '3 · Bolt spacing', up ? { dv: '50' } : { ph: 'as the upper bolts' }),
      TKF(p + 'h176', '1 · Edge distance (secondary end)', up ? { dv: 40 } : { ph: 'as the upper bolts' }), TKF(p + 'h276', '1 · Edge distance (main end)', up ? { dv: 40 } : { ph: 'as the upper bolts' }),
      TKF(p + 'hn76', '2 · Number of bolts along', up ? { dv: 2 } : { ph: 'as the upper bolts' }), TKF(p + 'hsp76', '3 · Bolt spacing along', up ? { dv: '70' } : { ph: 'as the upper bolts' }),
      TKF(p + 'del76', 'Delete', { ph: 'bolt numbers', tip: 'Bolt numbers run from left to right and from top to bottom' })]];
    TKD.T176 = { help: 'conn_176_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('ov76', '1', { at: [50, 10], ph: 'edges + spacings', tip: 'Overlap length (blank: the upper bolts\' edge distances plus their spacings along the profile)' }),
        TKF('chh76', '1', { at: [20, 70], dv: 0, tip: 'Horizontal chamfer dimension (along the profile, at the leg toes of the part ends)' }),
        TKF('chv76', '2', { at: [80, 70], dv: 0, tip: 'Vertical chamfer dimension (along the leg, from the toe)' })] },
      { name: 'Bolts', groups: [G('u', 'Upper bolts (the upper part of the L)', true), G('l', 'Lower bolts (the lower part of the L)', false),
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')],
        ['Staggering', [TKF('st76', 'Staggering of bolts', { type: 'sel', dv: 0, opts: [tkOpt(0, 'Not staggered'), tkOpt(1, 'Staggered type 1'), tkOpt(2, 'Staggered type 2'), tkOpt(3, 'Staggered type 3'), tkOpt(4, 'Staggered type 4')] })]],
        offG('Not built', ['Slotted holes'])] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const sp176 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const ccw = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], r = pts[(i + 1) % pts.length]; s += p[0] * r[1] - r[0] * p[1]; } return s < 0 ? pts.slice().reverse() : pts; };
    const gen176 = X => {
      const { U, q, A, B, cut, bolts } = X;
      const MA = stMF(A.st), MB = stMF(B.st), pA = stProf(A.st.prof) || {}, pB = stProf(B.st.prof) || {};
      let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = best.a.clone().sub(aFar).normalize(), O = best.a.clone().addScaledVector(Xd, best.b.clone().sub(best.a).dot(Xd) / 2);
      const F = stFrame3(O, MA.es, MA.eh), sg = Xd.dot(F.Z) < 0 ? -1 : 1, BIG = 60000 * U;   // F: s (A's es), h (A's eh), z (A's axis); x along Xd = sg · z
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3);
      // the two legs of each part in A's section coordinates: thin axis (0 = s, 1 = h), thickness interval, long interval, toe
      const legsOf = (M, p, c) => { const H = (p.h || 100) * U, Bw = (p.b || 100) * U, t = (p.t || p.tw || 10) * U, o = c.clone().sub(O);
        const map = (q0, q1) => { const w = o.clone().addScaledVector(M.es, q0).addScaledVector(M.eh, q1); return [w.dot(F.X), w.dot(F.Y)]; };
        const heel = map(-Bw / 2, -H / 2), out = [];
        for (const r of [[-Bw / 2, -Bw / 2 + t, -H / 2, H / 2], [-Bw / 2, Bw / 2, -H / 2, -H / 2 + t]]) {
          const c4 = [map(r[0], r[2]), map(r[1], r[2]), map(r[1], r[3]), map(r[0], r[3])], s0 = Math.min(...c4.map(v => v[0])), s1 = Math.max(...c4.map(v => v[0])), h0 = Math.min(...c4.map(v => v[1])), h1 = Math.max(...c4.map(v => v[1]));
          const ax = s1 - s0 < h1 - h0 ? 0 : 1, th = ax === 0 ? [s0, s1] : [h0, h1], lg = ax === 0 ? [h0, h1] : [s0, s1], hk = heel[1 - ax];
          out.push({ ax, th, lg, toe: Math.abs(lg[1] - hk) > Math.abs(lg[0] - hk) ? lg[1] : lg[0], dir: Math.abs(lg[1] - hk) > Math.abs(lg[0] - hk) ? 1 : -1 });
        }
        return out; };
      const LA = legsOf(MA, pA, best.a), LB = legsOf(MB, pB, best.b), legA = ax => LA.find(l => l.ax === ax) || LA[ax], legB = ax => LB.find(l => l.ax === ax) || LB[ax];
      const v = (k, d) => blank(q['l' + k]) ? d : q['l' + k];
      const gU = { e: num(q.ue76, 35), n: Math.max(1, num(q.un76, 1) | 0), sp: q.usp76, h1: num(q.uh176, 40), h2: num(q.uh276, 40), hn: Math.max(1, num(q.uhn76, 2) | 0), hsp: q.uhsp76, del: q.udel76 };
      const gL = { e: num(v('e76', gU.e), gU.e), n: Math.max(1, num(v('n76', gU.n), gU.n) | 0), sp: v('sp76', gU.sp), h1: num(v('h176', gU.h1), gU.h1), h2: num(v('h276', gU.h2), gU.h2),
        hn: Math.max(1, num(v('hn76', gU.hn), gU.hn) | 0), hsp: v('hsp76', gU.hsp), del: q.ldel76 };
      const colsU = list(gU.hsp, gU.hn, 70), ov = num(q.ov76, gU.h1 + colsU.reduce((s, x) => s + x, 0) + gU.h2) * U;
      // the fitting: the main part ends ov / 2 past the joint, the secondary starts ov / 2 before it
      const xbox = (x0, x1) => F.box(-BIG / 10, BIG / 10, -BIG / 10, BIG / 10, sg * x0, sg * x1);
      cut(A.id, xbox(ov / 2, BIG)); cut(B.id, xbox(-BIG, -ov / 2));
      // the chamfers of the leg toes at the part ends (Picture: horizontal along the profile, vertical along the leg)
      const chh = num(q.chh76, 0) * U, chv = num(q.chv76, 0) * U;
      if (chh > 0 && chv > 0) for (const [P, L, xE, dx] of [[A, LA, ov / 2, -1], [B, LB, -ov / 2, 1]]) for (const l of L) {
        const p1 = [xE + dx * chh, l.toe], p2 = [xE, l.toe - l.dir * chv], ln = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]), ex = [(p1[0] - p2[0]) / ln * U, (p1[1] - p2[1]) / ln * U];
        const tri = ccw([[xE - dx * U, l.toe + l.dir * U], [p1[0] + ex[0], p1[1] + ex[1]], [p2[0] - ex[0], p2[1] - ex[1]]]);
        const Lv = l.ax === 0 ? F.Y : F.X, T = stFrame3(O, Xd, Lv), tv = T.Z.dot(l.ax === 0 ? F.X : F.Y);
        cut(P.id, T.poly(tri, tv * (l.th[0] - U), tv * (l.th[1] + U)));
      }
      // the bolt groups: upper = the legs whose thickness runs along s (A's vertical leg), lower = along h; rows from the main part's toe, columns from the secondary end
      const groups = [];
      for (const [g, ax] of [[gU, 0], [gL, 1]]) {
        const a = legA(ax), b = legB(ax), lo = Math.min(a.th[0], b.th[0]), hi = Math.max(a.th[1], b.th[1]), grip = hi - lo, headLo = (a.th[0] + a.th[1]) <= (b.th[0] + b.th[1]);
        const rs = [a.toe - a.dir * g.e * U]; for (const s of list(g.sp, g.n, 50)) rs.push(rs[rs.length - 1] - a.dir * s * U);
        const xs = [-ov / 2 + g.h1 * U]; for (const s of list(g.hsp, g.hn, 70)) xs.push(xs[xs.length - 1] + s * U);
        const del = new Set(String(blank(g.del) ? '' : g.del).split(/[\s,;]+/).filter(Boolean).map(Number)), stg = num(q.st76, 0) | 0;
        let keep = []; rs.forEach((r, i) => xs.forEach((x, j) => { const k = i * xs.length + j; if (del.has(k + 1)) return; if (stg === 1 && (i + j) % 2) return; if (stg === 2 && !((i + j) % 2)) return; keep.push([r, x]); }));
        if (!keep.length) rs.forEach(r => xs.forEach(x => keep.push([r, x])));
        const Av = ax === 0 ? F.X : F.Y, dirv = Av.clone().multiplyScalar(headLo ? 1 : -1), c0 = headLo ? lo - 0.1 * U : hi + 0.1 * U;
        const at = (r, x, c) => ax === 0 ? F.P(c, r, sg * x) : F.P(r, c, sg * x);
        const bl = keep.map(([r, x]) => at(r, x, c0));
        for (const [r, x] of keep) { const hole = () => stCyl(at(r, x, lo - 1 * U), Av.toArray(), (bolt + tol) / 2 * U, grip + 2 * U, 24); cut(A.id, hole()); cut(B.id, hole()); }
        groups.push([stBolts(bl, dirv.toArray(), bolt, grip, U), bl.length, grip / U + 2 * bolt]);
      }
      for (const [BB, nb, L] of groups) bolts(BB, nb, L, bolt);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T176' && X.c.q && +X.c.q.t176 === 1 && X.A && X.B && X.A.st && X.B.st && (stProf(X.A.st.prof) || {}).kind === 'L' && (stProf(X.B.st.prof) || {}).kind === 'L') return gen176(X); return sp176(X); };
  }
