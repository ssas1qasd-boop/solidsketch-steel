  // == T106 == (main session, docs/steel/PARITY.md "T106 · Apex haunch (106)"; video DowBas-ihFs (Mohamed Magdi, Tekla 2026, mm))
  // v69 built T106 as the v34 apex (CONN.apex's fixed defaults, plate centred, haunch square to the rafter); v70 C03 added the v54 Tekla apex
  // (R12's apex at 0.1 mm) when a plate height is set. Tekla's Apex haunch (106) (video: Parts End plate 20, Haunch Profile IPE300; Bolts
  // M20 6914 tolerance 2 Site, first row 70 from the plate top, 5 rows at 100, two across): end plates on the apex plane, the plate from
  // above the rafter top to under the haunch, haunches cut from a profile (or haunch web / flange plates), horizontal length from the apex
  // and plumb depth at the plate. New components ('t106: 1') map the dialog onto C03's Tekla apex: the haunch profile gives the haunch web /
  // flange sizes, the first row + count at spacing give the rows, a blank plate height is the edge above (90)  + the rafter + the haunch + the
  // edge below. A plate height or a row list typed in (R12) is used as it is. Not built: Holes / Analysis tabs, slotted holes.
  Object.assign(CONN.T106.def, { t106: 1, kind: 'apex', tp: 20, ph: '', top: 90, bot: 20, len: 900, depth: 250, hrule: 'tekla', hprof: '', du: 70, nr: 4, sp: '100', rowsAt: '' });
  Object.assign(ST_LBL, { t106: 'Apex haunch (106) as Tekla (plate from above the rafter to under the haunch, haunch profile, bolt rows from the plate top)',
    du: 'First bolt row from the plate top', nr: 'Bolt rows', sp: 'Bolt row spacing', hprof: 'Haunch Profile' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n), old = TKD.T106.tabs, otab = n => old.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T106 = { help: 'conn_106_help', tabs: [
      { name: 'Picture', pic: 'apex', dims: [
        TKF('top', 'Top', { at: [50, 8], dv: 90, tip: 'End plate above the rafter top at the apex (90: the first row 20 above the rafter, as R12\'s Tekla apex)' }),
        TKF('ph', 'Height', { at: [15, 50], ph: 'auto', tip: 'End plate height (blank: from the top edge to the bottom edge under the haunch)' }),
        TKF('bot', 'Bottom', { at: [85, 78], dv: 20, tip: 'End plate under the haunch (with a blank height)' }),
        TKF('len', 'Haunch length', { at: [35, 92], dv: 900, tip: 'Haunch length, horizontal from the apex' })] },
      { name: 'Parts', parts: [['End Plate', 'END PLATE', { t: 'tp', b: 'pw', h: 'ph' }], ['Haunch web', 'APEX HAUNCH WEB', { t: 'hw' }], ['Haunch flange', 'APEX HAUNCH FLANGE', { t: 'hf', b: 'hb' }], ['End plate stiffener', 'APEX STIFFENER', { t: 'att', b: 'asl' }]],
        groups: [['Haunch', [TKF('hprof', 'Haunch Profile', { type: 'text', ph: 'plates', tip: 'Profile the haunch is cut from (its web and flange; blank: the haunch web / flange plates)' })]]] },
      { name: 'Parameters', groups: [['Haunch', [TKF('depth', 'Depth', { dv: 250, tip: 'Haunch depth under the rafter, plumb at the end plate' }),
        TKF('hrule', 'Haunch dimensions', { type: 'sel', dv: 'tekla', opts: [tkOpt('tekla', 'Tekla: length horizontal from the apex, depth plumb at the end plate'), tkOpt('', 'v69: length along the rafter, depth square to it')] })]]]
        .concat((otab('Stiffeners') || { groups: [] }).groups) },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('du', 'Top', { at: [20, 12], dv: 70, tip: 'Plate top to the first bolt row' }),
        TKF('nr', 'Rows', { at: [70, 45], dv: 4, tip: 'Bolt rows (the count box)' }), TKF('sp', 'Spacing', { type: 'list', at: [85, 45], ph: '100', tip: 'Row spacing (the spacing box); one value per space, n*s repeats s n times' }),
        TKF('gauge', 'Gauge', { at: [50, 95], dv: 100, tip: 'Bolt gauge across' }),
        TKF('rowsAt', 'Rows at', { at: [20, 70], ph: 'from the boxes', tip: 'Bolt rows from the plate top as a list (e.g. 50 120 260 330); overrides the boxes' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Holes', groups: [offG('Not built', ['Holes'])] },
      tab('Design'), otab('Welds')].filter(Boolean) };
  }
  {
    const ha106 = FAM.HA, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const map106 = X => {
      const q = Object.assign({}, X.q, { kind: 'apex' }), as = X.A.st, bs = X.B.st;
      let best = null; for (const a of [as.p1, as.p2]) for (const b of [bs.p1, bs.p2]) { const d = V3(a).distanceTo(V3(b)); if (!best || d < best.d) best = { d, a, b }; }
      const apex = best.a, far = apex === as.p1 ? as.p2 : as.p1, run = Math.hypot(apex[0] - far[0], apex[1] - far[1]) || 1, tanp = (apex[2] - far[2]) / run, cs = Math.cos(Math.atan(tanp));
      const rp = stProf(as.prof) || {}, hp = blank(q.hprof) ? null : stProf(String(q.hprof).trim());
      if (hp) Object.assign(q, { hw: hp.tw, hf: hp.tf, hb: hp.b });
      if (blank(q.rowsAt) || !String(q.rowsAt).trim()) { const n = Math.max(1, num(q.nr, 4) | 0), ra = [num(q.du, 70)]; for (const s of list(q.sp, n, 100)) ra.push(ra[ra.length - 1] + s); q.rowsAt = ra.map(v => +v.toFixed(3)).join(' '); }
      if (!(num(q.ph, 0) > 0)) { const top = num(q.top, 90), tp = num(q.tp, 20), L = num(q.len, 0), D = L > 0 ? (q.hrule === 'tekla' ? num(q.depth, 0) : num(q.depth, 0) / cs) : 0;
        q.top = top; q.ph = Math.round((top + tp * tanp + (rp.h || 400) / cs + D + num(q.bot, 20)) * 10) / 10; }
      return q;
    };
    FAM.HA = X => { if (X.c && X.c.type === 'T106' && X.c.q && +X.c.q.t106 === 1 && X.A && X.B && X.A.st && X.B.st) return ha106(Object.assign({}, X, { q: map106(X) })); return ha106(X); };
  }
