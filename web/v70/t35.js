  // == T35 == (main session, docs/steel/PARITY.md "T35 · Shear Pl Simple (35)"; help conn_35_help)
  // v69 had T35 as the generic ST shear tab (the same code as 146). Tekla's 35 (videos 4fnkuZZYnjs, Tritio Darma, Tekla 2021, and
  // 0sJWxzgqeiA, Keyack Technology Solutions: "use Shear Pl Simple (35) instead of Shear plate simple (146) for skewed shear tabs"): a tab
  // welded to the main part, bolted through the secondary's web; on a secondary skewed in plan the tab reaches back to the main part's web
  // and ends on its face, the secondary is cut parallel to the web at the gap, and the bolt group's distance from the main part is measured
  // along the secondary (Bolts tab, video 2: 4" = 2 13/16" x 2 13/16" at 45 deg). The geometry is in the v70 FAM.ST chain
  // (web/v70_tekla_parity.js, marked 'v70 T35'; only for components saved after v70: 't35: 1'; 'bx' blank = v69's gap + edge distance).
  // Not built: the top / bottom web extension plates (Parts tab), slotted holes as slots (Bolts tab hole type), the Design / Analysis tabs.
  Object.assign(CONN.T35.def, { t35: 1, bx: '', refV: '', posV: '', eh: '', tb: '' });
  Object.assign(ST_LBL, { t35: 'Shear Pl Simple (35) as Tekla (skewed: the tab ends on the web, the secondary cut parallel to it)', bx: 'Bolt group distance from the main part (along the secondary)' });
  {
    const src = TKD.T146.tabs, tab = n => src.find(t => t.name === n), cp = t => Object.assign({}, t, { dims: (t.dims || []).slice(), groups: (t.groups || []).map(g => [g[0], g[1].slice()]) });
    const parts = Object.assign(cp(tab('Plates')), { name: 'Parts', parts: [['Shear Plate', 'SHEAR TAB', { t: 't', b: 'tb' }]] });
    parts.groups = [...parts.groups.filter(g => !/washer/i.test(g[0])), ...tkOff('Not built', ['Top Web Ext', 'Btm Web Ext']).groups];
    const bolts = cp(tab('Bolts')); bolts.dims.push(TKF('bx', '6', { at: [20, 92], tip: 'Horizontal distance of the bolt group from the main part, measured along the secondary (blank = the gap + the edge distance)', dv: '' }));
    const copes = Object.assign(cp(tab('Notch')), { name: 'Copes' });
    TKD.T35 = { help: 'conn_35_help', tabs: [cp(tab('Picture')), parts, tkOff('Parameters', ['Parameters']), cp(tab('General')), Object.assign(cp(tab('Welds')), { name: 'Weld prep' }), copes, bolts, tkOff('Design', ['Design', 'Analysis'])] };
  }
