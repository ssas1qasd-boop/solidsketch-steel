  // == T124 == (main session, docs/steel/PARITY.md "T124 · Round joining plates (124)"; video n7EGX8RSNlo (Tritio Darma, Tekla 2021), help help_124_2025)
  // v69 built T124 through FAM.SP kind 'endplates' with round: two round end plates the section + ext + 2 bolt diameters, 4+ bolts on a
  // fixed circle. Tekla's Round joining plates (124) (help: "connects two beams or two columns with bolted base plates. Stiffeners and ring
  // plates can also be created"; objects: base plates, ring plates, stiffeners, bolts, welds): a base plate on each part end, back to back
  // at the joint (round or square; perpendicular to the main part, the secondary part, the bisector, or the symbol), with a centred hole the
  // part runs through (Bolts tab 2 / 3: blank = the part diameter plus the tolerance), the tube stiffeners (Parameters: quantity; Parts:
  // thickness, width, height; chamfers at the tip, at the plate edge and at the part / plate corner), one bolt between every two stiffeners
  // on the bolt circle (Bolts tab 1, the bolt angle 4), the weld gap between the parts and the plates.
  // Video 1: two pipes end to end, base plates 10, stiffeners 5 (main) / 10 (secondary), 3 stiffeners, chamfers 10 / 10 / 10, M20
  // tolerance 5, bolt circle 300, inner diameters 180 / 180, bolt angle 0. New components only ('t124: 1'); older T124s keep v69's plates.
  // Not built: ring plates (the 2025 help; the 2021 dialog in the video has none), plate type, additional components, the Analysis tab.
  Object.assign(CONN.T124.def, { t124: 1, a: 6, bolt: 20, tp: 20, bpw: '', ts1: 10, sb1: '', sh1: '', ts2: '', sb2: '', sh2: '', ns: 4, ch1: 10, ch2: 10, ch3: 10, wg: 0,
    bps: 'round', bpd: 'main', bcd: '', id1: '', id2: '', ba: 0 });
  Object.assign(ST_LBL, { t124: 'Round joining plates (124) as Tekla (base plates with the part through them, tube stiffeners, a bolt between every two stiffeners)',
    bpw: 'Base plate width (diameter)', ts1: 'Tube stiffeners 1 thickness', sb1: 'Tube stiffeners 1 width', sh1: 'Tube stiffeners 1 height', ts2: 'Tube stiffeners 2 thickness',
    sb2: 'Tube stiffeners 2 width', sh2: 'Tube stiffeners 2 height', ns: 'Quantity of stiffeners', ch1: 'Stiffener chamfer at the tip', ch2: 'Stiffener chamfer at the plate edge',
    ch3: 'Stiffener chamfer at the part / plate corner', wg: 'Weld gap', bps: 'Base plate shape', bpd: 'Base plate direction', bcd: 'Diameter of the bolt circle',
    id1: 'Base plate 1 inner diameter', id2: 'Base plate 2 inner diameter', ba: 'Bolt angle' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T124 = { help: 'conn_124_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('wg', 'Weld gap', { at: [50, 85], dv: 0, tip: 'The weld gap between the parts and the base plates' })] },
      { name: 'Parts', parts: [['Base plate', 'BASE PLATE', { t: 'tp', b: 'bpw' }], ['Tube stiffeners 1', 'STIFFENER', { t: 'ts1', b: 'sb1', h: 'sh1' }], ['Tube stiffeners 2', 'STIFFENER', { t: 'ts2', b: 'sb2', h: 'sh2' }]],
        groups: [offG('Not built', ['Ring plate 1', 'Ring plate 2'])] },
      // a tab without a picture shows its fields as groups (dims are drawn on the picture only)
      { name: 'Parameters', groups: [
        ['Stiffeners', [TKF('ns', 'Quantity of stiffeners', { dv: 4, tip: 'One bolt between every two stiffeners: the bolts equal the stiffeners' }),
          TKF('ch1', 'Chamfer at the tip (on the part only)', { dv: 10 }), TKF('ch2', 'Chamfer at the outer edge of the base plate', { dv: 10 }),
          TKF('ch3', 'Chamfer at the part / base plate corner', { dv: 10 })]],
        ['Base plate', [TKF('bps', 'Base plate shape', { type: 'sel', dv: 'round', opts: [tkOpt('round', 'Round base plate'), tkOpt('square', 'Square base plate')] }),
          TKF('bpd', 'Base plate direction', { type: 'sel', dv: 'main', opts: [tkOpt('main', 'Perpendicular to the main part'), tkOpt('sec', 'Perpendicular to the secondary part'),
            tkOpt('bisect', 'At the angle that bisects the main and secondary parts'), tkOpt('symbol', 'Parallel with the connection symbol (as the main part)')] })]],
        offG('Not built', ['Plate type', 'Overlap', 'Component', 'Attributes', 'Input'])] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('bcd', '1', { at: [20, 50], ph: 'part + 4 bolt diameters', tip: 'Diameter of the bolt circle' }),
        TKF('id1', '2', { at: [80, 35], ph: 'main part + tolerance', tip: 'Base plate 1 inner diameter (0: no hole)' }),
        TKF('id2', '3', { at: [80, 50], ph: 'secondary part + tolerance', tip: 'Base plate 2 inner diameter (0: no hole)' }),
        TKF('ba', '4', { at: [50, 92], dv: 0, tip: 'Bolt angle (degrees)' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')]] },
      T4.find(t => t.name === 'General'), T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp124 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const gen124 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, bFar = best.b === MB.c1 ? MB.c2 : MB.c1, BIG = 60000 * U;
      const dA = best.a.clone().sub(aFar).normalize(), dB = bFar.clone().sub(best.b).normalize();
      // the plate normal: perpendicular to the main part, the secondary part, or the bisector
      const nP = q.bpd === 'sec' ? dB.clone() : q.bpd === 'bisect' ? dA.clone().add(dB).normalize() : dA.clone();
      const Yd = MA.eh.clone().addScaledVector(nP, -MA.eh.dot(nP)).normalize(), F = stFrame3(O, nP, Yd);
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), tp = num(q.tp, 20) * U, wg = num(q.wg, 0) * U, n = Math.max(1, num(q.ns, 4) | 0), ba = num(q.ba, 0) * Math.PI / 180;
      const DA = Math.max(MA.h, MA.b), DB = Math.max(MB.h, MB.b), Dm = Math.max(DA, DB);
      const bc = num(q.bcd, Dm + 4 * bolt) * U, Dp = num(q.bpw, bc / U + 4 * bolt) * U, sq = q.bps === 'square';
      const ch1 = num(q.ch1, 10) * U, ch2 = num(q.ch2, 10) * U, ch3 = num(q.ch3, 10) * U;
      const dir = th => Yd.clone().multiplyScalar(Math.cos(th)).addScaledVector(F.Z, Math.sin(th));
      const disk = (x0, x1) => sq ? F.box(x0, x1, -Dp / 2, Dp / 2, -Dp / 2, Dp / 2)
        : C.placeInFrame(C.extrudeRegions([{ outer: Array.from({ length: 40 }, (_, i) => [Dp / 2 * Math.cos(i * Math.PI / 20), Dp / 2 * Math.sin(i * Math.PI / 20)]), holes: [] }], x1 - x0)[0], { origin: F.P(x0, 0, 0).toArray(), u: Yd.toArray(), v: F.Z.toArray(), n: nP.toArray() });
      // the bolts: one between every two stiffeners, through both base plates
      const bl = []; for (let i = 0; i < n; i++) { const u = dir(ba + (i + 0.5) * 2 * Math.PI / n); bl.push(F.P(-tp - 0.1 * U, 0, 0).addScaledVector(u, bc / 2)); }
      const BB = stBolts(bl, nP.toArray(), bolt, 2 * tp + 2 * U, U);
      for (const [s, P, M, D, k] of [[-1, A, MA, DA, '1'], [1, B, MB, DB, '2']]) {
        const R = D / 2 * U, id = num(q['id' + k], D + tol) * U, dP = s < 0 ? dA.clone().negate() : dB.clone(), cA = Math.abs(dP.dot(nP));
        const tilt = Math.sqrt(Math.max(0, 1 - cA * cA)) > 1e-6 * cA;
        // a part square to the plates runs through the hole; a part at an angle to them stops on the plate's back face (cut square to the plate)
        const through = id >= D * U - 0.01 * U && !tilt;
        // where this part's own axis crosses the joint plane: the centre of its hole and of its stiffeners (parts of different sizes or at an angle)
        const Pn = s < 0 ? best.a : best.b, Ck = Pn.clone().addScaledVector(dP, O.clone().sub(Pn).dot(nP) / dP.dot(nP)), Fk = x0 => Ck.clone().addScaledVector(nP, x0);
        // the part runs through the plate hole to the joint (less the weld gap), or stops on the plate's back face
        const xe = through ? wg : tp + wg;
        if (s < 0) cut(P.id, F.box(-xe, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); else cut(P.id, F.box(-BIG, xe, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10));
        let pl = disk(s < 0 ? -tp : 0, s < 0 ? 0 : tp); if (id > 0) pl = pl.subtract(stCyl(Fk(-tp - 1 * U), nP.toArray(), id / 2, 2 * tp + 2 * U, 40));
        for (const hc of BB.holes) pl = pl.subtract(hc);
        plate('BASE PLATE', pl, tp / U);
        weld('Part to base plate', num(q.a, 6), Math.PI * D);
        const ts = num(q['ts' + k], k === '2' ? num(q.ts1, 10) : 10) * U; if (ts <= 0) continue;
        const sb = num(q['sb' + k], k === '2' && !blank(q.sb1) ? +q.sb1 : Dp / 2 / U - D / 2) * U, sh = num(q['sh' + k], k === '2' && !blank(q.sh1) ? +q.sh1 : 2 * sb / U) * U;
        const c1 = Math.min(ch1, sb), c2 = Math.min(ch2, sh), c3 = Math.min(ch3, sb, sh);
        for (let i = 0; i < n; i++) {
          const u = dir(ba + i * 2 * Math.PI / n);
          // the part's edge along u at height t above the plate face (a part at an angle to the plate: bisection on the distance to the part's
          // own axis, through its near end, at the stiffener's mid-plane and both faces)
          const l = new THREE.Vector3().crossVectors(u, nP).multiplyScalar(s).normalize();
          const out = (r, t) => { for (const y of [-ts / 2, 0, ts / 2]) { const P = Fk(s * (tp + t)).addScaledVector(u, r).addScaledVector(l, y).sub(Pn); if (P.clone().addScaledVector(dP, -P.dot(dP)).length() < R) return false; } return true; };
          const edge = t => { if (!tilt) return R; let lo = 0, hi = 4 * R; for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; if (out(m, t)) hi = m; else lo = m; } return hi + 0.3 * U; };   // + 0.3: clear between the 13 sampled heights
          const r0 = edge(0), inner = tilt ? Array.from({ length: 13 }, (_, j) => sh - j * (sh - c3) / 12).map(t => [edge(t), t]) : [[R, sh], [R, c3]];
          const raw = [inner[inner.length - 1], [r0 + c3, 0], [r0 + sb, 0], [r0 + sb, c2], [edge(sh) + c1, sh]].concat(inner.slice(0, inner.length - 1)), pts = [];
          for (const p of raw) { const l = pts[pts.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[1]) > 1e-6 * U) pts.push(p); }
          if (Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-6 * U) pts.pop();
          const FS = stFrame3(Fk(s * tp), u, nP.clone().multiplyScalar(s));
          plate('STIFFENER', FS.poly(pts, -ts / 2, ts / 2), ts / U);
        }
        weld('Stiffeners to part and plate', num(q.a, 6), 2 * n * ((sh - c3) + (sb - c3)) / U);
      }
      bolts(BB, bl.length, 2 * tp / U + 2 * bolt);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T124' && X.c.q && +X.c.q.t124 === 1 && X.A && X.B && X.A.st && X.B.st) return gen124(X); return sp124(X); };
  }
