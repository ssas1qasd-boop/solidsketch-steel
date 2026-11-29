  // == T27 == (main session, docs/steel/PARITY.md "T27 · Bolted cap plate (27)"; help conn_27_help_bolted_cap_plate)
  // v69 had T27 as the CP family's cap plate with stiffeners on ONE beam (picks column, beam). Tekla's 27 (2025: "connects a column or a beam to
  // a maximum of 10 beams using a base plate"; video sgBzqi2n2Yg, Gani sk: two beams meeting end to end over a column, picks beam, column,
  // beam): ONE base plate on the column top under the beams, a bolt grid through the plate and the beams' bottom flanges (Bolts tab:
  // across the beams, along the beams, both Middle; a bolt with no flange over it - within the edge tolerance - is deleted). Picture 4: the
  // plate's offset beyond the main part (column) edges, Picture 3: beyond the secondary parts' (beams') edges across. Not built: stiffeners
  // (W profiles), corner cuts, condensation holes. Only for components saved after v70 ('t27: 1', three parts, one of them vertical); older
  // models keep v69's plate.
  Object.assign(CONN.T27, { parts: CONN.T142.parts.slice() });   // the standard 'mss' pick prompts (main part, secondary part 1, secondary part 2)
  { const e = TK.find(x => x.n === '27' && /cap/i.test(x.name)); if (e) e.pk = 'mss'; }
  Object.assign(CONN.T27.def, { t27: 1, bpt: 20, bpb: '', bph: '', o3: 0, o4: 0, nv: 2, sv: '', nh: 4, sh: '', etol: 25 });
  Object.assign(ST_LBL, { t27: 'Bolted cap plate (27) as Tekla (one base plate under the beams)', bpt: 'Base plate thickness', bpb: 'Base plate width (across the beams)',
    bph: 'Base plate length (along the beams)', o3: 'Base plate offset from the secondary part edge', o4: 'Base plate offset from the main part edge', nv: 'Bolts across the beams',
    sv: 'Bolt spacing across the beams', nh: 'Bolts along the beams', sh: 'Bolt spacing along the beams', etol: 'Edge tolerance for deleting bolts' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T27 = { help: 'conn_27_help_bolted_cap_plate', tabs: [
      { name: 'Picture', pic: 'seat', dims: [
        TKF('o3', '3', { at: [80, 20], tip: 'Base plate offset from the secondary part edge (across the beams)' }), TKF('o4', '4', { at: [80, 80], tip: 'Base plate offset from the main part edge' })],
        groups: [offG('Not built', ['1 · Horizontal corner cut', '2 · Vertical corner cut'])] },
      { name: 'Parts', parts: [['Base Plate', 'BASE PLATE', { t: 'bpt', b: 'bpb', h: 'bph' }]], groups: [offG('Not built', ['Stiffeners'])] },
      { name: 'Parameters', groups: [offG('Not built', ['Plate wrap around', 'Condensation hole sides 1-4', 'Condensation holes diameter', 'Base plate corner shape'])] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('nv', '3', { at: [64, 50], tip: 'Number of bolts across the beams' }), TKF('sv', '4', { type: 'list', at: [80, 50], ph: 'auto', tip: 'Bolt spacing across the beams (blank = the narrowest beam flange less 2 x max(35, 1.5 d))' }),
        TKF('nh', '3', { at: [20, 95], tip: 'Number of bolts along the beams' }), TKF('sh', '4', { type: 'list', at: [40, 95], ph: 'auto', tip: 'Bolt spacing along the beams, one value per space (blank = even over the plate less 2 x 40)' }),
        TKF('etol', 'Edge tolerance for deleting bolts', { at: [20, 108], tip: 'A bolt closer than this to a beam flange edge (or under no flange) is deleted' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Stiffeners', groups: [offG('Not built', ['Stiffeners (W profiles)'])] }].filter(Boolean) };
  }
  {
    const cp27 = FAM.CP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = String(v || '').trim().split(/[\s,]+/).map(Number).filter(x => isFinite(x) && x > 0); const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen27 = X => {
      const { U, q, cut, plate, bolts, weld } = X; const BIG = v49Big();
      const all = [X.A, X.B, X.B2].filter(Boolean), Ms = all.map(b => stMF(b.st));
      const ci = Ms.findIndex(M => Math.abs(M.a.z) > 0.8); if (ci < 0) return cp27(X);   // no column among the parts: v69
      const C = all[ci], M = Ms[ci], beams = all.filter((b, i) => i !== ci), BMs = Ms.filter((m, i) => i !== ci); if (!beams.length) return cp27(X);
      const top = M.c1.z >= M.c2.z ? M.c1 : M.c2, low = top === M.c1 ? M.c2 : M.c1, Zd = top.clone().sub(low).normalize();
      // X along the first beam (horizontal), away from the column
      const far = R => R.c1.distanceTo(top) >= R.c2.distanceTo(top) ? R.c1 : R.c2;
      const Xd = far(BMs[0]).clone().sub(top); Xd.addScaledVector(Zd, -Xd.dot(Zd)); if (Xd.length() < 1e-6) return cp27(X); Xd.normalize();
      const Yd = new THREE.Vector3().crossVectors(Zd, Xd).normalize(), F = stFrame3(top, Xd, Yd);
      const ext = d => (Math.abs(M.eh.dot(d)) * M.h + Math.abs(M.es.dot(d)) * M.b), cX = ext(Xd) * U, cY = ext(Yd) * U;
      // each beam's bottom face height over the column centre, its centre line in plan (y offset) and half flange width
      const bm = BMs.map(R => { const up = R.eh.clone().multiplyScalar(R.eh.dot(Zd) >= 0 ? 1 : -1), d = R.c2.clone().sub(R.c1).normalize();
        const bot = R.c1.clone().addScaledVector(up, -R.h / 2 * U); const s = top.clone().sub(bot).dot(d) / Math.max(1e-9, d.dot(d)); const P = bot.clone().addScaledVector(d, s);
        return { R, d, P, zb: P.clone().sub(top).dot(Zd), hb: R.b / 2 * U }; });
      const zt = Math.min(...bm.map(b => b.zb)), tp = num(q.bpt, 20) * U, o3 = num(q.o3, 0) * U, o4 = num(q.o4, 0) * U;
      const L = num(q.bph, 0) * U > 0 ? num(q.bph, 0) * U : cX + 2 * o4, W = num(q.bpb, 0) * U > 0 ? num(q.bpb, 0) * U : Math.max(cY + 2 * o4, Math.max(...bm.map(b => 2 * b.hb)) + 2 * o3);
      let bp = F.box(-L / 2, L / 2, -W / 2, W / 2, zt - tp, zt);
      // the bolt grid (Middle / Middle): across the beams (Y) and along them (X)
      const nv = Math.max(1, num(q.nv, 2) | 0), nh = Math.max(1, num(q.nh, 4) | 0), edg = Math.max(35, 1.5 * q.bolt);
      const sv = list(q.sv, nv, Math.max(0, Math.min(...bm.map(b => 2 * b.hb / U)) - 2 * edg)), sh = list(q.sh, nh, Math.max(0, (L / U - 80) / Math.max(1, nh - 1)));
      const ax = (sp) => { const p = [0]; for (const v of sp) p.push(p[p.length - 1] + v * U); const m = p[p.length - 1] / 2; return p.map(v => v - m); };
      const ys = ax(sv), xs = ax(sh), etol = num(q.etol, 25) * U, tkL = q.blrule === 'tekla';
      const per = beams.map(() => []);
      for (const x of xs) for (const y of ys) {
        const P = F.P(x, y, 0);
        // the beam over this point: its axis line passes the plan point within its half flange less the edge tolerance, and the point lies along it
        let k = -1; for (let i = 0; i < bm.length; i++) { const b = bm[i], v = P.clone().sub(b.P); const s = v.dot(b.d); const w = v.clone().addScaledVector(b.d, -s); w.addScaledVector(Zd, -w.dot(Zd));
          const R = b.R; const sMin = R.c1.clone().sub(b.P).dot(b.d), sMax = R.c2.clone().sub(b.P).dot(b.d);
          if (w.length() <= b.hb - etol + 1e-6 && s >= Math.min(sMin, sMax) + etol - 1e-6 && s <= Math.max(sMin, sMax) - etol + 1e-6) { k = i; break; } }
        if (k >= 0) per[k].push(F.P(x, y, zt - tp - (tkL ? 0 : 0.1 * U)));
      }
      cut(C.id, F.box(-BIG, BIG, -BIG, BIG, zt - tp, BIG));
      const groups = [];
      for (let i = 0; i < beams.length; i++) { if (!per[i].length) continue;
        const grip = tp + bm[i].R.tf * U + (tkL ? 0 : 2 * U), BB = stBolts(per[i], Zd.toArray(), q.bolt, grip, U);
        for (const hc of BB.holes) { bp = bp.subtract(hc); cut(beams[i].id, hc); } groups.push([BB, per[i].length, grip]); }
      plate('BASE PLATE', bp, tp / U);
      for (const [BB, n, grip] of groups) bolts(BB, n, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);
      const aw = Math.min(+q.a || 6, Math.floor(0.7 * Math.round(tp / U * 10) / 10 * 10) / 10);
      const pt = (x, y, z) => F.P(x, y, z).toArray();
      weld('Base plate to column', aw, 2 * (cX + cY) / U, [pt(-cX / 2, -cY / 2, zt - tp), pt(cX / 2, -cY / 2, zt - tp), pt(cX / 2, cY / 2, zt - tp), pt(-cX / 2, cY / 2, zt - tp)]);
      return X.out;
    };
    FAM.CP = X => X.c && X.c.type === 'T27' && X.c.q && +X.c.q.t27 === 1 && X.B && X.B2 ? gen27(X) : cp27(X);
  }
