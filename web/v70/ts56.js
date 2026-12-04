  // == TS56 == (main session, docs/steel/PARITY.md "TS56 · Vertical bracing (S56)"; video aO1bhghbPRg (Lucián Lesňák, "Tekla structures - wind
  // bracing easy", 2:21, Czech user interface), read by Gemini without frames; Tekla's help page not reachable)
  // v69 built TS56 through stGenRun's 'xbrace' kind: two diagonals 300 from the ends of two columns, in one plane through each other, T11 /
  // T20 at the ends. Tekla's Vertical bracing (S56) (video): two parts picked (the beams or columns the bracing runs between) and the corners
  // of the braced bay; Parts tab: the diagonal profile (ROD50 in the video); Parameters tab: the bracing type (X, single diagonal, K, V), the
  // offset from the frame plane (40 in the video), the connection component (20 at every diagonal end in the video). New components only
  // ('ts56: 1'): the corners from the two picked points (the tap on the first part and the tap on the second part are opposite corners, the
  // other two corners are their projections on the other part; no taps: 300 from the first part's ends), X (the diagonals beside each other,
  // the first Forwards, the second Backwards, the clear gap between them) or a single diagonal, the offset off the frame plane, the joint at
  // every diagonal end: Tube gusset (20) on round bars and tubes, Bolted gusset (11) otherwise. Not built: the K and V types, the Bolts tab
  // (the joints' own bolts are used).
  if (CONN.TS56) {
    Object.assign(CONN.TS56.def, { ts56: 1, ty56: 'x', of56: 0, dw56: 10, tr56: 'fb', jn56: 1, in56: 300 });
    Object.assign(ST_LBL, { ts56: 'Vertical bracing (S56) as Tekla (the bay between the picked points, X or one diagonal, joints at the ends)',
      ty56: 'Bracing type', of56: 'Offset from the frame plane', dw56: 'Distance between the diagonals (clear gap, X)', tr56: 'Diagonal translation (first / second)',
      jn56: 'Create the connections', in56: 'Corner distance from the first part\'s ends (no picked points)' });
    if (TKD.T144) {
      const T4 = TKD.T144.tabs, offG = (h, l) => [h, l.map(x => TKF('_' + x, x, { off: 'Not used by this component in SolidSketch' }))];
      TKD.TS56 = { help: 'sys_vertical_bracing_s56', tabs: [
        { name: 'Parts', groups: [['Diagonals', [TKF('prof', 'Diagonal profile', { type: 'text', dv: '' })]]] },
        { name: 'Parameters', groups: [['Bracing', [TKF('ty56', 'Bracing type', { type: 'sel', dv: 'x', opts: [tkOpt('x', 'X'), tkOpt('single', 'Single diagonal')] }),
            TKF('of56', 'Offset from the frame plane', { dv: 0 }), TKF('dw56', 'Distance between the diagonals (X)', { dv: 10 }),
            TKF('tr56', 'Diagonal translation', { type: 'sel', dv: 'fb', opts: [tkOpt('fb', 'First Forwards, second Backwards'), tkOpt('bf', 'First Backwards, second Forwards')] }),
            TKF('in56', 'Corner distance from the ends (no picked points)', { dv: 300 })]],
          ['Connection', [TKF('jn56', 'Create the connections', { type: 'sel', dv: 1, opts: [tkOpt(0, 'No'), tkOpt(1, 'Yes: Tube gusset (20) on round bars and tubes, Bolted gusset (11) otherwise')] })]],
          offG('Not built', ['K bracing', 'V bracing'])] },
        { name: 'Bolts', groups: [offG('Not built', ['Bolts (the connection component\'s own bolts are used)'])] },
        T4.find(t => t.name === 'General')].filter(Boolean) };
    }
    const gen56 = stGenRun;
    stGenRun = function (k, parts, pts) {
      const CN = CONN[k], q = CN ? Object.assign({}, CN.def, stCQ(k)) : {};
      if (k !== 'TS56' || +q.ts56 !== 1) return gen56(k, parts, pts);
      const U = stU(), A = stBody(parts[0]), B = parts[1] != null ? stBody(parts[1]) : null;
      if (!A || !B || !A.st || !B.st || A.st.kind !== 'member' || B.st.kind !== 'member') { toast('Pick two parts'); return; }
      const MA = stMF(A.st), MB = stMF(B.st), prof = q.prof || 'PL80*10', P = stProf(prof); if (!P) { toast(`Unknown profile ${prof}`); return; }
      const proj = (M, X) => { const t = X.clone().sub(M.c1).dot(M.a); return M.c1.clone().addScaledVector(M.a, t); };
      const LA = MA.c1.distanceTo(MA.c2), ins = (q.in56 === '' || q.in56 == null || isNaN(+q.in56) ? 300 : +q.in56) * U;
      let P1, P1b;
      if (pts && pts[0] && pts[1]) { P1 = proj(MA, V3(pts[0])); const P2t = proj(MB, V3(pts[1])); P1b = proj(MA, P2t); }
      else { P1 = MA.c1.clone().addScaledVector(MA.a, ins); P1b = MA.c1.clone().addScaledVector(MA.a, LA - ins); }
      const P2 = proj(MB, P1b), P2b = proj(MB, P1);   // P1 -> P2 the first diagonal, P2b -> P1b the second
      const ax = MA.a.clone(); let n = new THREE.Vector3().crossVectors(ax, P2.clone().sub(P1));
      if (n.length() < 1e-6 * U) n = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), P2.clone().sub(P1)); n.normalize();
      const dR = (P.d || P.b || P.h || 20) * U, x = q.ty56 !== 'single', off = x ? (dR + (+q.dw56 || 0) * U) / 2 : 0, sg = q.tr56 === 'bf' ? -1 : 1, o0 = (+q.of56 || 0) * U;
      const sh = [n.clone().multiplyScalar(o0 + sg * off), n.clone().multiplyScalar(o0 - sg * off)];
      const made = [], conns = [], gk = P.kind === 'O' || P.kind === 'R' || /^(?:D|RD|ROD)\s*\d+(\.\d+)?$/i.test(prof) ? 'T20' : 'T11';
      const mem = (p1, p2) => { const st = Object.assign({ kind: 'member' }, ST_SETS.BRACING, { name: 'BRACING', prof, p1: p1.toArray(), p2: p2.toArray(), depth: 'Middle', rot: 'Top' }); try { const b = stRecord(st); made.push(b); return b; } catch (e) { toast(e.message || String(e)); return null; } };
      const ds = [[P1, P2, 0]]; if (x) ds.push([P2b, P1b, 1]);
      for (const [p1, p2, i] of ds) { const r = mem(p1.clone().add(sh[i]), p2.clone().add(sh[i])); if (r && +q.jn56 === 1) { const ms = i === 0 ? [A, B] : [B, A]; conns.push([gk, [ms[0].id, r.id]], [gk, [ms[1].id, r.id]]); } }
      if (!made.length) return;
      step(() => { S.bodies = [...S.bodies, ...made]; ensureFolder28('stBrace'); const ids = []; for (const [ck, ps] of conns) { if (!CONN[ck]) continue; stConnAdd(ck, ps, stCQ(ck)); ids.push(...ps); } if (ids.length) stRegen([...new Set(ids)]); }, CN.label);
      commit(); stWeldsDraw(); toast(`${CN.label}: ${made.length} parts${conns.length ? ` · ${conns.length} connections` : ''}`);
    };
    window.__st.genRun = (k, p, q) => stGenRun(k, p, q);
  }
