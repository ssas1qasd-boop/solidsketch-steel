  // == T1047 == (main session, docs/steel/PARITY.md "T1047 · U.S. Base plate (1047)"; two videos, inch)
  // v69 had T1047 as the BP family's generic base plate with 4 anchor bolts. Tekla's U.S. Base plate (1047) (video 1 hFtiwdb3eVs, Detailio,
  // frames 3:47 5:58 8:43 12:15; video 2 evPQnGWCmUc): Parts plate t x b x h; Bolts tab grid (counts, spacings, edges: the plate = the grid
  // + 2 x edge); Anchor rods tab: ROD (hooked, length, projection above the plate, hook b), heavy hex nut and washer on the plate, a
  // levelling nut and washer under it, grout 'Above with slope' under the plate. Built on the v70 1042 / 1004 path (C01 / C16: anchor rods
  // as parts, grout, Tekla's Bolts tab grid) with the new levelling nut ('alev'). New components get Tekla's defaults ('t1047: 1'); a
  // component saved before v70 (no 't1047') keeps v69's anchor bolts.
  Object.assign(CONN.T1047.def, { t1047: 1, bnx: 2, bpx: 304.8, bny: 2, bpy: 304.8, bex: 50.8, bey: 50.8, bdel: '', awith: 'rods', aL: 539.75, aup: 50.8, ahr: '', ahw: 76.2,
    ahdir: 'x', anut: 1, awash: 1, alev: 1, nutL: '', washT: '', gorder: 'tekla', castd: '', gslope: 'slope', gt: 38.1, gm: 30, cast: 0 });
  Object.assign(ST_LBL, { t1047: 'U.S. Base plate (1047) as Tekla (anchor rods as parts, levelling nut, the Bolts tab grid)', alev: 'Levelling nut and washer under the base plate' });
  {
    const src = TKD.T1042 && TKD.T1042.tabs, clone = t => Object.assign({}, t, t.groups ? { groups: t.groups.map(g => [g[0], g[1].slice()]) } : {});
    if (src) {
      const tabs = src.map(clone), at = tabs.find(t => t.name === 'Anchor rods');
      if (at) { const g = (at.groups || []).find(x => x[0] === 'Anchor rod (Tekla)'); if (g) g[1].push(TKF('alev', 'Levelling nut and washer', { type: 'sel', dv: 1, opts: [tkOpt(0, 'Not created', 'off'), tkOpt(1, 'Created (under the base plate)', 'on')] })); }
      TKD.T1047 = { help: 'detail_1047_help', tabs };
    }
  }
  {
    const bp47 = FAM.BP;   // a T1047 saved before v70 (no 't1047'): v69's anchor bolts (the v70 path runs only with awith 'rods' / gorder 'tekla')
    FAM.BP = X => X.c && X.c.type === 'T1047' && !(X.q && +X.q.t1047 === 1) ? bp47(Object.assign({}, X, { q: Object.assign({}, X.q, { awith: '', gorder: '' }) })) : bp47(X);
  }
