  // == T60 == (main session, docs/steel/PARITY.md "T60 · Seat type 5 (60)"; help page 404; one video (ydbu5ZglvpE, Gani sk, inch))
  // v69 had T60 as the SE family's seat angle under the secondary on a column face (L100*100*12, two bolts in each leg).
  // Tekla's Seat type 5 (60) (video ydbu5ZglvpE: W16X40 main beam, a W16X40 secondary over its top flange; Parts seat profile
  // L 5 x 3 15/16 x 3/16; Bolts 7/8" A325N, tolerance 1/16, slotted, 1 along at 2" from the heel, 2 across at 4 1/2" with 2" edges):
  // the seat angle lies on the main beam's top flange with its vertical leg hanging down past the flange tip, the secondary's web
  // stands on the horizontal leg (welded), its lower part (bottom flange and the web under the seat) cut back past the vertical leg;
  // bolts down through the horizontal leg and the main's top flange. Picture: the secondary end from the seat toe (top), the seat Z
  // offset over the main flange (left), the cut length from the main web (bottom). Bolts tab: the seat Z offset if no bolts, the edge
  // tolerance for deleting bolts, bolts eliminated by number. Not built: the Parameters tab (not shown in the video).
  // Only for components saved after v70 ('t60: 1') on a horizontal main beam with the secondary's end over its top flange and the
  // secondary's top above it; v69's seat stays for the other cases (seats on a column face, R12 / R13).
  Object.assign(CONN.T60.def, { t60: 1, g1: 0, sz: 0, c3: '', pt: '', pb: '', ph: '', sl: '', bnh: 1, bsh: '', be1: 50, bnv: 2, bsv: '100', bet: 50, beb: 50, bdv: 0, szn: 0, etol: '', elim: '' });
  Object.assign(ST_LBL, { t60: 'Seat type 5 (60) as Tekla (seat angle on the main beam top flange under the secondary web)', g1: 'Secondary end from the seat toe', sz: 'Seat Z offset over the main flange',
    c3: 'Secondary cut length from the main web (blank: past the seat vertical leg)', pt: 'Seat thickness', pb: 'Seat vertical leg', ph: 'Seat horizontal leg', sl: 'Seat length if no bolts',
    be1: 'Bolt edge from the seat heel', bet: 'Bolt edge (top)', beb: 'Bolt edge (bottom)', szn: 'Seat Z offset (if no bolts)', etol: 'Edge tolerance for deleting bolts', elim: 'Eliminate bolts (numbers, e.g. 1 3 10)' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T60 = { help: 'conn_60_help', tabs: [
      { name: 'Picture', pic: 'seat', dims: [
        TKF('g1', 'Gap', { at: [62, 22], dv: 0, tip: 'Secondary end from the seat toe (positive: toward the seat heel)' }),
        TKF('sz', 'Seat offset', { at: [25, 50], dv: 0, tip: 'Seat Z offset over the main part flange' }),
        TKF('c3', 'Cut', { at: [62, 92], ph: 'auto', tip: 'Secondary cut length from the main part web (blank: past the seat vertical leg)' })] },
      { name: 'Parts', parts: [['Seat profile', 'SEAT ANGLE', { t: 'pt', b: 'pb', h: 'ph' }]],
        groups: [['Seat', [TKF('sl', 'Seat length if no Bolts', { ph: 'flange', tip: 'Seat length across the secondary when there are no bolts (blank: the secondary flange width)' })]]] },
      { name: 'Parameters', groups: [offG('Not built', ['Parameters tab (not shown in the video)'])] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('bnh', 'Bolts along the secondary', { at: [20, 95], dv: 1 }), TKF('bsh', 'Spacing', { type: 'list', at: [40, 95], ph: '70', tip: 'Bolt spacing along the secondary, one value per space; n*s repeats s n times' }),
        TKF('be1', 'Edge', { at: [20, 85], dv: 50, tip: 'First bolt from the seat heel (the vertical leg face)' }),
        TKF('bet', 'Edge', { at: [80, 30], dv: 50, tip: 'Seat edge to the first bolt across' }), TKF('bnv', 'Bolts across the secondary', { at: [80, 45], dv: 2 }),
        TKF('bsv', 'Spacing', { type: 'list', at: [90, 45], ph: '100', tip: 'Bolt spacing across the secondary' }), TKF('beb', 'Edge', { at: [80, 60], dv: 50, tip: 'Last bolt to the seat edge across' }),
        TKF('bdv', 'Offset', { at: [5, 45], dv: 0, tip: 'Bolt group offset across the secondary' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')],
          ['Seat', [TKF('szn', 'Seat Z offset (If NO Bolts)', { dv: 0 }), TKF('etol', 'Edge Tolerance for Deleting Bolts', { ph: 'none' }), TKF('elim', 'Eliminate Bolts ie 1 3 10', { type: 'list', ph: 'none' })]]] },
      tab('Design')].filter(Boolean) };
  }
  {
    const se60 = FAM.SE, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen60 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X; const MA = stMF(A.st), MB = stMF(B.st);
      if (Math.abs(MA.a.z) > 0.2 || Math.abs(MB.a.z) > 0.2 || Math.abs(MA.eh.z) < 0.9 || Math.abs(MB.eh.z) < 0.9 || MA.p.kind !== 'I') return null;
      // the frame: origin on the main axis (plan) at the secondary's near end, z on the main top; X across the main toward the secondary, Y along the main
      const Ah = new THREE.Vector3(MA.a.x, MA.a.y, 0).normalize(), near = MB.c1.clone().sub(MA.c1).cross(MA.a).length() <= MB.c2.clone().sub(MA.c1).cross(MA.a).length() ? MB.c1 : MB.c2, far = near === MB.c1 ? MB.c2 : MB.c1;
      const sA = near.clone().sub(MA.c1).dot(MA.a), PA = MA.c1.clone().addScaledVector(MA.a, sA), dpl = new THREE.Vector3(near.x - PA.x, near.y - PA.y, 0);
      const ztop = PA.z + MA.h / 2 * U, zBt = near.z + MB.h / 2 * U;
      if (dpl.length() > (MA.b / 2 + 50) * U || !(zBt > ztop + 1 * U)) return null;
      const Zd = new THREE.Vector3(0, 0, 1); let Xd = new THREE.Vector3().crossVectors(Zd, Ah); const fd = new THREE.Vector3(far.x - near.x, far.y - near.y, 0);
      if (Math.abs(fd.dot(Xd)) < 1e-6 * fd.length() || fd.length() < 1e-6) return null; if (fd.dot(Xd) < 0) Xd.negate(); const Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize();
      const O = new THREE.Vector3(PA.x, PA.y, ztop), F = stFrame3(O, Xd, Yd), BIG = v49Big(), d = +q.bolt || 20;
      // the secondary web line in the frame (y at a given x)
      const nl = near.clone().sub(O), bx = nl.dot(Xd) / U, by = nl.dot(Yd) / U, kx = fd.dot(Yd) / fd.dot(Xd), yB = x => by + (x - bx) * kx;
      const zBb = (near.z - O.z) / U - MB.h / 2;
      // the seat angle: horizontal leg ph on the flange (+ offset), vertical leg pb down past the flange tip, thickness pt
      const t = num(q.pt, 0) > 0 ? num(q.pt, 0) : 10, hb = num(q.pb, 0) > 0 ? num(q.pb, 0) : 100, hh = num(q.ph, 0) > 0 ? num(q.ph, 0) : 100;
      const xt = MA.b / 2, xh = xt + t, x0 = xh - hh;
      // bolts: along X from the heel, across Y centred on the secondary web
      const nh = Math.max(0, num(q.bnh, 1) | 0), nv = Math.max(0, num(q.bnv, 2) | 0);
      const sh = list(q.bsh, Math.max(nh, 1), 70), sv = list(q.bsv, Math.max(nv, 1), 100), et = num(q.bet, 50), eb = num(q.beb, 50);
      const L = nh > 0 && nv > 0 ? et + sv.reduce((a, b) => a + b, 0) + eb : (num(q.sl, 0) > 0 ? num(q.sl, 0) : MB.b);
      const xs = []; if (nh > 0) { let x = xh - num(q.be1, 50); xs.push(x); for (const s of sh) xs.push(x -= s); }
      const yc = yB(xh - hh / 2), ys = []; if (nv > 0) { let y = yc - L / 2 + et + num(q.bdv, 0); ys.push(y); for (const s of sv) ys.push(y += s); }
      const elim = new Set(String(blank(q.elim) ? '' : q.elim).trim().split(/[\s,]+/).filter(v => isFinite(+v) && +v > 0).map(v => Math.floor(+v))), tol = num(q.etol, 0);
      let pts = [], i = 0; for (const x of xs) for (const y of ys) { i++; if (elim.has(i)) continue;
        if (tol > 0 && Math.min(xt - x, x - x0, y - (yc - L / 2), yc + L / 2 - y) < tol) continue; pts.push([x, y]); }
      const zs = num(q.sz, 0) + (pts.length ? 0 : num(q.szn, 0));
      const outer = [[x0, zs], [xt, zs], [xt, zs + t - hb], [xh, zs + t - hb], [xh, zs + t], [x0, zs + t]].map(p => [p[0] * U, p[1] * U]);
      const n = new THREE.Vector3().crossVectors(Xd, Zd);
      let s = C.placeInFrame(C.extrudeRegions([{ outer, holes: [] }], L * U)[0], { origin: F.P(0, (yc + L / 2) * U, 0).toArray(), u: Xd.toArray(), v: [0, 0, 1], n: n.toArray() });
      // the secondary: end at the seat toe + g1, its lower part cut back to the cut length (blank: past the vertical leg)
      const xe = x0 + num(q.g1, 0), xc = num(q.c3, 0) > 0 ? num(q.c3, 0) : xh;
      cut(B.id, F.box(-BIG, xe * U, -BIG, BIG, -BIG, BIG));
      if (zBb < zs + t) cut(B.id, F.box(-BIG, xc * U, -BIG, BIG, -BIG, (zs + t) * U));
      const grip = (t + MA.tf + zs + 2) * U, tkL = q.blrule === 'tekla';
      if (pts.length) { const bl = pts.map(([x, y]) => F.P(x * U, y * U, (zs + t + 0.1) * U)); const BB = stBolts(bl, [0, 0, -1], q.bolt, grip, U);
        for (const hc of BB.holes) { s = s.subtract(hc); cut(A.id, hc); }
        plate('SEAT ANGLE', s, t, `L${hh}*${hb}*${t}`); bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt); }
      else { plate('SEAT ANGLE', s, t, `L${hh}*${hb}*${t}`); weld('Seat to main part', Math.min(+q.a || 6, Math.floor(0.7 * Math.floor(t) * 10) / 10), 2 * L); }
      weld('Seat to secondary', Math.min(+q.a || 6, Math.floor(0.7 * Math.floor(t) * 10) / 10), 2 * hh);
      return X.out || true;
    };
    FAM.SE = X => { if (X.c && X.c.type === 'T60' && X.c.q && +X.c.q.t60 === 1 && X.B) { const r = gen60(X); if (r !== null) return r === true ? undefined : r; } return se60(X); };
  }
