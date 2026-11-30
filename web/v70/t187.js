  // == T187 == Column with stiffeners S (187) (main session, docs/steel/PARITY.md "T187"; help conn_187_help; video Ve2g3MATVwE, GEAR Channel)
  // Tekla's 187 "connects a column to a beam with a SHAPED shear tab, welded to the main part web and stiffeners": Tekla's 186 (v70 C20:
  // Stiffener creation, the four stiffeners Top / Bottom NS / FS, the strip) with v69's shaped tab, its corner notch now Plates tab 'sn'
  // (video: 20 x 20; v69 15). Only for components saved after v70 ('scr' set: the T187 default 'auto'); older models keep v69's tab.
  Object.assign(CONN.T187.def, JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(CONN.T186.def).filter(([k]) => !(k in { t: 1, gap: 1, e: 1, rows: 1, pitch: 1, cols: 1, pitchH: 1, bolt: 1, grade: 1, a: 1, side: 1, shaped: 1 }))))), { scr: 'auto', sn: 15 });
  Object.assign(ST_LBL, { sn: 'Shaped shear tab corner notch' });
  { const T = { help: 'conn_187_help', tabs: TKD.T186.tabs.map(t => Object.assign({}, t, { dims: (t.dims || []).slice(), groups: (t.groups || []).map(g => [g[0], g[1].slice()]) })) };
    const pl = T.tabs.find(t => t.name === 'Plates'); if (pl) pl.groups = [...(pl.groups || []), ['Shaped shear tab', [TKF('sn', 'Corner notch (width = height)', { ph: '15' })]]];
    TKD.T187 = T; }
