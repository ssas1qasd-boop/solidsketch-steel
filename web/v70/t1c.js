  // == T1c == (main session, docs/steel/PARITY.md "T1c · Cold rolled overlap (1)"; videos CbOBUXL_4EI (Z purlins, overlap 600, bolts 50 from
  // the centre) and froi0jRFbCM (plate cleat 6" x 1/4" welded to the rafter, 2 x 2 bolts 1/2" through the purlin web, first bolt 1 1/2" above
  // the rafter, 3" apart), both read by Gemini without frames; help conn_cold_rolled_overlap_1_help 2025 (tests/steel/videos/T1c/help_1_2025.txt))
  // v69 built T1c through FAM.PU's 'overlap' kind: v69's purlin cleat on the first purlin plus 2 x 2 bolts through both webs 40 from the lap
  // ends. Tekla's Cold rolled overlap (1): picks the rafter (or stanchion), one or two purlins; the purlins are modelled to the rafter and the
  // component sets the overlap (cleat centre to each purlin end); a cleat welded to the rafter flange (help default) on the front of the purlin
  // (the side without the bottom flange; help default), its centre line on the rafter's; bolts through the cleat and the purlin web(s) (Bolts
  // tab: rows, columns, the first bolt above the rafter, spacings); overlap bolts through both webs (help default: created). New components
  // only ('t1c: 1') with cold-formed C / Z purlins; older T1cs keep v69's. The purlins clash in the overlap by design (help: "These settings
  // cause purlins to clash"), so the cases list the purlin / purlin overlap as known Tekla geometry. Not built: extending purlins that are
  // shorter than the overlap (the component only trims), the cleat bolted to the rafter, angle cleats and stiffeners, the stays, the overlap
  // flange bolts, holes in the gable end, slotted holes, finishing the pick after one purlin (the middle button).
  if (CONN.T1c) {
    CONN.T1c.parts = ['main part (rafter)', 'first purlin', 'second purlin'];   // Tekla: the rafter, one or two purlins (finishing after one purlin is not built: use one purlin through the API)
    Object.assign(CONN.T1c.def, { t1c: 1, ol1c: 600, oc1c: 'auto', cl1c: 'front', ct1c: 6, ch1c: 150, ce1c: 40, nh1c: 2, ph1c: 100, nv1c: 2, pv1c: 75, bv1c: 40, ob1c: 1, oe1c: 40 });
    Object.assign(ST_LBL, { t1c: 'Cold rolled overlap (1) as Tekla (the overlap set by the component, a cleat welded to the rafter, bolts through the webs)',
      ol1c: 'Cleat centre to the purlin end (overlap, two purlins)', oc1c: 'Overlap creation', cl1c: 'Cleat location', ct1c: 'Cleat thickness', ch1c: 'Cleat height',
      ce1c: 'Cleat bolt edge distance (horizontal)', nh1c: 'Bolts across (horizontal)', ph1c: 'Horizontal bolt spacing', nv1c: 'Bolt rows (vertical)', pv1c: 'Vertical bolt spacing',
      bv1c: 'Rafter top to the first bolt', ob1c: 'Overlap bolts', oe1c: 'Overlap bolt distance from the purlin end' });
    if (TKD.T144) {
      const T4 = TKD.T144.tabs, bt = T4.find(t => t.name === 'Bolts'), grp = n => (bt.groups.find(g => g[0] === n) || [n, []])[1];
      const offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
      TKD.T1c = { help: 'conn_cold_rolled_overlap_1_help', tabs: [
        { name: 'Picture', groups: [['Overlap', [TKF('ol1c', 'Cleat centre to the purlin end', { dv: 600 }), TKF('oc1c', 'Overlap creation', { type: 'sel', dv: 'auto', opts: [tkOpt('auto', 'Automatic: overlap is created'), tkOpt('no', 'Overlap not created')] })]],
          ['Cleat', [TKF('ch1c', 'Cleat height', { dv: 150 })]]] },
        { name: 'Cleat', groups: [['Parts', [TKF('ct1c', 'Cleat thickness', { dv: 6 })]],
          ['Cleat location', [TKF('cl1c', 'Cleat location', { type: 'sel', dv: 'front', opts: [tkOpt('front', 'Cleat attached to front of purlin'), tkOpt('back', 'Cleat attached to back of purlin')] })]],
          ['Welds', [TKF('a', 'Weld size (cleat to rafter)', { dv: 3 })]],
          offG('Not built', ['Angle cleat profile', 'Stiffener', 'Cleat bolted to rafter', 'Rafter bolts', 'Cleat orientation vertical'])] },
        { name: 'Stays', groups: [offG('Not built', ['Stay profile', 'Stay plate', 'Location of stays', 'Stay attachment', 'Chamfer shape'])] },
        { name: 'Bolts', groups: [['Bolt group', [TKF('nv1c', 'Number of bolts (vertical)', { dv: 2 }), TKF('pv1c', 'Vertical bolt spacing', { dv: 75 }), TKF('bv1c', 'Rafter top to the first bolt', { dv: 40 }),
            TKF('nh1c', 'Number of bolts (horizontal)', { dv: 2 }), TKF('ph1c', 'Horizontal bolt spacing', { dv: 100 }), TKF('ce1c', 'Bolt edge distance (horizontal)', { dv: 40 })]],
          ['Overlap bolts', [TKF('ob1c', 'Overlap bolts', { type: 'sel', dv: 1, opts: [tkOpt(1, 'Overlap web bolts created'), tkOpt(0, 'No overlap bolts')] }), TKF('oe1c', 'Distance from the purlin end', { dv: 40 })]],
          ['Bolt basic properties', grp('Bolt basic properties')], ['Bolt assembly', grp('Bolt assembly')],
          offG('Not built', ['Overlap flange bolts', 'Bolt holes in the gable end', 'Slotted holes'])] },
        T4.find(t => t.name === 'General')].filter(Boolean) };
    }
    const pu1c = FAM.PU, blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v;
    const cold = st => { const p = stProf(st.prof); return !!p && (p.kind === 'C' || p.kind === 'Z'); };
    const gen1c = X => {
      const { U, q, A, cut, plate, bolts, weld } = X, BIG = 60000 * U, list = [X.B, X.B2].filter(Boolean);
      const MA = stMF(A.st), Ms = list.map(P => stMF(P.st)), M1 = Ms[0];
      // the purlin point nearest the rafter axis (v69 PP), the rafter's top face there
      const ppOf = MP => { const w0 = MA.c1.clone().sub(MP.c1), b = MA.a.dot(MP.a), dd = MA.a.dot(w0), ee = MP.a.dot(w0), den = (1 - b * b) || 1e-9; return MP.c1.clone().addScaledVector(MP.a, (ee - b * dd) / den); };
      const PP1 = ppOf(M1), FA = stFaceAt(A.st, PP1), up = FA.n.clone(), O = FA.Pc.clone().addScaledVector(up, FA.off * U);
      const a1 = M1.a.clone().addScaledVector(up, -M1.a.dot(up)).normalize();
      // front: the side of the web without the bottom flange (C: the back of the web, Z: the top flange's side)
      let f = (M1.p.kind === 'C' ? M1.es.clone().negate() : M1.es.clone()); f.addScaledVector(up, -f.dot(up)).addScaledVector(a1, -f.dot(a1)).normalize();
      // the webs as intervals along f from O
      const webs = list.map((P, i) => { const M = Ms[i], p = M.p, t = (p.t || p.tw || 2) * U, s = ppOf(M).sub(O).dot(f), sg = M.es.dot(f) >= 0 ? 1 : -1;
        const [w0, w1] = p.kind === 'C' ? [-p.b / 2 * U, -p.b / 2 * U + t] : [-t / 2, t / 2]; const x0 = s + sg * w0, x1 = s + sg * w1; return [Math.min(x0, x1), Math.max(x0, x1)]; });
      const Lo = Math.min(...webs.map(w => w[0])), Hi = Math.max(...webs.map(w => w[1])), sgn = q.cl1c === 'back' ? -1 : 1;
      const ct = num(q.ct1c, 6) * U, ch = num(q.ch1c, 150) * U, ce = num(q.ce1c, 40) * U, nh = Math.max(1, num(q.nh1c, 2) | 0), ph = num(q.ph1c, 100) * U;
      const nv = Math.max(1, num(q.nv1c, 2) | 0), pv = num(q.pv1c, 75) * U, bv = num(q.bv1c, 40) * U, bolt = num(q.bolt, 12), cw = (nh - 1) * ph + 2 * ce;
      const F = stFrame3(O, a1, up), zf = F.Z.dot(f) >= 0 ? 1 : -1, zc = sgn > 0 ? [Hi, Hi + ct] : [Lo - ct, Lo], zr = zc.map(z => z * zf).sort((x, y) => x - y);
      // the cleat bolts: from the cleat's outer face through the cleat and the web(s)
      const out = sgn > 0 ? Hi + ct : Lo - ct, bl = [];
      for (let j = 0; j < nh; j++) for (let k = 0; k < nv; k++) bl.push(O.clone().addScaledVector(a1, (j - (nh - 1) / 2) * ph).addScaledVector(up, bv + k * pv).addScaledVector(f, out + sgn * 0.1 * U));
      const grip = ct + (Hi - Lo) + 2 * U, BC = stBolts(bl, f.clone().multiplyScalar(-sgn).toArray(), bolt, grip, U);
      let cl = F.box(-cw / 2, cw / 2, 0, ch, zr[0], zr[1]); for (const hc of BC.holes) { cl = cl.subtract(hc); for (const P of list) cut(P.id, hc); }
      plate('CLEAT', cl, ct / U); bolts(BC, bl.length, grip / U + 2 * bolt, bolt); weld('Cleat to rafter', num(q.a, 3), 2 * cw / U);
      if (list.length < 2) return;
      // the overlap: each purlin kept up to the overlap length past the cleat centre (on the other purlin's side)
      const ol = num(q.ol1c, 600) * U;
      if (q.oc1c !== 'no') list.forEach((P, i) => { const M = Ms[i], c1 = M.c1, c2 = M.c2, far = c1.distanceTo(O) >= c2.distanceTo(O) ? c1 : c2, d = far.clone().sub(O); d.addScaledVector(up, -d.dot(up)).normalize();
        const s0 = O.clone().addScaledVector(up, M.h / 2 * U); cut(P.id, stBox3(s0, d, up, -BIG, -ol, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); });
      if (+q.ob1c !== 1) return;
      const oe = num(q.oe1c, 40) * U, ob = [];
      for (const s of [-(ol - oe), ol - oe]) for (let k = 0; k < nv; k++) ob.push(O.clone().addScaledVector(a1, s).addScaledVector(up, bv + k * pv).addScaledVector(f, Hi + 0.1 * U));
      const g2 = (Hi - Lo) + 2 * U, BO = stBolts(ob, f.clone().negate().toArray(), bolt, g2, U); for (const hc of BO.holes) for (const P of list) cut(P.id, hc);
      bolts(BO, ob.length, g2 / U + 2 * bolt, bolt);
    };
    FAM.PU = X => { if (X.c && X.c.type === 'T1c' && X.c.q && +X.c.q.t1c === 1 && X.A && X.B && X.A.st && X.B.st && cold(X.B.st) && (!X.B2 || (X.B2.st && cold(X.B2.st)))) return gen1c(X); return pu1c(X); };
  }
