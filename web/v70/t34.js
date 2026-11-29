  // == T34 == (main session, docs/steel/PARITY.md "T34 · Two side end plate (34)"; one video: 837yJ6xiNrQ, Builder's Code MM, Tekla 2020)
  // The catalog's T34 is "Two side end plate" (End plates, EP; picks main + secondary + secondary). Tekla 2023+ reuses the number 34 for
  // "Shear plate (34)" (our T34s; conn_34_help 2023 / 2025): no help page exists for this component, so it rests on video 1 alone (owner
  // 2026-11-29: "one video, no help page (component renamed in Tekla 2023+)"); what the video does not show keeps v69's T34 (End plate
  // family defaults), cross-checked with T142 (Tekla's other two-sided end plate).
  // Video 1's final 3D (4:30): the near end plate carries the NUTS with the thread standing out: ONE bolt group from end plate 1 through the
  // main part's web to end plate 2 (as T142; v69 made two bolt groups at the same holes). Dialog (Tekla 2020): Picture, Parts, Parameters,
  // General, Bolts, Copes 2, Copes 3, Design, Analysis.
  //   Picture (frame 1:31, dimension lines read from the picture), per side: the outer top field = the uppermost bolt's distance from the
  //   secondary's top (video 50 / 50); the inner top field = the end plate's upper edge distance from that bolt (video 40, then 45); the
  //   bottom field = the lower edge distance from the lowest bolt; the gap field under each plate; the field under the main part = the bolt
  //   group's horizontal offset from the main part's centre. Blank = v69 (plate edges 10 inside the secondary's top / bottom, Picture 'ext'
  //   / 'extb' -10; bolts the edge distance 35 below the plate top).
  //   Bolts: bolt group 1 = the vertical number / spacing and the horizontal spacing / edge distance (video: 2 at 65, horizontal 50,
  //   5/8" A325N); bolt group 2 blank = group 1 (the video leaves it blank); the bolts are one group, so group 2 and the outer top field of the
  //   second side are listed, not used. Only components saved after v70 ('t34: 1'); older models keep v69's two bolt groups.
  Object.assign(CONN.T34, { tekla: 'Two Side Endplate (34)' });
  Object.assign(CONN.T34.def, { t34: 1, bgrp: 'one', srt: 0, gap: 2, gap2: 2, tp: 10, tp2: '', shim: 0, shim2: 0, epb: '', eph: '', epb2: '', eph2: '',
    ext: -10, extb: -10, ext2: '', extb2: '', posV: '', posV2: '', etop: '', ebot: '', etop2: '', ebot2: '', refV: 'Top', refH: 'Middle', posH: 0,
    rows: 0, pitch: 70, pitches: '', e: 35, cols: 2, gauge: 90, side: 30, hpc: 'none', hpc2: 'none', blrule: 'tekla' });
  Object.assign(ST_LBL, { t34: 'Two Side Endplate (34) as Tekla (one bolt group)', etop: 'End plate upper edge from the uppermost bolt', ebot: 'End plate lower edge from the lowest bolt',
    etop2: 'End plate 2 upper edge from the uppermost bolt', ebot2: 'End plate 2 lower edge from the lowest bolt', posV2: 'Uppermost bolt from the top of secondary 2 (not used: one bolt group)' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n), t142 = TKD.T142 ? TKD.T142.tabs : [], tab142 = n => t142.find(t => t.name === n);
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const notch = tab('Notch');
    const cope = n => notch ? Object.assign({}, notch, { name: n }) : { name: n, groups: [offG('Copes', ['Cope type', 'Cope depth', 'Cope length', 'Cope radius'])] };
    TKD.T34 = { help: '', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('posV', '1', { at: [88, 17], ph: 'auto', tip: 'Uppermost bolt distance from the top of the first secondary beam (2) (blank = the edge distance below the end plate top)' }),
        TKF('etop', '2', { at: [72, 17], ph: 'auto', tip: 'End plate upper edge distance from the uppermost bolt, first secondary (blank = the plate 10 below the beam top, as v69)' }),
        TKF('ebot', '3', { at: [72, 79], ph: 'auto', tip: 'End plate lower edge distance from the lowest bolt, first secondary (blank = the plate 10 above the beam bottom, as v69)' }),
        TKF('gap', '4', { at: [62, 95], tip: 'Gap between the end plate and the main part, first secondary' }),
        TKF('posV2', '1', { at: [10, 17], ph: 'auto', off: 'Not used: one bolt group through both end plates (its position follows the first secondary)', tip: 'Uppermost bolt distance from the top of the second secondary beam (3)' }),
        TKF('etop2', '2', { at: [26, 17], ph: 'auto', tip: 'End plate upper edge distance from the uppermost bolt, second secondary (blank = as the first)' }),
        TKF('ebot2', '3', { at: [26, 79], ph: 'auto', tip: 'End plate lower edge distance from the lowest bolt, second secondary (blank = as the first)' }),
        TKF('gap2', '4', { at: [36, 95], tip: 'Gap between the end plate and the main part, second secondary' }),
        TKF('posH', '5', { at: [49, 99], dv: 0, tip: 'Horizontal offset of the bolt group from the main part centre' })] },
      { name: 'Parts', parts: [['End plate', 'END PLATE', { t: 'tp', b: 'epb', h: 'eph' }], ['End plate 2', 'END PLATE', { t: 'tp2', b: 'epb2', h: 'eph2' }], ['Fitting plate', 'SHIM', { t: 'shim' }], ['Fitting plate 2', 'SHIM', { t: 'shim2' }]] },
      { name: 'Parameters', groups: [offG('Parameters', ['Shim plate position', 'Safety connection', 'Erection clearance'])] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('pitches', '5', { type: 'list', at: [8, 34], tip: 'Bolt spacing, vertical, bolt group 1 (one value per space; blank = the spacing below)', ph: 'e.g. 65' }),
        TKF('rows', '4', { at: [8, 50], tip: 'Number of bolts, vertical, bolt group 1 (0 = auto)' }),
        TKF('pitch', '5', { at: [8, 66], tip: 'Bolt spacing, vertical (one value for all spaces)' }),
        TKF('e', '3', { at: [8, 82], tip: 'Bolt edge distance, vertical (used where the Picture tab\'s edge fields are blank)' }),
        TKF('cols', '4', { at: [30, 95], tip: 'Number of bolts, horizontal', type: 'sel', opts: [tkOpt(2, '2'), tkOpt(4, '4')] }),
        TKF('gauge', '5', { at: [64, 95], tip: 'Bolt spacing, horizontal (blank = the plate width b less 2 x the edge distance 3)' }),
        TKF('side', '3', { at: [83, 95], tip: 'Bolt edge distance, horizontal (bolt centre to the plate\'s side edges)' })],
        groups: [offG('Bolt group 2', ['Number of bolts, vertical (2)', 'Bolt spacing, vertical (2)', 'Bolt spacing, horizontal (2)', 'Edge distances (2)']),
          ['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      cope('Copes 2'), cope('Copes 3'), tab('Design'), { name: 'Analysis', groups: [offG('Analysis', ['Use UDL', '% of UDL', 'Connection code'])] }].filter(Boolean) };
  }
  {
    const ep34 = FAM.EP, blank = v => v === '' || v === undefined || v === null || !isFinite(+v);
    // the T34 dialog in T142's terms (gen142, web/v70/t142.js): a given inner edge field replaces v69's plate edge (ext / extb) and sets
    // that side's edge distance; the outer field is the Top-referenced bolt position (posV)
    const q142 = q => Object.assign({}, q, { bgrp: 'one', refV: 'Top',
      ext: blank(q.etop) ? q.ext : '', e: blank(q.etop) ? q.e : +q.etop, extb: blank(q.ebot) ? q.extb : '', eb: blank(q.ebot) ? '' : +q.ebot,
      e2: blank(q.etop2) ? '' : +q.etop2, eb2: blank(q.ebot2) ? '' : +q.ebot2, hpc: 'none', hpc2: 'none' });
    FAM.EP = X => X.c && X.c.type === 'T34' && X.c.q && +X.c.q.t34 === 1 && X.B && X.B2 && typeof V70_GEN142 === 'function'
      ? V70_GEN142(Object.assign({}, X, { q: q142(X.q) })) : ep34(X);
  }
