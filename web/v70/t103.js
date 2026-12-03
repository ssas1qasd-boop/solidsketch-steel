  // == T103 == Shear plate (103) (main session, docs/steel/PARITY.md "T103"; one video HOsDhP9gHtg, help conn_103_help_shear_plate not
  // reachable from here: "one video, no help page", as T34; owner 2026-12-03). v69 built 103 as the generic ST tab (height from the bolts
  // and their edge distance). Tekla's 103 (video, Apify HD frames 12:55-14:07): the plate between the secondary's flanges less the
  // clearances set on the Picture tab (20 / 20 in the video), the bolt group's vertical position (Middle 0, 3 at 60) independent of the
  // plate, and the first bolt measured from the main part's centre line (Bolts tab 170.5, then 2 at 60, edge 40 to the plate end).
  // The v70 FAM.ST chain ('v70 T103') takes ct / cb / bxc; blank keeps v69. Only components saved after v70 ('t103: 1').
  Object.assign(CONN.T103.def, { t103: 1, fc: '', ct: '', cb: '', bxc: '', refV: '', posV: '', eh: '', tb: '' });
  Object.assign(ST_LBL, { t103: 'Shear plate (103) as Tekla', ct: 'Plate clearance to the secondary top flange', cb: 'Plate clearance to the secondary bottom flange', bxc: 'First bolt from the main part centre line', fc: 'Secondary flange cut past the main part flange tips' });
  { const T = { help: 'conn_103_help_shear_plate', tabs: TKD.T146.tabs.map(t => Object.assign({}, t, { dims: (t.dims || []).slice(), groups: (t.groups || []).map(g => [g[0], g[1].slice()]) })) };
    const pic = T.tabs.find(t => t.name === 'Picture'); if (pic) pic.groups = [...(pic.groups || []), ['Plate clearances', [TKF('ct', '3 · To the top flange', { ph: 'from the bolts' }), TKF('cb', '5 · To the bottom flange', { ph: 'from the bolts' })]], ['Secondary flange cut', [TKF('fc', '4 · Past the main part flange tips', { ph: '20 (only when the flanges clash)' })]]];
    const bt = T.tabs.find(t => t.name === 'Bolts'); if (bt) bt.groups = [...(bt.groups || []), ['Horizontal position', [TKF('bxc', 'First bolt from the main part centre line', { ph: 'gap + edge distance' })]]];
    TKD.T103 = T; }
