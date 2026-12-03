  // == T6 == (main session, docs/steel/PARITY.md "T6 · Tube splice (6)"; video _nhfBUY5IPw (Structural Arena, mm), help conn_6_help)
  // v69 built T6 through FAM.SP kind 'tube': two end plates back to back, bolted through each other. Tekla's Tube splice (6) (help: "connects
  // two rectangular hollow core sections or round tubes with splice plates. End plates are created at both ends of the connection. Connection
  // plates create cuts into the connected parts"; objects: splice plates, connection plates, end plates, welds, bolts, cuts): each tube ends in
  // an end plate; a connection plate runs through it (the end plate is cut around it) and into a slot in the tube (cut depth, default 150); the
  // two connection plates stop at the joint (distance between them, default 20); splice plates on both faces of the connection plates, 10 clear
  // of the end plates (default), bolted through both connection plates (Bolts tab: the first bolt from the joint, count / spacing along, the
  // end edge distance; count / spacing across, the side edge distance). The plates are as wide as the bolt rows across plus their edges (at least the tube).
  // Video 1 (the target drawing): splice plates 10 thick, 4 across at 100 with 55 edges (410 wide), 2 along at 100 from 60 off the joint with
  // 55 end edges, connection plates 10 apart, 150 into the tubes; 16 M20. New components only ('t6: 1'); older T6s keep v69's end plates.
  // Not built: end plate chamfers, staggered bolts, slotted holes (round holes are cut), the Analysis tab.
  Object.assign(CONN.T6.def, { t6: 1, a: 6, bolt: 20, tp: 20, tsp: 10, tcp: 10, sd: 10, cd: 150, cg: 20, ccut: 'rect', ccr: 20, epc: 'cut', eps: 'auto', epx: 15, epy: 15, epr: 15,
    bx: 50, bnx: 2, bsx: '70', bex: 40, bnz: 2, bsz: '100', bez: 40 });
  Object.assign(ST_LBL, { t6: 'Tube splice (6) as Tekla (end plates, connection plates in the tube slots, splice plates bolted across the joint)',
    tsp: 'Splice plate thickness', tcp: 'Connection plate thickness', sd: 'Splice plate to end plate', cd: 'Connection plate cut depth', cg: 'Distance between the connection plates',
    ccut: 'Connection plate cut', ccr: 'Round cut radius', epc: 'End plate cut', eps: 'End plate shape', epx: 'End plate beyond the tube (horizontal)', epy: 'End plate beyond the tube (vertical)',
    epr: 'Round end plate beyond the tube', bx: 'First bolt from the joint', bnx: 'Bolts along (each side)', bsx: 'Bolt spacing along', bex: 'Bolt end edge distance',
    bnz: 'Bolts across', bsz: 'Bolt spacing across', bez: 'Bolt side edge distance' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T6 = { help: 'conn_6_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [
        TKF('sd', '1', { at: [30, 20], dv: 10, tip: 'Distance between the splice plate and the end plate' }),
        TKF('cd', '2', { at: [15, 60], dv: 150, tip: 'Connection plate cut depth (into the tube)' }),
        TKF('cg', '3', { at: [50, 60], dv: 20, tip: 'Distance between the connection plates' }),
        TKF('ccut', 'Cut creation', { type: 'sel', at: [10, 85], dv: 'rect', opts: [tkOpt('rect', 'Connection plate creates a rectangular cut'), tkOpt('round', 'Connection plate creates a round cut')] }),
        TKF('ccr', 'Radius', { at: [40, 85], dv: 20, tip: 'Radius of the round cut at the end of the slot' }),
        TKF('epc', 'End plate', { type: 'sel', at: [70, 85], dv: 'cut', opts: [tkOpt('cut', 'End plate is cut'), tkOpt('none', 'End plate is not cut (the connection plate stops on it)')] })] },
      { name: 'Parts', parts: [['Splice plate', 'SPLICE PLATE', { t: 'tsp' }], ['Connection plate', 'CONNECTION PLATE', { t: 'tcp' }], ['End plate', 'END PLATE', { t: 'tp' }]] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('bx', '1', { at: [40, 92], dv: 50, tip: 'Horizontal bolt group position: the first bolt from the joint' }),
        TKF('bex', '2', { at: [85, 92], dv: 40, tip: 'Bolt edge distance: the last bolt to the splice plate end' }),
        TKF('bnx', '3', { at: [60, 80], dv: 2, tip: 'Number of bolts along (each side of the joint)' }), TKF('bsx', '4', { type: 'list', at: [75, 80], ph: '70', tip: 'Bolt spacing along (one value per space)' }),
        TKF('bnz', '3', { at: [70, 45], dv: 2, tip: 'Number of bolts across' }), TKF('bsz', '4', { type: 'list', at: [85, 45], ph: '100', tip: 'Bolt spacing across (one value per space)' }),
        TKF('bez', '2', { at: [70, 15], dv: 40, tip: 'Bolt edge distance across (the plates are as wide as the bolts across plus these edges)' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Staggering of bolts'])] },
      // a tab without a picture shows its fields as groups (dims are drawn on the picture only)
      { name: 'End plates', groups: [['End plate', [
        TKF('eps', 'End plate shape', { type: 'sel', dv: 'auto', opts: [tkOpt('auto', 'Square (round on a round tube)'), tkOpt('square', 'Square'), tkOpt('round', 'Round')] }),
        TKF('epx', '1 · Horizontal: end plate edge to the tube', { dv: 15, tip: 'Horizontal dimension from the edge of the end plate to the tube' }),
        TKF('epy', '2 · Vertical: end plate edge to the tube', { dv: 15, tip: 'Vertical dimension from the edge of the end plate to the tube' }),
        TKF('epr', '1 · Round end plate: edge to the tube', { dv: 15, tip: 'Round end plate: from the edge of the end plate to the outer edge of the tube' })]], offG('Not built', ['End plate chamfer dimensions'])] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp6 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen6 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const hh = MA.h / 2 * U, bb = MA.b / 2 * U, round = MA.p.kind === 'O', bolt = num(q.bolt, 20);
      const tp = num(q.tp, 20) * U, ts = num(q.tsp, 10) * U, tc = num(q.tcp, 10) * U, cg = num(q.cg, 20) * U, cd = num(q.cd, 150) * U, sd = num(q.sd, 10) * U;
      // bolts along (each side, from the joint) and across; the splice / connection plates as wide as the bolts across plus the edges
      const nX = Math.max(1, num(q.bnx, 2) | 0), sX = list(q.bsx, nX, 70), nZ = Math.max(1, num(q.bnz, 2) | 0), sZ = list(q.bsz, nZ, 100), ez = num(q.bez, 40) * U;
      const xs = [num(q.bx, 50) * U]; for (const s of sX) xs.push(xs[xs.length - 1] + s * U);
      const zs = [0]; for (const s of sZ) zs.push(zs[zs.length - 1] + s * U); const zc = zs[zs.length - 1] / 2; for (let i = 0; i < zs.length; i++) zs[i] -= zc;
      const w = Math.max(zc + ez, bb), xS = xs[xs.length - 1] + num(q.bex, 40) * U, xE = xS + sd, xT = xE + tp, xC = xT + cd;   // splice end, end plate faces, the tube end, the slot end
      cut(A.id, F.box(-xT, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); cut(B.id, F.box(-BIG, xT, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
      const shp = q.eps === 'square' ? false : q.eps === 'round' ? true : round;
      const R = (Math.max(MA.h, MA.b) / 2 + num(q.epr, 15)) * U, ex = num(q.epx, 15) * U, ey = num(q.epy, 15) * U;
      const epl = (x0, x1) => shp ? C.placeInFrame(C.extrudeRegions([{ outer: Array.from({ length: 40 }, (_, i) => [R * Math.cos(i * Math.PI / 20), R * Math.sin(i * Math.PI / 20)]), holes: [] }], x1 - x0)[0], { origin: F.P(x0, 0, 0).toArray(), u: Yd.toArray(), v: F.Z.toArray(), n: Xd.toArray() })
        : F.box(x0, x1, -hh - ey, hh + ey, -bb - ex, bb + ex);
      const cutEp = q.epc !== 'none', yS = tc / 2 + ts, holes = [];
      for (const s of [-1, 1]) {
        const id = s < 0 ? A.id : B.id, lo = (a, b) => Math.min(s * a, s * b), hi = (a, b) => Math.max(s * a, s * b);
        // the slot in the tube for the connection plate (rectangular, or with a round end)
        cut(id, F.box(lo(xT - 1 * U, xC), hi(xT - 1 * U, xC), -tc / 2, tc / 2, -w - 5 * U, w + 5 * U));
        if (q.ccut === 'round') cut(id, stCyl(F.P(s * xC, 0, -w - 10 * U), F.Z.toArray(), Math.max(tc / 2, num(q.ccr, 20) * U), 2 * w + 20 * U, 24));
        // the connection plate: from the joint through the end plate into the slot (stopping on the end plate when it is not cut)
        let cp = cutEp ? F.box(lo(cg / 2, xC), hi(cg / 2, xC), -tc / 2, tc / 2, -w, w) : F.box(lo(cg / 2, xE), hi(cg / 2, xE), -tc / 2, tc / 2, -w, w).add(F.box(lo(xT, xC), hi(xT, xC), -tc / 2, tc / 2, -w, w));
        let ep = epl(s < 0 ? -xT : xE, s < 0 ? -xE : xT); if (cutEp) ep = ep.subtract(F.box(lo(xE - 1 * U, xT + 1 * U), hi(xE - 1 * U, xT + 1 * U), -tc / 2, tc / 2, -w, w));
        const bl = []; for (const x of xs) for (const z of zs) bl.push(F.P(s * x, yS + 0.1 * U, z));
        const BB = stBolts(bl, Yd.clone().negate().toArray(), bolt, 2 * ts + tc + 2 * U, U);
        for (const hc of BB.holes) cp = cp.subtract(hc);
        plate('CONNECTION PLATE', cp, tc / U); plate('END PLATE', ep, tp / U);
        holes.push(...BB.holes); bolts(BB, bl.length, (2 * ts + tc) / U + 2 * bolt);
        weld('End plate to tube', num(q.a, 6), 2 * (MA.h + MA.b) * (round ? Math.PI / 4 : 1));
        weld('Connection plate to tube', num(q.a, 6), 4 * (xC - xT) / U); weld('Connection plate to end plate', num(q.a, 6), 4 * w / U);
      }
      for (const s of [1, -1]) {   // the splice plates over / under the connection plates, across the joint
        let sp = F.box(-xS, xS, s > 0 ? tc / 2 : -yS, s > 0 ? yS : -tc / 2, -w, w); for (const hc of holes) sp = sp.subtract(hc);
        plate('SPLICE PLATE', sp, ts / U);
      }
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T6' && X.c.q && +X.c.q.t6 === 1 && X.A && X.B && X.A.st && X.B.st) return gen6(X); return sp6(X); };
  }
