  // == T141 == (main session, docs/steel/PARITY.md "T141 · Clip angle (141)"; help conn_141_help; videos OqDUxVPyBg0 (The How's of Tekla
  // Structures), zrVMzn37N9M (Gani sk))
  // v69 had T141 as the CA family's two equal-leg angles 'L{leg}*{leg}*{t}'. Tekla's 141 (help, video 1): Parts tab Profile NS / FS from the
  // profile catalog (unequal angles: video 1 L100*80*8 -> L100*70*8 -> L100*75*8); Clip angle position (near and far side / near side / far
  // side); Clip angle orientation per side: "Not switched: the longer leg is connected to the secondary part; Switched: the longer leg is
  // connected to the main part" (video 1 04:14); Bolts tab: the primary bolts' edge distance (video 1 40 -> 45: the bolt to the toe of the
  // leg on the main part). The secondary bolts keep v69's far edge distance e. Only for components saved after v70 ('t141: 1'); older models
  // keep v69's angles. Not built: stiffeners, haunch, seat angle, staggering, plate washers, welded attachment types.
  Object.assign(CONN.T141.def, { t141: 1, pNS: '', pFS: '', cpos: 'both', oNS: '', oFS: '', e2: '' });
  Object.assign(ST_LBL, { t141: 'Clip angle (141) as Tekla (profiles NS / FS, position, orientation)', pNS: 'Profile NS', pFS: 'Profile FS', cpos: 'Clip angle position',
    oNS: 'Clip angle orientation (near side)', oFS: 'Clip angle orientation (far side)', e2: 'Primary bolts edge distance (to the toe of the leg on the main part)' });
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
        ['Clip angle orientation', [orient('oNS'), orient('oFS')]], offG('Not built', ['Bolt spacing and weld gap', 'Center of the bolt gage line'])] },
      { name: 'Stiffeners', groups: [offG('Not built', ['Stiffeners'])] },
      { name: 'Bolts', pic: 'bolts', dims: [
        TKF('rows', '3', { at: [8, 50], tip: 'Number of bolts' }), TKF('pitch', '4', { at: [8, 34], tip: 'Bolt spacing' }), TKF('e', '5', { at: [8, 82], tip: 'Secondary bolts edge distance (to the angle end on the secondary part)' }),
        TKF('e2', '5', { at: [64, 82], tip: 'Primary bolts edge distance (to the toe of the leg on the main part; blank = v69)', dv: '' })],
        groups: [['Bolt basic properties', grp('Bolt basic properties')], ['Slotted holes', grp('Slotted holes')], ['Bolt assembly', grp('Bolt assembly')]] },
      tab('General'), tab('Welds') ].filter(Boolean) };
  }
  {
    const ca141 = FAM.CA, blank = v => v === '' || v === undefined || v === null;
    const angle = (s, leg, t) => { const m = /^L\s*([\d.]+)\s*\*\s*([\d.]+)\s*\*\s*([\d.]+)$/i.exec(String(s || '').trim()); return m ? { a: +m[1], b: +m[2], t: +m[3] } : { a: +leg, b: +leg, t: +t }; };
    const gen141 = X => {
      const { U, q, A, cut, plate, bolts } = X;
      const one = (Bm, shared) => {
        const J = stJoint(A, Bm), Bp = J.B, e = q.e * U; let n = q.rows ? q.rows | 0 : Math.max(2, tkRows(Bp.h)); const room = J.yHi - J.yLo - 2 * (Bp.tf + (Bp.r || 10) + 5) * U; while (n > 1 && ((n - 1) * q.pitch + 2 * q.e) * U > room) n--;
        const hp = ((n - 1) * q.pitch + 2 * q.e) * U, yc = (J.yHi + J.yLo) / 2, w = Bp.tw / 2 * U, x0 = J.xFace;
        const sides = q.cpos === 'ns' ? [1] : q.cpos === 'fs' ? [-1] : [1, -1]; const F = stFrame3(J.P(0, yc + hp / 2, 0), J.X, J.Zb);
        // per side: the profile, the leg on the secondary (along X) and the leg on the main part (along Zb)
        const S = sides.map(sg => { const ns = sg > 0, pr = angle(ns ? q.pNS : (blank(q.pFS) ? q.pNS : q.pFS), q.leg, q.t), lo = Math.max(pr.a, pr.b), sh = Math.min(pr.a, pr.b), sw = (ns ? q.oNS : q.oFS) === 'sw';
          return { sg, pr, t: pr.t * U, Ls: (sw ? sh : lo) * U, Lm: (sw ? lo : sh) * U, prof: `L${pr.a}*${pr.b}*${pr.t}` }; });
        let angs = S.map(s => F.poly([[x0, w], [x0 + s.Ls, w], [x0 + s.Ls, w + s.t], [x0 + s.t, w + s.t], [x0 + s.t, w + s.Lm], [x0, w + s.Lm]].map(p => [p[0], s.sg * p[1]]), 0, hp));
        const Lsec = Math.min(...S.map(s => s.Ls)), tS = S.reduce((a, s) => a + s.t, 0);
        const bw = []; for (let i = 0; i < n; i++) bw.push(J.P(x0 + Lsec - e, yc - hp / 2 + e + i * q.pitch * U, S[0].sg * (w + S[0].t + 0.1 * U)));
        const B1 = stBolts(bw, J.Zb.clone().multiplyScalar(-S[0].sg).toArray(), q.bolt, tS + Bp.tw * U + 2 * U, U); for (const hc of B1.holes) { angs = angs.map(a => a.subtract(hc)); cut(Bm.id, hc); }
        if (!q.weldMain && !shared) { const bp = [];
          for (const s of S) { const gz = blank(q.e2) ? w + s.t + (s.Lm - s.t) * 0.55 : w + s.Lm - +q.e2 * U; for (let i = 0; i < n; i++) bp.push(J.P(x0 + s.t + 0.1 * U, yc - hp / 2 + e + i * q.pitch * U, s.sg * gz)); }
          const tm = Math.max(...S.map(s => s.t)), grip = tm + J.tPrim * U + (X.B2 && q.shared ? tm : 0) + 2 * U;
          const B2 = stBolts(bp, J.X.clone().negate().toArray(), q.bolt, grip, U); for (const hc of B2.holes) { angs = angs.map(a => a.subtract(hc)); cut(A.id, hc); } bolts(B2, bp.length, grip / U + 2 * q.bolt); }
        J.cutEnd(J.xFace + q.gap * U, cut, Bm.id); angs.forEach((a, i) => plate('CLIP ANGLE', a, S[i].pr.t, S[i].prof)); bolts(B1, bw.length, tS / U + Bp.tw + 2 * q.bolt);
      };
      one(X.B, false); if (X.B2) one(X.B2, !!q.shared);
      return X.out;
    };
    FAM.CA = X => X.c && X.c.type === 'T141' && +X.q.t141 === 1 && X.B ? gen141(X) : ca141(X);
  }
