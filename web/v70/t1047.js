  // == T1047 == (main session, docs/steel/PARITY.md "T1047 · U.S. Base plate (1047)"; two videos, inch)
  // v69 had T1047 as the BP family's generic base plate with 4 anchor bolts. Tekla's U.S. Base plate (1047) (video 1 hFtiwdb3eVs, Detailio,
  // frames 3:47 5:58 8:43 12:15; video 2 evPQnGWCmUc): Parts plate t x b x h; Bolts tab grid (counts, spacings, edges: the plate = the grid
  // + 2 x edge); Anchor rods tab: ROD (hooked, length, projection above the plate, hook b), heavy hex nut and washer on the plate, a
  // levelling nut and washer under it, grout 'Above with slope' under the plate. Built on the v70 1042 / 1004 path (C01 / C16: anchor rods
  // as parts, grout, Tekla's Bolts tab grid) with the new levelling nut ('alev'). New components get Tekla's defaults ('t1047: 1'); a
  // component saved before v70 (no 't1047') keeps v69's anchor bolts.
  Object.assign(CONN.T1047.def, { t1047: 1, bnx: 2, bpx: 304.8, bny: 2, bpy: 304.8, bex: 50.8, bey: 50.8, bdel: '', awith: 'rods', aL: 539.75, aup: 50.8, ahr: '', ahw: 76.2,
    ahdir: 'x', anut: 1, awash: 1, alev: 1, nutL: '', washT: '', gorder: 'tekla', castd: '', gslope: 'slope', gt: 38.1, gm: 30, cast: 0,
    spos: '', st3: 10, sb3: 100, sh3: 100 });
  Object.assign(ST_LBL, { t1047: 'U.S. Base plate (1047) as Tekla (anchor rods as parts, levelling nut, the Bolts tab grid)', alev: 'Levelling nut and washer under the base plate', spos: 'Stiffener positions (1-8)',
    st3: 'Stiffeners 3,6,7,8 thickness', sb3: 'Stiffeners 3,6,7,8 width (out from the column)', sh3: 'Stiffeners 3,6,7,8 height',
    st1: 'Stiffeners 1,2,4,5 thickness (blank: the flange)', sb1: 'Stiffeners 1,2,4,5 width (blank: to the plate edge)', sh1: 'Stiffeners 1,2,4,5 height (blank: 1.75 x width)',
    kprof: 'Shear key profile', kL: 'Shear key length', lpt: 'Leveling plate thickness', shn: 'Number of shim plates', hty: 'Anchor rod hole type in the base plate' });
  {
    const src = TKD.T1042 && TKD.T1042.tabs, clone = t => Object.assign({}, t, t.groups ? { groups: t.groups.map(g => [g[0], g[1].slice()]) } : {});
    if (src) {
      const tabs = src.map(clone), at = tabs.find(t => t.name === 'Anchor rods');
      if (at) { const g = (at.groups || []).find(x => x[0] === 'Anchor rod (Tekla)'); if (g) g[1].push(TKF('alev', 'Levelling nut and washer', { type: 'sel', dv: 1, opts: [tkOpt(0, 'Not created', 'off'), tkOpt(1, 'Created (under the base plate)', 'on')] })); }
      const pt = tabs.find(t => t.name === 'Parts'); if (pt) pt.parts = (pt.parts || []).concat([['Stiffeners 3,6,7,8', 'STIFFENER', { t: 'st3', b: 'sb3', h: 'sh3' }]]);
      const si = tabs.findIndex(t => t.name === 'Stiffeners'), stab = { name: 'Stiffeners', pic: 'base', dims: [TKF('spos', 'Stiffener Positions (1-8)', { type: 'list', at: [20, 20], ph: 'e.g. 3 6 7 8', tip: '1 2 4 5: at the flange tips in the flange plane (1 +X +Y, 2 -X +Y, 4 -X -Y, 5 +X -Y); 3 / 6: on the column web line outside the flanges; 7 / 8: between the flanges, each side of the web' })] };
      if (si >= 0) tabs[si] = stab; else { const ai = tabs.findIndex(t => t.name === 'Anchor rods'); tabs.splice(ai >= 0 ? ai : tabs.length, 0, stab); }
      // help page only (not in the videos): the rest of Tekla's 1047 dialog (detail_1047_help)
      if (pt) pt.parts = pt.parts.concat([['Stiffeners 1,2,4,5', 'STIFFENER', { t: 'st1', b: 'sb1', h: 'sh1' }], ['Leveling plate', 'LEVELING PLATE', { t: 'lpt', b: 'lpb', h: 'lph' }], ['Shim plate', 'SHIM PLATE', { t: 'sht', b: 'shb', h: 'shh' }]]);
      stab.groups = [['Stiffeners 1,2,4,5 (help page)', [TKF('c1w', 'Top chamfer width'), TKF('c1h', 'Top chamfer height'), TKF('c1k', 'Weld gap (bottom corner clip)')]],
        ['Stiffeners 3,6,7,8 (help page)', [TKF('c3w', 'Top chamfer width'), TKF('c3h', 'Top chamfer height'), TKF('c3k', 'Weld gap (bottom corner clip)')]],
        ['Stiffener offsets (help page)', [1, 2, 3, 4, 5, 6, 7, 8].map(i => TKF('so' + i, 'Stiffener ' + i + ' offset', { dv: 0 }))]];
      const par = tabs.find(t => t.name === 'Parameters'); if (par) par.groups = (par.groups || []).concat([
        ['Shear key (help page)', [TKF('kprof', 'Key profile', { type: 'text', ph: 'e.g. HEA100' }), TKF('kL', 'Shear key length', { ph: '150' }), TKF('kdz', 'Shear key vertical offset', { dv: 0 }), TKF('kdx', 'Shear key horizontal offset X', { dv: 0 }), TKF('kdy', 'Shear key horizontal offset Y', { dv: 0 }), TKF('krot', 'Shear key rotation (deg)', { dv: 0 })]],
        ['Leveling plate (help page)', [TKF('lpd', 'Leveling plate hole diameter', { dv: 0 })]],
        ['Shim plates (help page)', [TKF('shn', 'Number of shim plates', { dv: 0 }), TKF('shs', 'Shim plate shape', { type: 'sel', dv: '', opts: [tkOpt('', 'Holes from the bolt group'), tkOpt('fingerh', 'Finger plate, horizontal slots'), tkOpt('fingerv', 'Finger plate, vertical slots')] })]],
        ['Base plate (help page)', [1, 2, 3, 4].map(i => TKF('cc' + i, 'Chamfer ' + i + ' (w or w*h)')).concat([TKF('ghd', 'Grout hole diameter', { dv: 0 }), TKF('ghx', 'Grout hole offset X', { dv: 0 }), TKF('ghy', 'Grout hole offset Y', { dv: 0 })])],
        ['Anchor rod holes in the base plate (help page)', [TKF('hty', 'Hole type', { type: 'sel', dv: '', opts: [tkOpt('', 'Round'), tkOpt('slot', 'Slotted'), tkOpt('over', 'Oversized')] }), TKF('slx', '2 · Slot horizontal dimension (X)', { dv: 0 }), TKF('sly', '1 · Slot vertical dimension (Y)', { dv: 0 }),
          TKF('hrot', 'Rotate slots', { type: 'sel', dv: 0, opts: [tkOpt(0, 'No'), tkOpt(1, 'Yes')] }), TKF('hov', 'Oversize allowance', { dv: 0 })]]]);
      TKD.T1047 = { help: 'detail_1047_help', tabs };
    }
  }
  {
    const bp47 = FAM.BP;   // a T1047 saved before v70 (no 't1047'): v69's anchor bolts (the v70 path runs only with awith 'rods' / gorder 'tekla')
    // Tekla 1047 Stiffeners tab (video 2 evPQnGWCmUc 5:05 / 6:05: positions 3 6 7 8, 5 x 100 x 100): 3 / 6 on the column web line outside
    // the flanges (3 on -X, 6 on +X, b out from the flange face); 7 / 8 between the flanges on each side of the web, square to it (7 on -Y,
    // 8 on +Y, b out from the web face, never past the flange tips); all h high on the base plate. 1, 2, 4, 5 are not built (recorded).
    const blank47 = v => v === '' || v === undefined || v === null, num47 = (v, d) => blank47(v) || !isFinite(+v) ? d : +v;
    // a stiffener as Tekla's Picture tab draws it: out [b] from the column face (u), [h] up (v), [ts] thick about the plane at [o];
    // the outer top chamfer cw x ch and the inner bottom corner clip k (the weld gap) (help page only, not in the videos)
    const stf47 = (U, o, u, ts, b, h, cw, ch, k) => { const v = new THREE.Vector3(0, 0, 1), nn = new THREE.Vector3().crossVectors(u, v);
      const pg = [[k, 0], [b, 0], [b, h - ch], [b - cw, h], [0, h], [0, k]].filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6; });
      return C.placeInFrame(C.extrudeRegions([{ outer: pg.map(p => [p[0] * U, p[1] * U]), holes: [] }], ts * U)[0], { origin: o.clone().addScaledVector(nn, -ts / 2 * U).toArray(), u: u.toArray(), v: v.toArray(), n: nn.toArray() }); };
    const stiff47 = X => {
      const { U, q, A, plate, weld } = X; const M = stMF(A.st); if (Math.abs(M.a.z) < 0.8 || M.p.kind !== 'I') return;
      const pos = String(q.spos === undefined || q.spos === null ? '' : q.spos).split(/[\s,]+/).filter(Boolean).map(Number); if (!pos.length) return;
      const low = M.c1.z <= M.c2.z ? M.c1 : M.c2, n = new THREE.Vector3(0, 0, 1), Xd = M.eh.clone().addScaledVector(n, -M.eh.dot(n)).normalize(), Yd = new THREE.Vector3().crossVectors(n, Xd);
      const F = stFrame3(low.clone(), Xd, Yd), t = (+q.t || 0) * U, ts = tkNum(q.st3, 10) * U, b = tkNum(q.sb3, 100) * U, h = tkNum(q.sh3, 100) * U, aw = Math.min(+q.a || 5, Math.floor(0.7 * ts / U * 10) / 10);
      if (!(ts > 0 && b > 0 && h > 0)) return;
      // help page only (not in the videos): per-stiffener offsets so1..so8 (along the stiffener's thickness: X for 1 2 4 5 7 8, Y for 3 6),
      // chamfers c3w / c3h (outer top) and c3k (inner bottom clip); stiffeners 1 2 4 5 (row st1 / sb1 / sh1, chamfers c1w / c1h / c1k): in the
      // flange plane at the flange tips (1: +X flange +Y, 2: -X flange +Y, 4: -X flange -Y, 5: +X flange -Y), out to the plate edge by default
      // (b = plate edge - flange tip, h = 1.75 b, t = the flange thickness).
      const so = p => num47(q['so' + p], 0), c3 = [num47(q.c3w, 0), num47(q.c3h, 0), num47(q.c3k, 0)], poly3 = c3.some(v => v > 0);
      let Wp = null; { const g = bpGrid70(q, M, U); Wp = g ? g.W / U : M.b / 2 + (+q.side || 0); }
      const ts1 = num47(q.st1, M.tf), b1 = num47(q.sb1, Wp - M.b / 2), h1 = num47(q.sh1, 1.75 * b1), aw1 = Math.min(+q.a || 5, Math.floor(0.7 * ts1 * 10) / 10), c1 = [num47(q.c1w, 0), num47(q.c1h, 0), num47(q.c1k, 0)];
      for (const p of pos) {
        if (p === 3 || p === 6) { const sg = p === 3 ? -1 : 1, x0 = sg * M.h / 2 * U, x1 = sg * (M.h / 2 * U + b);
          if (poly3 || so(p)) plate('STIFFENER', stf47(U, F.P(x0, so(p) * U, t), Xd.clone().multiplyScalar(sg), ts / U, b / U, h / U, ...c3), ts / U);
          else plate('STIFFENER', F.box(Math.min(x0, x1), Math.max(x0, x1), -ts / 2, ts / 2, t, t + h), ts / U); weld('Stiffener to column and base plate', aw, 2 * (b + h) / U); }
        if (p === 7 || p === 8) { const sg = p === 7 ? -1 : 1, y0 = sg * M.tw / 2 * U, y1 = sg * Math.min(M.tw / 2 * U + b, M.b / 2 * U);
          if (Math.abs(y1 - y0) > 1 * U) { if (poly3 || so(p)) plate('STIFFENER', stf47(U, F.P(so(p) * U, y0, t), Yd.clone().multiplyScalar(sg), ts / U, Math.abs(y1 - y0) / U, h / U, ...c3), ts / U);
            else plate('STIFFENER', F.box(-ts / 2, ts / 2, Math.min(y0, y1), Math.max(y0, y1), t, t + h), ts / U); weld('Stiffener to column and base plate', aw, 2 * (Math.abs(y1 - y0) + h) / U); } }
        if ([1, 2, 4, 5].includes(p) && ts1 > 0 && b1 > 1 && h1 > 0) { const sx = p === 1 || p === 5 ? 1 : -1, sy = p === 1 || p === 2 ? 1 : -1;
          plate('STIFFENER', stf47(U, F.P((sx * (M.h / 2 - M.tf / 2) + so(p)) * U, sy * M.b / 2 * U, t), Yd.clone().multiplyScalar(sy), ts1, b1, h1, ...c1), ts1); weld('Stiffener to column and base plate', aw1, 2 * (b1 + h1)); }
      }
    };
    // Help page only (detail_1047_help, not in the videos), after the base plate is built (every key blank / 0 = nothing changes):
    // shear key (kprof, kL long, its top kdz below the plate, kdx / kdy off the column centre, turned krot deg), levelling plate (lpt x lpb x lph,
    // hole lpd, on the foundation at the grout's bottom, centred), shim plates (shn plates sht thick, shb x shh (blank: the base plate), shape
    // shs: holes from the bolt group / fingerh / fingerv slots to the nearest edge), base plate hole type hty (slot: slx along X / sly along Y,
    // hrot swaps them; over: hov larger), corner chamfers cc1..cc4 (1 +X+Y, 2 -X+Y, 3 -X-Y, 4 +X-Y; 'w' or 'w*h'), grout hole ghd at ghx / ghy.
    const opt47 = (X, k0) => {
      const { U, q, A, weld } = X; const M = stMF(A.st); if (Math.abs(M.a.z) < 0.8 || M.p.kind === 'O') return;
      const low = M.c1.z <= M.c2.z ? M.c1 : M.c2, n = new THREE.Vector3(0, 0, 1), Xd = M.eh.clone().addScaledVector(n, -M.eh.dot(n)).normalize(), Yd = new THREE.Vector3().crossVectors(n, Xd), O = low.clone();
      const grid = bpGrid70(q, M, U); if (!grid) return; const L = grid.L / U, W = grid.W / U, t = +q.t || 0, d = +q.bolt || 20, tol = tkNum(q.tol, d <= 24 ? 2 : 3), hr = (d + tol) / 2;
      const del = new Set(String(q.bdel || '').split(/[\s,;]+/).filter(Boolean).map(Number)), pts = grid.pts.map(p => [p[0] / U, p[1] / U]).filter((p, i) => !del.has(i + 1));
      const at = (x, y, z) => O.clone().addScaledVector(Xd, x * U).addScaledVector(Yd, y * U).addScaledVector(n, (z || 0) * U), box = (x0, x1, y0, y1, z0, z1) => stBox3(O, Xd, Yd, x0 * U, x1 * U, y0 * U, y1 * U, z0 * U, z1 * U);
      const parts = X.out.parts.slice(k0), bp = parts.find(p => p.name === 'BASE PLATE'), gr = parts.find(p => p.name === 'GROUT'), gt = gr ? +q.gt || 0 : 0;
      const sub = (part, ms) => { if (part) for (const m of ms) part.man = part.man.subtract(m); };
      const prism = (pg, z0, h, o, u, v) => C.placeInFrame(C.extrudeRegions([{ outer: pg.map(p => [p[0] * U, p[1] * U]), holes: [] }], h * U)[0], { origin: (o || at(0, 0, z0)).toArray(), u: (u || Xd).toArray(), v: (v || Yd).toArray(), n: n.toArray() });
      // base plate holes: slotted / oversized (the round rod holes are already cut; the slot or the larger hole takes them in)
      const hty = String(q.hty || ''), sl = q.hrot ? [num47(q.sly, 0), num47(q.slx, 0)] : [num47(q.slx, 0), num47(q.sly, 0)], bpCut = [];
      if (hty === 'slot' && (sl[0] > 0 || sl[1] > 0)) for (const [x, y] of pts) { const [sx, sy] = sl;
        bpCut.push(bpHole70(at(x - sx / 2, y - sy / 2), n, hr, U), bpHole70(at(x + sx / 2, y + sy / 2), n, hr, U));
        if (sx > 0) bpCut.push(box(x - sx / 2, x + sx / 2, y - hr, y + hr, -1, t + 1)); if (sy > 0) bpCut.push(box(x - hr, x + hr, y - sy / 2, y + sy / 2, -1, t + 1)); }
      if (hty === 'over' && num47(q.hov, 0) > 0) for (const [x, y] of pts) bpCut.push(bpHole70(at(x, y), n, hr + num47(q.hov, 0) / 2, U));
      for (let c = 1; c <= 4; c++) { const v = String(blank47(q['cc' + c]) ? '' : q['cc' + c]).split('*').map(Number).filter(z => z > 0); if (!v.length) continue;
        const w = v[0], h = v[1] || v[0], sx = c === 1 || c === 4 ? 1 : -1, sy = c <= 2 ? 1 : -1, cx = sx * L, cy = sy * W;
        bpCut.push(prism([[cx + sx, cy + sy], [cx - sx * w, cy + sy], [cx - sx * w, cy], [cx, cy - sy * h], [cx + sx, cy - sy * h]], -1, t + 2)); }
      if (num47(q.ghd, 0) > 0) bpCut.push(bpHole70(at(num47(q.ghx, 0), num47(q.ghy, 0)), n, num47(q.ghd, 0) / 2, U));
      sub(bp, bpCut);
      const grCut = [];
      if (!blank47(q.kprof)) { const P = stProf(q.kprof); if (P) { const kL = num47(q.kL, 150), kz = num47(q.kdz, 0), a = num47(q.krot, 0) * Math.PI / 180;
        const u = Xd.clone().multiplyScalar(Math.cos(a)).addScaledVector(Yd, Math.sin(a)), v = new THREE.Vector3().crossVectors(n, u), h = +P.h || +P.d || 100, b = +P.b || +P.d || h, tw = +P.tw || 0, tf = +P.tf || 0;
        const pg = P.kind === 'I' && tw > 0 && tf > 0 ? [[-h / 2, -b / 2], [-h / 2 + tf, -b / 2], [-h / 2 + tf, -tw / 2], [h / 2 - tf, -tw / 2], [h / 2 - tf, -b / 2], [h / 2, -b / 2], [h / 2, b / 2], [h / 2 - tf, b / 2], [h / 2 - tf, tw / 2], [-h / 2 + tf, tw / 2], [-h / 2 + tf, b / 2], [-h / 2, b / 2]]
          : [[-h / 2, -b / 2], [h / 2, -b / 2], [h / 2, b / 2], [-h / 2, b / 2]];
        const km = prism(pg, 0, kL, at(num47(q.kdx, 0), num47(q.kdy, 0), -kz - kL), u, v); X.out.parts.push({ name: 'SHEAR KEY', man: km, prof: String(q.kprof) }); grCut.push(km);
        weld('Shear key to base plate', +q.a || 5, 2 * (h + b)); } }
      if (num47(q.lpt, 0) > 0) { const lt = num47(q.lpt, 0), lb = num47(q.lpb, 100) / 2, lh = num47(q.lph, 100) / 2, z0 = -(gt > 0 ? gt : lt);
        let lm = box(-lb, lb, -lh, lh, z0, z0 + lt); if (num47(q.lpd, 0) > 0) lm = lm.subtract(bpHole70(at(0, 0), n, num47(q.lpd, 0) / 2, U));
        X.out.parts.push({ name: 'LEVELING PLATE', man: lm, prof: 'PL' + lt }); grCut.push(lm); }
      if (num47(q.shn, 0) >= 1) { const st = num47(q.sht, 3), sb = num47(q.shb, 2 * L) / 2, sh = num47(q.shh, 2 * W) / 2, shp = String(q.shs || '');
        for (let k = 0; k < (num47(q.shn, 0) | 0); k++) { const z1 = -k * st, z0 = z1 - st; const sm0 = box(-sb, sb, -sh, sh, z0, z1); let sm = sm0;
          for (const [x, y] of pts) { sm = sm.subtract(bpHole70(at(x, y), n, hr, U));
            if (shp === 'fingerh') { const s = Math.sign(x) || 1; sm = sm.subtract(box(Math.min(x, s * 2 * sb), Math.max(x, s * 2 * sb), y - hr, y + hr, z0 - 1, z1 + 1)); }
            if (shp === 'fingerv') { const s = Math.sign(y) || 1; sm = sm.subtract(box(x - hr, x + hr, Math.min(y, s * 2 * sh), Math.max(y, s * 2 * sh), z0 - 1, z1 + 1)); } }
          X.out.parts.push({ name: 'SHIM PLATE', man: sm, prof: 'PL' + st }); grCut.push(sm0); } }   // the grout stops at the shim's outline (no grout in its holes / slots)
      sub(gr, grCut);
    };
    FAM.BP = X => { if (X.c && X.c.type === 'T1047' && !(X.q && +X.q.t1047 === 1)) return bp47(Object.assign({}, X, { q: Object.assign({}, X.q, { awith: '', gorder: '' }) }));
      const k0 = X.out.parts.length, r = bp47(X); if (X.c && X.c.type === 'T1047' && X.q.awith === 'rods') { stiff47(X); opt47(X, k0); } return r; };
  }
