  // == T1068 == (main session, docs/steel/PARITY.md "T1068 · Tapered column base plate (1068)"; two videos, mm)
  // v69 had T1068 as the BP family's generic base plate (4 anchor bolts) sized from the tapered profile's LARGER end depth (stProf PHI h =
  // max(h1, h2)) and centred on the member line, not on the column's bottom section. Tekla's Tapered column base plate (1068) (video 1
  // 5snS7pxrrEM, Tekla Learning House: plate 40, b 325, 3 x 2 M36 anchor rods at 140 / 150, edges 130, grout 40 'Above with slope', web
  // stiffeners 8 thick 140 apart; video 2 4FP8oDzLAKw, DW: PEB column, plate 16 x 185, 2 x 2 M20 at 100 / 100, edges 120 / 42.5, end plate
  // 10 past the column flanges) is the base plate under the column's BOTTOM section: the Bolts tab grid (counts, spacings, edges; the plate =
  // the grid + 2 x edge, at least the column + 10 each side), anchor rods with nut and washer, grout. Built on the v70 1042 / 1004 path with the
  // tapered column replaced by its bottom section (a welded I 'BI' of the bottom depth, centred on that section); new components get
  // 't1068: 1'; a T1068 saved before v70 keeps v69's plate. Help page: detail_1068_help is not on help.trimble.com (404), so the options
  // beyond the videos come from the dialog seen in the videos.
  Object.assign(CONN.T1068.def, { t1068: 1, t: 20, bnx: 2, bpx: 100, bex: '', bny: 2, bpy: 100, bey: '', pb: '', bdel: '', awith: 'rods', aL: 500, aup: 50, ahr: '', ahw: '',
    ahdir: 'none', anut: 1, awash: 1, alev: 0, nutL: '', washT: '', gorder: 'tekla', castd: '', gslope: 'slope', gt: 50, gm: 30, cast: 0, wst: 0, wsb: '', wsh: 140, wsd: 140 });
  Object.assign(ST_LBL, { t1068: 'Tapered column base plate (1068) as Tekla (the plate under the bottom section, anchor rods as parts, the Bolts tab grid)',
    pb: 'Base plate width b (blank: the grid + 2 x edge)', wst: 'Web stiffener thickness (0: none)', wsb: 'Web stiffener width (blank: to the flange tips)', wsh: 'Web stiffener height', wsd: 'Distance between the web stiffeners' });
  {
    const src = TKD.T1042 && TKD.T1042.tabs, clone = t => Object.assign({}, t, t.groups ? { groups: t.groups.map(g => [g[0], g[1].slice()]) } : {});
    if (src) {
      const tabs = src.map(clone), pt = tabs.find(t => t.name === 'Parts');
      if (pt) pt.parts = (pt.parts || []).map(r => r[1] === 'BASE PLATE' ? ['End plate', 'BASE PLATE', { t: 't', b: 'pb' }] : r).concat([['Web stiffener', 'STIFFENER', { t: 'wst', b: 'wsb', h: 'wsh' }]]);
      const pic = tabs.find(t => t.name === 'Picture'); if (pic) pic.dims = (pic.dims || []).concat([TKF('wsd', '5', { at: [50, 80], tip: 'Distance between the web stiffeners' })]);
      TKD.T1068 = { help: 'detail_1068_help', tabs };
    }
  }
  {
    const bp68 = FAM.BP, f6 = v => String(Math.round(v * 1e6) / 1e6);
    // the tapered column's bottom section as a straight welded I (stBuild's tapered I: depth hAt(x) from p1, flanges at yTop / yBot about
    // p1 + eh dOff, the web plane at es sh), centred on that section, with the column's own a / eh / es (stMF's frame is the same as stBuild's)
    const tap68 = st => {
      const p = stProf(st.prof); if (!p || !p.taper) return null; const M = stMF(st);
      const P1 = new THREE.Vector3(...st.p1), P2 = new THREE.Vector3(...st.p2), L = P1.distanceTo(P2), dx1 = +st.dx1 || 0, dx2 = +st.dx2 || 0, Lt = L + dx1 + dx2;
      const hAt = x => p.h1 + (p.h2 - p.h1) * (x + dx1) / Lt, ref = st.depth === 'Behind' ? 'top' : st.depth === 'Front' ? 'bot' : 'mid';
      const yTop = x => ref === 'top' ? 0 : ref === 'bot' ? hAt(x) : hAt(x) / 2, x = P1.z <= P2.z ? 0 : L, hb = hAt(x), yc = yTop(x) - hb / 2;
      const sh = (st.plane === 'Left' ? p.b / 2 : st.plane === 'Right' ? -p.b / 2 : 0) + (+st.pOff || 0), eh = M.eh, es = M.es, a = M.a;
      const C = P1.clone().addScaledVector(a, x).addScaledVector(eh, (+st.dOff || 0) + yc).addScaledVector(es, sh), C2 = C.clone().addScaledVector(a, L - 2 * x);
      const bt = p.bt || p.b, bb = p.bb || p.b, tf2 = p.tf2 || p.tf;
      return Object.assign({}, st, { prof: 'BI' + f6(hb) + '-' + f6(p.tw) + '-' + f6(bt) + '-' + f6(p.tf) + (bb !== bt || tf2 !== p.tf ? '-' + f6(bb) + '-' + f6(tf2) : ''),
        p1: C.toArray(), p2: C2.toArray(), plane: 'Middle', depth: 'Middle', pOff: 0, dOff: 0, dx1: 0, dx2: 0 });
    };
    // Tekla 1068 web stiffeners (video 1 4:39-5:52: 8 thick, 140 apart, 140 high): square to the web, a pair wsd apart along the column depth,
    // on both sides of the web out to the flange tips (or wsb), wsh high on the base plate
    const stiff68 = X => {
      const { U, q, A, plate, weld } = X; const M = stMF(A.st); const ts = +q.wst || 0; if (!(ts > 0) || Math.abs(M.a.z) < 0.8 || M.p.kind !== 'I') return;
      const low = M.c1.z <= M.c2.z ? M.c1 : M.c2, n = new THREE.Vector3(0, 0, 1), Xd = M.eh.clone().addScaledVector(n, -M.eh.dot(n)).normalize(), Yd = new THREE.Vector3().crossVectors(n, Xd);
      const F = stFrame3(low.clone(), Xd, Yd), t = (+q.t || 0) * U, h = tkNum(q.wsh, 140), dd = tkNum(q.wsd, 140), b = tkNum(q.wsb, M.b / 2 - M.tw / 2), aw = Math.min(+q.a || 5, Math.floor(0.7 * ts * 10) / 10);
      const y0 = M.tw / 2, y1 = Math.min(M.tw / 2 + b, M.b / 2); if (!(h > 0 && y1 - y0 > 1)) return;
      for (const xs of [-dd / 2, dd / 2]) for (const sg of [-1, 1]) { plate('STIFFENER', F.box((xs - ts / 2) * U, (xs + ts / 2) * U, sg * y0 * U, sg * y1 * U, t, t + h * U), ts); weld('Web stiffener to column and base plate', aw, 2 * (y1 - y0 + h)); }
    };
    FAM.BP = X => {
      if (!(X.c && X.c.type === 'T1068')) return bp68(X);
      if (!(X.q && +X.q.t1068 === 1)) return bp68(Object.assign({}, X, { q: Object.assign({}, X.q, { awith: '', gorder: '' }) }));   // saved before v70: v69's plate
      const st2 = tap68(X.A.st); const A2 = st2 ? Object.assign({}, X.A, { st: st2 }) : X.A; let q2 = X.q;
      if (!(X.q.pb === '' || X.q.pb === undefined || X.q.pb === null) && +X.q.pb > 0) { const g = bpGrid70(X.q, stMF(A2.st), X.U); if (g) { const ys = Math.max(...g.pts.map(p => p[1] / X.U)); q2 = Object.assign({}, X.q, { bey: +X.q.pb / 2 - ys }); } }
      const X2 = Object.assign({}, X, { A: A2, q: q2 }); const r = bp68(X2); stiff68(X2); return r;
    };
  }
