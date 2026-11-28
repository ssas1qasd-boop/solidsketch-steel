  // == T29 == (main session, docs/steel/PARITY.md "T29 · End plate (29)"; videos -rjRW7J65oA (Mohamed Magdi) and G7ILRDoE0GU (YounghoSsam))
  // Tekla's End plate (29) (conn_29_help, 2025): "connects a beam to a column or two beams to each other using a bolted end plate.
  // Stiffeners, seats and shim plates are optional." Picture 1 / 2: the plate's top / bottom position from the secondary's top / bottom;
  // "If no value is entered, bolts and bolt edge distances define the size of the end plate" (the same rule as T101's blank Picture 2,
  // web/v70/t101.js wraps T29 too); 3: the gap (default 0). Parts: End plate t / b / h; Fitting Plate (shim) t; Stiffeners t / b / h:
  // "stiffeners are created to the column when a beam is connected to the column flange. If you enter one of the dimensions, stiffeners
  // are created" (width = the column flange, height = the column web: T144's column stiffeners, all four from the one row).
  // Bolts: Tekla's vertical reference "Default" centres the bolt group (video 2: 3 bolts at 55 centred, the drawing 60 / 55 / 55 / 60).
  // Video 2 (G7ILRDoE0GU): plate 10 x 120 x 230, 2 x 3 M16, column stiffeners t 10. Only components saved after v70 ('t29: 1').
  Object.assign(CONN.T29.def, { hst1: '', hsb1: '', hsh1: '', hst2: '', hsb2: '', hsh2: '', hp1: '', hp2: '', hp3: '', hp4: '', t29: 1, ext: '', extb: '', gap: 0, refV: 'Default', posV: '', refH: 'Middle', posH: 0, eph: '', epb: '', scr: 'tk29', stt1: '', stb1: '', sth1: '' });
  Object.assign(ST_LBL, { t29: 'End plate (29) as Tekla' });
  {
    const ep29 = FAM.EP, blank = v => v === '' || v === undefined || v === null;
    FAM.EP = X => {
      const q0 = X.c && X.c.q; if (!(X.c && X.c.type === 'T29' && q0 && +q0.t29 === 1)) return ep29(X);
      const q = X.q, t = +q.stt1 > 0 || +q.stb1 > 0 || +q.sth1 > 0;
      const st = t ? { scr: 'both', stt1: blank(q.stt1) ? 20 : q.stt1 } : { scr: '' };   // Tekla: thickness 20 when only b / h is given
      if (t) for (const k of [2, 3, 4]) Object.assign(st, { ['stt' + k]: st.stt1, ['stb' + k]: q.stb1, ['sth' + k]: q.sth1 });
      const r = ep29(Object.assign({}, X, { q: Object.assign({}, q, st, { refV: q.refV === 'Default' || blank(q.refV) ? 'Middle' : q.refV }) }));
      // Upper / Lower horiz stiff (Tekla: "horizontal stiffeners created to the beam"; thickness 20, width = the beam flange, height 300):
      // two plates per level, one each side of the beam web, from the end plate's back face + Parameters 1 / 4 (blank 0) along the beam,
      // Parameters 2 / 3 (blank 0.25 x beam height) below / above the flange's inner face. Made when one of t / b / h is given.
      if (r !== null && X.B) for (const [k, sg, pe, pf] of [[1, 1, 'hp1', 'hp2'], [2, -1, 'hp4', 'hp3']]) {
        const T = q['hst' + k], B0 = q['hsb' + k], H0 = q['hsh' + k]; if (!(+T > 0 || +B0 > 0 || +H0 > 0)) continue;
        const U = X.U, J = stJoint(X.A, X.B), Bp = J.B, { u } = ep70Face(J), xu = J.X.dot(u) || 1;
        const n1 = ((+q.gap || 0) + (+q.shim || 0) + (+q.tp || 0)) * U, x0 = J.xFace + n1 / xu + (blank(q[pe]) ? 0 : +q[pe]) * U, L = (blank(H0) ? 300 : +H0) * U;
        const t = (blank(T) ? 20 : +T) * U, dF = (blank(q[pf]) ? 0.25 * Bp.h : +q[pf]) * U, yIn = sg * (Bp.h / 2 - Bp.tf) * U, y1 = yIn - sg * dF, y0 = y1 - sg * t;
        const w = (blank(B0) ? (Bp.b - Bp.tw) / 2 : +B0) * U;
        for (const sz of [1, -1]) { const z0 = sz * Bp.tw / 2 * U, z1 = z0 + sz * w;
          X.out.parts.push({ name: 'STIFFENER', man: J.box(x0, x0 + L, Math.min(y0, y1), Math.max(y0, y1), Math.min(z0, z1), Math.max(z0, z1)), prof: 'PL' + Math.round(t / U * 10) / 10 }); }
      }
      return r;
    };
  }
  Object.defineProperty(TKD, 'T29', { configurable: true, enumerable: true, get() {   // Tekla's End plate (29) tabs, from End plate 144's live tabs
    const T4 = TKD.T144.tabs, tab = n => T4.find(x => x.name === n), T1 = TKD.T101.tabs, tab1 = n => T1.find(x => x.name === n);
    const off = l => l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }));
    const bolts = Object.assign({}, tab1('Bolts'));
    bolts.groups = bolts.groups.map(g => g[0] !== 'Bolt group' ? g : [g[0], g[1].map(f => f.k !== 'refV' ? f : TKF('refV', '6 · Vertical measurement', { type: 'sel', dv: 'Default', opts: [tkOpt('Default', 'Default', 'mid'), tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] }))]);
    return { help: 'conn_29_help', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('ext', '1', { at: [53, 17], tip: 'End plate top position from the top of the secondary beam (blank = the bolts and their edge distances)', ph: 'auto' }),
        TKF('extb', '2', { at: [53, 79], tip: 'End plate bottom position from the bottom of the secondary beam (blank = the bolts and their edge distances)', ph: 'auto' }),
        TKF('gap', '3', { at: [18, 95], dv: 0, tip: 'Gap between the shim plate (or the end plate) and the main part' })] },
      { name: 'Parts', parts: [['End plate', 'END PLATE', { t: 'tp', b: 'epb', h: 'eph' }], ['Fitting Plate', 'SHIM', { t: 'shim' }], ['Stiffeners', 'STIFFENER', { t: 'stt1', b: 'stb1', h: 'sth1' }], ['Upper horiz stiff', 'STIFFENER', { t: 'hst1', b: 'hsb1', h: 'hsh1' }], ['Lower horiz stiff', 'STIFFENER', { t: 'hst2', b: 'hsb2', h: 'hsh2' }]],
        groups: [['Parts', off(['Seat', 'L seat', 'Number of fitting pl.(DEF=1)', 'Folded Plate'])]] },
      { name: 'Parameters', groups: [['Beam horizontal stiffeners', [TKF('hp1', '1 · Upper stiffener: distance from the beam end', { ph: '0' }), TKF('hp2', '2 · Upper stiffener: distance from the beam flange', { ph: '0.25 h' }),
          TKF('hp3', '3 · Lower stiffener: distance from the beam flange', { ph: '0.25 h' }), TKF('hp4', '4 · Lower stiffener: distance from the beam end', { ph: '0' })]],
        ['Parameters', off(['Material of folded plate', '5 · Distance between the stiffener and the main part flange', '6 / 7 · Distance between the main part stiffener and the beam flange', 'Bent shim plate and seat length'])]] },
      tab('General'), bolts, tab1('Notch'), tab('Holes'), tab('Design'), { name: 'Analysis', groups: [['Analysis', off(['Analysis'])]] }, tab('Welds')].filter(Boolean) };
  } });
