  // == T147 == Welded to top flange (147) (main session, docs/steel/PARITY.md "T147"; help conn_147_help; video KYdjYuRgjAs, Tawatchai Pinpiti)
  // Tekla's 147 "connects two beams with a single shear tab or double shear tabs welded to the main beam web and the TOP FLANGE, bolted to the
  // secondary beam web" (help pictures: the tab up to the top flange's underside, its web corner chamfered past the root radius; partial
  // depth: the bolts and their edge distance below). v69 had the ST tab with 'top' stopping r + 1 under the flange, no chamfer, the cut 15.
  // The v70 FAM.ST chain (marked 'v70 T147') takes the tab up to the flange and chamfers it (c147, blank = the root radius + 5); Picture 1
  // (gap) defaults to Tekla's 20. Only for components saved after v70 ('t147: 1').
  Object.assign(CONN.T147.def, { t147: 1, gap: 20, c147: '', refV: '', posV: '', eh: '', tb: '' });
  Object.assign(ST_LBL, { t147: 'Welded to top flange (147) as Tekla (the tab welded to the top flange)', c147: 'Shear tab chamfer at the web / top flange corner' });
  { const T = { help: 'conn_147_help', tabs: TKD.T146.tabs.map(t => Object.assign({}, t, { dims: (t.dims || []).slice(), groups: (t.groups || []).map(g => [g[0], g[1].slice()]) })) };
    const pl = T.tabs.find(t => t.name === 'Plates'); if (pl) pl.groups = [...(pl.groups || []), ['Shear tab chamfer', [TKF('c147', 'Chamfer at the web / top flange corner', { ph: 'root radius + 5' })]]];
    TKD.T147 = T; }
