  // == T141 == (main session, docs/steel/PARITY.md "T141 · Clip angle (141)"; help conn_141_help; videos OqDUxVPyBg0 (The How's of Tekla
  // Structures), zrVMzn37N9M (Gani sk))
  // v69 had T141 as the CA family's two equal-leg angles 'L{leg}*{leg}*{t}'. Tekla's 141 (help, video 1): Parts tab Profile NS / FS from the
  // profile catalog (unequal angles: video 1 L100*80*8 -> L100*70*8 -> L100*75*8); Clip angle position (near and far side / near side / far
  // side); Clip angle orientation per side: "Not switched: the longer leg is connected to the secondary part; Switched: the longer leg is
  // connected to the main part" (video 1 04:14); Bolts tab: the primary bolts' edge distance (video 1 40 -> 45: the bolt to the toe of the
  // leg on the main part). The secondary bolts keep v69's far edge distance e. Only for components saved after v70 ('t141: 1'); older models
  // keep v69's angles. Video 2 (Gani sk, inch): Parts 'bolt spacing' across the two angles (the primary bolt lines, 3 -> 3 1/2"), Bolts
  // vertical position Top 4" (measured on the secondary's own section, as Tekla's 146 / v70 C14). Not built: stiffeners, haunch, seat angle, staggering, plate washers, welded attachment types.
  Object.assign(CONN.T141.def, { t141: 1, pNS: '', pFS: '', cpos: 'both', oNS: '', oFS: '', e2: '', gm: '', refV: '', posV: '' });
  Object.assign(ST_LBL, { t141: 'Clip angle (141) as Tekla (profiles NS / FS, position, orientation)', pNS: 'Profile NS', pFS: 'Profile FS', cpos: 'Clip angle position',
    oNS: 'Clip angle orientation (near side)', oFS: 'Clip angle orientation (far side)', e2: 'Primary bolts edge distance (to the toe of the leg on the main part)', gm: 'Bolt spacing across the angles (primary bolt lines)' });
  {
    const T4 = TKD.T144.tabs, tab = n => T4.find(t => t.name === n), bt = tab('Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
    const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
    const orient = k => TKF(k, k === 'oNS' ? 'Clip angle orientation, near side' : 'Clip angle orientation, far side', { type: 'sel', dv: '', opts: [tkOpt('', 'Not switched: the longer leg on the secondary part'), tkOpt('sw', 'Switched: the longer leg on the main part')] });
    TKD.T141 = { help: 'conn_141_help', tabs: [
      { name: 'Picture', pic: 'icon', dims: [TKF('gap', '1', { at: [60, 50], tip: 'Cut length for the secondary part (the beam end from the main part)' })] },
      { name: 'Parts', groups: [
        ['Clip angles', [TKF('pNS', 'Profile NS', { type: 'list', ph: 'L{leg}*{leg}*{t}', note: 'An angle L a*b*t (unequal legs allowed)' }), TKF('pFS', 'Profile FS', { type: 'list', ph: 'as Profile NS' }),
          TKF('leg', 'Angle leg (blank profile)'), TKF('t', 'Angle thickness (blank profile)')]],
        ['Clip angle position', [TKF('cpos', 'Clip angle position', { type: 'sel', dv: 'both', opts: [tkOpt('both', 'Near side and far side clip angles are created'), tkOpt('ns', 'Near side clip angle is created'), tkOpt('fs', 'Far side clip angle is created')] })]],
        ['Clip angle orientation', [orient('oNS'), orient('oFS')]],
        ['Bolt spacing', [TKF('gm', '1 · Bolt spacing (across the angles, primary bolt lines)', { ph: 'from the edge distance' })]], offG('Not built', ['Weld gap', 'Center of the bolt gage line'])] },
      { name: 'Stiffeners', groups: [offG('Not built', ['Stiffeners'])] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('rows', '3', { at: [8, 50], tip: 'Number of bolts' }), TKF('pitch', '4', { at: [8, 34], tip: 'Bolt spacing' }), TKF('e', '5', { at: [8, 82], tip: 'Secondary bolts edge distance (to the angle end on the secondary part)' }),
        TKF('e2', '5', { at: [64, 82], tip: 'Primary bolts edge distance (to the toe of the leg on the main part; blank = v69)', dv: '' }),
        TKF('posV', '1', { at: [8, 8], tip: 'Dimension for the vertical bolt group position (from the reference 2)', dv: '' })],
        groups: [['Vertical position', [TKF('refV', '2 · Vertical measurement', { type: 'sel', dv: '', opts: [tkOpt('', 'Centred (v69)'), tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] })]], ['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('General'), tab('Welds') ].filter(Boolean) };
  }
  {
    const ca141 = FAM.CA, blank = v => v === '' || v === undefined || v === null;
    const angle = (s, leg, t) => { const m = /^L\s*([\d.]+)\s*\*\s*([\d.]+)\s*\*\s*([\d.]+)$/i.exec(String(s || '').trim()); return m ? { a: +m[1], b: +m[2], t: +m[3] } : { a: +leg, b: +leg, t: +t }; };
    const gen141 = X => {
      const { U, q, A, cut, plate, bolts } = X; let primHoles = [];   // the primary bolts' holes: shared through the second side's angles (v69 left them unholed)
      const one = (Bm, shared, second) => {
        const pN = second && !blank(q.pNS2) ? q.pNS2 : q.pNS, pF = second && !blank(q.pFS2) ? q.pFS2 : second && !blank(q.pNS2) ? q.pNS2 : q.pFS;   // T143: Profile 2 NS / FS for the second secondary (blank = the first's)
        const J = stJoint(A, Bm), Bp = J.B, e = q.e * U; let n = q.rows ? q.rows | 0 : Math.max(2, tkRows(Bp.h)); const room = J.yHi - J.yLo - 2 * (Bp.tf + (Bp.r || 10) + 5) * U; while (n > 1 && ((n - 1) * q.pitch + 2 * q.e) * U > room) n--;
        const hp = ((n - 1) * q.pitch + 2 * q.e) * U, w = Bp.tw / 2 * U, x0 = J.xFace; let yc = (J.yHi + J.yLo) / 2;
        { const pv = blank(q.posV) ? NaN : +q.posV, sp = (n - 1) * q.pitch * U, hb = Bp.h / 2 * U; let top = NaN;   // Tekla's vertical position, on the secondary's own section
          if (q.refV === 'Top' && isFinite(pv)) top = hb - pv * U; else if (q.refV === 'Below' && isFinite(pv)) top = -hb + pv * U + sp; else if (q.refV === 'Middle') top = sp / 2 - (isFinite(pv) ? pv : 0) * U;
          if (isFinite(top)) yc = top - sp / 2; }
        const sides = q.cpos === 'ns' ? [1] : q.cpos === 'fs' ? [-1] : [1, -1];
        // the angle frame on the main part's face (a sloped secondary: the angles stay flat on the face, as Tekla; level: v69's frame):
        // n = the face normal towards the secondary, d = the heel line (face plane x the secondary's web plane), s = the secondary leg's direction
        const M = J.M, n0 = (J.flange ? M.eh : M.es).clone(), nf = n0.multiplyScalar(n0.dot(J.X) >= 0 ? 1 : -1).normalize();
        const d = new THREE.Vector3().crossVectors(nf, J.Zb).normalize(), sv = new THREE.Vector3().crossVectors(J.Zb, d).normalize();
        const Pf = J.Pc.clone().addScaledVector(nf, J.fOff), Q = J.P(0, yc + hp / 2, 0), O = Q.clone().addScaledVector(sv, Pf.clone().sub(Q).dot(nf) / (sv.dot(nf) || 1));
        const F = stFrame3(O, sv, J.Zb), Pz = (x, y, z) => F.P(x, y, z);   // z: down the heel line from the angle top
        // per side: the profile, the leg on the secondary (along s) and the leg on the main part (along Zb)
        const S = sides.map(sg => { const ns = sg > 0, pr = angle(ns ? pN : (blank(pF) ? pN : pF), q.leg, q.t), lo = Math.max(pr.a, pr.b), sh = Math.min(pr.a, pr.b), sw = (ns ? q.oNS : q.oFS) === 'sw';
          return { sg, pr, t: pr.t * U, Ls: (sw ? sh : lo) * U, Lm: (sw ? lo : sh) * U, prof: `L${pr.a}*${pr.b}*${pr.t}` }; });
        let angs = S.map(s => F.poly([[0, w], [s.Ls, w], [s.Ls, w + s.t], [s.t, w + s.t], [s.t, w + s.Lm], [0, w + s.Lm]].map(p => [p[0], s.sg * p[1]]), 0, hp));
        const Lsec = Math.min(...S.map(s => s.Ls)), tS = S.reduce((a, s) => a + s.t, 0), zr = i => hp - e - i * q.pitch * U;
        const bw = []; for (let i = 0; i < n; i++) bw.push(Pz(Lsec - e, S[0].sg * (w + S[0].t + 0.1 * U), zr(i)));
        const B1 = stBolts(bw, J.Zb.clone().multiplyScalar(-S[0].sg).toArray(), q.bolt, tS + Bp.tw * U + 2 * U, U); for (const hc of B1.holes) { angs = angs.map(a => a.subtract(hc)); cut(Bm.id, hc); }
        if (!q.weldMain && !shared) { const bp = [];
          for (const s of S) { const gz = !blank(q.gm) ? +q.gm / 2 * U : blank(q.e2) ? w + s.t + (s.Lm - s.t) * 0.55 : w + s.Lm - +q.e2 * U; for (let i = 0; i < n; i++) bp.push(Pz(s.t + 0.1 * U, s.sg * gz, zr(i))); }
          const tm = Math.max(...S.map(s => s.t)), grip = tm + J.tPrim * U + (X.B2 && q.shared ? tm : 0) + 2 * U;
          const B2 = stBolts(bp, sv.clone().negate().toArray(), q.bolt, grip, U); primHoles = B2.holes; for (const hc of B2.holes) { angs = angs.map(a => a.subtract(hc)); cut(A.id, hc); } bolts(B2, bp.length, grip / U + 2 * q.bolt); }
        else if (shared) for (const hc of primHoles) angs = angs.map(a => a.subtract(hc));
        { const xn = J.X.dot(nf) || 1, yn = J.Y.dot(nf), hb = Bp.h / 2 * U;   // the square cut: the nearest section corner keeps the gap to the face (sloped secondary; level: v69's xFace + gap)
          J.cutEnd(J.xFace + Math.max(hb * yn / xn, -hb * yn / xn, 0) + q.gap * U / xn, cut, Bm.id); } angs.forEach((a, i) => plate('CLIP ANGLE', a, S[i].pr.t, S[i].prof)); bolts(B1, bw.length, tS / U + Bp.tw + 2 * q.bolt);
      };
      one(X.B, false, false); if (X.B2) one(X.B2, !!q.shared, true);
      return X.out;
    };
    FAM.CA = X => X.c && ((X.c.type === 'T141' && +X.q.t141 === 1) || (X.c.type === 'T143' && +X.q.t143 === 1)) && X.B ? gen141(X) : ca141(X);
  }
  // == T143 == Two sided clip angle (143) (docs/steel/PARITY.md "T143"; help conn_143_help; video Mpgzpn4P0GE): Tekla's 141 for two secondary
  // parts (main, secondary 1, secondary 2; the primary bolts shared through the main part's web, as v69): built by the T141 generator above,
  // with Parts Profile 2 NS / FS for the second secondary (video: four L4X4X3/8). Only for components saved after v70 ('t143: 1').
  Object.assign(CONN.T143.def, { t143: 1, pNS: '', pFS: '', pNS2: '', pFS2: '', cpos: 'both', oNS: '', oFS: '', e2: '', gm: '', refV: '', posV: '' });
  Object.assign(ST_LBL, { t143: 'Two sided clip angle (143) as Tekla (the 141 options, two secondaries)', pNS2: 'Profile 2 NS (second secondary)', pFS2: 'Profile 2 FS (second secondary)' });
  { const T = JSON.parse(JSON.stringify({ help: 'conn_143_help' })); T.tabs = TKD.T141.tabs.map(t => Object.assign({}, t, { groups: (t.groups || []).map(g => [g[0], g[1].slice()]) }));
    const pt = T.tabs.find(t => t.name === 'Parts'); pt.groups[0][1].splice(2, 0, TKF('pNS2', 'Profile 2 NS (second secondary)', { type: 'list', ph: 'as Profile NS' }), TKF('pFS2', 'Profile 2 FS (second secondary)', { type: 'list', ph: 'as Profile 2 NS' }));
    TKD.T143 = T; }
