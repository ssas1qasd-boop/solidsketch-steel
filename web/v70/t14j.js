  // == T14j == (main session, docs/steel/PARITY.md "T14j · Joining plates (14)"; video QHVImAx8X1k (Tritio Darma, Tekla 2021), help conn_14_help_joining_plates)
  // v69 built T14j through FAM.SP kind 'endplates': two end plates the section plus 10 / 2 bolt diameters, rows by tkRows spread between the
  // flanges, gauge min(90, b - 40). Tekla's Joining plates (14) (help: "connects two beam ends using an end plate welded to both beams. End
  // plates are connected with bolts. Stiffeners and ear plates can also be created"; objects: end plates, shim plates, ear plates, stiffeners,
  // bolts, welds): Picture 1 / 3 the main part's end plate upper / lower edge from the main part's upper / lower edge (blank: the secondary
  // side's), 2 / 4 the secondary's (default 10; negative: inside the flange), 7 the stiffener edge inclination (25); Parts: Sec / Prim end
  // plate t / b / h (blank b: the beam's width; blank h: from the edges), Fitting plate 1 / 2 / 3 thickness and count (between the end plates,
  // around the bolt group), Stiffeners t / b (where an end plate reaches past a flange); Bolts tab as 144: vertical rows / spacing / edge from
  // Top / Middle / Below of the secondary part, horizontal columns / spacing from Left / Middle / Right, one bolt group through both plates.
  // Video 1: end plates 8 x 200 x 220, the upper edge 50 under the secondary's top, M12 3 rows at 50 x 2 at 150, Middle / Middle. New
  // components only ('t14j: 1'); older T14js keep v69's plates. Not built: ear plates (the help gives no position), finger shim plates (holes
  // only), galvanizing holes (Holes tab), the gap-size end fit, bolt staggering, slotted holes, the Analysis tab.
  Object.assign(CONN.T14j.def, { t14j: 1, a: '', bolt: 20, tp: 20, epb: '', eph: '', tpm: '', epbm: '', ephm: '', ext: 10, extb: 10, extm: '', extbm: '',
    ft1: '', nf1: 1, ft2: '', nf2: 1, ft3: '', nf3: 1, sev: '', tst: '', bst: 100, sinc: 25,
    rows: '', pitches: '70', e: 40, refV: 'Middle', posV: 0, cols: 2, pitchH: '', eh: 40, refH: 'Middle', posH: 0 });
  Object.assign(ST_LBL, { t14j: 'Joining plates (14) as Tekla (end plates by edge distances, fitting plates, stiffeners, Bolts tab)', epb: 'End plate width (b)', eph: 'End plate height (h)',
    tpm: 'Main part end plate thickness', epbm: 'Main part end plate width', ephm: 'Main part end plate height', extm: 'Main part end plate upper edge', extbm: 'Main part end plate lower edge',
    ft1: 'Fitting plate 1 thickness', nf1: 'Number of fitting plates 1', ft2: 'Fitting plate 2 thickness', nf2: 'Number of fitting plates 2', ft3: 'Fitting plate 3 thickness', nf3: 'Number of fitting plates 3',
    sev: 'Fitting plate bolt edge distance', tst: 'Stiffener thickness', bst: 'Stiffener width', sinc: 'Stiffener edge inclination', refH: 'Horizontal measurement', posH: 'Horizontal position' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T14j = { help: 'conn_14_help_joining_plates', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('extm', '1', { at: [30, 12], ph: 'as 2', tip: 'End plate edge distance from the main part upper edge (blank: the secondary side value)' }),
        TKF('ext', '2', { at: [70, 12], dv: 10, tip: 'End plate edge distance from the secondary part upper edge (negative: under it)' }),
        TKF('extbm', '3', { at: [30, 88], ph: 'as 4', tip: 'End plate edge distance from the main part lower edge (blank: the secondary side value)' }),
        TKF('extb', '4', { at: [70, 88], dv: 10, tip: 'End plate edge distance from the secondary part lower edge (negative: above it)' }),
        TKF('sev', '6', { at: [50, 70], ph: '1.5 x bolt', tip: 'Fitting plate vertical bolt edge distance' }),
        TKF('sinc', '7', { at: [85, 20], dv: 25, tip: 'Stiffener edge inclination (0: rectangular; the stiffener width: triangular)' })] },
      { name: 'Parts', parts: [['Sec end plate', 'END PLATE', { t: 'tp', b: 'epb', h: 'eph' }], ['Prim end plate', 'END PLATE', { t: 'tpm', b: 'epbm', h: 'ephm' }],
        ['Fitting Plate 1', 'FITTING PLATE', { t: 'ft1' }], ['Fitting Plate 2', 'FITTING PLATE', { t: 'ft2' }], ['Fitting Plate 3', 'FITTING PLATE', { t: 'ft3' }], ['Stiffeners', 'STIFFENER', { t: 'tst', b: 'bst' }]],
        groups: [['Fitting plates', [TKF('nf1', 'Number of fitting pl. 1', { dv: 1 }), TKF('nf2', 'Number of fitting pl. 2', { dv: 1 }), TKF('nf3', 'Number of fitting pl. 3', { dv: 1 })]],
          offG('Not built', ['Ear plates', 'Finger shim plates', 'Place plates centered'])] },
      { name: 'Parameters', groups: [offG('Not built', ['Ear bolts', 'Ear plate creation', 'Gap size'])] },
      T4.find(t => t.name === 'General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('posH', '1', { at: [40, 92], dv: 0, tip: 'Dimension for horizontal bolt group position (from the reference 2)' }),
        TKF('eh', '3', { at: [85, 92], dv: 40, tip: 'Bolt edge distance (horizontal)' }),
        TKF('cols', '4', { at: [60, 80], dv: 2, tip: 'Number of bolts (horizontal)' }), TKF('pitchH', '5', { type: 'list', at: [75, 80], ph: 'min(90, b - 40)', tip: 'Bolt spacing (horizontal, one value per space)' }),
        TKF('posV', '6', { at: [8, 18], dv: 0, tip: 'Dimension for vertical bolt group position (from the reference 7)' }),
        TKF('rows', '4', { at: [70, 45], ph: 'auto', tip: 'Number of bolts (vertical; blank: by the beam depth)' }), TKF('pitches', '5', { type: 'list', at: [85, 45], ph: '70', tip: 'Bolt spacing (vertical, one value per space)' }),
        TKF('e', '3', { at: [70, 15], dv: 40, tip: 'Bolt edge distance (vertical: the plate edge when the Picture edge is blank)' })],
        groups: [['Bolt group', [TKF('refH', '2 · Horizontal measurement', { type: 'sel', dv: 'Middle', opts: [tkOpt('Left', 'Left'), tkOpt('Middle', 'Middle'), tkOpt('Right', 'Right')] }),
          TKF('refV', '7 · Vertical measurement', { type: 'sel', dv: 'Middle', opts: [tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] })]],
          ['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Staggering of bolts'])] },
      { name: 'Holes', groups: [offG('Not built', ['Galvanizing holes'])] },
      T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp14 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen14j = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const yA = best.a.clone().sub(O).dot(Yd), yB = best.b.clone().sub(O).dot(Yd), hA = MA.h / 2 * U, hB = MB.h / 2 * U, bolt = num(q.bolt, 20);
      const tpB = num(q.tp, 20) * U, tpA = num(q.tpm, num(q.tp, 20)) * U;
      // fitting plates between the end plates (types 1-3, each its count)
      const fits = []; for (const k of [1, 2, 3]) { const t = num(q['ft' + k], 0); if (t > 0) for (let i = 0; i < Math.max(1, num(q['nf' + k], 1) | 0); i++) fits.push(t * U); }
      const sh = fits.reduce((s, t) => s + t, 0), x0 = -sh / 2;
      cut(A.id, F.box(x0 - tpA, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); cut(B.id, F.box(-BIG, -x0 + tpB, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
      // the bolt group, measured on the secondary part (Bolts tab)
      const nr = Math.max(1, blank(q.rows) ? tkRows(MB.h) : num(q.rows, 2) | 0), ps = list(q.pitches, nr, 70), sp = ps.reduce((s, p) => s + p, 0) * U, pv = num(q.posV, 0) * U;
      const top = q.refV === 'Top' ? yB + hB - pv : q.refV === 'Below' ? yB - hB + pv + sp : yB + sp / 2 + pv;
      const ys = [top]; for (const p of ps) ys.push(ys[ys.length - 1] - p * U);
      const bB = num(q.epb, MB.b) * U, bA = num(q.epbm, num(q.epb, MA.b)) * U, nc = Math.max(1, num(q.cols, 2) | 0);
      const hs = list(q.pitchH, nc, Math.max(10, Math.min(90, Math.min(bA, bB) / U - 40))), wsp = hs.reduce((s, p) => s + p, 0) * U, ph = num(q.posH, 0) * U;
      const z0 = q.refH === 'Left' ? -MB.b / 2 * U + ph : q.refH === 'Right' ? MB.b / 2 * U - ph - wsp : -wsp / 2 + ph;
      const zs = [z0]; for (const p of hs) zs.push(zs[zs.length - 1] + p * U);
      const e = num(q.e, 40) * U, yTop = ys[0], yBot = ys[ys.length - 1];
      // the end plates: edges from the part's upper / lower edge (main blank: the secondary's), height typed: from the upper edge down
      const ext = (k, km, main) => { const v = main ? num(q[km], num(q[k], NaN)) : num(q[k], NaN); return v; };
      const span = (main) => { const yc = main ? yA : yB, hh = main ? hA : hB, eu = ext('ext', 'extm', main), el = ext('extb', 'extbm', main), h = main ? num(q.ephm, num(q.eph, NaN)) : num(q.eph, NaN);
        let y1 = isFinite(eu) ? yc + hh + eu * U : yTop + e, y0 = isFinite(el) ? yc - hh - el * U : yBot - e;
        if (isFinite(h) && h > 0) { if (isFinite(eu) || !isFinite(el)) y0 = y1 - h * U; else y1 = y0 + h * U; } return [y0, y1]; };
      const [a0, a1] = span(true), [b0, b1] = span(false);
      let epA = F.box(x0 - tpA, x0, a0, a1, -bA / 2, bA / 2), epB = F.box(-x0, -x0 + tpB, b0, b1, -bB / 2, bB / 2);
      const bl = []; for (const y of ys) for (const z of zs) bl.push(F.P(-x0 + tpB + 0.1 * U, y, z));
      const BB = stBolts(bl, Xd.clone().negate().toArray(), bolt, tpA + sh + tpB + 2 * U, U);
      for (const hc of BB.holes) { epA = epA.subtract(hc); epB = epB.subtract(hc); }
      const tMin = Math.min(tpA, tpB, ...fits) / U, a = num(q.a, Math.min(6, Math.floor(0.7 * tMin)));
      plate('END PLATE', epA, tpA / U); plate('END PLATE', epB, tpB / U);
      // the fitting plates: as wide as the narrower end plate, the bolt group plus the edge distance up and down
      const sev = num(q.sev, 1.5 * bolt) * U, wf = Math.min(bA, bB) / 2; let xf = x0;
      for (const t of fits) { let fp = F.box(xf, xf + t, yBot - sev, yTop + sev, -wf, wf); for (const hc of BB.holes) fp = fp.subtract(hc); plate('FITTING PLATE', fp, t / U); xf += t; }
      bolts(BB, bl.length, (tpA + sh + tpB) / U + 2 * bolt);
      weld('End plate to main part', a, 2 * (MA.h + MA.b)); weld('End plate to secondary part', a, 2 * (MB.h + MB.b));
      // stiffeners on the end plates where they reach past a flange, in the web plane (edge inclination: 0 rectangular, the width triangular)
      const ts = num(q.tst, 0) * U; if (ts > 0) { const L = num(q.bst, 100) * U, inc = Math.min(L, Math.max(0, num(q.sinc, 25) * U));
        for (const [s, xo, yc, hh, y0, y1, Mx] of [[-1, x0 - tpA, yA, hA, a0, a1, MA], [1, -x0 + tpB, yB, hB, b0, b1, MB]]) for (const [yF, yP] of [[yc + hh, y1], [yc - hh, y0]]) {
          if (Math.abs(yP - yF) < 1 * U || Math.sign(yP - yF) !== Math.sign(yF - yc)) continue;
          const pts = [[xo, yF], [xo, yP], [xo + s * (L - inc), yP], [xo + s * L, yF]].filter((p, i, arr) => i === 0 || Math.abs(p[0] - arr[i - 1][0]) + Math.abs(p[1] - arr[i - 1][1]) > 1e-6 * U);
          plate('STIFFENER', F.poly(s > 0 ? pts : pts.slice().reverse(), -ts / 2, ts / 2), ts / U); weld('Stiffener to end plate and flange', a, 2 * (L + Math.abs(yP - yF)) / U); } }
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T14j' && X.c.q && +X.c.q.t14j === 1 && X.A && X.B && X.A.st && X.B.st) return gen14j(X); return sp14(X); };
  }
