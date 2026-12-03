  // == T137 == (main session, docs/steel/PARITY.md "T137 · Column site weld splice (137)"; video AKEsGHn1eR0 (MJQ Machinery, Tekla 2021), help help_137_2025)
  // v69 built T137 through FAM.SP's generic cover plates. Tekla's Column site weld splice (137) (help: "creates a site weld splice with gusset
  // plates, splice plates, internal diaphragm plates, backing plates, and support plates"; main = lower column, secondary = upper column):
  // Gussets tab: on two opposite column faces (Splice orientation), two gusset plates per face in line with the side walls (Splice plate
  // distance: centre to centre, blank the profile width - the wall), each split at the joint into an upper and a lower gusset welded to their
  // column (1 the gap midpoint above the lower column top, 2 the clearance between the upper and lower gussets, 3 the gusset width), splice
  // plates either side of each gusset bolted through it (Bolts tab: edge distance, number of bolts and spacing on each side of the gap);
  // gusset chamfer No chamfer / Arc chamfer; Diaphragm tab: upper / lower inner diaphragm plates in the hollow columns (location, Middle /
  // Below / Up, clearance, corner and centre holes, line / convex / concave chamfers); Columns tab: the clearance between the columns, the
  // upper backing plate and the lower support plate (rings inside the columns at the weld, thickness / width, clearances, corner radius).
  // Video 1: RHS250*150*8 columns 0-3000 and 3000-6000, gusset 12, splice plates 6, 3 bolts each side (4:30, 6:50).
  // New components only ('t137: 1'); older T137s keep v69's plates. Not built: Loose parts (data only), slotted holes, the Analysis tab.
  Object.assign(CONN.T137.def, { t137: 1, a: 6, gt7: 12, st7: 6, sb7: '', sh7: '', gp7: 0, gc7: 10, gw7: 100, gch7: 'none', gcr7: 20, so7: 'h', sd7: '', loose7: 'default',
    dt17: '', dt27: '', dl17: 100, dl27: 100, dpos7: 'middle', dcl7: 0, dhe7: '', dhd7: '', dcd7: '', dch7: 'none', dcs7: 20,
    cg7: 0, bt7: '', bw7: 60, ct7: '', cw7: 40, cb7: 0, cs7: 0, br7: '', cr7: '', be7: 40, bn7: 3, bsp7: '70' });
  Object.assign(ST_LBL, { t137: 'Column site weld splice (137) as Tekla (gussets and splice plates, inner diaphragms, backing and support plates)',
    gt7: 'Gusset plate thickness', st7: 'Splice plate thickness', sb7: 'Splice plate width', sh7: 'Splice plate height', gp7: 'From the lower column top to the gusset gap midpoint',
    gc7: 'Clearance between the upper and lower gusset plates', gw7: 'Gusset plate width', gch7: 'Gusset chamfer', gcr7: 'Gusset chamfer size', so7: 'Splice orientation',
    sd7: 'Splice plate distance (centre to centre)', loose7: 'Loose parts', dt17: 'Upper diaphragm thickness', dt27: 'Lower diaphragm thickness', dl17: 'Upper diaphragm location',
    dl27: 'Lower diaphragm location', dpos7: 'Diaphragm position', dcl7: 'Diaphragm clearance from the column', dhe7: 'Corner hole edge distance', dhd7: 'Corner hole diameter',
    dcd7: 'Centre hole diameter', dch7: 'Diaphragm chamfer type', dcs7: 'Diaphragm chamfer size', cg7: 'Clearance between the columns', bt7: 'Upper backing plate thickness',
    bw7: 'Upper backing plate width', ct7: 'Lower support plate thickness', cw7: 'Lower support plate width', cb7: 'Clearance between the backing plates',
    cs7: 'Clearance between the support plates', br7: 'Backing plate corner radius', cr7: 'Support plate corner radius', be7: 'Bolt edge distance', bn7: 'Number of bolts', bsp7: 'Bolt spacing' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T137 = { help: 'conn_137_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [] },
      { name: 'Gussets', parts: [['Gusset plate', 'GUSSET PLATE', { t: 'gt7' }], ['Splice plates', 'SPLICE PLATE', { t: 'st7', b: 'sb7', h: 'sh7' }]], pic: 'icon', dims: [
        TKF('gp7', '1', { at: [20, 30], dv: 0, tip: 'Distance from the top of the lower column to the midpoint of the gap in the gusset plates' }),
        TKF('gc7', '2', { at: [80, 30], dv: 10, tip: 'Clearance between the upper and lower gusset plates' }),
        TKF('gw7', '3', { at: [80, 60], dv: 100, tip: 'Gusset plate width' })],
        groups: [['Gussets', [TKF('loose7', 'Loose parts', { type: 'sel', dv: 'default', opts: [tkOpt('default', 'Default'), tkOpt('none', 'None'), tkOpt('secondary', 'Secondary'), tkOpt('primary', 'Primary')] }),
          TKF('gch7', 'Chamfer shape', { type: 'sel', dv: 'none', opts: [tkOpt('none', 'No chamfer'), tkOpt('arc', 'Arc chamfer')] }),
          TKF('gcr7', 'Chamfer size', { dv: 20 }),
          TKF('so7', 'Splice orientation', { type: 'sel', dv: 'h', opts: [tkOpt('h', 'On the faces across the profile height'), tkOpt('b', 'On the faces across the profile width')] }),
          TKF('sd7', 'Splice plate distance', { ph: 'face width - wall', tip: 'Centre-to-centre distance between parallel splice plates' })]]] },
      T4.find(t => t.name === 'General'),
      { name: 'Diaphragm', parts: [['Upper diaphragm', 'DIAPHRAGM', { t: 'dt17' }], ['Lower diaphragm', 'DIAPHRAGM', { t: 'dt27' }]], groups: [
        ['Diaphragm position', [TKF('dl17', '1 · Location of the upper diaphragm plate', { dv: 100 }), TKF('dl27', '2 · Location of the lower diaphragm plate', { dv: 100 }),
          TKF('dpos7', '3 · Position', { type: 'sel', dv: 'middle', opts: [tkOpt('middle', 'Middle'), tkOpt('below', 'Below'), tkOpt('up', 'Up')] })]],
        ['Dimensions', [TKF('dhe7', '1 · Corner hole edge distance', { ph: 'hole diameter' }), TKF('dcl7', '2 · Diaphragm clearance from the column', { dv: 0 }),
          TKF('dhd7', '3 · Corner hole diameter', { ph: 'no hole' }), TKF('dcd7', '4 · Centre hole diameter', { ph: 'no hole' }), TKF('dcs7', '5 · Chamfer size', { dv: 20 }),
          TKF('dch7', 'Chamfer type', { type: 'sel', dv: 'none', opts: [tkOpt('none', 'No chamfer'), tkOpt('line', 'Line chamfer'), tkOpt('convex', 'Convex chamfer'), tkOpt('concave', 'Concave chamfer')] })]]] },
      { name: 'Columns', parts: [['Upper backing plate', 'BACKING PLATE', { t: 'bt7', b: 'bw7' }], ['Lower support plate', 'SUPPORT PLATE', { t: 'ct7', b: 'cw7' }]], groups: [
        ['Clearance dimensions', [TKF('cg7', '1 · Clearance between the columns', { dv: 0 }), TKF('cb7', '2 · Clearance between the backing plates', { dv: 0 }),
          TKF('cs7', '3 · Clearance between the support plates', { dv: 0 })]],
        ['Corner radius dimensions', [TKF('br7', '1 · Corner bend radius, upper backing plates', { ph: 'square' }), TKF('cr7', '2 · Corner bend radius, lower support plates', { ph: 'square' })]]] },
      { name: 'Bolts', groups: [['Bolt group dimensions', [TKF('be7', '1 · Bolt edge distance', { dv: 40 }), TKF('bn7', '2 · Number of bolts', { dv: 3 }),
          TKF('bsp7', '3 · Bolt spacing', { dv: '70', tip: 'A value for each space between bolts (3 bolts, 2 values)' })]],
        ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')], offG('Not built', ['Slotted holes'])] },
      T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const sp137 = FAM.SP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v, pos = v => !blank(v) && +v > 0;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const ccw = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], r = pts[(i + 1) % pts.length]; s += p[0] * r[1] - r[0] * p[1]; } return s < 0 ? pts.slice().reverse() : pts; };
    // a rectangle w x h centred on 0 with corner radius r (8 segments a corner), counter-clockwise
    const rrect = (w, h, r) => { if (!(r > 0)) return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
      r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3); const out = [];
      for (const [cx, cy, a0] of [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]])
        for (let i = 0; i <= 8; i++) { const t = (a0 + i * 90 / 8) * Math.PI / 180; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
      return out; };
    const circ = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(i * 2 * Math.PI / n), cy + r * Math.sin(i * 2 * Math.PI / n)]);
    const gen137 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      const MA = stMF(A.st), MB = stMF(B.st); let best = null; for (const a of [MA.c1, MA.c2]) for (const b of [MB.c1, MB.c2]) { const d = a.distanceTo(b); if (!best || d < best.d) best = { d, a, b }; }
      const O = best.a.clone().add(best.b).multiplyScalar(0.5), aFar = best.a === MA.c1 ? MA.c2 : MA.c1, Xd = O.clone().sub(aFar).normalize(), Yd = MA.eh.clone(), F = stFrame3(O, Xd, Yd), BIG = 60000 * U;
      const bolt = num(q.bolt, 20), tol = num(q.tol, bolt <= 24 ? 2 : 3), a = num(q.a, 6), xJ = best.a.clone().sub(O).dot(Xd);
      // the face the gussets stand on: across the profile height (Y = ±h/2, the gussets along Z) or across its width (Z = ±b/2, along Y)
      const tw = (MA.tw || 8) * U, H = MA.h * U, Bw = MA.b * U, sw = q.so7 === 'b';
      const fH = sw ? Bw : H, fW = sw ? H : Bw;                               // the distance across the gusset faces / the face width
      const tg = num(q.gt7, 12) * U, ts = num(q.st7, 6) * U, gw = num(q.gw7, 100) * U, gc = num(q.gc7, 10) * U, gp = xJ + num(q.gp7, 0) * U;
      const sd = num(q.sd7, (fW - tw) / U) * U, be = num(q.be7, 40) * U, n = Math.max(1, num(q.bn7, 3) | 0), sp = list(q.bsp7, n, 70);
      const xs = [be]; for (const v of sp) xs.push(xs[xs.length - 1] + v * U); const gh = xs[xs.length - 1] + be;   // each gusset half: from the gap
      const sb = pos(q.sb7) ? +q.sb7 * U : gw, shh = pos(q.sh7) ? (+q.sh7 * U - gc) / 2 : gh;                          // the splice plate: width, half height past the gap
      const uB = gw - Math.min(be, gw / 2);                                                                        // the bolt column from the face
      // P(x, u, w): x along the columns, u out of the face (from the column centre), w along the face
      const P = (x, u, w) => sw ? F.P(x, w, u) : F.P(x, u, w), box = (x0, x1, u0, u1, w0, w1) => sw ? F.box(x0, x1, Math.min(w0, w1), Math.max(w0, w1), Math.min(u0, u1), Math.max(u0, u1)) : F.box(x0, x1, Math.min(u0, u1), Math.max(u0, u1), Math.min(w0, w1), Math.max(w0, w1));
      const Wax = (sw ? F.Y : F.Z).clone(), groups = [], gus = [], spl = [];
      const chamf = q.gch7 === 'arc' ? Math.min(num(q.gcr7, 20) * U, gw - 1 * U, gh - 1 * U) : 0;
      for (const f of [1, -1]) for (const s of [1, -1]) {
        const u0 = f * fH / 2, U1 = u => u0 + f * u, w = s * sd / 2;
        for (const [x0, dir] of [[gp + gc / 2, 1], [gp - gc / 2, -1]]) {
          // the gusset half: from the gap along its column, from the face out the gusset width; the arc chamfer on its far outer corner
          let g = box(Math.min(x0, x0 + dir * gh), Math.max(x0, x0 + dir * gh), U1(0), U1(gw), w - tg / 2, w + tg / 2);
          if (chamf > 0) { const xc = x0 + dir * (gh - chamf), uc = gw - chamf, pts = [[x0 + dir * gh + dir * 1 * U, U1(gw + 1 * U)], [x0 + dir * gh + dir * 1 * U, U1(uc)]];
            for (let i = 8; i >= 0; i--) { const t = i * Math.PI / 16; pts.push([xc + dir * chamf * Math.sin(t), U1(uc + chamf * Math.cos(t))]); }
            pts.push([xc, U1(gw + 1 * U)]);
            const poly = ccw(pts); const cutM = sw ? null : F.poly(poly, w - tg, w + tg);
            if (cutM) g = g.subtract(cutM); else { const Fb = stFrame3(O, Xd, F.Z); g = g.subtract(Fb.poly(poly, -(w + tg), -(w - tg))); } }
          for (const xb of xs) g = g.subtract(stCyl(P(x0 + dir * xb, U1(uB), w - tg / 2 - ts - 1 * U), Wax.toArray(), (bolt + tol) / 2 * U, tg + 2 * ts + 2 * U, 24));
          gus.push([g, dir > 0 ? B : A, gh]);
        }
        // the splice plates either side of the gusset, across the gap, bolted through it
        for (const k of [1, -1]) {
          let sP = box(gp - gc / 2 - shh, gp + gc / 2 + shh, U1(gw - sb), U1(gw), w + k * tg / 2, w + k * (tg / 2 + ts));
          for (const x0 of [gp + gc / 2, gp - gc / 2]) for (const xb of xs) { const d = x0 > gp ? 1 : -1; sP = sP.subtract(stCyl(P(x0 + d * xb, U1(uB), w - tg / 2 - ts - 1 * U), Wax.toArray(), (bolt + tol) / 2 * U, tg + 2 * ts + 2 * U, 24)); }
          spl.push(sP);
        }
        for (const [x0, d] of [[gp + gc / 2, 1], [gp - gc / 2, -1]]) {
          const bl = xs.map(xb => P(x0 + d * xb, U1(uB), w + tg / 2 + ts + 0.1 * U)), BB = stBolts(bl, Wax.clone().multiplyScalar(-1).toArray(), bolt, tg + 2 * ts, U);
          groups.push([BB, bl.length, (tg + 2 * ts) / U + 2 * bolt]);
        }
      }
      for (const [g] of gus) plate('GUSSET PLATE', g, tg / U);
      for (const sP of spl) plate('SPLICE PLATE', sP, ts / U);
      // the clearance between the columns: each column cut back half of it from the joint
      const cg = num(q.cg7, 0) * U;
      if (cg > 0) { cut(A.id, F.box(xJ - cg / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); cut(B.id, F.box(-BIG, xJ + cg / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); }
      // the inner rings: the upper backing plate (in the upper column, across the joint) and the lower support plate (in the lower column, under it)
      const hi = MA.h * U - 2 * tw, bi = MA.b * U - 2 * tw, Fr = stFrame3(O, Xd, Yd), rings = [], ri = Math.max(0, (MA.r || 0) * U - tw);   // ri: the inner corner radius of the hollow
      const ring = (t, x0, x1, cl, r) => { const ow = hi - 2 * cl, ob = bi - 2 * cl; if (!(t > 0) || ow - 2 * t <= 0 || ob - 2 * t <= 0) return null;
        const outer = rrect(ow, ob, r), inner = rrect(ow - 2 * t, ob - 2 * t, r > 0 ? Math.max(0, r - t) : 0).reverse();
        return C.placeInFrame(C.extrudeRegions([{ outer, holes: [inner] }], x1 - x0)[0], { origin: Fr.P(x0, 0, 0).toArray(), u: Yd.toArray(), v: Fr.Z.toArray(), n: Xd.toArray() }); };
      const bT = num(q.bt7, 0) * U, bW = num(q.bw7, 60) * U, cT = num(q.ct7, 0) * U, cW = num(q.cw7, 40) * U;
      const rad = (v, cl) => pos(v) ? +v * U : Math.max(0, ri - cl);   // blank corner radius: the hollow's inner corner (less the clearance)
      const rb = ring(bT, xJ - bW / 2, xJ + bW / 2, num(q.cb7, 0) * U, rad(q.br7, num(q.cb7, 0) * U)); if (rb) { plate('BACKING PLATE', rb, bT / U); rings.push('Backing plate to upper column'); }
      const rs = ring(cT, xJ - bW / 2 - cW, xJ - bW / 2, num(q.cs7, 0) * U, rad(q.cr7, num(q.cs7, 0) * U)); if (rs) { plate('SUPPORT PLATE', rs, cT / U); rings.push('Support plate to lower column'); }
      // the inner diaphragms: upper above the joint in the upper column, lower under it in the lower column (Middle / Below / Up at the location)
      const dcl = num(q.dcl7, 0) * U, dw = hi - 2 * dcl, db = bi - 2 * dcl, dhd = num(q.dhd7, 0) * U, dcd = num(q.dcd7, 0) * U, dhe = num(q.dhe7, dhd / U) * U, dch = q.dch7 || 'none', dcs = num(q.dcs7, 20) * U;
      for (const [t0, loc, sgn] of [[num(q.dt17, 0) * U, num(q.dl17, 100) * U, 1], [num(q.dt27, 0) * U, num(q.dl27, 100) * U, -1]]) {
        if (!(t0 > 0) || dw <= 0 || db <= 0) continue;
        const xL = xJ + sgn * loc, x0 = q.dpos7 === 'below' ? xL : q.dpos7 === 'up' ? xL - t0 : xL - t0 / 2;
        // the outline: the chamfers at the four corners (line: 45°; convex: a quarter arc bulging out; concave: a quarter arc cut in)
        let outer;
        if (dch === 'none' || !(dcs > 0)) outer = rrect(dw, db, Math.max(0, ri - dcl));   // no chamfer: the corners follow the hollow's inner radius
        else { const c = Math.min(dcs, dw / 2 - 1e-3, db / 2 - 1e-3); outer = [];
          // counter-clockwise round the plate: each corner from the point on its incoming edge to the point on its outgoing edge
          for (const [cx, cy] of [[dw / 2, -db / 2], [dw / 2, db / 2], [-dw / 2, db / 2], [-dw / 2, -db / 2]]) {
            const sx = Math.sign(cx), sy = Math.sign(cy), P0 = [cx, cy - sy * c], P1 = [cx - sx * c, cy], [A0, A1] = sx * sy < 0 ? [P1, P0] : [P0, P1];
            if (dch === 'line') { outer.push(A0, A1); continue; }
            const ctr = dch === 'concave' ? [cx, cy] : [cx - sx * c, cy - sy * c];
            for (let i = 0; i <= 8; i++) { const t = i / 8, ang0 = Math.atan2(A0[1] - ctr[1], A0[0] - ctr[0]), ang1 = Math.atan2(A1[1] - ctr[1], A1[0] - ctr[0]);
              let da = ang1 - ang0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const an = ang0 + da * t; outer.push([ctr[0] + c * Math.cos(an), ctr[1] + c * Math.sin(an)]); }
          }
          }
        const holes = [];
        if (dhd > 0) for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) holes.push(circ(sx * (dw / 2 - dhe), sy * (db / 2 - dhe), dhd / 2, 24).reverse());
        if (dcd > 0) holes.push(circ(0, 0, dcd / 2, 32).reverse());
        const dm = C.placeInFrame(C.extrudeRegions([{ outer, holes }], t0)[0], { origin: Fr.P(x0, 0, 0).toArray(), u: Yd.toArray(), v: Fr.Z.toArray(), n: Xd.toArray() });
        plate('DIAPHRAGM', dm, t0 / U); weld(sgn > 0 ? 'Upper diaphragm to column' : 'Lower diaphragm to column', a, 2 * (dw + db) / U);
      }
      for (const [BB, nb, L] of groups) bolts(BB, nb, L);
      weld('Gusset plates to columns', a, gus.reduce((s, g) => s + 2 * g[2] / U, 0));
      for (const nm of rings) weld(nm, a, 2 * (hi + bi) / U);
    };
    FAM.SP = X => { if (X.c && X.c.type === 'T137' && X.c.q && +X.c.q.t137 === 1 && X.A && X.B && X.A.st && X.B.st) return gen137(X); return sp137(X); };
  }
