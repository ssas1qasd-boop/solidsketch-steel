  // == T102 == (main session, docs/steel/PARITY.md "T102 · Eaves haunch (102)"; video wBX6BCwW9bo (Mohamed Magdi, Tekla 2026, mm))
  // v69 built T102 as the v34 eaves knee with CONN.knee's fixed defaults whatever the dialog said (as 40 before v70).
  // Tekla's Eaves haunch (102) is the same joint as Haunch (40): the end plate on the column flange 100 above the rafter and 100 under the
  // haunch (Picture), the haunch under the rafter from vertical / horizontal haunch plates or a haunch profile, the compression stiffener in
  // the column at the haunch flange (Parts: End plate 20, Comp stiffener 15, Morris 0, Rib 0, Cap plate 10), bolt groups on the rafter
  // (Vertic/rafter) and on the haunch (Vertic/haunch), M16. It runs on T40's v70 generator (web/v70/t40.js gen40, app FamT40) with T102's
  // dialog and defaults; the plated haunch (hvt / hht) is the one addition there. Not built: Morris and rib stiffeners, slotted holes,
  // the Analysis tab. Only for components saved after v70 ('t102: 1'); v69's knee otherwise.
  Object.assign(CONN.T102.def, { t102: 1, bolt: 16, grade: '8.8', a: 6, ept: 20, epb: '', ext1: 100, ext2: 100, ast: 0, cst: 15, dst: 0, bst: 0, cpt: 10, chb: 0, chc: 0,
    hprof: '', hvt: '', hht: '', hL2: '', hH2: '', nu: 3, su: '90', du: '', nl: 2, sl: '90', dl: '', bg: 100 });
  Object.assign(ST_LBL, { t102: 'Eaves haunch (102) as Tekla (end plate 100 above / under, plated haunch, compression stiffener, bolt groups on the rafter and the haunch)',
    hvt: 'Vert haunch plate', hht: 'Horiz haunch plate' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T102 = { help: 'conn_102_help', tabs: [
      { name: 'Picture', pic: 'apex', dims: [
        TKF('ext1', 'Top', { at: [20, 18], dv: 100, tip: 'End plate above the rafter top (at the column face)' }),
        TKF('ext2', 'Bottom', { at: [20, 82], dv: 100, tip: 'End plate under the haunch' }),
        TKF('epb', 'Width', { at: [50, 95], ph: 'auto', tip: 'End plate width (blank: the rafter flange + 20)' })] },
      { name: 'Parts', parts: [['End plate', 'END PLATE', { t: 'ept', b: 'epb' }], ['Comp stiffener', 'STIFFENER', { t: 'cst' }], ['Cap plate', 'CAP PLATE', { t: 'cpt' }],
        ['Vert haunch pl', 'HAUNCH WEB', { t: 'hvt' }], ['Horiz haunch pl', 'HAUNCH FLANGE', { t: 'hht' }]],
        groups: [['Haunch', [TKF('hprof', 'Haunch Profile', { type: 'text', ph: 'plates', tip: 'Profile the haunch is cut from (blank: the haunch plates; both blank: the rafter profile)' })]],
          offG('Not built', ['Morris stiffener', 'Rib stiffeners'])] },
      { name: 'Parameters', groups: [['Haunch', [TKF('hL2', 'Length', { ph: 'span / 20', tip: 'Haunch length, horizontal from the end plate' }), TKF('hH2', 'Depth', { ph: 'rafter h', tip: 'Haunch depth under the rafter at the end plate (plumb)' })]],
        ['Stiffeners', [TKF('ast', 'Top stiffener', { dv: 0, tip: 'A stiffener in the column at the rafter top flange (0: none, as the video)' }), TKF('bst', 'Beam stiffener', { dv: 0, tip: 'A stiffener pair in the rafter at the haunch tip' })]]] },
      tab('General'),
      { name: 'Vertic/rafter', pic: 'bolts', dims: [
        TKF('nu', 'Rows', { at: [20, 25], dv: 3, tip: 'Bolt rows on the rafter' }), TKF('su', 'Spacing', { type: 'list', at: [40, 25], ph: '90', tip: 'Row spacing, one value per space; n*s repeats s n times' }),
        TKF('du', 'Top', { at: [20, 10], ph: 'auto', tip: 'Plate top to the first row (blank: the top extension + rafter flange + 50)' }),
        TKF('bg', 'Gauge', { at: [60, 95], dv: 100, tip: 'Bolt gauge, Middle (limited to the column flange less 50)' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Vertic/haunch', pic: 'bolts', dims: [
        TKF('nl', 'Rows', { at: [20, 75], dv: 2, tip: 'Bolt rows on the haunch' }), TKF('sl', 'Spacing', { type: 'list', at: [40, 75], ph: '90', tip: 'Row spacing (upward)' }),
        TKF('dl', 'Below', { at: [20, 90], ph: 'auto', tip: 'Plate bottom to the first row (blank: the bottom extension + haunch flange + 50)' })] },
      tab('Design')].filter(Boolean) };
  }
  {
    const ha102 = FAM.HA;
    FAM.HA = X => { if (X.c && X.c.type === 'T102' && X.c.q && +X.c.q.t102 === 1 && X.B && window.v70Gen40) { const r = window.v70Gen40(X); if (r !== null) return r === true ? undefined : r; } return ha102(X); };
  }
