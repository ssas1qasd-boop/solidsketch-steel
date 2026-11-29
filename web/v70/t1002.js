  // == T1002 == (main session, docs/steel/PARITY.md "T1002 · End plate detail (1002)"; video YHynbqogKD4 (Tritio Darma), help detail_1002_help)
  // v69 had T1002 as the SD family's end plate 10 beyond the member on every side, 15 thick, outside the member's end. Tekla's 1002 (help,
  // 2025): "End plate at a beam end"; Picture: the plate's distances from the upper / lower / left / right edges, positive = inside (smaller),
  // defaults 10 / 10 / 0 / 0, 3 on every side for rectangular / round tubes; Parts: the thickness, blank = 1.5 x the web thickness to a plate
  // size (the video's UC254*254*73, web 8.6, gives 12: the plate list is taken down, as the video's drawing; the help says "rounded up"); the
  // member is shortened by the plate thickness (video drawing 04:00: the 5000 column is 4988 long with the 12 plate). Only for components
  // saved after v70 ('t1002: 1'); older models keep v69's plate.
  Object.assign(CONN.T1002.def, { t1002: 1, ept: '', epb: '', eph: '', dT: '', dB: '', dL: '', dR: '' });
  Object.assign(ST_LBL, { t1002: 'End plate detail (1002) as Tekla (inside the member\'s outline, member shortened)', ept: 'End plate thickness (blank = 1.5 x web thickness)',
    epb: 'End plate width', eph: 'End plate height', dT: 'Distance from the upper edge (positive = inside)', dB: 'Distance from the lower edge', dL: 'Distance from the left edge', dR: 'Distance from the right edge' });
  {
    TKD.T1002 = { help: 'detail_1002_help', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('dT', '1', { at: [10, 20], ph: '10', tip: 'End plate distance from the upper edge (positive values decrease the plate; 3 for tubes)' }),
        TKF('dB', '2', { at: [10, 80], ph: '10', tip: 'End plate distance from the lower edge' }),
        TKF('dL', '3', { at: [30, 95], ph: '0', tip: 'End plate distance from the left edge' }), TKF('dR', '4', { at: [60, 95], ph: '0', tip: 'End plate distance from the right edge' })] },
      { name: 'Parts', parts: [['End plate', 'END PLATE', { t: 'ept', b: 'epb', h: 'eph' }]] },
      TKD.T144.tabs.find(t => t.name === 'General'), { name: 'Analysis', groups: [['Analysis', [TKF('_ud', 'Use UDL', { off: 'Not used by this component in SolidSketch' })]]] }].filter(Boolean) };
  }
  {
    const sd1002 = FAM.SD, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const PLATES = [3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 100];
    const gen1002 = X => {
      const { U, q, A, cut, plate, weld } = X;
      const M = stMF(A.st); const L = M.c2.distanceTo(M.c1); const pt = X.c.pt ? V3(X.c.pt) : M.c1.clone().lerp(M.c2, 0.5); const FA = stFaceAt(A.st, pt); const al = Math.min(L, Math.max(0, FA.along * U));
      const N = new THREE.Vector3().crossVectors(M.eh, M.es).normalize(), atEnd = al < L / 2 ? 0 : 1, endP = atEnd ? M.c2 : M.c1, out = atEnd ? M.a.clone() : M.a.clone().negate();
      const tube = ['R', 'O', 'P'].includes(M.p && M.p.kind), d0 = tube ? 3 : 10, s0 = tube ? 3 : 0;
      const dT = num(q.dT, d0) * U, dB = num(q.dB, d0) * U, dL = num(q.dL, s0) * U, dR = num(q.dR, s0) * U;
      const t1 = 1.5 * (M.tw || 10), tp = num(q.ept, PLATES.filter(v => v <= t1 + 1e-6).pop() || PLATES[0]) * U;
      const H = num(q.eph, 0) * U, B = num(q.epb, 0) * U;
      const y0 = H > 0 ? -H / 2 : -M.h / 2 * U + dB, y1 = H > 0 ? H / 2 : M.h / 2 * U - dT, z0 = B > 0 ? -B / 2 : -M.b / 2 * U + dL, z1 = B > 0 ? B / 2 : M.b / 2 * U - dR;
      const F = stFrame3(endP, M.eh, M.es), sgn = out.dot(N) >= 0 ? 1 : -1;   // F's z (eh x es) along +/- the member axis; the plate inside the end
      const pl = tube && M.p.kind !== 'R' ? C.placeInFrame(C.extrudeRegions([{ outer: Array.from({ length: 32 }, (_, i) => [(M.h / 2 * U - dT) * Math.cos(i * Math.PI / 16), (M.h / 2 * U - dT) * Math.sin(i * Math.PI / 16)]), holes: [] }], tp)[0],
        { origin: endP.clone().addScaledVector(out, -tp).toArray(), u: M.eh.toArray(), v: M.es.toArray(), n: out.toArray() }) : F.box(y0, y1, z0, z1, sgn > 0 ? -tp : 0, sgn > 0 ? 0 : tp);
      plate('END PLATE', pl, tp / U);
      cut(A.id, stBox3(endP, M.eh, M.es, -M.h * U, M.h * U, -M.b * U, M.b * U, sgn > 0 ? -tp : -50000 * U, sgn > 0 ? 50000 * U : tp));   // shortened by the plate
      weld('Plate to part', q.a, (M.p.P || 1) * 1000);
      return X.out;
    };
    FAM.SD = X => X.c && X.c.type === 'T1002' && X.c.q && +X.c.q.t1002 === 1 && !X.B ? gen1002(X) : sd1002(X);
  }
