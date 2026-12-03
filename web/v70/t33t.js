  // == T33t == (main session, docs/steel/PARITY.md "T33t · Tab plate (33)"; video l-pXMyTGMOc (MJQ Machinery, Tekla 2021), help conn_33_help)
  // v69 built T33t through FAM.SP kind 'tab'. Tekla's Tab plate (33) (help: "connects two beam ends with an end plate that is welded to the
  // main part web and bolted to the secondary part web. Beam webs are in the same plane"; objects: end plate, bolts, welds): Picture 1 the
  // width of the plate on the main part (default: equal to the part on the secondary part, symmetric), 2 the clearance between the parts (10,
  // split equally), 3 the plate edge distance from the secondary part's upper / lower edge (the plate height; the width comes from the bolt
  // group's horizontal edge distance); Parts: plate thickness (default half the bolt diameter); Parameters: plate on the Right side of the
  // secondary part (default), Middle (both sides) or Left; Bolts tab: vertical rows / spacing / edges from Top / Middle / Below of the
  // secondary part, horizontal: the first bolt from the main part's end, the count / spacing, the edge distance at the plate end.
  // Video 1: ISMB250 beams, PL12 x 120 (main side 100), M16 tolerance 2, 2 rows at 70 with edges 25 / 25 (Middle), 2 columns at 60, the first
  // 45 from the main part's end, edge 35. New components only ('t33t: 1'); older T33ts keep v69's plates. Not built: staggering, slotted holes,
  // the Analysis tab.
  Object.assign(CONN.T33t.def, { t33t: 1, a: '', bolt: 20, tp: '', gap: 10, w1: '', ext: '', extb: '', side: 'Right',
    rows: 2, pitches: '70', e: '', eb: '', refV: 'Middle', posV: 0, cols: 1, pitchH: '60', posH: '', eh: 40 });
  Object.assign(ST_LBL, { t33t: 'Tab plate (33) as Tekla (plate welded to the main web, bolted to the secondary web, Bolts tab)', w1: 'Plate width on the main part',
    eb: 'Bolt edge distance (lower)', side: 'End plate position' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T33t = { help: 'conn_33_help', tabs: [
      { name: 'Picture', pic: 'ep', dims: [
        TKF('w1', '1', { at: [25, 50], ph: 'as the secondary side', tip: 'Width of the part of the end plate that is connected to the main part (blank: equal to the part on the secondary part)' }),
        TKF('gap', '2', { at: [50, 90], dv: 10, tip: 'Clearance between the main part and the secondary part (split equally between the two beams)' }),
        TKF('ext', '3', { at: [75, 12], ph: 'tf + r + 5', tip: 'End plate edge distance from the secondary part upper edge (blank: the bolt edge distance, else clear of the flange)' }),
        TKF('extb', '3', { at: [75, 88], ph: 'tf + r + 5', tip: 'End plate edge distance from the secondary part lower edge' })] },
      { name: 'Parts', parts: [['Plate', 'END PLATE', { t: 'tp' }]] },
      { name: 'Parameters', groups: [['End plate position', [TKF('side', 'End plate position', { type: 'sel', dv: 'Right',
        opts: [tkOpt('Right', 'Right side of the secondary part'), tkOpt('Middle', 'Middle, plates on both sides of the secondary part'), tkOpt('Left', 'Left side of the secondary part')] })]]] },
      T4.find(t => t.name === 'General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('posV', '1', { at: [8, 45], dv: 0, tip: 'Dimension for vertical bolt group position (from the reference 2)' }),
        TKF('e', '3', { at: [85, 15], ph: 'blank', tip: 'Bolt edge distance, upper (blank: the plate from the Picture tab)' }),
        TKF('rows', '4', { at: [80, 45], dv: 2, tip: 'Number of bolts (vertical)' }), TKF('pitches', '5', { type: 'list', at: [92, 45], ph: '70', tip: 'Bolt spacing (vertical, one value per space)' }),
        TKF('eb', '3', { at: [85, 80], ph: 'as upper', tip: 'Bolt edge distance, lower' }),
        TKF('posH', '1', { at: [45, 92], ph: 'gap + edge', tip: 'Horizontal: the first bolt from the main part end' }),
        TKF('eh', '3', { at: [70, 92], dv: 40, tip: 'Bolt edge distance at the plate end (horizontal)' }),
        TKF('cols', '4', { at: [45, 98], dv: 1, tip: 'Number of bolts (horizontal)' }), TKF('pitchH', '5', { type: 'list', at: [70, 98], ph: '60', tip: 'Bolt spacing (horizontal, one value per space)' })],
        groups: [['Bolt group', [TKF('refV', '2 · Vertical measurement', { type: 'sel', dv: 'Middle', opts: [tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] })]],
          ['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Staggering of bolts'])] },
      T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp33 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen33 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const yB = best.b.clone().sub(O).dot(Yd), hB = MB.h / 2 * U, bolt = num(q.bolt, 20), tp = num(q.tp, bolt / 2) * U, g = num(q.gap, 10) * U;
      // the clearance, split equally between the two beams
      cut(A.id, F.box(-g / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); cut(B.id, F.box(-BIG, g / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
      // the bolt group on the secondary web: vertical from Top / Middle / Below, horizontal from the main part end
      const nr = Math.max(1, num(q.rows, 2) | 0), ps = list(q.pitches, nr, 70), sp = ps.reduce((s, p) => s + p, 0) * U, pv = num(q.posV, 0) * U;
      const top = q.refV === 'Top' ? yB + hB - pv : q.refV === 'Below' ? yB - hB + pv + sp : yB + sp / 2 + pv;
      const ys = [top]; for (const p of ps) ys.push(ys[ys.length - 1] - p * U);
      const nc = Math.max(1, num(q.cols, 1) | 0), hs = list(q.pitchH, nc, 60), eh = num(q.eh, 40) * U, x1 = -g / 2 + num(q.posH, (g / U) + eh / U) * U;
      const xs = [x1]; for (const p of hs) xs.push(xs[xs.length - 1] + p * U);
      // the plate: the secondary side to the last bolt + the edge distance; the main side as wide (or the Picture 1 width)
      const xE = xs[xs.length - 1] + eh, w1 = num(q.w1, (xE + g / 2) / U) * U, xS = -g / 2 - w1;
      const fl = ((MB.tf || 0) + (MB.r || 0) + 5) * U, eu = num(q.ext, NaN), el = num(q.extb, num(q.ext, NaN)), bu = num(q.e, NaN), bd = num(q.eb, num(q.e, NaN));
      const y1 = isFinite(eu) ? yB + hB - eu * U : isFinite(bu) ? ys[0] + bu * U : yB + hB - fl;
      const y0 = isFinite(el) ? yB - hB + el * U : isFinite(bd) ? ys[ys.length - 1] - bd * U : yB - hB + fl;
      const tw = Math.max(MA.tw, MB.tw) * U, sides = q.side === 'Middle' ? [1, -1] : q.side === 'Left' ? [-1] : [1];
      const pls = sides.map(s => s > 0 ? F.box(xS, xE, y0, y1, tw / 2, tw / 2 + tp) : F.box(xS, xE, y0, y1, -tw / 2 - tp, -tw / 2));
      const zO = sides.includes(1) ? tw / 2 + tp : -tw / 2 - tp;
      const bl = []; for (const y of ys) for (const x of xs) bl.push(F.P(x, y, zO + Math.sign(zO) * 0.1 * U));
      const grip = sides.length * tp + tw + 2 * U, BB = stBolts(bl, F.Z.clone().multiplyScalar(-Math.sign(zO)).toArray(), bolt, grip, U);
      for (const hc of BB.holes) { for (let i = 0; i < pls.length; i++) pls[i] = pls[i].subtract(hc); cut(B.id, hc); }
      const a = num(q.a, Math.min(6, Math.floor(0.7 * tp / U)));
      for (const p of pls) { plate('END PLATE', p, tp / U); weld('End plate to main part web', a, 2 * w1 / U + (y1 - y0) / U); }
      bolts(BB, bl.length, grip / U + 2 * bolt);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T33t' && X.c.q && +X.c.q.t33t === 1 && X.A && X.B && X.A.st && X.B.st) return gen33(X); return sp33(X); };
  }
