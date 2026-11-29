  // == Tcap == (main session, docs/steel/PARITY.md "Tcap · Cap plate detail"; videos PCsGOmzmrhU (Structural Arena), HRcZrDHWn8E (Gani sk), help conn_help_cap_plate_detail)
  // v69 had Tcap as the SD family's cap plate 15 beyond the member on every side, at least 15 thick. Tekla's Cap plate detail (help, 2025):
  // rectangular (default) or circular; blank plate size = the profile height / width plus 2 x the vertical / horizontal edge distance
  // (defaults 10 / 0), a given size centred plus the offsets; thickness blank = 1.5 x the web thickness; a round plate (pipes) = the profile
  // diameter plus 2 x its edge distance (default 0). The plate sits on the member end (video 1 06:30: on top of the I column). Corner chamfers
  // not built. Only for components saved after v70 ('tcap: 1'); older models keep v69's plate.
  Object.assign(CONN.Tcap.def, { tcap: 1, cpt: '', cpb: '', cph: '', shape: 'auto', eh: '', ev: '', oh: 0, ov: 0, ec: '' });
  Object.assign(ST_LBL, { tcap: 'Cap plate detail as Tekla (edge distances, 1.5 x web)', cpt: 'Cap plate thickness (blank = 1.5 x web thickness)', cpb: 'Cap plate width', cph: 'Cap plate height',
    shape: 'Cap plate shape', eh: '3 · Horizontal edge distance (blank 0)', ev: '5 · Vertical edge distance (blank 10)', oh: '4 · Horizontal offset', ov: '6 · Vertical offset', ec: 'Round plate edge distance (blank 0)' });
  TKD.Tcap = { help: 'conn_help_cap_plate_detail', tabs: [
    { name: 'Picture', pic: 'ep', dims: [TKF('eh', '3', { at: [20, 90], ph: '0', tip: 'Horizontal edge distance of the cap plate (used when the width is empty)' }),
      TKF('oh', '4', { at: [45, 90], tip: 'Horizontal offset (used when the width has a value)' }), TKF('ev', '5', { at: [8, 40], ph: '10', tip: 'Vertical edge distance (used when the height is empty)' }),
      TKF('ov', '6', { at: [8, 60], tip: 'Vertical offset (used when the height has a value)' }), TKF('ec', '1', { at: [80, 20], ph: '0', tip: 'Circular cap plate edge distance' })],
      groups: [['Shape', [TKF('shape', 'Cap plate shape', { type: 'sel', opts: [tkOpt('auto', 'Rectangular (circular on pipes)'), tkOpt('rect', 'Rectangular'), tkOpt('circ', 'Circular')] })]]] },
    { name: 'Parts', parts: [['Cap plate', 'CAP PLATE', { t: 'cpt', b: 'cpb', h: 'cph' }]] },
    tkWeldsTab(), TKD.T144.tabs.find(t => t.name === 'General')].filter(Boolean) };
  {
    const sdCap = FAM.SD, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const genCap = X => {
      const { U, q, A, plate, weld } = X;
      const M = stMF(A.st); const L = M.c2.distanceTo(M.c1); const pt = X.c.pt ? V3(X.c.pt) : M.c1.clone().lerp(M.c2, 0.5); const FA = stFaceAt(A.st, pt); const al = Math.min(L, Math.max(0, FA.along * U));
      const N = new THREE.Vector3().crossVectors(M.eh, M.es).normalize(), atEnd = al < L / 2 ? 0 : 1, endP = atEnd ? M.c2 : M.c1, out = atEnd ? M.a.clone() : M.a.clone().negate();
      const tp = num(q.cpt, Math.round(1.5 * (M.tw || 10) * 10) / 10) * U, sgn = out.dot(N) >= 0 ? 1 : -1, F = stFrame3(endP, M.eh, M.es);
      const circ = q.shape === 'circ' || (q.shape !== 'rect' && M.p && M.p.kind === 'O');
      let pl;
      if (circ) { const R = M.h / 2 * U + num(q.ec, 0) * U;
        pl = C.placeInFrame(C.extrudeRegions([{ outer: Array.from({ length: 32 }, (_, i) => [R * Math.cos(i * Math.PI / 16), R * Math.sin(i * Math.PI / 16)]), holes: [] }], tp)[0], { origin: endP.toArray(), u: M.eh.toArray(), v: M.es.toArray(), n: out.toArray() }); }
      else { const H = num(q.cph, 0) * U, B = num(q.cpb, 0) * U, ev = num(q.ev, 10) * U, eh = num(q.eh, 0) * U, ov = num(q.ov, 0) * U, oh = num(q.oh, 0) * U;
        const y0 = H > 0 ? -H / 2 + ov : -M.h / 2 * U - ev, y1 = H > 0 ? H / 2 + ov : M.h / 2 * U + ev, z0 = B > 0 ? -B / 2 + oh : -M.b / 2 * U - eh, z1 = B > 0 ? B / 2 + oh : M.b / 2 * U + eh;
        pl = F.box(y0, y1, z0, z1, sgn > 0 ? 0 : -tp, sgn > 0 ? tp : 0); }
      plate('CAP PLATE', pl, tp / U); weld('Plate to part', q.a, (M.p.P || 1) * 1000);
      return X.out;
    };
    FAM.SD = X => X.c && X.c.type === 'Tcap' && X.c.q && +X.c.q.tcap === 1 && !X.B ? genCap(X) : sdCap(X);
  }
