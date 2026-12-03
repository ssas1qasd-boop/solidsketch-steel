  // == T134 == (main session, docs/steel/PARITY.md "T134 · Bolted moment connection (134)"; video Jp5LKPvpeoM (Gani sk, imperial), help conn_134_help)
  // v69 built T134 as FAM.MF with flange 'bolt' (v69 defaults: a shear tab, flange plates on both beam flanges, 3 x 2 bolts per plate at a
  // gauge from the root radius). Tekla's Bolted moment connection (134) (help: "connects a beam to a column web or flange. The shear tab is
  // welded to the main part web or flange, and bolted to the secondary part web"; objects: shear tab, flange plates (2), shim plates,
  // stiffeners, web doubler plate, bolts, welds, cuts): the upper flange plate on the beam's top flange over the upper deck fill (default 10),
  // the lower one under the bottom flange (lower deck fill default 0), both welded to the main part (CJP) and bolted to the beam flanges
  // (Upper / Lower flange bolts tabs: count / spacing along, count / gauge across, edge distances); the shear tab by Shear bolts (count /
  // spacing, edge, vertical position Top / Middle / Below); Stiffeners Top / Bottom NS / FS (C20's 186 stiffeners) in the main part at the
  // flange plates (2 mm clear of the main part's flanges, as R12's Tekla 186 stiffeners). Video 1: flange plates 1/2", stiffeners 1/4", shear M20 (3/4") 3 rows at 75 (3") 50 (2") edges, flange M20 2 across at
  // 100 (4") with 40 (1 1/2") edges, 3 along. New components only ('t134: 1'); older T134s keep v69's MF. Not built: the web doubler plate,
  // loose fills, flange plate / shear tab chamfers, staggered bolts, slotted holes (round holes are cut), the Analysis tab.
  Object.assign(CONN.T134.def, { t134: 1, a: 6, t: 10, tb: '', gap: 15, rows: 3, pitch: 75, e: 50, eh: 40, refV: 'Middle', posV: 0, cols: 1, pitchH: 75,
    tfp: 20, tfpl: 20, fpe: 0, dft: 10, dftl: 0, dfw: '', dfwl: '', fbolt: '', fx: 50, fnr: 3, fsp: '75', fe: 40, fng: 2, fg: 100,
    scr: 'both', sor: 'parallel', ssh: 'line', sgap1: '', sgap2: 2, sg1: 0, sg2: 0, sg3: 0, sg4: 0, sg5: 0, sc1: '', sc2: '', sct: 'line', sprep: '',
    stt1: '', stb1: '', sth1: '', stt2: '', stb2: '', sth2: '', stt3: '', stb3: '', sth3: '', stt4: '', stb4: '', sth4: '' });
  Object.assign(ST_LBL, { t134: 'Bolted moment connection (134) as Tekla (flange plates over deck fills, flange / shear bolt groups, Top / Bottom NS / FS stiffeners)',
    tfpl: 'Lower flange plate thickness', fpe: 'Flange plate inset from the beam flange edge', dft: 'Upper deck fill thickness', dftl: 'Lower deck fill thickness', dfw: 'Upper deck fill width', dfwl: 'Lower deck fill width',
    fbolt: 'Flange bolt size', fx: 'First flange bolt from the beam end', fnr: 'Flange bolts along', fsp: 'Flange bolt spacing along', fe: 'Flange plate end distance',
    fng: 'Flange bolts across', fg: 'Flange bolt gauge' });
  {
    const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const t186 = n => TKD.T186.tabs.find(t => t.name === n);
    const st = t186('Stiffeners'), stTab = Object.assign({}, st, { groups: (st.groups || []).map(g => g[0] === 'Stiffener creation'
      ? [g[0], [TKF('scr', 'Stiffener creation', { type: 'sel', dv: 'both', opts: [tkOpt('both', 'Stiffeners are created', 'on'), tkOpt('none', 'No stiffeners are created', 'off')] })]] : g) });
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    TKD.T134 = { help: 'conn_134_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [
        TKF('gap', '2', { at: [55, 10], dv: 15, tip: 'Cut of the secondary part (the gap between the main part and the beam end)' }),
        TKF('fpe', '4', { at: [85, 30], dv: 0, tip: 'Distance from the edge of the secondary part to the edge of the flange plate (each side)' })] },
      { name: 'Shear Pl', parts: [['Tab plate', 'SHEAR TAB', { t: 't', b: 'tb' }]] },
      { name: 'Flange Pl', parts: [['Upper flange plate', 'FLANGE PLATE', { t: 'tfp' }], ['Lower flange plate', 'FLANGE PLATE', { t: 'tfpl' }],
        ['Upper deck fill', 'SHIM PLATE', { t: 'dft', b: 'dfw' }], ['Lower deck fill', 'SHIM PLATE', { t: 'dftl', b: 'dfwl' }]], groups: [offG('Not built', ['Upper loose fill', 'Lower loose fill', 'Flange plate chamfers'])] },
      T4.find(t => t.name === 'General'), stTab,
      { name: 'Shear Blt', pic: 'bolts', dims: [
        TKF('rows', '3', { at: [70, 45], dv: 3, tip: 'Number of bolts (vertical)' }), TKF('pitch', '4', { at: [85, 45], dv: 75, tip: 'Bolt spacing (vertical)' }),
        TKF('e', '2', { at: [70, 15], dv: 50, tip: 'Bolt edge distance (vertical, top and bottom of the tab)' }),
        TKF('eh', '1', { at: [40, 92], dv: 40, tip: 'Horizontal bolt group position: bolts to the tab end / from the beam end' }),
        TKF('posV', '5', { at: [10, 30], dv: 0, tip: 'Vertical bolt group position (from the reference below)' }),
        TKF('refV', '6', { type: 'sel', at: [10, 40], dv: 'Middle', opts: [tkOpt('Top', 'Top'), tkOpt('Middle', 'Middle'), tkOpt('Below', 'Below')] })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      { name: 'Flange Blt', pic: 'bolts', dims: [
        TKF('fx', '1', { at: [40, 92], dv: 50, tip: 'Horizontal bolt group position: the first bolt from the beam end' }),
        TKF('fe', '2', { at: [85, 92], dv: 40, tip: 'Bolt edge distance: the last bolt to the flange plate end' }),
        TKF('fnr', '3', { at: [60, 80], dv: 3, tip: 'Number of bolts along the beam' }), TKF('fsp', '4', { type: 'list', at: [75, 80], ph: '75', tip: 'Bolt spacing along the beam (one value per space)' }),
        TKF('fng', '3', { at: [70, 45], dv: 2, tip: 'Number of bolts across the flange' }), TKF('fg', '4', { at: [85, 45], dv: 100, tip: 'Bolt gauge across the flange' }),
        TKF('fbolt', 'Bolt size', { ph: 'as the shear bolts', tip: 'Flange bolt size (blank: the shear bolt size)' })],
        groups: [offG('Not built', ['Staggering of bolts', 'Slots in deck fill plates', 'Slots in loose fill plates'])] },
      { name: 'Doubler plate', groups: [offG('Not built', ['Doubler plates', 'Doubler plate edge shape', 'Doubler plate cuts', 'Weld hole size'])] },
      T4.find(t => t.name === 'Design'), (TKD.T144.tabs.find(t => t.name === 'Welds') || null)].filter(Boolean) };
  }
  {
    const mf134 = FAM.MF, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const list = (v, n, d) => { const a = []; for (const t of String(blank(v) ? '' : v).trim().split(/[\s,]+/)) { const m = /^(\d+)\*([\d.]+)$/.exec(t); if (m) for (let i = 0; i < +m[1]; i++) a.push(+m[2]); else if (isFinite(+t) && +t > 0) a.push(+t); }
      const out = []; for (let i = 0; i < n - 1; i++) out.push(a.length ? (a[i] !== undefined ? a[i] : a[a.length - 1]) : d); return out; };
    const gen134 = X => {
      const { U, q, A, B, cut, plate, bolts, weld } = X;
      // the shear tab: FAM.ST (v70: vertical position, horizontal edge distance) with 134's Shear Pl / Shear Blt values
      const Xs = Object.assign({}, X, { q: Object.assign({}, FAM_DEF.ST, { t: num(q.t, 10), tb: q.tb, gap: num(q.gap, 15), rows: Math.max(1, num(q.rows, 3) | 0), pitch: num(q.pitch, 75), e: num(q.e, 50), eh: q.eh,
        refV: q.refV || 'Middle', posV: q.posV, cols: Math.max(1, num(q.cols, 1) | 0), pitchH: num(q.pitchH, 75), bolt: q.bolt, grade: q.grade, a: q.a, colstiff: 0, stiff: 0 }) });
      for (const k of Object.keys(q)) if (/^(ba_|bdel|bdir|blen|htype|sl1|sl2|srot|stag|tol)/.test(k)) Xs.q[k] = q[k];
      const n0 = X.out.parts.length; if (FAM.ST(Xs) === null) return null;
      const J = stJoint(A, B), Bp = J.B, hb = Bp.h / 2 * U, F = stFrame3(J.E, J.X, J.Y);
      const fb = num(q.fbolt, num(q.bolt, 20)), nA = Math.max(1, num(q.fnr, 3) | 0), sA = list(q.fsp, nA, 75), nX = Math.max(1, num(q.fng, 2) | 0), g = num(q.fg, 100);
      // the plates end on the main part's face (a sloped or skewed beam: cut parallel to it), the deck fills the gap off it
      const nF0 = J.flange ? J.M.eh : J.M.es, nF = nF0.clone().multiplyScalar(Math.sign(J.u.dot(nF0)) || 1), nn = nF.clone().negate(), big = 20000 * U;
      const ax = new THREE.Vector3().crossVectors(Math.abs(nn.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0), nn).normalize(), ay = new THREE.Vector3().crossVectors(nn, ax);
      const behind = off => stBox3(J.Pc.clone().addScaledVector(nF, J.fOff + off * U), ax, ay, -big, big, -big, big, 0, big);
      const sl = Math.abs(J.X.dot(nF)) < 0.9998;   // a sloped or skewed beam (else the plates simply start at the face)
      if (sl) for (let i = n0; i < X.out.parts.length; i++) { const P = X.out.parts[i]; if (P.name !== 'SHEAR TAB') continue;   // the tab back to the face and cut on it (Tekla welds it there)
        const m = P.man.getMesh(), v = m.vertProperties, np = m.numProp, Z = new THREE.Vector3().crossVectors(J.X, J.Y), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let k = 0; k < v.length; k += np) { const p = new THREE.Vector3(v[k], v[k + 1], v[k + 2]).sub(J.E), c = [p.dot(J.X), p.dot(J.Y), p.dot(Z)]; for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], c[a]); hi[a] = Math.max(hi[a], c[a]); } }
        P.man = P.man.add(F.box(J.xFace - (Bp.h / 2 + 100) * U, lo[0] + 1 * U, lo[1], hi[1], lo[2], hi[2])).subtract(behind(0)); }
      if (sl) cut(B.id, behind(num(q.gap, 15)));   // the beam end parallel to the face at the gap (the square cut leaves a flange corner in the main part)
      const gap = num(q.gap, 15), back = sl ? (Bp.h / 2 + 100) * U : 0, x0 = J.xFace - back, xb = J.xFace + gap * U, xs = [xb + num(q.fx, 50) * U]; for (const s of sA) xs.push(xs[xs.length - 1] + s * U);
      const x1 = xs[xs.length - 1] + num(q.fe, 40) * U, w = Math.max(10, Bp.b / 2 - num(q.fpe, 0)) * U;
      const zs = []; for (let i = 0; i < nX; i++) zs.push((-(nX - 1) / 2 + i) * g * U);
      for (const s of [1, -1]) {
        const tp = num(s > 0 ? q.tfp : q.tfpl, 20), sh = Math.max(0, num(s > 0 ? q.dft : q.dftl, s > 0 ? 10 : 0)), yF = s * hb, yS = yF + s * sh * U, yP = yS + s * tp * U;
        const ws = Math.min(w, num(s > 0 ? q.dfw : q.dfwl, 2 * w / U) / 2 * U);   // the deck fill width (blank: the flange plate's)
        let fp = F.box(x0, x1, Math.min(yS, yP), Math.max(yS, yP), -w, w), shim = sh > 0 ? F.box(xb - back, x1, Math.min(yF, yS), Math.max(yF, yS), -ws, ws) : null;
        if (sl) { fp = fp.subtract(behind(0)); if (shim) shim = shim.subtract(behind(gap)); }
        const bl = []; for (const x of xs) for (const z of zs) bl.push(J.P(x, yP + s * 0.1 * U, z));
        const grip = tp + sh + Bp.tf; const BB = stBolts(bl, J.Y.clone().multiplyScalar(-s).toArray(), fb, (grip + 2) * U, U);
        for (const hc of BB.holes) { fp = fp.subtract(hc); if (shim) shim = shim.subtract(hc); cut(B.id, hc); }
        plate('FLANGE PLATE', fp, tp); if (shim) plate('SHIM PLATE', shim, sh); bolts(BB, bl.length, grip + 2 * fb, fb);
        weld('Flange plate to main part', num(q.a, 6), 4 * w / U);   // fillet welds on both faces (the rule check measures every weld against the thinnest plate)
      }
      // Stiffeners Top / Bottom NS / FS (C20's 186 stiffeners) in the main part, at the flange plates: shifted out by the deck fill and level
      // with the plate (positions 2-5 measured from there), the plate thickness unless typed in. On a column web the flange plates run in
      // between the column flanges on the beam's side (welded to the web and both flanges), so only the far side stiffeners are made.
      if (q.scr !== 'none' && J.M.p.kind === 'I') {
        const up = num(q.dft, 10) + num(q.tfp, 20), lo = num(q.dftl, 0) + num(q.tfpl, 20);
        const qs = Object.assign({}, q, { scr: 'both', sg2: num(q.sg2, 0) - up, sg5: num(q.sg5, 0) - up, sg3: num(q.sg3, 0) - lo, sg4: num(q.sg4, 0) - lo,
          stt1: blank(q.stt1) ? num(q.tfp, 20) : q.stt1, stt4: blank(q.stt4) ? num(q.tfp, 20) : q.stt4, stt2: blank(q.stt2) ? num(q.tfpl, 20) : q.stt2, stt3: blank(q.stt3) ? num(q.tfpl, 20) : q.stt3 });
        if (!J.flange) Object.assign(qs, { stt1: 0, stt2: 0 });
        colStiff70(Object.assign({}, X, { q: qs }), B, { chDef: 10, nsSign: J => (J.X.dot(J.M.es) >= 0 ? 1 : -1) });
      }
    };
    FAM.MF = X => { if (X.c && X.c.type === 'T134' && X.c.q && +X.c.q.t134 === 1 && X.A && X.B && X.A.st && X.B.st) return gen134(X); return mf134(X); };
  }
