  // == T30 == (main session, docs/steel/PARITY.md "T30 · Seating (30)"; help conn_30_help; one video + the help page, mm)
  // v69 had T30 as the CP family's crossing kind: a seating plate the size of both flanges + 10 in the gap and 4 bolts at 0.55 x the half
  // flanges. Tekla's Seating (30) (help: "connects two beams that cross without colliding and sit in parallel planes"; video 5UnVVz5owo0,
  // Basecamp: a beam on another beam, no gap): the bolt grid through both flanges from the Bolts tab (horizontal group along the main part,
  // vertical group along the secondary part, each with a count, spacings and a Left / Middle / Right or Top / Middle / Below reference),
  // stiffeners in the secondary part (Parts 'Sec stiffeners', the video's 10) and in the main part ('Prim stiffeners', 0 = none) at the
  // crossing, each side of the web, between the flanges less the Picture tolerances (the video's 1.5), with the Parameters chamfers at the
  // web corners (the video's 32 x 32, Line). The help-page options: the connection plate in a gap up to 50 (its thickness = the gap; square
  // or round), above 50 the connection plate on the lower beam with a vertical plate and internal stiffeners up to the upper beam, chamfer
  // types None / Line / Convex / Concave, stiffener positions from the main part edges. Not built: the 'Beam profile' plate, the secondary
  // fitting / end cut (crossing beams run on). Only for components saved after v70 ('t30: 1', two beams); older ones and the WF crossing kind
  // (which builds a T30 with q {cross: 1}) keep v69's plate.
  Object.assign(CONN.T30.def, { t30: 1, st1: 0, sb1: '', sh1: '', st2: 10, sb2: '', sh2: '', pt: '', pb: '', ph: '', ptype: 'square', ti: 10,
    tol1: 0, tol2: 1.5, d1: '', ch1: 32, cv1: 32, ch2: 32, cv2: 32, chty: 'line', bnh: 2, bsh: 70, bdh: 0, brh: 'middle', bnv: 2, bsv: 130, bdv: 0, brv: 'middle' });
  Object.assign(ST_LBL, { t30: 'Seating (30) as Tekla (bolt grid through both flanges, stiffeners in the beams, the gap plate)', st1: 'Prim stiffener thickness (0: none)',
    st2: 'Sec stiffener thickness (0: none)', pt: 'Connection plate thickness (gap over 50)', ti: 'Internal stiffener thickness', tol1: 'Main part stiffener tolerance',
    tol2: 'Secondary part stiffener tolerance', d1: 'Stiffener distance from the main part edge (blank: one pair at the crossing)', chty: 'Stiffener chamfer type',
    bnh: 'Bolts along the main part', bsh: 'Bolt spacing along the main part', bnv: 'Bolts along the secondary part', bsv: 'Bolt spacing along the secondary part' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n);
    const bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T30 = { help: 'conn_30_help', tabs: [
      { name: 'Picture', pic: 'seat', dims: [
        TKF('d1', '1', { at: [20, 20], ph: 'centre', tip: 'Distance of the stiffeners from the main part edge (blank: one pair at the crossing)' }),
        TKF('tol2', '3', { at: [80, 25], dv: 1.5, tip: 'Secondary part stiffener tolerance: the gap between the stiffener and the secondary flanges' }),
        TKF('tol1', '4', { at: [80, 75], dv: 0, tip: 'Main part stiffener tolerance: the gap between the stiffener and the main flanges' })],
        groups: [['Connection plate type', [TKF('ptype', 'Connection plate type', { type: 'sel', dv: 'square', opts: [tkOpt('square', 'Square plate'), tkOpt('round', 'Round plate')] })]],
          offG('Not built', ['2 · Secondary beam end cut', 'Secondary beam fitting', 'Beam profile plate'])] },
      { name: 'Parts', parts: [['Prim stiffeners', 'STIFFENER', { t: 'st1', b: 'sb1', h: 'sh1' }], ['Plate', 'SEATING PLATE', { t: 'pt', b: 'pb', h: 'ph' }],
        ['Sec stiffeners', 'STIFFENER', { t: 'st2', b: 'sb2', h: 'sh2' }], ['Int stiffeners', 'STIFFENER', { t: 'ti' }]] },
      { name: 'Parameters', pic: 'seat', dims: [
        TKF('ch1', '1', { at: [20, 80], dv: 32, tip: 'Main part stiffener chamfer, horizontal' }), TKF('cv1', '2', { at: [35, 80], dv: 32, tip: 'Main part stiffener chamfer, vertical' }),
        TKF('ch2', '1', { at: [70, 20], dv: 32, tip: 'Secondary part stiffener chamfer, horizontal' }), TKF('cv2', '2', { at: [85, 20], dv: 32, tip: 'Secondary part stiffener chamfer, vertical' })],
        groups: [['Chamfer', [TKF('chty', 'Chamfer type', { type: 'sel', dv: 'line', opts: [tkOpt('none', 'No chamfer'), tkOpt('line', 'Line chamfer'), tkOpt('convex', 'Convex chamfer'), tkOpt('concave', 'Concave chamfer')] })]]] },
      tab('General'),
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('bnh', 'Bolts along the main part', { at: [20, 95], dv: 2 }), TKF('bsh', 'Spacing', { type: 'list', at: [40, 95], dv: 70, tip: 'Bolt spacing along the main part, one value per space' }),
        TKF('bdh', 'Position', { at: [60, 95], dv: 0 }), TKF('brh', 'Reference', { type: 'sel', dv: 'middle', at: [75, 95], opts: [tkOpt('left', 'Left'), tkOpt('middle', 'Middle'), tkOpt('right', 'Right')] }),
        TKF('bnv', 'Bolts along the secondary part', { at: [80, 40], dv: 2 }), TKF('bsv', 'Spacing', { type: 'list', at: [80, 50], dv: 130, tip: 'Bolt spacing along the secondary part, one value per space' }),
        TKF('bdv', 'Position', { at: [80, 60], dv: 0 }), TKF('brv', 'Reference', { type: 'sel', dv: 'middle', at: [80, 70], opts: [tkOpt('top', 'Top'), tkOpt('middle', 'Middle'), tkOpt('below', 'Below')] })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('Design')].filter(Boolean) };
  }
  {
    const cp30 = FAM.CP, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = String(v === undefined || v === null ? '' : v).trim().split(/[\s,]+/).map(Number).filter(x => isFinite(x) && x > 0); const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    // the stiffener outline in its plane: [w] out from the web face (x), [h] up (y), chamfers cw x ch at the two web corners (x = 0)
    const out30 = (w, h, cw, ch, ty) => {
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
    const gen30 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X; const MA = stMF(A.st), MB = stMF(B.st);
      if (Math.abs(MA.a.z) > 0.8 || Math.abs(MB.a.z) > 0.8) return cp30(X);
      const n0 = new THREE.Vector3().crossVectors(MA.a, MB.a); if (n0.length() < 1e-6) return cp30(X);
      const pA = MA.c1, pB = MB.c1, w0 = pA.clone().sub(pB), a1 = MA.a, a2 = MB.a; const b = a1.dot(a2), d = a1.dot(w0), e = a2.dot(w0), den = 1 - b * b;
      const s1 = (b * e - d) / den, s2 = (e - b * d) / den; const PA = pA.clone().addScaledVector(a1, s1), PB = pB.clone().addScaledVector(a2, s2);
      const lowA = PA.z <= PB.z, lo = lowA ? MA : MB, hi = lowA ? MB : MA, Plo = lowA ? PA : PB, Phi = lowA ? PB : PA, loId = lowA ? A.id : B.id, hiId = lowA ? B.id : A.id;
      const ztop = Plo.z + lo.h / 2 * U, zbot = Phi.z - hi.h / 2 * U, gap = zbot - ztop;
      // plan directions: am along the main part, as along the secondary part; the crossing point C on the lower beam's top
      const flat = v => { const r = v.clone().setZ(0); return r.normalize(); };
      const am = flat(MA.a), as = flat(MB.a), sn = Math.abs(am.x * as.y - am.y * as.x); if (sn < 1e-3) return cp30(X);
      const K = new THREE.Vector3(Phi.x, Phi.y, ztop);
      const Ws = MB.b / sn, Wm = MA.b / sn;   // the secondary flange measured along the main part, the main flange along the secondary part
      // bolt grid
      const nh = Math.max(1, num(q.bnh, 2) | 0), nv = Math.max(1, num(q.bnv, 2) | 0);
      const ax = (sp, dd, ref, ext) => { const p = [0]; for (const v of sp) p.push(p[p.length - 1] + v); const L = p[p.length - 1];
        const o = ref === 'left' || ref === 'top' ? -ext / 2 + dd : ref === 'right' || ref === 'below' ? ext / 2 - dd - L : dd - L / 2; return p.map(v => v + o); };
      const xs = ax(list(q.bsh, nh, 70), num(q.bdh, 0), q.brh, Ws), ys = ax(list(q.bsv, nv, 130), num(q.bdv, 0), q.brv, Wm);
      const tkL = q.blrule === 'tekla', big = gap > 50 * U;
      // gap plates
      let pl = null, ptk = 0;
      const pY = new THREE.Vector3(0, 0, 1).cross(am).normalize();
      if (gap > 0.5 * U && !big) {
        ptk = gap; const pb = num(q.pb, 0) > 0 ? num(q.pb, 0) * U : (Ws + 20) * U, ph = num(q.ph, 0) > 0 ? num(q.ph, 0) * U : (MA.b + 20) * U;
        if (q.ptype === 'round') { const r = Math.max(pb, ph) / 2;
          pl = C.placeInFrame(C.extrudeRegions([{ outer: Array.from({ length: 32 }, (_, i) => [r * Math.cos(i * Math.PI / 16), r * Math.sin(i * Math.PI / 16)]), holes: [] }], gap)[0], { origin: K.toArray(), u: am.toArray(), v: pY.toArray(), n: [0, 0, 1] }); }
        else pl = stBox3(K, am, pY, -pb / 2, pb / 2, -ph / 2, ph / 2, 0, gap);
      }
      let vp = null; const istf = [];
      if (big) {   // over 50: the connection plate on the lower beam, a vertical plate under the upper beam's web, internal stiffeners each side
        const t = num(q.pt, 0) > 0 ? num(q.pt, 0) : Math.max(10, Math.ceil(q.bolt / 2)); ptk = t * U;
        const hiA = lowA ? as : am, hiY = new THREE.Vector3(0, 0, 1).cross(hiA).normalize(), hiB = hi.b, loEx = (lowA ? Wm : Ws);
        const pb = num(q.pb, 0) > 0 ? num(q.pb, 0) * U : (Ws + 20) * U, ph = num(q.ph, 0) > 0 ? num(q.ph, 0) * U : (MA.b + 20) * U;
        pl = stBox3(K, am, pY, -pb / 2, pb / 2, -ph / 2, ph / 2, 0, ptk);
        const vl = (lowA ? MA.b / sn + 20 : MB.b / sn + 20) * U, vh = gap - ptk, vt = t * U;
        vp = stBox3(new THREE.Vector3(K.x, K.y, ztop + ptk), hiA, hiY, -Math.min(vl, loEx * U) / 2, Math.min(vl, loEx * U) / 2, -vt / 2, vt / 2, 0, vh);
        const ti = num(q.ti, 10) * U, wi = (hiB / 2 - t / 2) * U;
        if (ti > 0 && wi > 0) for (const sg of [-1, 1]) istf.push(stBox3(new THREE.Vector3(K.x, K.y, ztop + ptk), hiA, hiY, -ti / 2, ti / 2, sg > 0 ? vt / 2 : -vt / 2 - wi, sg > 0 ? vt / 2 + wi : -vt / 2, 0, vh));
      }
      // bolts: down from the top of the upper beam's bottom flange (gap up to 50) or from the connection plate top (over 50)
      const bl = []; const z0 = big ? ztop + ptk : zbot + hi.tf * U;
      for (const x of xs) for (const y of ys) bl.push(K.clone().setZ(z0 + (tkL ? 0 : 0.1 * U)).addScaledVector(am, x * U).addScaledVector(as, y * U));
      const grip = (big ? ptk + lo.tf * U : hi.tf * U + Math.max(0, gap) + lo.tf * U) + (tkL ? 0 : 2 * U);
      const BB = stBolts(bl, [0, 0, -1], q.bolt, grip, U);
      for (const hc of BB.holes) { if (!big) cut(hiId, hc); cut(loId, hc); if (pl) pl = pl.subtract(hc); }
      if (pl) plate('SEATING PLATE', pl, ptk / U);
      if (vp) { const vlen = Math.min(lowA ? MA.b / sn + 20 : MB.b / sn + 20, lowA ? Wm : Ws); plate('VERTICAL PLATE', vp, ptk / U);
        weld('Vertical plate to upper beam', Math.min(+q.a || 5, 6), 2 * vlen); weld('Vertical plate to connection plate', Math.min(+q.a || 5, 6), 2 * vlen); }
      for (const s of istf) { plate('STIFFENER', s, num(q.ti, 10)); weld('Internal stiffener', Math.min(+q.a || 5, 6), 2 * (hi.b / 2) + 2 * (gap - ptk) / U); }
      bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);
      // stiffeners in a beam M (axis plan dir u) at the crossing: each side of the web, between the flanges less tol
      const stiff = (M, Pc, other, ts, sb, sh, tol, cw, ch, k) => {
        if (!(ts > 0) || M.p.kind !== 'I') return; const u = flat(M.a), side = new THREE.Vector3(0, 0, 1).cross(u).normalize();
        const hgt = sh > 0 ? sh : M.h - 2 * M.tf - 2 * tol, w = sb > 0 ? sb : M.b / 2 - M.tw / 2; if (!(hgt > 1 && w > 1)) return;
        const zb0 = Pc.z - M.h / 2 * U + (M.tf + tol) * U + (sh > 0 ? (M.h - 2 * M.tf - 2 * tol - sh) / 2 * U : 0);
        const d1 = num(q.d1, NaN); const oe = other.b / sn;   // the other part's flange measured along this part
        const pos = isFinite(d1) ? [-oe / 2 + d1, oe / 2 - d1] : [0];
        const pg = out30(w, hgt, cw, ch, q.chty || 'line');
        for (const x of pos) for (const sg of [-1, 1]) {
          const o = new THREE.Vector3(Pc.x, Pc.y, zb0).addScaledVector(u, x * U).addScaledVector(side, sg * M.tw / 2 * U);
          const sv = side.clone().multiplyScalar(sg), n = new THREE.Vector3().crossVectors(sv, new THREE.Vector3(0, 0, 1));
          const m = C.placeInFrame(C.extrudeRegions([{ outer: pg.map(p => [p[0] * U, p[1] * U]), holes: [] }], ts * U)[0], { origin: o.clone().addScaledVector(n, -ts / 2 * U).toArray(), u: sv.toArray(), v: [0, 0, 1], n: n.toArray() });
          plate('STIFFENER', m, ts); weld(k, Math.min(+q.a || 5, Math.floor(0.7 * ts * 10) / 10), 2 * w + hgt);
        }
      };
      stiff(MB, lowA ? PB : PA, MA, num(q.st2, 10), num(q.sb2, 0), num(q.sh2, 0), num(q.tol2, 1.5), num(q.ch2, 32), num(q.cv2, 32), 'Sec stiffener to secondary part');
      stiff(MA, lowA ? PA : PB, MB, num(q.st1, 0), num(q.sb1, 0), num(q.sh1, 0), num(q.tol1, 0), num(q.ch1, 32), num(q.cv1, 32), 'Prim stiffener to main part');
      return X.out;
    };
    FAM.CP = X => X.c && X.c.type === 'T30' && X.c.q && +X.c.q.t30 === 1 && X.B && !X.B2 ? gen30(X) : cp30(X);
  }
