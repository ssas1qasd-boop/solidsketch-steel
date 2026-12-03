  // == T126 == (main session, docs/steel/PARITY.md "T126 · Turnbuckle connection (126)"; video 3CgJ6LdlP0w (HANNA TV1, Tekla 2020+), help help_126_2025)
  // v69 built T126 through FAM.SP's generic cover plates. Tekla's Turnbuckle connection (126) (help: "creates a turnbuckle assembly. The
  // parts that are connected must be parallel. Tekla Structures creates the connection objects symmetrically"; objects: the turnbuckle):
  // a turnbuckle body centred between the two rod ends (Picture 1 length, blank 50; 3 outer diameter, blank the rod + 2 x the Parts
  // thickness), its open middle (2 opening length, blank the length - 20; 4 opening width, blank the rod - 1), the rods cut back to the
  // distance between the thread cuts (6, blank half the turnbuckle length) and their thread zones (5 thread cut length, blank 100);
  // Parameters: thread type RH - LH / LH - RH (stored on the rods), thread cuts made or not, the thread 1 mm smaller, assembly / single parts.
  // Video 1: rods with a turnbuckle 300 long, opening 120, outer diameter 50, opening width 30, thread cuts 100, 100 between them (5:30).
  // New components only ('t126: 1'); older T126s keep v69's plates. Not built: the turnbuckle as a custom component (Parts "Create as").
  Object.assign(CONN.T126.def, { t126: 1, tbt: '', tbl: '', tbo: '', tbd: '', tbw: '', tcl: '', tcd: '', thr: 'rhlh', tcut: 'yes', tsz: 'same', tasm: 'assembly' });
  Object.assign(ST_LBL, { t126: 'Turnbuckle connection (126) as Tekla (a turnbuckle between two parallel rods, the rods cut back, thread zones)',
    tbt: 'Turnbuckle thickness', tbl: 'Length of the turnbuckle', tbo: 'Length of the turnbuckle opening', tbd: 'Outer diameter of the turnbuckle',
    tbw: 'Width of the turnbuckle opening', tcl: 'Length of the thread cut', tcd: 'Distance between the thread cuts', thr: 'Thread type', tcut: 'Create thread cuts',
    tsz: 'Thread size', tasm: 'Assembly / single part turnbuckle' });
  {
    const T4 = TKD.T144.tabs, offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T126 = { help: 'conn_126_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('tbl', '1', { at: [50, 10], ph: '50', tip: 'Length of the turnbuckle' }),
        TKF('tbo', '2', { at: [50, 22], ph: 'length - 20', tip: 'Length of the turnbuckle opening' }),
        TKF('tbd', '3', { at: [8, 50], ph: 'rod + 2 x thickness', tip: 'Outer diameter of the turnbuckle' }),
        TKF('tbw', '4', { at: [92, 50], ph: 'rod - 1', tip: 'Width of the turnbuckle opening' }),
        TKF('tcl', '5', { at: [50, 80], ph: '100', tip: 'Length of the thread cut' }),
        TKF('tcd', '6', { at: [50, 90], ph: 'length / 2', tip: 'Distance between the thread cuts' })] },
      { name: 'Parts', parts: [['Turnbuckle', 'TURNBUCKLE', { t: 'tbt' }]], groups: [offG('Not built', ['Create as: custom component', 'Component', 'Custom settings', 'Up direction', 'Rotation'])] },
      { name: 'Parameters', groups: [['Threads', [
        TKF('thr', 'Thread type', { type: 'sel', dv: 'rhlh', opts: [tkOpt('rhlh', 'RH - LH'), tkOpt('lhrh', 'LH - RH')] }),
        TKF('tcut', 'Create thread cuts', { type: 'sel', dv: 'yes', opts: [tkOpt('yes', 'Threads are cut'), tkOpt('no', 'Threads are not cut')] }),
        TKF('tsz', 'Thread size', { type: 'sel', dv: 'same', opts: [tkOpt('same', 'Thread size is not changed'), tkOpt('smaller', 'Thread is created 1 mm smaller')] }),
        TKF('tasm', 'Assembly / single part turnbuckle', { type: 'sel', dv: 'assembly', opts: [tkOpt('assembly', 'Assembly'), tkOpt('single', 'Single parts')] })]]] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design')].filter(Boolean) };
  }
  {
    const sp126 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const circ = (r, n) => Array.from({ length: n }, (_, i) => [r * Math.cos(i * 2 * Math.PI / n), r * Math.sin(i * 2 * Math.PI / n)]);
    const gen126 = X => {
      const { U, q, A, B, cut, plate } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const d = Math.max(MA.h, MA.b), t = num(q.tbt, 10), L = num(q.tbl, 50) * U, Lo = num(q.tbo, L / U - 20) * U, D = num(q.tbd, d + 2 * t) * U, W = num(q.tbw, d - 1) * U;
      const tl = num(q.tcl, 100) * U, ds = num(q.tcd, L / U / 2) * U;
      // the rods cut back to the distance between the thread cuts
      cut(A.id, F.box(-ds / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); cut(B.id, F.box(-BIG, ds / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
      // the thread zones: cut down to the thread (threads cut: 2 mm under the rod; not cut: 1 mm under it when "1 mm smaller", else none)
      const red = q.tcut === 'no' ? (q.tsz === 'smaller' ? 1 : 0) : 2;
      if (red > 0) for (const [P, x0] of [[A, -ds / 2 - tl], [B, ds / 2 - 1 * U]]) {
        const ring = C.placeInFrame(C.extrudeRegions([{ outer: circ(d / 2 * U + 1 * U, 40), holes: [circ((d - red) / 2 * U, 40).reverse()] }], tl + 1 * U)[0], { origin: F.P(x0, 0, 0).toArray(), u: Yd.toArray(), v: F.Z.toArray(), n: Xd.toArray() });
        cut(P.id, ring);
      }
      // the turnbuckle: a sleeve threaded on the rods' thread zones (bore = the thread) where those zones run through its ends, else bored for
      // the rod (+ 1 mm); its middle open across (the opening length x width, through)
      const rb = red > 0 && ds / 2 + tl >= L / 2 - 0.01 * U ? (d - red) / 2 * U : d / 2 * U + 0.5 * U;
      let body = C.placeInFrame(C.extrudeRegions([{ outer: circ(D / 2, 40), holes: [circ(rb, 40).reverse()] }], L)[0], { origin: F.P(-L / 2, 0, 0).toArray(), u: Yd.toArray(), v: F.Z.toArray(), n: Xd.toArray() });
      if (Lo > 0 && W > 0) body = body.subtract(F.box(-Lo / 2, Lo / 2, -W / 2, W / 2, -D, D));
      plate('TURNBUCKLE', body, D / U, 'TB' + Math.round(D / U * 10) / 10 + '*' + Math.round(L / U * 10) / 10);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T126' && X.c.q && +X.c.q.t126 === 1 && X.A && X.B && X.A.st && X.B.st) return gen126(X); return sp126(X); };
  }
