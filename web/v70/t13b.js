  // == T13b == (main session, docs/steel/PARITY.md "T13b · Tensioner brace (13)"; video IvpRSlrMMfU (Tritio Darma, "Tekla Structures 2021 -
  // Component Tensioner Brace (13)", 13:21), help 2025 (tests/steel/videos/T13b/help_13_2025.txt))
  // v69 built T13b through stGenRun's 'rodcross' kind: one cross of two D20 rods in the plane of the two column axes, 300 from the column
  // ends, both rods in the same plane (they cross through each other), T1w at every rod end. Tekla's Tensioner brace (13) (help: "creates one
  // or two bracing crosses between two columns or beams. It is also possible to add connections between columns or beams and the bracing
  // crosses"): selection order the first main part, the second main part; Picture tab: the bracing levels 1-4 (bottom / top of the lower cross,
  // bottom / top of the upper cross) and the bracing offset perpendicular to the bracing; Parts tab: the windbracing profile, the translation
  // (the first rod Forwards, the second Backwards, so the rods pass beside each other), the distance between the windbracings (the clear gap),
  // the splitting of the diagonals (none / first / second / both); Joints tab: creation of joints (yes / no), the connection between the main
  // parts and the bracing: Tensioner (7) (web/v70/t7t.js) at every round bar end, Bolted gusset (11) (web/v70/t11.js) at other profiles' ends
  // (v69's Windbracing (1) fails rule B on its own: its bearing plate in the column; Bolted gusset (11) makes no bolts on a round bar). Video
  // read (Gemini, without frames): the default profile L70*70*7, levels 200, then RD20 / RD30 rods, a gusset welded to the column and a plate
  // on the rod end with 2 bolts. New components only ('t13b: 1'); older T13bs keep v69's cross. Not built: the connection in the bracing cross (Tekla's Seating (30) / Bolted gusset (11) / Central gusset (169) on the split
  // diagonals; split rods meet end to end with no part between them), connected crosses (one gusset for two crosses), the Levels tab (non-parallel
  // main parts: levels are measured along each main part from its lower end), the rotation, the Shorten windbracings UDA (drawings only),
  // Joints dir, Tensioner position (the turnbuckle of Tensioner (7) is not built), the Analysis tab.
  if (CONN.T13b) {
    Object.assign(CONN.T13b.def, { t13b: 1, nc13b: 1, l113b: 200, l213b: '', l313b: '', l413b: 200, prof: 'L70*70*7', dw13b: 10, tr13b: 'fb', of13b: 0, sp13b: 'none', jn13b: 1, ej13b: 'auto', nb13b: '' });
    Object.assign(ST_LBL, { t13b: 'Tensioner brace (13) as Tekla (one or two crosses, the rods beside each other, joints at the rod ends)',
      nc13b: 'Number of bracing crosses (1 or 2)', l113b: 'Level 1: bottom of the lower cross, from the lower end of each main part',
      l213b: 'Level 2: top of the lower cross, from the lower end (empty = halfway)', l313b: 'Level 3: bottom of the upper cross, from the lower end (empty = level 2)',
      l413b: 'Level 4: top of the upper cross, from the upper end of each main part', dw13b: 'Distance between windbracings (clear gap)',
      tr13b: 'Windbracing translation (first / second)', of13b: 'Bracing offset perpendicular to the bracing', sp13b: 'Splitting the diagonal bracing',
      jn13b: 'Creation of joints', ej13b: 'Connection between the main parts and the bracing', nb13b: 'Bolts in each joint (Tensioner (7); empty = its default)' });
    if (TKD.T144) {
      const T4 = TKD.T144.tabs, offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
      TKD.T13b = { help: 'sys_tensioner_brace_13', tabs: [
        { name: 'Picture', groups: [['Bracing levels', [TKF('nc13b', 'Number of bracing crosses', { type: 'sel', dv: 1, opts: [tkOpt(1, '1'), tkOpt(2, '2')] }),
            TKF('l113b', 'Level 1 (from the lower end)', { dv: 200 }), TKF('l213b', 'Level 2 (from the lower end; empty = halfway)', { dv: '' }),
            TKF('l313b', 'Level 3 (from the lower end; empty = level 2)', { dv: '' }), TKF('l413b', 'Level 4 (from the upper end)', { dv: 200 })]],
          ['Bracing offset', [TKF('of13b', 'Offset perpendicular to the bracing', { dv: 0 })]], offG('Not built', ['Bracing reference'])] },
        { name: 'Levels', groups: [offG('Not built', ['Direction', 'Calculation of levels'])] },
        { name: 'Parts', groups: [['Windbracing', [TKF('prof', 'Windbracing profile', { type: 'text', dv: 'L70*70*7' }),
            TKF('tr13b', 'Windbracing translation', { type: 'sel', dv: 'fb', opts: [tkOpt('fb', 'First Forwards, second Backwards'), tkOpt('bf', 'First Backwards, second Forwards')] }),
            TKF('dw13b', 'Distance between windbracings', { dv: 10 }),
            TKF('sp13b', 'Splitting the diagonal bracing', { type: 'sel', dv: 'none', opts: [tkOpt('none', 'Bracing is not split'), tkOpt('first', 'First diagonal is split'), tkOpt('second', 'Second diagonal is split'), tkOpt('both', 'Both diagonals are split')] })]],
          offG('Not built', ['Windbracing rotation', 'Connecting bracing crosses', 'Shorten windbracings'])] },
        { name: 'Joints', groups: [['Joints', [TKF('jn13b', 'Creation of joints', { type: 'sel', dv: 1, opts: [tkOpt(0, 'No'), tkOpt(1, 'Yes')] }),
            TKF('ej13b', 'Connection number', { type: 'sel', dv: 'auto', opts: [tkOpt('auto', 'Tensioner (7) on round bars, Bolted gusset (11) otherwise')] }),
            TKF('nb13b', 'Bolts in each joint (Tensioner (7))', { dv: '' })]],
          offG('Not built', ['Tensioner position', 'Connect diagonals with joint number', 'Userjoint application number', 'Joint direction', 'Configuration file'])] },
        { name: 'Joints dir', groups: [offG('Not built', ['Up direction of the joints'])] },
        T4.find(t => t.name === 'General')].filter(Boolean) };
    }
    // == T13c == Tensioner brace and compression bar (13) (video NQmfdzY8RMU, Tritio Darma, 17:09, read by Gemini without frames; Tekla's help
    // page for it is not reachable): T13b plus a compression bar at the top level of each cross, between the main parts, joined to both as the
    // diagonals are. New components only ('t13c: 1'); older T13cs keep v69's cross.
    if (CONN.T13c) {
      Object.assign(CONN.T13c.def, CONN.T13b.def, { kind: 'rodcross', t13b: 0, t13c: 1, cp13b: '', cz13b: 0, cb13c: 'top' });
      Object.assign(ST_LBL, { t13c: 'Tensioner brace and compression bar (13) as Tekla (T13b plus a compression bar at the top of each cross)',
        cp13b: 'Compression bar profile (empty = the windbracing profile)', cz13b: 'Compression bar rise above the top level (along the main parts)', cb13c: 'Compression bars (top of each cross, or also the bottom of the lowest cross)' });
      if (TKD.T13b) { const T = { help: 'sys_tensioner_brace_compression_bar_13', tabs: TKD.T13b.tabs.slice() };
        T.tabs.splice(3, 0, { name: 'Compression bar', groups: [['Compression bar', [TKF('cp13b', 'Compression bar profile (empty = windbracing)', { type: 'text', dv: '' }), TKF('cz13b', 'Rise above the top level', { dv: 0 }),
          TKF('cb13c', 'Create bars', { type: 'sel', dv: 'top', opts: [tkOpt('top', 'At the top of each cross'), tkOpt('all', 'Also at the bottom of the lowest cross (up to three)')] })]]] });
        TKD.T13c = T; }
    }
    const gen13 = stGenRun;
    stGenRun = function (k, parts, pts) {
      const CN = CONN[k], q = CN ? Object.assign({}, CN.def, stCQ(k)) : {};
      const on = k === 'T13b' ? +q.t13b === 1 : k === 'T13c' && +q.t13c === 1;
      if (!on) return gen13(k, parts, pts);
      const U = stU(), A = stBody(parts[0]), B = parts[1] != null ? stBody(parts[1]) : null;
      if (!A || !B || !A.st || !B.st || A.st.kind !== 'member' || B.st.kind !== 'member') { toast('Pick two parts'); return; }
      const MA = stMF(A.st), MB = stMF(B.st), lo = M => M.c1.z <= M.c2.z ? [M.c1, M.c2] : [M.c2, M.c1];
      const [a0, a1] = lo(MA), [b0, b1] = lo(MB), La = a0.distanceTo(a1), Lb = b0.distanceTo(b1);
      const prof = q.prof || 'L70*70*7', P = stProf(prof); if (!P) { toast(`Unknown profile ${prof}`); return; }
      const dR = (P.d || P.b || P.h || 20) * U, num = (v, d) => v === '' || v == null || isNaN(+v) ? d : +v * U;
      const s1 = num(q.l113b, 200 * U), s4 = num(q.l413b, 200 * U), two = +q.nc13b === 2;
      // levels as distances along each main part from its lower end (level 4 from the upper end)
      const lv = L => { const e1 = s1, e4 = L - s4; if (!two) return [[e1, e4]]; const e2 = num(q.l213b, (e1 + e4) / 2), e3 = num(q.l313b, e2); return [[e1, e2], [e3, e4]]; };
      const at = (c0, c1, L, s) => c0.clone().lerp(c1, s / L);
      // the plane normal: the first main part's axis x the line between the lower ends (Forwards = +n)
      const ax = a1.clone().sub(a0).normalize(), uu = b0.clone().sub(a0); let n = new THREE.Vector3().crossVectors(ax, uu);
      if (n.length() < 1e-6 * U) n = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), uu); n.normalize();
      const off = (dR + (+q.dw13b || 0) * U) / 2, sg = q.tr13b === 'bf' ? -1 : 1, o0 = (+q.of13b || 0) * U;
      const sh = [n.clone().multiplyScalar(o0 + sg * off), n.clone().multiplyScalar(o0 - sg * off)];
      const jk = pr => /^(?:D|RD|ROD)\s*\d+(\.\d+)?$/i.test(pr) ? 'T7t' : 'T11';   // Tensioner (7) on round bars, Bolted gusset (11) otherwise
      const made = [], conns = [], gk = jk(prof), jq = g => g === 'T7t' && +q.nb13b > 0 ? { nb7t: +q.nb13b } : {};
      const mem = (p1, p2, pr) => { const st = Object.assign({ kind: 'member' }, ST_SETS.BRACING, { name: 'BRACING', prof: pr || prof, p1: p1.toArray(), p2: p2.toArray(), depth: 'Middle', rot: 'Top' }); try { const b = stRecord(st); made.push(b); return b; } catch (e) { toast(e.message || String(e)); return null; } };
      const LA = lv(La), LB = lv(Lb), split = q.sp13b || 'none';
      for (let i = 0; i < LA.length; i++) {
        const pa = at(a0, a1, La, LA[i][0]), pb = at(b0, b1, Lb, LB[i][1]), qa = at(b0, b1, Lb, LB[i][0]), qb = at(a0, a1, La, LA[i][1]);
        // the crossing (closest points of the two diagonals, before the translation)
        const u = pb.clone().sub(pa), v = qb.clone().sub(qa), w0 = pa.clone().sub(qa), a = u.dot(u), b = u.dot(v), c = v.dot(v), d = u.dot(w0), e = v.dot(w0), den = a * c - b * b;
        const t = Math.abs(den) < 1e-9 ? 0.5 : (b * e - c * d) / den, s = Math.abs(den) < 1e-9 ? 0.5 : (a * e - b * d) / den;
        const diag = (p1, p2, f, k2, cut) => { const o = sh[k2], x1 = p1.clone().add(o), x2 = p2.clone().add(o);
          if (!cut) { const r = mem(x1, x2); return r ? [r, r] : [null, null]; }
          const xm = x1.clone().lerp(x2, f); return [mem(x1, xm), mem(xm, x2)]; };
        const r1 = diag(pa, pb, t, 0, split === 'first' || split === 'both'), r2 = diag(qa, qb, s, 1, split === 'second' || split === 'both');
        if (+q.jn13b === 1) {
          // [lower-end part, rod piece at the lower end], [upper-end part, rod piece at the upper end]
          for (const [lowM, r, highM] of [[A, r1, B], [B, r2, A]]) {
            const ends = [[lowM, r[0]], [highM, r[1]]];
            for (const [M, rr] of ends) if (rr) conns.push([gk, [M.id, rr.id], jq(gk)]);
          }
        }
        if (k === 'T13c') {   // the compression bar: at the top level of the cross (+ its rise along the main parts), in the plane (+ the bracing offset)
          const cz = num(q.cz13b, 0), cp = q.cp13b || prof; if (!stProf(cp)) { toast(`Unknown profile ${cp}`); return; }
          const o = n.clone().multiplyScalar(o0), zs = [[LA[i][1] + cz, LB[i][1] + cz]];
          if (i === 0 && q.cb13c === 'all') zs.push([LA[0][0] - cz, LB[0][0] - cz]);   // help page: up to three bars (the bottom one below the lowest cross)
          for (const [za, zb] of zs) { const bar = mem(at(a0, a1, La, za).add(o), at(b0, b1, Lb, zb).add(o), cp);
            if (bar && +q.jn13b === 1) { const g = jk(cp); conns.push([g, [A.id, bar.id], jq(g)], [g, [B.id, bar.id], jq(g)]); } }
        }
      }
      if (!made.length) return;
      step(() => { S.bodies = [...S.bodies, ...made]; ensureFolder28('stBrace'); const ids = []; for (const [ck, ps, cq] of conns) { if (!CONN[ck]) continue; stConnAdd(ck, ps, Object.assign(stCQ(ck), cq)); ids.push(...ps); } if (ids.length) stRegen([...new Set(ids)]); }, CN.label);
      commit(); stWeldsDraw(); toast(`${CN.label}: ${made.length} parts${conns.length ? ` · ${conns.length} connections` : ''}`);
    };
    window.__st.genRun = (k, p, q) => stGenRun(k, p, q);
  }
