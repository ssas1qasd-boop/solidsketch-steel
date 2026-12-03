  // == T1014 == (main session, docs/steel/PARITY.md "T1014 · Stiffened base plate (1014)"; videos GTEllBic1K8 (inch) and qaf63qsjFuU)
  // v69 had 1014 as the BP family's base plate with v69's stiffener choice (flange / web / box: a 25 mm high end, no chamfer) and the
  // anchor layout by count (2 / 4 / 6 / 8). Tekla's 1014 (video 2, Bright Data 720p frames 5:40-11:40): Bolts tab = a grid, 'lengthwise'
  // (along the column depth) n at a spacing list, 'widthwise' n at a spacing list, edge distances (the plate = the grid + 2 x edge);
  // Stiffeners tab = web stiffeners on the column web line outside each flange (height, width out from the flange, the top outer corner
  // chamfered c1 x c2) and, as the second type, chair plates parallel to the flanges at the outer end of the web stiffeners (width across,
  // height, both top corners chamfered); video 1 (qaf63qsjFuU, HEB450) shows the third type, Tekla's 'Flange plates 4 pcs': plates at the flange
  // tips out from the flanges to the plate end ('tips'). Only when the Stiffeners tab's type 's14' is set (web / chair): blank keeps v69 (its 'stiff'
  // choice), so every saved 1014, its goldens and R13 stay as they were.
  Object.assign(CONN.T1014.def, { s14: '', bnx: '', bpx: '', bny: '', bpy: '', bex: 50, bey: 50, wst: 10, wsh: 150, wsw: '', wc1: 20, wc2: 20, fst: 10, fsb: '', fsh: 150, fsc: 25 });
  Object.assign(ST_LBL, { s14: 'Stiffeners as Tekla 1014 (web: on the web line outside the flanges; chair: and plates parallel to the flanges at their ends)',
    bnx: 'Bolts lengthwise (along the column depth; blank = v69 anchor layout)', bpx: 'Bolt spacings lengthwise', bny: 'Bolts widthwise', bpy: 'Bolt spacings widthwise',
    bex: 'Edge distance lengthwise (plate = bolts + 2 x edge)', bey: 'Edge distance widthwise', wst: 'Web stiffener thickness', wsh: 'Web stiffener height',
    wsw: 'Web stiffener width out from the flange (blank = to the plate end)', wc1: 'Web stiffener chamfer (horizontal)', wc2: 'Web stiffener chamfer (vertical)',
    fst: 'Chair plate thickness', fsb: 'Chair plate width (blank = the plate width)', fsh: 'Chair plate height', fsc: 'Chair plate chamfer' });
  {
    const T = TKD.T1014; const parts = T.tabs.find(t => t.name === 'Parts');
    if (parts) parts.parts.push(['Web plates', 'WEB STIFFENER', { t: 'wst', b: 'wsw', h: 'wsh' }], ['Flange plates', 'CHAIR PLATE', { t: 'fst', b: 'fsb', h: 'fsh' }], ['Flange plates 4 pcs', 'FLANGE PLATE', { t: 'fst', h: 'fsh' }]);
    const bi = T.tabs.findIndex(t => t.name === 'Bolts');
    const bolts14 = { name: 'Bolts 1014', pic: 'bolts', dims: [
      TKF('bnx', 'Lengthwise', { at: [64, 40], ph: 'v69', tip: 'Number of bolts along the column depth (blank = the v69 anchor layout)' }), TKF('bpx', 'spacings', { type: 'list', at: [83, 40], ph: '100', tip: 'Bolt spacings along the column depth, e.g. 177.8 or 3*177.8' }),
      TKF('bny', 'Widthwise', { at: [8, 90], tip: 'Number of bolts across the column' }), TKF('bpy', 'spacings', { type: 'list', at: [30, 90], ph: '100', tip: 'Bolt spacings across' }),
      TKF('bex', 'Edge lengthwise', { at: [8, 66], dv: 50 }), TKF('bey', 'Edge widthwise', { at: [30, 66], dv: 50 })] };
    const stiff14 = { name: 'Stiffeners', pic: 'base', dims: [
      TKF('s14', 'Type', { type: 'sel', dv: '', at: [20, 10], opts: [tkOpt('', 'v69 (Parameters: Stiffeners)'), tkOpt('web', 'Web stiffeners'), tkOpt('chair', 'Web stiffeners + flange (chair) plates'), tkOpt('tips', 'Web stiffeners + flange plates 4 pcs (at the flange tips)')] }),
      TKF('wsh', 'Web: height', { at: [20, 30], dv: 150 }), TKF('wsw', 'Web: width', { at: [20, 40], ph: 'to the plate end' }), TKF('wc1', 'Web: chamfer 1', { at: [60, 30], dv: 20 }), TKF('wc2', 'Web: chamfer 2', { at: [60, 40], dv: 20 }),
      TKF('fsb', 'Flange: width', { at: [20, 60], ph: 'plate width' }), TKF('fsh', 'Flange: height', { at: [20, 70], dv: 150 }), TKF('fsc', 'Flange: chamfer', { at: [60, 60], dv: 25 })] };
    T.tabs.splice(bi + 1, 0, bolts14, stiff14);
  }
  {
    const bp14 = FAM.BP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list14 = (s, n, dflt) => { const out = []; for (const tok of String(blank(s) ? '' : s).trim().split(/[\s,]+/)) { if (!tok) continue; const m = /^(\d+)\*(-?\d+(?:\.\d+)?)$/.exec(tok); if (m) for (let i = 0; i < +m[1]; i++) out.push(+m[2]); else if (isFinite(+tok)) out.push(+tok); }
      if (!out.length) for (let i = 0; i < n - 1; i++) out.push(dflt); while (out.length < n - 1) out.push(out[out.length - 1]); return out.slice(0, Math.max(0, n - 1)); };
    const at14 = sp => { const L = sp.reduce((a, b) => a + b, 0); const r = [-L / 2]; for (const s of sp) r.push(r[r.length - 1] + s); return r; };
    const gen14 = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; const M = stMF(A.st);
      if (Math.abs(M.a.z) <= 0.8 || q.shape === 'round' || M.p.kind === 'O' || q.bearing) return bp14(X);
      const low = M.c1.z <= M.c2.z ? M.c1 : M.c2, n = new THREE.Vector3(0, 0, 1), Xd = M.eh.clone().addScaledVector(n, -M.eh.dot(n)).normalize(), Yd = new THREE.Vector3().crossVectors(n, Xd);
      const O = low.clone(), F = stFrame3(O, Xd, Yd), t = num(q.t, 20) * U, d = +q.bolt || 20;
      let L, W; const pts = [];
      if (num(q.bnx, 0) >= 1) { const nx = num(q.bnx, 2) | 0, ny = Math.max(1, num(q.bny, 2) | 0), xs = at14(list14(q.bpx, nx, 100)), ys = at14(list14(q.bpy, ny, 100));
        for (const x of xs) for (const y of ys) pts.push([x * U, y * U]);
        L = Math.max((xs[xs.length - 1] + num(q.bex, 50)) * U, (M.h / 2 + 10) * U); W = Math.max((ys[ys.length - 1] + num(q.bey, 50)) * U, (M.b / 2 + 10) * U); }
      else { L = (M.h / 2 + num(q.ext, 0)) * U; W = (M.b / 2 + num(q.side, 0)) * U; const na = Math.max(2, q.anchors | 0), ax = M.h / 2 * U + num(q.ext, 0) * U * 0.55, ay = Math.max(M.b / 2 * U - 40 * U, 50 * U);
        if (na === 2) pts.push([0, -ay], [0, ay]); else { for (const sx of [-1, 1]) for (const sy of [-1, 1]) pts.push([sx * ax, sy * ay]); if (na >= 6) pts.push([0, -W + 45 * U], [0, W - 45 * U]); if (na >= 8) pts.push([-ax, 0], [ax, 0]); } }
      cut(A.id, stBox3(O, Xd, Yd, -L * 4, L * 4, -W * 4, W * 4, -1000 * U, t));
      const bl = pts.map(p => F.P(p[0], p[1], t + 1.2 * d * U)); const BB = stBolts(bl, [0, 0, -1], d, t + num(q.anch, 300) * U, U);
      let bp = stBox3(O, Xd, Yd, -L, L, -W, W, 0, t); for (const hc of BB.holes) bp = bp.subtract(hc);
      plate('BASE PLATE', bp, t / U); X.out.parts.push({ name: 'ANCHOR BOLTS', man: BB.man, bolts: { pts: BB.pts, ax: BB.ax, d, n: bl.length, grade: q.grade, L: Math.round(num(q.anch, 300) + t / U + 2.6 * d) } });
      const aw = +q.a || 6; weld('Column to base plate', aw, (M.p.P || 1.5) * 1000);
      // web stiffeners: on the web line, from each flange's outer face out (to the plate end or 'wsw'); the top outer corner chamfered wc1 x wc2
      const chair = q.s14 === 'chair', ws = num(q.wsw, 0) > 0 ? num(q.wsw, 0) * U : L - M.h / 2 * U, wt = num(q.wst, 10) * U, wh = num(q.wsh, 150) * U, ft = num(q.fst, 10) * U;
      const len = chair ? ws - ft : ws;
      if (q.s14 !== 'tips' && len > 1 * U && wt > 0) for (const sx of [-1, 1]) { const FS = stFrame3(F.P(sx * M.h / 2 * U, 0, t), Xd.clone().multiplyScalar(sx), n);
        const c1 = Math.min(num(q.wc1, 20) * U, len / 2), c2 = Math.min(num(q.wc2, 20) * U, wh / 2);
        plate('WEB STIFFENER', FS.poly([[0, 0], [len, 0], [len, wh - c2], [len - c1, wh], [0, wh]], -wt / 2, wt / 2), wt / U);
        weld('Web stiffener to column and plate', Math.min(aw, Math.floor(0.7 * wt / U * 10) / 10), 2 * (len + wh) / U); }
      // chair plates: parallel to the flanges, their outer face at the web stiffeners' end; both top corners chamfered
      if (chair && ft > 0) { const fb = num(q.fsb, 0) > 0 ? num(q.fsb, 0) * U : 2 * W, fh = num(q.fsh, 150) * U, c = Math.min(num(q.fsc, 25) * U, fb / 4, fh / 2);
        for (const sx of [-1, 1]) { const FC = stFrame3(F.P(sx * (M.h / 2 * U + ws - ft / 2), 0, t), Yd, n);
          plate('CHAIR PLATE', FC.poly([[-fb / 2, 0], [fb / 2, 0], [fb / 2, fh - c], [fb / 2 - c, fh], [-fb / 2 + c, fh], [-fb / 2, fh - c]], -ft / 2, ft / 2), ft / U);
          weld('Chair plate to stiffener and plate', Math.min(aw, Math.floor(0.7 * ft / U * 10) / 10), 2 * (fb + fh) / U); } }
      // flange plates (4 pcs, Tekla's 'Flange plates 4 pcs'): at the flange tips, out from each flange's outer face to the plate end; the top outer corner chamfered
      // with the flange plates 4 pcs, Tekla's web plates close the H between the flange tips (parallel to the web; both top corners chamfered)
      if (q.s14 === 'tips' && wt > 0) { const xl = (M.h / 2 - M.tf) * U, c1 = Math.min(num(q.wc1, 20) * U, xl / 2), c2 = Math.min(num(q.wc2, 20) * U, wh / 2);
        for (const sy of [-1, 1]) { const FW = stFrame3(F.P(0, sy * (M.b / 2 * U - wt / 2), t), Xd, n);
          plate('WEB STIFFENER', FW.poly([[-xl, 0], [xl, 0], [xl, wh - c2], [xl - c1, wh], [-xl + c1, wh], [-xl, wh - c2]], -wt / 2, wt / 2), wt / U);
          weld('Web plate to column and plate', Math.min(aw, Math.floor(0.7 * wt / U * 10) / 10), 2 * (2 * xl + wh) / U); } }
      if (q.s14 === 'tips' && ft > 0) { const fh = num(q.fsh, 150) * U, fl = L - M.h / 2 * U, c = Math.min(num(q.fsc, 25) * U, fl / 2, fh / 2);
        if (fl > 1 * U) for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const FT = stFrame3(F.P(sx * M.h / 2 * U, sy * (M.b / 2 * U - ft / 2), t), Xd.clone().multiplyScalar(sx), n);
          plate('FLANGE PLATE', FT.poly([[0, 0], [fl, 0], [fl, fh - c], [fl - c, fh], [0, fh]], -ft / 2, ft / 2), ft / U);
          weld('Flange plate to column and plate', Math.min(aw, Math.floor(0.7 * ft / U * 10) / 10), 2 * (fl + fh) / U); } }
      return X.out;
    };
    FAM.BP = X => X.c && X.c.type === 'T1014' && X.q && (X.q.s14 === 'web' || X.q.s14 === 'chair' || X.q.s14 === 'tips') ? gen14(X) : bp14(X);
  }
