  // == T101 == (main session, docs/steel/PARITY.md "T101 · End plate (101)"; one video GhD-Ba6Mr2s + Tekla's help page conn_101_help as the
  // second reference, as the two-video method allows when no second video exists)
  // Tekla's End plate (101) dialog (conn_101_help, 2025): Picture (1 gap, default 2; 2 the end plate edge distance to the secondary part
  // flange), End plate (thickness and height; edge type; adapt to the secondary part slope), Notch, Bolts (1 / 2 horizontal reference
  // Left / Middle / Right and position, 3 edge distance, 4 number, 5 spacing, 6 / 7 vertical reference Top / Middle / Below and position;
  // staggering; basic properties; slotted holes; bolt assembly; length increase), General, Design, Analysis. v69 showed End plate 144's
  // layout (stiffeners, haunch, holes, angle box, fitting / front / seat plates) for it.
  // Picture 2 left blank (Tekla's default; video GhD-Ba6Mr2s 00:54-02:20 leaves the Picture tab as it is): the end plate's upper / lower
  // edge is the uppermost / lowest bolt plus the vertical edge distance 3 (the video: 3 bolts at 90, edge 60, reference Middle -> one
  // PL10 300 high, width 2 x 30 + 90 = 150 = the PL10*150 of the property pane at 01:23). The bolts are measured from the secondary part
  // (Tekla: "From the upper edge of the secondary part to the uppermost bolt"). Only components saved after v70 (stored 't101: 1') take this;
  // older models keep v69's plate (10 mm inside the flanges).
  Object.assign(CONN.T101.def, { t101: 1, ext: '', extb: '', refV: 'Top', posV: '', refH: 'Middle', posH: 0, eph: '', epb: '' });
  {
    const ep101 = FAM.EP, blank = v => v === '' || v === undefined || v === null;
    FAM.EP = X => {
      const q0 = X.c && X.c.q; if (!(X.c && q0 && X.B && !X.B2 && ((X.c.type === 'T101' && +q0.t101 === 1) || (X.c.type === 'T29' && +q0.t29 === 1)))) return ep101(X);   // T29 too (web/v70/t29.js)
      const q = X.q, U = X.U, bT = blank(q.ext), bB = blank(q.extb); if (!bT && !bB) return ep101(X);
      const holes = []; let pend = null, F = null, y0 = 0, y1 = 0; const e = (+q.e || 0) * U;
      const J = stJoint(X.A, X.B), Bp = J.B, { u, O } = ep70Face(J);   // skewed beams: the plate on the face (owner 2026-11-28)
      let FY = Bp.eh.clone().addScaledVector(u, -Bp.eh.dot(u)); if (FY.length() < 1e-6) FY = J.Y.clone().addScaledVector(u, -J.Y.dot(u)); FY.normalize(); F = stFrame3(O, u, FY);
      const ext = man => { const m = man.getMesh(), v = m.vertProperties, np = m.numProp, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < v.length; i += np) { const p = new THREE.Vector3(v[i], v[i + 1], v[i + 2]).sub(F.O); const c = [p.dot(F.X), p.dot(F.Y), p.dot(F.Z)];
          for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], c[a]); hi[a] = Math.max(hi[a], c[a]); } } return [lo, hi]; };
      const resize = man => { const [lo, hi] = ext(man); let s = F.box(lo[0], hi[0], bB ? y0 : lo[1], bT ? y1 : hi[1], lo[2], hi[2]); for (const hc of holes) s = s.subtract(hc); return s; };
      // the bolts are measured from the secondary part; on a coped beam from the plate's limits clear of the main part's flanges and web
      // rounding (max(10, r + 1), as T142), so they keep their edge distance there
      let eT = 0, eB = 0; if (J.cope) { const xu = J.X.dot(u) || 1, onFace = p => { const s = p.clone().sub(O).dot(u) / xu; return p.clone().addScaledVector(J.X, -s); };
        const ys = []; for (const sy of [-1, 1]) for (const sz of [-1, 1]) ys.push(onFace(O.clone().addScaledVector(Bp.eh, sy * Bp.h / 2 * U).addScaledVector(Bp.es, sz * Bp.b / 2 * U)).sub(O).dot(FY));
        const yT = Math.max(...ys), yB = Math.min(...ys), k = Math.max(0.2, Math.abs(J.Y.dot(FY))), cg = Math.max(10, (J.M.r || 0) + 1) * U;
        eT = Math.min(0, ((J.yTop - cg) / k - yT) / U); eB = Math.min(0, (yB - (J.yBot + cg) / k) / U); }
      const X2 = Object.assign({}, X, { q: Object.assign({}, q, { ext: bT ? eT : q.ext, extb: bB ? eB : q.extb }),
        cut: (id, m) => { if (id === X.A.id && m) holes.push(m); return X.cut(id, m); },
        plate: (name, man, t, prof) => { if (name === 'END PLATE' && !pend) { pend = [name, man, t, prof]; return; }   // sized once the bolts are known
          if (name === 'SHIM' && man) man = resize(man); return X.plate(name, man, t, prof); },
        bolts: (BB, n, L) => { if (pend) { const ys = BB.pts.map(p => V3(p).sub(F.O).dot(F.Y)); y1 = Math.max(...ys) + e; y0 = Math.min(...ys) - e;
            if (J.cope) { const k = Math.max(0.2, Math.abs(J.Y.dot(FY))), cg = Math.max(10, (J.M.r || 0) + 1) * U; y1 = Math.min(y1, (J.yTop - cg) / k); y0 = Math.max(y0, (J.yBot + cg) / k); }   // coped: clear of the main part's flanges and web rounding (as T142)
            X.plate(pend[0], resize(pend[1]), pend[2], pend[3]); pend = null; } return X.bolts(BB, n, L); } });
      const r = ep101(X2); if (pend) X.plate(pend[0], pend[1], pend[2], pend[3]); return r;
    };
  }
  Object.assign(ST_LBL, { t101: 'End plate (101) as Tekla' });
  Object.defineProperty(TKD, 'T101', { configurable: true, enumerable: true, get() {   // built from End plate 144's live tabs when the dialog opens
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const off = l => l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }));
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const pitchList = (bt.dims || []).find(d => d.k === 'pitches') || {};
    return { help: 'conn_101_help', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('gap', '1', { at: [18, 95], dv: 2, tip: 'Gap between the main part and the end plate' }),
        TKF('ext', '2', { at: [53, 17], tip: 'End plate edge distance to the secondary part flange, top (blank = the uppermost bolt + the edge distance 3)', ph: 'auto' }),
        TKF('extb', '2', { at: [53, 79], tip: 'End plate edge distance to the secondary part flange, bottom (blank = the lowest bolt + the edge distance 3)', ph: 'auto' })] },
      { name: 'End plate', parts: [['End plate', 'END PLATE', { t: 'tp', h: 'eph' }]],
        groups: [['End plate', off(['End plate edge type', 'Adapt to secondary part slope'])]] },
      { name: 'Notch', groups: [['Notch', off(['BCSA notch definition', '1 · Vertical notch dimension', '2 · Horizontal notch dimension', 'Notch shape', 'Notching side'])]] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('posV', '7', { at: [8, 18], tip: 'Dimension for vertical bolt group position, from the reference 6 (Top: the upper edge of the secondary part to the uppermost bolt; blank = the edge distance 3)', ph: 'auto' }),
        TKF('pitches', '5', Object.assign({ type: 'list', at: [8, 34], tip: 'Bolt spacing, vertical (one value per space, e.g. 90 90)' }, { get: pitchList.get, set: pitchList.set })),
        TKF('rows', '4', { at: [8, 50], tip: 'Number of bolts, vertical (0 = auto)' }),
        TKF('e', '3', { at: [8, 82], tip: 'Bolt edge distance, vertical (bolt centre to the plate\'s upper and lower edges)' }),
        TKF('cols', '4', { at: [30, 95], tip: 'Number of bolts, horizontal', type: 'sel', opts: [tkOpt(2, '2'), tkOpt(4, '4')] }),
        TKF('posH', '2', { at: [50, 95], dv: 0, tip: 'Dimension for horizontal bolt group position, from the reference 1' }),
        Object.assign({}, (bt.dims || []).find(d => d.k === 'gauge') || TKF('gauge', '5', {}), { lbl: '5', at: [64, 95] }),
        TKF('side', '3', { at: [83, 95], tip: 'Bolt edge distance, horizontal (bolt centre to the plate\'s side edges)' })],
        groups: [['Bolt group', [TKF('refH', '1 · Horizontal measurement', { type: 'sel', dv: 'Middle', opts: [tkOpt('Left', 'Left', 'left'), tkOpt('Middle', 'Middle', 'hmid'), tkOpt('Right', 'Right', 'right')] }),
          TKF('refV', '6 · Vertical measurement', { type: 'sel', dv: 'Top', opts: [tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] }),
          TKF('bdel', 'Bolts to delete', { type: 'list', ph: 'e.g. 2 5' })]],
          ['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('General'), tab('Design'), { name: 'Analysis', groups: [['Analysis', off(['Analysis'])]] }, tab('Welds')].filter(Boolean) };
  } });
