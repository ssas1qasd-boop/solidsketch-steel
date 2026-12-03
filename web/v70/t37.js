  // == T37 == (main session, docs/steel/PARITY.md "T37 · Seating cap (37)"; help conn_37_help; one video + the help page, inch shown in mm)
  // v69 had T37 as the CP family's cap plate on the column top (the column + 25 each side) with 2 x 2 bolts and stiffeners in the beam at the
  // column flange lines. Tekla's Seating cap (37) (help: "an end plate is welded to the column head and bolted to the secondary beam's lower
  // flange; also creates stiffeners to the secondary web, and optional rectangular washer plates"; video nvHJyAEayok, Basecamp: W16X50
  // column, the beam's end on its head): the prim end plate (cap) on the column head, its edges at Picture 1 / 3 from the column edges (the
  // video's -4": 4" past the column on the span side), the Bolts tab horizontal group along the beam (the video's 5 at 3*3 7) x across the
  // flange, the sec end plate on the beam end flush with the column's outer face, from Picture 2 above the beam top (-1/2") to Picture 5
  // below the beam bottom (-1'-1"), bolted to the column flange (the vertical group, reference Below: rows from the beam bottom, 4 at 3" in
  // the frames), sec stiffeners in the beam web over the column's inner flange (3/8"). The help-page options: washer plates, no sec end plate,
  // the stiffener offset, chamfer types, the plate rounding. Not built: the Holes tab, staggering, the stiffener angle on a skew. Only for
  // components saved after v70 ('t37: 1', a vertical main part and one beam); older ones keep v69's cap.
  Object.assign(CONN.T37.def, { t37: 1, tp: '', bp: '', hp: '', c1: 0, c3: 0, c4: 0, te: '', be: '', e2: -10, e5: '', g4: 0, ts: '', bs: '', hs: '', so: 0, chs: '', chty: 'line',
    wt: '', wb: '', wh: '', rnd: '', bnh: 2, bsh: '', bdh: 0, brh: 'middle', bng: 2, bsg: '', bnv: 2, bsv: 75, bdv: 75, brv: 'below' });
  Object.assign(ST_LBL, { t37: 'Seating cap (37) as Tekla (cap on the column head, sec end plate on the beam end, stiffeners, washer plates)', tp: 'Prim end plate thickness (blank: d / 2)',
    te: 'Sec end plate thickness (blank: 1.5 x the beam web, rounded up; 0: none)', ts: 'Sec stiffener thickness (blank: 1.5 x the beam web, rounded up; 0: none)', wt: 'Washer plate thickness (blank: none)',
    c1: 'Prim end plate edge from the column\'s outer edge (positive: inward)', c4: 'Prim end plate edge from the column\'s inner edge (positive: inward)', e2: 'Sec end plate edge from the beam top (positive: down)',
    e5: 'Sec end plate bottom below the beam bottom (negative: below)', so: 'Stiffener offset from the column flange plane', bnh: 'Bolts along the beam (cap)', bsh: 'Bolt spacing along the beam (n*s allowed)',
    bnv: 'Bolt rows in the sec end plate (0: none)', bsv: 'Bolt row spacing in the sec end plate', bdv: 'First row below the beam bottom' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T37 = { help: 'conn_37_help', tabs: [
      { name: 'Picture', pic: 'seat', dims: [
        TKF('e2', '2', { at: [20, 15], dv: -10, tip: 'Sec end plate edge distance from the secondary part (beam) top flange; negative: above it' }),
        TKF('e5', '5', { at: [20, 50], ph: 'beam bottom', tip: 'Sec end plate bottom from the beam bottom flange; negative: below it' }),
        TKF('g4', '4', { at: [85, 50], dv: 0, tip: 'Distance between the sec end plate and the column face' }),
        TKF('c1', '1', { at: [30, 90], dv: 0, tip: 'Prim end plate edge distance to the main part (column) outer edge; positive values move it toward the centre' }),
        TKF('c4', '3', { at: [60, 90], dv: 0, tip: 'Prim end plate edge distance to the main part (column) inner edge; negative: beyond it' }),
        TKF('c3', 'Width', { at: [80, 90], dv: 0, tip: 'Prim end plate edges across the beam from the column edges; positive: inward' })] },
      { name: 'Parts', parts: [['Prim end plate', 'CAP PLATE', { t: 'tp', b: 'bp', h: 'hp' }], ['Sec stiffeners', 'STIFFENER', { t: 'ts', b: 'bs', h: 'hs' }],
        ['Sec end plate', 'END PLATE', { t: 'te', b: 'be' }], ['Washer plates', 'WASHER PLATE', { t: 'wt', b: 'wb', h: 'wh' }]],
        groups: [['Round end plate dimensions', [TKF('rnd', 'Rounding value', { ph: 'none', tip: 'Plate sizes rounded up to a multiple of this (5: 38 -> 40)' })]]] },
      { name: 'Parameters', pic: 'seat', dims: [TKF('so', '2', { at: [50, 70], dv: 0, tip: 'Stiffener offset from the main part flange plane (positive: toward the beam span)' })],
        groups: [['Chamfer', [TKF('chty', 'Chamfer type', { type: 'sel', dv: 'line', opts: [tkOpt('none', 'No chamfer'), tkOpt('line', 'Line chamfer'), tkOpt('convex', 'Convex arc chamfer'), tkOpt('concave', 'Concave arc chamfer')] }),
          TKF('chs', 'Chamfer size', { ph: 'r + 5', tip: 'Stiffener chamfer at the web corners (blank: the beam root radius + 5)' })]], offG('Not built', ['Stiffener angle (perpendicular to the beam flange)', 'Gap size limit'])] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('bnh', 'Bolts along the beam', { at: [20, 95], dv: 2 }), TKF('bsh', 'Spacing', { type: 'list', at: [40, 95], ph: 'auto', tip: 'Bolt spacing along the beam, one value per space; n*s repeats s n times (blank: the cap less 2 x 40)' }),
        TKF('bdh', 'Position', { at: [60, 95], dv: 0 }), TKF('brh', 'Reference', { type: 'sel', dv: 'middle', at: [75, 95], opts: [tkOpt('left', 'Left'), tkOpt('middle', 'Middle'), tkOpt('right', 'Right')] }),
        TKF('bng', 'Bolts across the beam', { at: [80, 30], dv: 2 }), TKF('bsg', 'Gauge', { at: [80, 40], ph: 'auto', tip: 'Bolt gauge across the beam flange (blank: the flange less 2 x max(35, 1.5 d))' }),
        TKF('bnv', 'Rows in the sec end plate', { at: [80, 55], dv: 2 }), TKF('bsv', 'Row spacing', { type: 'list', at: [80, 63], dv: 75 }),
        TKF('bdv', 'Position', { at: [80, 71], dv: 75 }), TKF('brv', 'Reference', { type: 'sel', dv: 'below', at: [80, 79], opts: [tkOpt('below', 'Below (from the beam bottom)')] })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Holes', groups: [offG('Not built', ['Number of holes', 'Hole positions'])] },
      tab('Design')].filter(Boolean) };
  }
  {
    const cp37 = FAM.CP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    // a spacing list with Tekla's n*s shorthand: '3*76.2 177.8' -> 76.2 76.2 76.2 177.8; n - 1 values (the last repeats), or d each
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const SER = [8, 10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 70, 80];
    const up = v => { for (const s of SER) if (s >= v - 1e-9) return s; return Math.ceil(v / 5) * 5; };
    const out37 = (w, h, cw, ch, ty) => {
      if (ty === 'none' || !(cw > 0 && ch > 0)) return [[0, 0], [w, 0], [w, h], [0, h]];
      cw = Math.min(cw, w - 1); ch = Math.min(ch, h / 2 - 1); if (!(cw > 0 && ch > 0)) return [[0, 0], [w, 0], [w, h], [0, h]];
      const arc = (cx, cy, a0, a1) => { const r = []; for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; r.push([cx + cw * Math.cos(a), cy + ch * Math.sin(a)]); } return r; };
      // bottom corner (0, 0) -> (cw, 0) ... (0, ch); top corner (0, h - ch) ... (cw, h)
      let lo, hi;
      if (ty === 'concave') { lo = arc(0, 0, 0, Math.PI / 2); hi = arc(0, h, -Math.PI / 2, 0); }   // a scallop: quarter ellipse about the web corner
      else if (ty === 'convex') { lo = arc(cw, ch, -Math.PI / 2, -Math.PI); hi = arc(cw, h - ch, Math.PI, Math.PI / 2); }   // a rounded corner: quarter ellipse about (cw, ch)
      else { lo = [[0, ch], [cw, 0]]; hi = [[cw, h], [0, h - ch]]; }
      // lo runs from (0, ch) to (cw, 0); hi from (cw, h) to (0, h - ch)
      if (lo[0][0] > lo[lo.length - 1][0]) lo.reverse(); if (hi[0][0] < hi[hi.length - 1][0]) hi.reverse();
      return [...lo.slice(1), [w, 0], [w, h], ...hi, ...[lo[0]]].filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6; });
    };
    const rnd = (v, r) => r > 0 ? Math.ceil(v / r - 1e-9) * r : v;
    const gen37 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X; const M = stMF(A.st), MB = stMF(B.st); if (Math.abs(M.a.z) < 0.8 || Math.abs(MB.a.z) > 0.8) return cp37(X);
      const BIG = v49Big(), d = +q.bolt || 20;
      const top = M.c1.z >= M.c2.z ? M.c1 : M.c2;
      // X along the beam (horizontal), from the column toward the beam's far end; the beam's bottom over the column centre
      const far = MB.c1.distanceTo(top) >= MB.c2.distanceTo(top) ? MB.c1 : MB.c2;
      const Xd = far.clone().sub(top).setZ(0); if (Xd.length() < 1e-6) return cp37(X); Xd.normalize(); const Zd = new THREE.Vector3(0, 0, 1), Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize();
      const s0 = top.clone().sub(MB.c1).dot(MB.a), P = MB.c1.clone().addScaledVector(MB.a, s0), zb = P.z - MB.h / 2 * U, zt = P.z + MB.h / 2 * U;
      const F = stFrame3(new THREE.Vector3(top.x, top.y, zb), Xd, Yd);
      const ext = v => Math.abs(M.eh.dot(v)) * M.h + Math.abs(M.es.dot(v)) * M.b, cX = ext(Xd), cY = ext(Yd), ctf = M.tf;
      const R = num(q.rnd, 0);
      // prim end plate (cap) on the column head
      const tp = rnd(num(q.tp, 0) > 0 ? num(q.tp, 0) : Math.ceil(d / 2), 0);
      let x0 = -cX / 2 + num(q.c1, 0), x1 = cX / 2 - num(q.c4, 0), yw = cY / 2 - num(q.c3, 0);
      // a given length or the rounding keeps the outer edge (against the sec end plate) and moves the inner edge
      if (num(q.hp, 0) > 0) x1 = x0 + num(q.hp, 0); if (num(q.bp, 0) > 0) yw = num(q.bp, 0) / 2;
      if (R > 0) { x1 = x0 + rnd(x1 - x0, R); yw = rnd(2 * yw, R) / 2; }
      let cap = F.box(x0 * U, x1 * U, -yw * U, yw * U, -tp * U, 0);
      cut(A.id, F.box(-BIG, BIG, -BIG, BIG, -tp * U, BIG));
      // sec end plate on the beam end, its inner face at the column's outer face (+ Picture 4)
      const te0 = blank(q.te) ? up(1.5 * MB.tw) : num(q.te, 0), xe = -cX / 2 - num(q.g4, 0);
      const nv0 = Math.max(0, num(q.bnv, 2) | 0), sv0 = list(q.bsv, nv0, 75), rowsLo = nv0 > 0 ? num(q.bdv, 75) + sv0.reduce((s, v) => s + v, 0) : 0;
      const ezt = MB.h - num(q.e2, -10), ezb = blank(q.e5) ? -(rowsLo > 0 ? rowsLo + Math.max(35, 1.5 * d) : 0) : num(q.e5, 0);   // from the beam bottom: top at h - e2, bottom at e5 (negative: below; blank: under the last bolt row + the edge distance)
      const bew = num(q.be, 0) > 0 ? num(q.be, 0) : MB.b;
      cut(B.id, F.box(-BIG, xe * U, -BIG, BIG, -BIG, BIG));
      let ep = null; if (te0 > 0) ep = F.box((xe - te0) * U, xe * U, -bew / 2 * U, bew / 2 * U, ezb * U, ezt * U);
      // washer plates (help page only): on the beam's bottom flange under the bolt heads
      const wt = num(q.wt, 0), wb = num(q.wb, 0) > 0 ? num(q.wb, 0) : 3 * d;   // across: blank = 3 d, clear of the beam's web and root radius (wh set below, from the gauge)
      // cap bolts: along the beam (X) x across (Y), down through the washer, the beam flange and the cap
      const nh = Math.max(1, num(q.bnh, 2) | 0), ng = Math.max(1, num(q.bng, 2) | 0), edg = Math.max(35, 1.5 * d);
      const sh = list(q.bsh, nh, Math.max(0, (x1 - x0 - 80) / Math.max(1, nh - 1)));
      const pX = [0]; for (const v of sh) pX.push(pX[pX.length - 1] + v); const Lb = pX[pX.length - 1];
      const o = q.brh === 'left' ? x0 + num(q.bdh, 0) : q.brh === 'right' ? x1 - num(q.bdh, 0) - Lb : (x0 + x1) / 2 + num(q.bdh, 0) - Lb / 2;
      const xs = pX.map(v => v + o), gq = num(q.bsg, 0) > 0 ? num(q.bsg, 0) : Math.max(0, MB.b - 2 * edg), ys = ng > 1 ? Array.from({ length: ng }, (_, i) => -gq / 2 + gq * i / (ng - 1)) : [0];
      const wh = num(q.wh, 0) > 0 ? num(q.wh, 0) : Math.max(2 * d, Math.min(3 * d, ng > 1 ? 2 * (gq / 2 - MB.tw / 2 - (MB.r || 0)) : 3 * d));
      const tkL = q.blrule === 'tekla', z0 = MB.tf + wt;
      const bl = []; for (const x of xs) for (const y of ys) bl.push(F.P(x * U, y * U, (z0 + (tkL ? 0 : 0.1)) * U));
      const grip = (wt + MB.tf + tp + (tkL ? 0 : 2)) * U, BB = stBolts(bl, [0, 0, -1], q.bolt, grip, U);
      const ws = []; if (wt > 0) for (const x of xs) for (const y of ys) ws.push(F.box((x - wb / 2) * U, (x + wb / 2) * U, (y - wh / 2) * U, (y + wh / 2) * U, MB.tf * U, (MB.tf + wt) * U));
      for (const hc of BB.holes) { cap = cap.subtract(hc); cut(B.id, hc); for (let i = 0; i < ws.length; i++) ws[i] = ws[i].subtract(hc); }
      // sec end plate bolts: rows from the beam bottom down, x the cap gauge, horizontal through the plate and the column flange
      const nv = Math.max(0, num(q.bnv, 2) | 0); let EB = null, nE = 0, gripE = 0;
      if (ep && nv > 0) { const sv = list(q.bsv, nv, 75), zr = [-num(q.bdv, 75)]; for (const v of sv) zr.push(zr[zr.length - 1] - v);
        const el = []; for (const z of zr) for (const y of ys) el.push(F.P((xe - te0 - (tkL ? 0 : 0.1)) * U, y * U, z * U));
        gripE = (te0 + num(q.g4, 0) + ctf + (tkL ? 0 : 2)) * U; EB = stBolts(el, Xd.toArray(), q.bolt, gripE, U); nE = el.length;
        for (const hc of EB.holes) { ep = ep.subtract(hc); cut(A.id, hc); } }
      plate('CAP PLATE', cap, tp); weld('Cap plate to column', Math.min(+q.a || 6, Math.floor(0.7 * tp * 10) / 10), 2 * (cX + cY));
      for (const w of ws) plate('WASHER PLATE', w, wt);
      bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);
      if (ep) { plate('END PLATE', ep, te0); weld('End plate to beam', Math.min(+q.a || 6, Math.floor(0.7 * te0 * 10) / 10), 2 * MB.b + 2 * (MB.h - MB.tf)); }
      if (EB) bolts(EB, nE, tkL ? tkBoltLen70(q.bolt, gripE / U) : gripE / U + 2 * q.bolt);
      // sec stiffeners: in the beam web, in the plane of the column's inner flange (+ offset), each side of the web, between the beam flanges
      const ts = blank(q.ts) ? up(1.5 * MB.tw) : num(q.ts, 0);
      if (ts > 0 && MB.p.kind === 'I') {
        const hgt = num(q.hs, 0) > 0 ? num(q.hs, 0) : MB.h - 2 * MB.tf, w = num(q.bs, 0) > 0 ? num(q.bs, 0) : MB.b / 2 - MB.tw / 2, ch = blank(q.chs) ? Math.ceil(MB.r || 0) + 5 : num(q.chs, 0);
        const xs0 = cX / 2 - ctf / 2 + num(q.so, 0), pg = out37(w, hgt, ch, ch, q.chty || 'line');
        for (const sg of [-1, 1]) {
          const sv = Yd.clone().multiplyScalar(sg), n = new THREE.Vector3().crossVectors(sv, Zd);
          const og = F.P(xs0 * U, sg * MB.tw / 2 * U, MB.tf * U).addScaledVector(n, -ts / 2 * U);
          const m = C.placeInFrame(C.extrudeRegions([{ outer: pg.map(p => [p[0] * U, p[1] * U]), holes: [] }], ts * U)[0], { origin: og.toArray(), u: sv.toArray(), v: [0, 0, 1], n: n.toArray() });
          plate('STIFFENER', m, ts); weld('Stiffener to beam', Math.min(+q.a || 5, Math.floor(0.7 * ts * 10) / 10), 2 * w + hgt);
        }
      }
      return X.out;
    };
    FAM.CP = X => X.c && X.c.type === 'T37' && X.c.q && +X.c.q.t37 === 1 && X.B && !X.B2 ? gen37(X) : cp37(X);
  }
