  // == T39 == (main session, docs/steel/PARITY.md "T39 · Seating (39)"; help conn_39_help; one video (9GSUvvBIFp0) + the help page)
  // v69 had T39 as the CP family's cap plate (v69 T39 dialog: plate size Lp / Wp, bolt positions xsAt; R12 / R13's MBC2001 cap uses it).
  // Tekla's Seating (39) (help: "an end plate is welded to the column head and bolted to the lower flanges of one or two beams; stiffeners
  // only with a thickness; washer plates only with a thickness"; video 9GSUvvBIFp0, Tritio Darma, Tekla 2021: UC254*254*73 column under a
  // continuous beam, Parts stiffeners 10, Bolts 3 along x 2 across, Middle / Middle): the end plate (cap) on the column head, its edges
  // Picture 3 from the column edges; the bolt grid (horizontal group along the beam, vertical group across) through the cap and the beam
  // flange (with two beams: one group under each beam); sec stiffeners each side of the beam web in the column flange planes (both flanges),
  // between the beam flanges less the gap; washer plates; two beams meeting over the column with a gap (Picture: distance between the
  // beams), their ends cut square. Not built: the Holes tab, staggering, the bevel end cut, the stiffener angle (square to a sloped beam).
  // Only for components saved after v70 ('t39: 1', a vertical main part, no Lp plate size, not the crossing kind); v69's cap stays for
  // older ones and for a given Lp (R12 / R13's MBC2001).
  Object.assign(CONN.T39.def, { t39: 1, te: '', bp: '', hp: '', c1: 0, c2: 0, g2: 10, st: '', sg: 0, so: 0, chs: '', chty: 'line', bs: '', hs: '',
    wt: '', wb: '', wh: '', rnd: '', bnh: 2, bsh: '', bdh: 0, brh: 'middle', bnv: 2, bsv: '', bdv: 0, brv: 'middle' });
  Object.assign(ST_LBL, { te: 'End plate thickness (blank: d / 2)', st: 'Stiffener thickness (blank: no stiffeners)', t39: 'Seating (39) as Tekla (end plate on the column head, bolts through the beam flanges, stiffeners in the column flange planes)', g2: 'Distance between the two beams',
    c1: 'End plate edge from the column edge along the beam (positive: inward)', c2: 'End plate edge from the column edge across the beam (positive: inward)', sg: 'Stiffener gap to the beam flanges',
    so: 'Stiffener offset from the column flange planes (positive: outward)', bnh: 'Bolts along the beam', bsh: 'Bolt spacing along the beam (n*s allowed)', bnv: 'Bolts across the beam', bsv: 'Bolt gauge across the beam' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T39 = { help: 'conn_39_help', tabs: [
      { name: 'Picture', pic: 'seat', dims: [
        TKF('g2', 'Gap', { at: [30, 10], dv: 10, tip: 'Distance between the two beams (two beams only)' }),
        TKF('sg', 'Gap', { at: [90, 25], dv: 0, tip: 'Stiffener gap to the beam flanges' }),
        TKF('c1', '3', { at: [45, 90], dv: 0, tip: 'End plate edge distance from the column edge along the beam (positive: inward)' }),
        TKF('c2', '3', { at: [80, 90], dv: 0, tip: 'End plate edge distance from the column edge across the beam (positive: inward)' }),
        TKF('so', 'Stiffener position', { at: [62, 90], dv: 0, tip: 'Stiffener offset from the column flange planes (positive: outward)' })],
        groups: [offG('Not built', ['Beam end cut: Bevel (Square is built)'])] },
      { name: 'Parts', parts: [['End plate', 'END PLATE', { t: 'te', b: 'bp', h: 'hp' }], ['Stiffeners', 'STIFFENER', { t: 'st', b: 'bs', h: 'hs' }], ['Washer plates', 'WASHER PLATE', { t: 'wt', b: 'wb', h: 'wh' }]],
        groups: [['Round end plate dimensions', [TKF('rnd', 'Rounding value', { ph: 'none', tip: 'Plate sizes rounded up to a multiple of this' })]]] },
      { name: 'Parameters', groups: [['Chamfer', [TKF('chty', 'Chamfer type', { type: 'sel', dv: 'line', opts: [tkOpt('none', 'No chamfer'), tkOpt('line', 'Line chamfer'), tkOpt('convex', 'Convex arc chamfer'), tkOpt('concave', 'Concave arc chamfer')] }),
        TKF('chs', 'Chamfer size', { ph: 'r + 5', tip: 'Stiffener chamfer at the web corners (blank: the beam root radius + 5)' })]], offG('Not built', ['Stiffener angle (square to the beam flange)', 'Gap size limit', 'End plate orientation'])] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('bnh', 'Bolts along the beam', { at: [20, 95], dv: 2 }), TKF('bsh', 'Spacing', { type: 'list', at: [40, 95], ph: '70', tip: 'Bolt spacing along the beam, one value per space; n*s repeats s n times' }),
        TKF('bdh', 'Position', { at: [60, 95], dv: 0 }), TKF('brh', 'Reference', { type: 'sel', dv: 'middle', at: [75, 95], opts: [tkOpt('left', 'Left'), tkOpt('middle', 'Middle'), tkOpt('right', 'Right')] }),
        TKF('bnv', 'Bolts across the beam', { at: [80, 40], dv: 2 }), TKF('bsv', 'Gauge', { type: 'list', at: [80, 50], ph: 'auto', tip: 'Bolt spacing across the beam (blank: the flange less 2 x max(35, 1.5 d))' }),
        TKF('bdv', 'Position', { at: [80, 60], dv: 0 }), TKF('brv', 'Reference', { type: 'sel', dv: 'middle', at: [80, 70], opts: [tkOpt('top', 'Top'), tkOpt('middle', 'Middle'), tkOpt('below', 'Below')] })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Holes', groups: [offG('Not built', ['Number of holes', 'Hole positions'])] },
      tab('Design')].filter(Boolean) };
  }
  {
    const cp39 = FAM.CP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const out39 = (w, h, cw, ch, ty) => {
      if (ty === 'none' || !(cw > 0 && ch > 0)) return [[0, 0], [w, 0], [w, h], [0, h]];
      cw = Math.min(cw, w - 1); ch = Math.min(ch, h / 2 - 1); if (!(cw > 0 && ch > 0)) return [[0, 0], [w, 0], [w, h], [0, h]];
      const arc = (cx, cy, a0, a1) => { const r = []; for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; r.push([cx + cw * Math.cos(a), cy + ch * Math.sin(a)]); } return r; };
      let lo, hi;
      if (ty === 'concave') { lo = arc(0, 0, 0, Math.PI / 2); hi = arc(0, h, -Math.PI / 2, 0); }
      else if (ty === 'convex') { lo = arc(cw, ch, -Math.PI / 2, -Math.PI); hi = arc(cw, h - ch, Math.PI, Math.PI / 2); }
      else { lo = [[0, ch], [cw, 0]]; hi = [[cw, h], [0, h - ch]]; }
      if (lo[0][0] > lo[lo.length - 1][0]) lo.reverse(); if (hi[0][0] < hi[hi.length - 1][0]) hi.reverse();
      return [...lo.slice(1), [w, 0], [w, h], ...hi, ...[lo[0]]].filter((p, i, a) => { const q = a[(i + a.length - 1) % a.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-6; });
    };
    const rnd = (v, r) => r > 0 ? Math.ceil(v / r - 1e-9) * r : v;
    const gen39 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X; const M = stMF(A.st), MB = stMF(B.st); if (Math.abs(M.a.z) < 0.8 || Math.abs(MB.a.z) > 0.8) return cp39(X);
      const B2 = X.B2 || null, M2 = B2 ? stMF(B2.st) : null; if (M2 && Math.abs(M2.a.z) > 0.8) return cp39(X);
      const BIG = v49Big(), d = +q.bolt || 20;
      const top = M.c1.z >= M.c2.z ? M.c1 : M.c2;
      // X along beam 1 (horizontal), toward its far end; the frame on the beam bottom over the column centre
      const far = MB.c1.distanceTo(top) >= MB.c2.distanceTo(top) ? MB.c1 : MB.c2;
      const Xd = far.clone().sub(top).setZ(0); if (Xd.length() < 1e-6) return cp39(X); Xd.normalize(); const Zd = new THREE.Vector3(0, 0, 1), Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize();
      const s0 = top.clone().sub(MB.c1).dot(MB.a), P = MB.c1.clone().addScaledVector(MB.a, s0), zb = P.z - MB.h / 2 * U;
      const F = stFrame3(new THREE.Vector3(top.x, top.y, zb), Xd, Yd);
      const ext = v => Math.abs(M.eh.dot(v)) * M.h + Math.abs(M.es.dot(v)) * M.b, cX = ext(Xd), cY = ext(Yd), ctf = Math.abs(M.eh.dot(Xd)) >= Math.abs(M.es.dot(Xd)) ? M.tf : M.tw;
      const R = num(q.rnd, 0);
      // the end plate (cap) on the column head
      const tp = num(q.te, 0) > 0 ? num(q.te, 0) : Math.ceil(d / 2);   // te / st: v70 keys (v69's tp 20 / ts 10 stay for the Lp path)
      let x0 = -cX / 2 + num(q.c1, 0), x1 = cX / 2 - num(q.c1, 0), yw = cY / 2 - num(q.c2, 0);
      if (num(q.hp, 0) > 0) { const c = (x0 + x1) / 2; x0 = c - num(q.hp, 0) / 2; x1 = c + num(q.hp, 0) / 2; } if (num(q.bp, 0) > 0) yw = num(q.bp, 0) / 2;
      if (R > 0) { const L = rnd(x1 - x0, R), c = (x0 + x1) / 2; x0 = c - L / 2; x1 = c + L / 2; yw = rnd(2 * yw, R) / 2; }
      let cap = F.box(x0 * U, x1 * U, -yw * U, yw * U, -tp * U, 0);
      cut(A.id, F.box(-BIG, BIG, -BIG, BIG, -tp * U, BIG));
      // two beams: their ends cut square, g2 apart, over the column centre (beam 1 on +X)
      const g2 = num(q.g2, 10);
      if (M2) { cut(B.id, F.box(-BIG, g2 / 2 * U, -BIG, BIG, -BIG, BIG)); cut(B2.id, F.box(-g2 / 2 * U, BIG, -BIG, BIG, -BIG, BIG)); }
      // bolts: the horizontal group along the beam, the vertical group across; with two beams one group under each beam, centred on its half
      const nh = Math.max(1, num(q.bnh, 2) | 0), nv = Math.max(1, num(q.bnv, 2) | 0), edg = Math.max(35, 1.5 * d);
      const ax = (sp, dd, ref, lo, hi) => { const p = [0]; for (const v of sp) p.push(p[p.length - 1] + v); const L = p[p.length - 1];
        const o = ref === 'left' || ref === 'top' ? lo + dd : ref === 'right' || ref === 'below' ? hi - dd - L : (lo + hi) / 2 + dd - L / 2; return p.map(v => v + o); };
      const sh = list(q.bsh, nh, 70), gq = blank(q.bsv) ? Math.max(0, MB.b - 2 * edg) / Math.max(1, nv - 1) : 0, sv = list(q.bsv, nv, gq);
      const ys = ax(sv, num(q.bdv, 0), q.brv, -yw, yw);
      const halves = M2 ? [[g2 / 2, x1, B], [x0, -g2 / 2, B2]] : [[x0, x1, B]];
      const wt = num(q.wt, 0), wb = num(q.wb, 0) > 0 ? num(q.wb, 0) : 3 * d;
      const tkL = q.blrule === 'tekla', z0 = MB.tf + wt, grip = (wt + MB.tf + tp + (tkL ? 0 : 2)) * U;
      const groups = [], ws = [];
      for (const [h0, h1, Bp] of halves) {
        const xs = ax(sh, num(q.bdh, 0), q.brh, h0, h1); const bl = []; for (const x of xs) for (const y of ys) bl.push(F.P(x * U, y * U, (z0 + (tkL ? 0 : 0.1)) * U));
        const BB = stBolts(bl, [0, 0, -1], q.bolt, grip, U); groups.push([BB, bl.length]);
        const wh = num(q.wh, 0) > 0 ? num(q.wh, 0) : Math.max(2 * d, Math.min(3 * d, nv > 1 ? 2 * (Math.min(...ys.map(Math.abs)) - MB.tw / 2 - (MB.r || 0)) : 3 * d));
        if (wt > 0) for (const x of xs) for (const y of ys) ws.push(F.box((x - wb / 2) * U, (x + wb / 2) * U, (y - wh / 2) * U, (y + wh / 2) * U, MB.tf * U, (MB.tf + wt) * U));
        for (const hc of BB.holes) { cap = cap.subtract(hc); cut(Bp.id, hc); }
      }
      for (const [BB] of groups) for (const hc of BB.holes) for (let i = 0; i < ws.length; i++) ws[i] = ws[i].subtract(hc);
      plate('END PLATE', cap, tp); weld('End plate to column', Math.min(+q.a || 6, Math.floor(0.7 * tp * 10) / 10), 2 * (cX + cY));
      for (const w of ws) plate('WASHER PLATE', w, wt);
      for (const [BB, n] of groups) bolts(BB, n, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);
      // stiffeners (only with a thickness): each side of the beam web in both column flange planes (+ offset outward), between the flanges less the gap
      const ts = num(q.st, 0) > 0 ? num(q.st, 0) : +q.stiff ? num(q.ts, 0) : 0;   // v69's 'Stiffeners: Created' (stiff 1) with its ts still gives stiffeners
      if (ts > 0) for (const [s, Mb] of M2 ? [[1, MB], [-1, M2]] : [[1, MB], [-1, MB]]) {
        if (Mb.p.kind !== 'I') continue;
        const sgp = num(q.sg, 0), hgt = num(q.hs, 0) > 0 ? num(q.hs, 0) : Mb.h - 2 * Mb.tf - 2 * sgp, w = num(q.bs, 0) > 0 ? num(q.bs, 0) : Mb.b / 2 - Mb.tw / 2, ch = blank(q.chs) ? Math.ceil(Mb.r || 0) + 5 : num(q.chs, 0);
        if (!(hgt > 1 && w > 1)) continue;
        const xs0 = s * (cX / 2 - ctf / 2 + num(q.so, 0)), pg = out39(w, hgt, ch, ch, q.chty || 'line'), zb0 = Mb.tf + sgp + (num(q.hs, 0) > 0 ? (Mb.h - 2 * Mb.tf - 2 * sgp - hgt) / 2 : 0);
        for (const sg of [-1, 1]) {
          const svv = Yd.clone().multiplyScalar(sg), n = new THREE.Vector3().crossVectors(svv, Zd);
          const og = F.P(xs0 * U, sg * Mb.tw / 2 * U, zb0 * U).addScaledVector(n, -ts / 2 * U);
          const m = C.placeInFrame(C.extrudeRegions([{ outer: pg.map(p => [p[0] * U, p[1] * U]), holes: [] }], ts * U)[0], { origin: og.toArray(), u: svv.toArray(), v: [0, 0, 1], n: n.toArray() });
          plate('STIFFENER', m, ts); weld('Stiffener to beam', Math.min(+q.a || 5, Math.floor(0.7 * ts * 10) / 10), 2 * w + hgt);
        }
      }
      return X.out;
    };
    FAM.CP = X => X.c && X.c.type === 'T39' && X.c.q && +X.c.q.t39 === 1 && !(+X.c.q.Lp > 0) && !+X.c.q.cross && X.B ? gen39(X) : cp39(X);
  }
