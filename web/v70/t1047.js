  // == T1047 == (main session, docs/steel/PARITY.md "T1047 · U.S. Base plate (1047)"; two videos, inch)
  // v69 had T1047 as the BP family's generic base plate with 4 anchor bolts. Tekla's U.S. Base plate (1047) (video 1 hFtiwdb3eVs, Detailio,
  // frames 3:47 5:58 8:43 12:15; video 2 evPQnGWCmUc): Parts plate t x b x h; Bolts tab grid (counts, spacings, edges: the plate = the grid
  // + 2 x edge); Anchor rods tab: ROD (hooked, length, projection above the plate, hook b), heavy hex nut and washer on the plate, a
  // levelling nut and washer under it, grout 'Above with slope' under the plate. Built on the v70 1042 / 1004 path (C01 / C16: anchor rods
  // as parts, grout, Tekla's Bolts tab grid) with the new levelling nut ('alev'). New components get Tekla's defaults ('t1047: 1'); a
  // component saved before v70 (no 't1047') keeps v69's anchor bolts.
  Object.assign(CONN.T1047.def, { t1047: 1, bnx: 2, bpx: 304.8, bny: 2, bpy: 304.8, bex: 50.8, bey: 50.8, bdel: '', awith: 'rods', aL: 539.75, aup: 50.8, ahr: '', ahw: 76.2,
    ahdir: 'x', anut: 1, awash: 1, alev: 1, nutL: '', washT: '', gorder: 'tekla', castd: '', gslope: 'slope', gt: 38.1, gm: 30, cast: 0,
    spos: '', st3: 10, sb3: 100, sh3: 100 });
  Object.assign(ST_LBL, { t1047: 'U.S. Base plate (1047) as Tekla (anchor rods as parts, levelling nut, the Bolts tab grid)', alev: 'Levelling nut and washer under the base plate', spos: 'Stiffener positions (1-8; 3 6 7 8 built)',
    st3: 'Stiffeners 3,6,7,8 thickness', sb3: 'Stiffeners 3,6,7,8 width (out from the column)', sh3: 'Stiffeners 3,6,7,8 height' });
  {
    const src = TKD.T1042 && TKD.T1042.tabs, clone = t => Object.assign({}, t, t.groups ? { groups: t.groups.map(g => [g[0], g[1].slice()]) } : {});
    if (src) {
      const tabs = src.map(clone), at = tabs.find(t => t.name === 'Anchor rods');
      if (at) { const g = (at.groups || []).find(x => x[0] === 'Anchor rod (Tekla)'); if (g) g[1].push(TKF('alev', 'Levelling nut and washer', { type: 'sel', dv: 1, opts: [tkOpt(0, 'Not created', 'off'), tkOpt(1, 'Created (under the base plate)', 'on')] })); }
      const pt = tabs.find(t => t.name === 'Parts'); if (pt) pt.parts = (pt.parts || []).concat([['Stiffeners 3,6,7,8', 'STIFFENER', { t: 'st3', b: 'sb3', h: 'sh3' }]]);
      const si = tabs.findIndex(t => t.name === 'Stiffeners'), stab = { name: 'Stiffeners', pic: 'base', dims: [TKF('spos', 'Stiffener Positions (1-8)', { type: 'list', at: [20, 20], ph: 'e.g. 3 6 7 8', tip: '3 / 6: on the column web line outside the flanges; 7 / 8: between the flanges, each side of the web (1, 2, 4, 5 are not built)' })] };
      if (si >= 0) tabs[si] = stab; else { const ai = tabs.findIndex(t => t.name === 'Anchor rods'); tabs.splice(ai >= 0 ? ai : tabs.length, 0, stab); }
      TKD.T1047 = { help: 'detail_1047_help', tabs };
    }
  }
  {
    const bp47 = FAM.BP;   // a T1047 saved before v70 (no 't1047'): v69's anchor bolts (the v70 path runs only with awith 'rods' / gorder 'tekla')
    // Tekla 1047 Stiffeners tab (video 2 evPQnGWCmUc 5:05 / 6:05: positions 3 6 7 8, 5 x 100 x 100): 3 / 6 on the column web line outside
    // the flanges (3 on -X, 6 on +X, b out from the flange face); 7 / 8 between the flanges on each side of the web, square to it (7 on -Y,
    // 8 on +Y, b out from the web face, never past the flange tips); all h high on the base plate. 1, 2, 4, 5 are not built (recorded).
    const stiff47 = X => {
      const { U, q, A, plate, weld } = X; const M = stMF(A.st); if (Math.abs(M.a.z) < 0.8 || M.p.kind !== 'I') return;
      const pos = String(q.spos === undefined || q.spos === null ? '' : q.spos).split(/[\s,]+/).filter(Boolean).map(Number); if (!pos.length) return;
      const low = M.c1.z <= M.c2.z ? M.c1 : M.c2, n = new THREE.Vector3(0, 0, 1), Xd = M.eh.clone().addScaledVector(n, -M.eh.dot(n)).normalize(), Yd = new THREE.Vector3().crossVectors(n, Xd);
      const F = stFrame3(low.clone(), Xd, Yd), t = (+q.t || 0) * U, ts = tkNum(q.st3, 10) * U, b = tkNum(q.sb3, 100) * U, h = tkNum(q.sh3, 100) * U, aw = Math.min(+q.a || 5, Math.floor(0.7 * ts / U * 10) / 10);
      if (!(ts > 0 && b > 0 && h > 0)) return;
      for (const p of pos) {
        if (p === 3 || p === 6) { const sg = p === 3 ? -1 : 1, x0 = sg * M.h / 2 * U, x1 = sg * (M.h / 2 * U + b);
          plate('STIFFENER', F.box(Math.min(x0, x1), Math.max(x0, x1), -ts / 2, ts / 2, t, t + h), ts / U); weld('Stiffener to column and base plate', aw, 2 * (b + h) / U); }
        if (p === 7 || p === 8) { const sg = p === 7 ? -1 : 1, y0 = sg * M.tw / 2 * U, y1 = sg * Math.min(M.tw / 2 * U + b, M.b / 2 * U);
          if (Math.abs(y1 - y0) > 1 * U) { plate('STIFFENER', F.box(-ts / 2, ts / 2, Math.min(y0, y1), Math.max(y0, y1), t, t + h), ts / U); weld('Stiffener to column and base plate', aw, 2 * (Math.abs(y1 - y0) + h) / U); } }
      }
    };
    FAM.BP = X => { if (X.c && X.c.type === 'T1047' && !(X.q && +X.q.t1047 === 1)) return bp47(Object.assign({}, X, { q: Object.assign({}, X.q, { awith: '', gorder: '' }) }));
      const r = bp47(X); if (X.c && X.c.type === 'T1047' && X.q.awith === 'rods') stiff47(X); return r; };
  }
