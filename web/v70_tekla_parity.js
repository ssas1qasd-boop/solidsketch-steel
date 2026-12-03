  // ===================== v70 · Tekla parity =====================
  // Inserted into the web build just before the "v28 · BIM layers" chapter (inside the steel scope: CONN, FAM, TKD, TKF, tkOpt,
  // purlinWeb, stMF, stFaceAt, stFrame3, stBolts are in reach). tools/web/build_v70.py writes reference/solidsketch_v70.html;
  // the golden harness (tools/golden/lib/v69.js) adds the same text in memory. One parity fix per section; each section names
  // its proof in docs/steel/PARITY.md.
  //
  // ---------- C04 · purlin cleat (Tcl): Tekla's own cleat (R11) ----------
  // Proof (docs/steel/PARITY.md "R11 fix 1", Tekla package tests/steel/tekla/): bolt list 4.6 BOLT 12X30 x 1056; assembly drawings
  // R3022 / R3023 / R3001 (short leg on the rafter flange, tall leg bolted through the purlin web, stiffener in the corner across the
  // purlin on the rafter web line, holes 40 / 100 above the rafter top and +-35 from the rafter web); NC 8503 (L140*60*6 L120, holes
  // 25 / 95 x 40 / 100) and NC 8504 (PL6, outline (0,0) (114,0) (124,10) (124,44) (114,44) (0,10)). That is v69's side (behind the web,
  // the short leg pointing away from the purlin) with Tekla's stiffener and bolts. 'Cleat location': Back (Tekla, the default for new
  // cleats) / v69 (the result before v70). Old models have no 'loc' in their stored settings and keep the v69 result.
  // Z and I purlins: unchanged (the package has none).
  CONN.Tcl.def.loc = 'back'; CONN.Tcl.def.grade = '4.6';
  ST_LBL.loc = 'Cleat location';
  { const tab = TKD.Tcl.tabs.find(t => t.name === 'Parts'); const g = tab && (tab.groups || []).find(x => x[0] === 'Cleat');
    if (g && !g[1].some(f => f.k === 'loc')) g[1].push(TKF('loc', 'Cleat location', { type: 'sel', opts: [tkOpt('back', 'Back'), tkOpt('v69', 'v69 (before v70)')], note: 'Back = against the purlin web, as Tekla (stiffener and bolts as Tekla NC 8504 / bolt list)' })); }
  const FAM_CL70 = FAM.CL;
  FAM.CL = X => {
    const { U, q, A, c, cut, plate, bolts, weld } = X; const purs = [X.B, X.B2].filter(Boolean); if (!purs.length) return null;
    const MP = stMF(purs[0].st); const loc = c && c.q ? c.q.loc : undefined;
    if (loc !== 'back' || !(MP.p.kind === 'C' || MP.p.kind === 'U')) return FAM_CL70(X);
    const MA = stMF(A.st);
    const w0 = MA.c1.clone().sub(MP.c1); const b = MA.a.dot(MP.a), dd = MA.a.dot(w0), ee = MP.a.dot(w0), den = (1 - b * b) || 1e-9; const PP = MP.c1.clone().addScaledVector(MP.a, (ee - b * dd) / den);
    const FA = stFaceAt(A.st, PP); const n = FA.n.clone(); const base = FA.Pc.clone().addScaledVector(n, FA.off * U); const y = MP.a.clone().addScaledVector(n, -MP.a.dot(n)).normalize();
    // R12 (Tekla's IFC): the cleat's underside is the purlin's underside (264 / 264 within 0.02 mm), not the rafter axis' top face (Tekla's
    // flange plates are not quite parallel to the axis: up to 2 mm along a rafter). The level is the purlin section's lowest point along n.
    { const sec = stSection(MP.p); if (sec) { let lo = Infinity; for (const q of sec.outer) lo = Math.min(lo, MP.es.dot(n) * q[0] + MP.eh.dot(n) * q[1]); base.addScaledVector(n, PP.dot(n) + lo * U - base.dot(n)); } }
    const W = purlinWeb(MP, q); const out = W.dir.clone().addScaledVector(n, -W.dir.dot(n)).addScaledVector(y, -W.dir.dot(y)).normalize();
    const webPt = PP.clone().addScaledVector(W.dir, W.off * U); const sw = webPt.clone().sub(base).dot(out); const O = base.clone().addScaledVector(out, sw);   // rafter top, web back, frame line (as v69)
    const t = q.t * U, L1 = q.L1 * U, L2 = q.L2 * U, w = q.w / 2 * U; const F = stFrame3(O, out, n);   // x = away from the web, y = up from the rafter top, z = along the purlin (as v69)
    let cl = F.poly([[0, 0], [L2, 0], [L2, t], [t, t], [t, L1], [0, L1]], -w, w);
    if (q.stiff) {   // NC 8504: 124 up the tall leg, 44 along the short leg (L1 - 16, L2 - 16), 10 x 10 snip at the heel, 10 wide at both ends
      const hS = L1 - 16 * U, wS = L2 - 16 * U, k = 10 * U;
      plate('CLEAT STIFFENER', F.poly([[t, t + hS], [t, t + k], [t + k, t], [t + wS, t], [t + wS, t + k], [t + k, t + hS]], -q.ts * U / 2, q.ts * U / 2), q.ts); }
    const zAxis = F.Z; const all = [];
    for (const P of purs) { const M2 = stMF(P.st); const mid = M2.c1.clone().lerp(M2.c2, 0.5); const sgn = Math.sign(mid.clone().sub(O).dot(zAxis)) || 1; const W2 = purlinWeb(M2, q); const tw2 = (W2.t || 2) * U;
      const zz = (purs.length === 1 && Math.abs(M2.c1.clone().sub(O).dot(zAxis)) > w && Math.abs(M2.c2.clone().sub(O).dot(zAxis)) > w && Math.sign(M2.c1.clone().sub(O).dot(zAxis)) !== Math.sign(M2.c2.clone().sub(O).dot(zAxis))) ? [-q.e * U, q.e * U] : [sgn * q.e * U];
      const bl = []; for (const z of zz) for (const hh of [q.h1, q.h2]) bl.push(F.P(t, hh * U, z));   // head on the cleat's outer face, toward the web (Tekla)
      const grip = t + tw2; const BB = stBolts(bl, out.clone().negate().toArray(), q.bolt, grip, U);
      for (const hc of BB.holes) { cl = cl.subtract(hc); cut(P.id, hc); } all.push([BB, bl.length, grip]); }
    // Tekla bolt length: the catalogue length (5 mm steps) for grip + 1.5·d + 2 (M12, grip 8: 30, as the bolt list)
    plate('CLEAT', cl, q.t, `L${q.L1}*${q.L2}*${q.t}`); for (const [BB, k, grip] of all) bolts(BB, k, Math.ceil((grip / U + 1.5 * q.bolt + 2) / 5) * 5); weld('Cleat to rafter top flange', q.a, 2 * q.w);
  };

  // ---------- Generation of purlins (50), T50p: purlins on the real rafter top (C04 follow-up, owner 2026-11-25) ----------
  // v69 put each purlin's line at the rafter's centre + h/2 straight UP (global Z), kept it upright (rot Top, no tilt) and let the
  // PURLIN property set override the profile chosen in the dialog (q.prof). On a sloped rafter the purlin then cut into the rafter
  // (IPE160 on 12.8°: 13.6 mm at the lower flange corner, 1.0 mm at the other; docs/steel/PARITY.md "C04 workflow"). Tekla (R11):
  // the purlin's web stands perpendicular to the rafter and its underside lies on the rafter top. v70: the profile is q.prof (the PURLIN
  // set's when blank); the purlin's section centre is on rafter top + h/2 along the rafter's up direction (perpendicular to the rafter),
  // and the section is turned so its web is perpendicular to the rafters (rAng). Supports that are vertical keep v69's purlins.
  // The purlins it made before v70 stay as saved (generation is a one-time action).
  const stGenRun70 = stGenRun;
  stGenRun = function (k, parts, pts) {
    const CN = CONN[k]; const q = CN ? Object.assign({}, CN.def, stCQ(k)) : {};
    if (!CN || q.kind !== 'purlins') return stGenRun70(k, parts, pts);
    const U = stU(); const A = stBody(parts[0]), B = parts[1] != null ? stBody(parts[1]) : null;
    if (!A || !B || !A.st || !B.st || A.st.kind !== 'member' || B.st.kind !== 'member') return stGenRun70(k, parts, pts);
    const MA = stMF(A.st), MB = stMF(B.st); const Z = new THREE.Vector3(0, 0, 1);
    const up = M => { const n = Z.clone().addScaledVector(M.a, -M.a.dot(Z)); return n.lengthSq() < 1e-6 ? null : n.normalize(); };
    const nA = up(MA), nB = up(MB); if (!nA || !nB) return stGenRun70(k, parts, pts);
    const prof = q.prof || ST_SETS.PURLIN.prof; const pp = stProf(prof); if (!pp) { toast(`Unknown profile ${prof}`); return; }
    const hp = pp.kind === 'O' ? pp.d : (pp.h || 160); const s = (q.s || 1500) * U; const L = Math.min(MA.c2.distanceTo(MA.c1), MB.c2.distanceTo(MB.c1));
    const made = [], conns = [];
    for (let x = 150 * U; x <= L - 100 * U; x += s) {
      const pa = MA.c1.clone().addScaledVector(MA.a, x).addScaledVector(nA, (MA.h / 2 + hp / 2) * U), pb = MB.c1.clone().addScaledVector(MB.a, x).addScaledVector(nB, (MB.h / 2 + hp / 2) * U);
      const ap = pb.clone().sub(pa).normalize(); const base = Z.clone().addScaledVector(ap, -ap.dot(Z)).normalize(); const n = nA.clone().add(nB).normalize();
      const th = Math.atan2(new THREE.Vector3().crossVectors(base, n).dot(ap), base.dot(n)) * 180 / Math.PI;
      const st = Object.assign({ kind: 'member' }, ST_SETS.PURLIN, { name: 'PURLIN', prof, p1: pa.toArray(), p2: pb.toArray(), rot: 'Top', rAng: Math.round(th * 1e4) / 1e4, plane: 'Middle', depth: 'Middle', pOff: 0, dOff: 0 });
      try { const r = stRecord(st); made.push(r); if (!taken70(A.id, pa)) conns.push(['Tpc', [A.id, r.id]]); if (!taken70(B.id, pb)) conns.push(['Tpc', [B.id, r.id]]); } catch (e) { toast(e.message || String(e)); }
    }
    if (!made.length) return; step(() => { S.bodies = [...S.bodies, ...made]; ensureFolder28('stBrace'); const ids = []; for (const [ck, ps] of conns) { if (!CONN[ck]) continue; stConnAdd(ck, ps, stCQ(ck)); ids.push(...ps); } if (ids.length) stRegen([...new Set(ids)]); }, CN.label); commit(); stWeldsDraw(); toast(`${CN.label}: ${made.length} parts${conns.length ? ` · ${conns.length} connections` : ''}`);
  };
  // one cleat per joint (owner 2026-11-26, Tekla): a purlin end on a rafter that already has a cleat (Tpc / Tcl) for a purlin ending at the same
  // point (a purlin run on each side of a middle rafter) gets no second plate cleat
  function taken70(rafId, P) { return (S.stConns || []).some(c => (c.type === 'Tpc' || c.type === 'Tcl') && c.parts[0] === rafId && c.parts.slice(1).some(id => { const b = stBody(id); return b && b.st && b.st.p1 && [b.st.p1, b.st.p2].some(q => V3(q).distanceTo(P) < 2 * stU()); })); }
  window.__st.genRun = (k, p, q) => stGenRun(k, p, q);

  // ---------- Weights · Tekla's own rule (R12, owner 2026-11-26) ----------
  // Proof (docs/steel/PARITY.md "Weights", tools/golden/r12_weights.py): in Tekla's IFC every part's weight is its own faceted
  // solid x density, bolt holes not taken off (sum over 4,945 parts 63,705.8 kg; Part List 63,711.7). Tekla builds a circle as
  // an inscribed polygon: solid rods (ROD / D) 8 sides, tubes (PD / CHS) 12 sides below D50 and 16 from D50 (the model's sizes:
  // ROD12/16/20, CHS48*3, PD40*10, PD50*5); SHS / RHS with square corners; grating 1,333 kg/m3, grout 0. v66 scaled every round
  // section by a fixed table (taken from R10's meshes, e.g. ROD16 188.4 instead of 181.0, PD40*10 942.5 instead of 900) and SHS by
  // the ratio to v69's own section, so a part that already has Tekla's polygon (an imported model, R12) was scaled twice. v70: the
  // factor is Tekla's section area / the part's own section area, measured on the solid (10 mm slabs at 20 / 35 / 50 / 65 / 80 %
  // of the length, the median). Catalog
  // profiles keep catalog kg/m x length (v66).
  {
    const R66 = window.__st.weightRules, P66 = window.__st.partWeight;
    R66.TK_DENS.GRATING = 1333;
    R66.TK_KGM['UPN240'] = 33.2055;                                // Tekla's UPN240 section 4,230 mm2 x 7850 (agent C18 on R13: all 12 stringer pieces = st.tkW; 33.2 was the rounded catalog value)
    R66.TK_KGM['CC200-2-20-60'] = 5.5264;                           // Tekla weighs the C by its section (704 mm² x 7850), not the rounded 5.53
    const r2 = x => Math.round(x * 100) / 100, ngon = (n, r) => n / 2 * Math.sin(2 * Math.PI / n) * r * r;
    const profOf = st => String(st.tprof || st.prof || '').trim().toUpperCase();
    function tkArea70(p) {                                          // Tekla's section area, mm²; null = no rule (v66 stays)
      let m = /^(?:ROD|RD|D)(\d+(?:\.\d+)?)$/.exec(p); if (m) return ngon(8, +m[1] / 2);
      m = /^(?:PD|CHS)(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)$/.exec(p); if (m) { const D = +m[1], t = +m[2], n = D < 50 ? 12 : 16; return ngon(n, D / 2) - ngon(n, Math.max(0, D / 2 - t)); }
      m = /^SHS(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)$/.exec(p); if (m) { const b = +m[1], t = +m[2]; return b * b - (b - 2 * t) ** 2; }
      m = /^RHS(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)$/.exec(p); if (m) { const h = +m[1], b = +m[2], t = +m[3]; return h * b - (h - 2 * t) * (b - 2 * t); }
      return null;
    }
    function ownArea70(b) {                                         // the solid's section area (10 mm slabs, median of 5), mm²
      const U = stU(), st = b.st, P1 = V3(st.p1), P2 = V3(st.p2), a = P2.clone().sub(P1).normalize(), c = P1.clone().add(P2).multiplyScalar(0.5);
      const X = new THREE.Vector3().crossVectors(a, Math.abs(a.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize(), Y = new THREE.Vector3().crossVectors(a, X).normalize();
      const big = 5000 * U, L = P2.distanceTo(P1), A = [];          // 10 mm slabs at 20 / 35 / 50 / 65 / 80 % of the length: the median (a slot or notch, e.g. a tube crossing, is not the section)
      for (const f of [0.2, 0.35, 0.5, 0.65, 0.8]) { const o = P1.clone().addScaledVector(a, L * f); const slab = stBox3(o, X, Y, -big, big, -big, big, -5 * U, 5 * U); A.push(Math.abs(b.man.intersect(slab).volume()) / (U * U * U) / 10); }
      A.sort((x, y) => x - y); return A[2];
    }
    function partWeight70net(b) {
      const r = P66(b); if (!b || !b.st || b.st.kind !== 'member' || !b.man || !b.st.p1 || !b.st.p2) return r;
      const At = tkArea70(profOf(b.st)); if (!At) return r;
      const U = stU(); let Am = 0; try { Am = ownArea70(b); } catch (e) { return r; } if (!(Am > 0)) return r;
      const rho = (R66.TK_DENS[String(b.st.mat || '').toUpperCase()] ?? 7850);
      let vol0 = Math.abs(b.man.volume()) / (U * U * U);              // the solid without bolt holes (v66 solidNoHoles, exact here)
      if (r.holesKg > 0 || (S.stConns || []).some(c => c.type === 'TKBOLT' && c.parts.includes(b.id))) {
        try { const cuts = []; for (const c of S.stConns || []) { if (c.type === 'TKBOLT' || !c.parts.includes(b.id)) continue; const g = stConnGeom(c); const cs = g && g.cuts.get(b.id); if (cs) cuts.push(...cs); }
          let m0 = stBuild(b.st); if (cuts.length) m0 = m0.subtract(stUnion(cuts)); const v0 = Math.abs(m0.volume()) / (U * U * U); if (v0 >= vol0 - 1e-6 && v0 < vol0 * 1.25 + 1e5) vol0 = v0; } catch (e) { } }
      const net = vol0 * 1e-9 * rho * At / Am;
      return Object.assign({}, r, { weight: r2(net), net: r2(net), gross: r2(Math.max(r.gross, net)), tkArea: r2(At), ownArea: r2(Am) });
    }
    // Gross (owner 2026-11-27): Tekla weighs a part without its bolt holes. Imported TKBOLT holes: the part rebuilt without them (v66,
    // above). A component's own bolt holes (its plates, the parts it drills): each hole the part really has (no material on the bolt's
    // line, from 2 before the head point to L + 2) is filled back as the hole as drilled (stBolts: a 12-gon of radius d0 / 2, area
    // 3 (d0 / 2)^2, swept along a slot) x the part's thickness there (the median of 8 lines parallel to the bolt, 0.8 mm outside the
    // hole). Rays on the part's own mesh (no Manifold objects); the same steps as the app's TeklaWeight.holeFill.
    let HIX = null;   // conn id -> its bolt bodies; parts drilled per conn (rebuilt when the model changes)
    const holeIndex = () => { const key = S.bodies.length + ':' + (S.stConns || []).length; if (HIX && HIX.key === key && HIX.bodies === S.bodies) return HIX;
      const conns = new Map((S.stConns || []).map(c => [c.id, c])), byConn = new Map();
      for (const g of S.bodies) { const q0 = g.st; const q = q0 && q0.kind === 'conn' && q0.hole ? Object.assign({ conn: q0.conn }, q0.hole) : q0; if (!q || (q.kind !== 'bolts' && q === q0) || !q.pts || !q.ax) continue; const c = conns.get(q.conn); if (!c || c.type === 'TKBOLT') continue; if (!byConn.has(c.id)) byConn.set(c.id, { c, gs: [] }); byConn.get(c.id).gs.push(q); }   // C01: anchor rods made as parts carry their hole (st.hole)
      const byPart = new Map(); for (const [cid, e] of byConn) for (const pid of e.c.parts) { if (!byPart.has(pid)) byPart.set(pid, []); byPart.get(pid).push(...e.gs); }
      return (HIX = { key, bodies: S.bodies, byConn, byPart }); };
    // the part's mesh, once per solid: positions and triangles (no Manifold objects: a page that builds many models must not leak)
    const MESH = new WeakMap(); const meshOf = m => { let r = MESH.get(m); if (!r) { const g = m.getMesh(), n = g.numProp, v = g.vertProperties, t = g.triVerts; r = { v, t, n }; MESH.set(m, r); } return r; };
    function insideLen(M, P, a, s0, s1) {   // the length of the segment P + a s (s0 <= s <= s1) inside the closed mesh M (ray / triangle, Moller-Trumbore)
      const { v, t, n } = M, hs = [];
      for (let k = 0; k < t.length; k += 3) { const i0 = t[k] * n, i1 = t[k + 1] * n, i2 = t[k + 2] * n;
        const e1x = v[i1] - v[i0], e1y = v[i1 + 1] - v[i0 + 1], e1z = v[i1 + 2] - v[i0 + 2], e2x = v[i2] - v[i0], e2y = v[i2 + 1] - v[i0 + 1], e2z = v[i2 + 2] - v[i0 + 2];
        const px = a.y * e2z - a.z * e2y, py = a.z * e2x - a.x * e2z, pz = a.x * e2y - a.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
        const inv = 1 / det, tx = P.x - v[i0], ty = P.y - v[i0 + 1], tz = P.z - v[i0 + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < -1e-9 || u > 1 + 1e-9) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, w = (a.x * qx + a.y * qy + a.z * qz) * inv; if (w < -1e-9 || u + w > 1 + 1e-9) continue;
        hs.push({ s: (e2x * qx + e2y * qy + e2z * qz) * inv, out: det < 0 }); }
      hs.sort((x, y) => x.s - y.s); const h = []; for (const x of hs) if (!h.length || Math.abs(x.s - h[h.length - 1].s) > 1e-6 || x.out !== h[h.length - 1].out) h.push(x);
      let len = 0, inS = null; for (const x of h) { if (!x.out) { if (inS === null) inS = x.s; } else if (inS !== null) { len += Math.max(0, Math.min(x.s, s1) - Math.max(inS, s0)); inS = null; } } return len;
    }
    const FILL = new WeakMap();   // solid -> its hole fill (a part is weighed more than once per report)
    function holeFill70(b) {
      if (!b || !b.st || !b.man || !['plate', 'member', 'conn'].includes(b.st.kind)) return 0;
      if (/^PD/i.test(String(b.st.prof || ''))) return 0;   // C01: a nut / washer ring (PD40*10): its bore is the profile's, Tekla weighs the pipe section
      if (FILL.has(b.man)) return FILL.get(b.man);
      const U = stU(), H = holeIndex(); const own = H.byConn.get(b.st.conn), oc = (S.stConns || []).find(c => c.id === b.st.conn);
      // candidates: the bolts of the connections that join this part, of its own connection, and of every connection sharing a part with
      // its own (a node gusset is drilled by the other braces' tongues too); the core ray below keeps only holes the part has
      const gs = [...new Set([...(H.byPart.get(b.id) || []), ...((own || {}).gs || []), ...(oc ? oc.parts.flatMap(pid => H.byPart.get(pid) || []) : [])])]; if (!gs.length) { FILL.set(b.man, 0); return 0; }
      const bb = b.man.boundingBox(), lo = bb.min, hi = bb.max; let M = null, fill = 0;
      for (const q of gs) {
        if (b.pn && Math.abs(V3(q.ax).normalize().dot(b.pn)) < 0.9) continue;   // X01: a built-up's plate is drilled only by bolts square to it
        const a = V3(q.ax).normalize(), X = new THREE.Vector3().crossVectors(a, Math.abs(a.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize(), Y = new THREE.Vector3().crossVectors(a, X);
        const hr = (+q.d0 || +q.d + 2) / 2, L = +q.L || 3 * (+q.d || 20), rr = hr + 0.8;
        const area = (q.poly ? q.poly / 2 * Math.sin(2 * Math.PI / q.poly) * hr * hr : 3 * hr * hr) + (Math.max(+q.sl1 || 0, 0) + Math.max(+q.sl2 || 0, 0)) * 2 * hr * Math.cos(Math.PI / 12);   // C01: a rod's hole is a 24-gon   // stBolts' hole: a 12-gon of radius hr (area 3 hr^2), swept along a slot
        for (const P0 of q.pts) { const Pa = V3(P0).multiplyScalar(U), Pb = Pa.clone().addScaledVector(a, (L + 2) * U), m = (hr + 2) * U;
          if ([0, 1, 2].some(k => Math.max(Pa.getComponent(k), Pb.getComponent(k)) + m < lo[k] || Math.min(Pa.getComponent(k), Pb.getComponent(k)) - m > hi[k])) continue;
          M = M || meshOf(b.man); const s0 = -2 * U, s1 = (L + 2) * U;
          if (insideLen(M, Pa, a, s0, s1) > 0.5 * U) continue;   // material on the bolt's line: the part has no hole for it
          const ts = []; for (let i = 0; i < 8; i++) { const f = (i + 0.37) * Math.PI / 4; ts.push(insideLen(M, Pa.clone().addScaledVector(X, rr * Math.cos(f) * U).addScaledVector(Y, rr * Math.sin(f) * U), a, s0, s1) / U); }
          ts.sort((x, y) => x - y); const tm = (ts[3] + ts[4]) / 2; if (tm > 0) fill += tm * area; } }
      FILL.set(b.man, fill); return fill;
    }
    function partWeight70(b) {
      const r = partWeight70net(b); if (!b || !b.st || r == null) return r;
      if (/^GROUT$/i.test(String(b.st.name || '').trim())) return Object.assign({}, r, { weight: 0, net: 0, gross: 0 });   // Tekla's grout weighs 0 (material GROUT); components name it GROUT on S275 (docs/steel/WEIGHT-ANALYSIS.md D1)
      if (b.st.kind === 'member' && b.man && BI70(b.st.prof)) return buWeight70(b, r);   // X01: a built-up = its three plates
      if (r.catalog && r.kgm > 0 && r.len > 0 && r.holesKg > 0) { const rho = (R66.TK_DENS[String(b.st.mat || '').toUpperCase()] ?? 7850), kgm = R66.TK_KGM[profOf(b.st)] ?? r.kgm, w = r2(kgm * r.len / 1000 * rho / 7850);   // the table's kg/m, not v66's rounded r.kgm (33.21 / 5.53)   // an imported catalog member drilled by TKBOLT: Tekla's kg/m x length (agent C18 on R13: v66 rebuilt it without its holes AND its cuts, and max(gross, net) took that uncut solid)
        return Object.assign({}, r, { weight: w, gross: w }); }
      if (r.catalog && r.kgm > 0 && r.len > 0) return r;
      if (b.st.kind === 'conn' && +b.st.len70 > 0) { const kgm = R66.TK_KGM[String(b.st.prof || '').toUpperCase()] ?? R66.TK_KGM[b.st.prof] ?? (stProf(b.st.prof) || {}).m;   // C18: a component's catalog angle (the stair brackets): Tekla's kg/m x its length
        if (kgm > 0) { const w = r2(kgm * +b.st.len70 / 1000); return Object.assign({}, r, { weight: w, net: w, gross: w, catalog: true, kgm, len: +b.st.len70 }); } }   // catalog kg/m x length: holes never counted; a catalog part with no length (a cleat angle) is weighed by its solid
      let f = 0; try { f = holeFill70(b); } catch (e) { f = 0; } if (!(f > 0)) return r;
      const rho = (R66.TK_DENS[String(b.st.mat || '').toUpperCase()] ?? 7850), k = r.tkArea && r.ownArea ? r.tkArea / r.ownArea : 1, add = f * 1e-9 * rho * k, U = stU();
      const base = !r.tkArea && !(r.holesKg > 0) ? Math.abs(b.man.volume()) / (U * U * U) * 1e-9 * rho : r.net;   // unrounded, so the fill is added before rounding
      return Object.assign({}, r, { weight: r2(base + add), net: r2(base + add), gross: r2(Math.max(r.gross, base + add)), holesFilledKg: r2(add) });
    }
    // X01 (owner 2026-11-27): a built-up section (BI) is three plates in Tekla: Web, Top flange and Bottom flange, each its own part (R12:
    // FLT8*200 + 2 FLT10*150 per rafter, pos 3502 / 3503 / 3504) and each weighed as its solid without bolt holes. v69 weighed the member
    // as its catalog kg/m x length (the plates' end cuts, copes and fits not counted) and split it for the drawings into three plain boxes
    // (tkSubs), and only for a 6-number BI. Each plate is now the member's own solid (every cut, fit, cope and hole) inside the plate's
    // slab of the section, in the member frame (stMF): the flanges are the bands beyond the web's edges, the web the band between.
    const BI70 = prof => { const m = /^BI\s*(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?))?$/i.exec(String(prof || '').trim());
      return m ? { h: +m[1], tw: +m[2], b1: +m[3], t1: +m[4], b2: m[5] ? +m[5] : +m[3], t2: m[6] ? +m[6] : +m[4] } : null; };
    const SUB70 = new WeakMap();
    function buSubs70(m) {                                          // a BI member -> its three plates { id, st, man } (null: not a BI)
      if (!m || !m.st || m.st.kind !== 'member' || !m.man) return null; const bi = BI70(m.st.prof); if (!bi) return null;
      let c = SUB70.get(m.man); if (c) return c;
      const F = stMF(m.st), U = stU(), big = (F.c1.distanceTo(F.c2) / U + bi.h + Math.max(bi.b1, bi.b2) + 2000) * U,   // the slabs sized to the member (as the app: a 1e6 box in float32 tilts its faces)
        sub = Array.isArray(m.st.sub) && m.st.sub.length ? m.st.sub : null, pos = m.st.pos || '?';
      const def = { tf: { prof: `FLT${bi.t1}*${bi.b1}`, name: 'Top flange' }, w: { prof: `FLT${bi.tw}*${Math.round((bi.h - bi.t1 - bi.t2) * 1000) / 1000}`, name: 'Web' }, bf: { prof: `FLT${bi.t2}*${bi.b2}`, name: 'Bottom flange' } };
      const band = { tf: [bi.h / 2 - bi.t1, big / U], w: [-bi.h / 2 + bi.t2, bi.h / 2 - bi.t1], bf: [-big / U, -bi.h / 2 + bi.t2] };
      c = ['tf', 'w', 'bf'].map(role => { const s = (sub && sub.find(x => x.role === role)) || {}, [v0, v1] = band[role];
        const slab = stBox3(F.c1, F.eh, F.es, v0 * U, v1 * U, -big, big, -big, big);
        const st = { kind: 'plate', sub: role, name: s.name || def[role].name, prof: s.prof || def[role].prof, mat: s.mat || m.st.mat, pos: s.pos || (pos + '.' + role), amark: m.st.amark, asm: m.id, of: m.id };
        return { id: m.id + ':' + role, st, pseudo: true, man: m.man.intersect(slab) }; });
      SUB70.set(m.man, c); return c;
    }
    function buWeight70(b, r) {                                     // the member's weight = its three plates', each without bolt holes
      const U = stU(), rho = (R66.TK_DENS[String(b.st.mat || '').toUpperCase()] ?? 7850); let W = 0; const subs = [];
      for (const s of buSubs70(b)) { const v = Math.abs(s.man.volume()) / (U * U * U); let f = 0;
        try { const M = stMF(b.st); f = holeFill70({ id: b.id, st: Object.assign({}, b.st, { kind: 'plate', prof: s.st.prof }), man: s.man, pn: s.st.sub === 'w' ? M.es : M.eh }); } catch (e) { f = 0; }
        const w = (v + f) * 1e-9 * rho; W += w; subs.push({ pos: s.st.pos, name: s.st.name, prof: s.st.prof, mat: s.st.mat, weight: r2(w), holesFilledKg: r2(f * 1e-9 * rho) }); }
      return Object.assign({}, r, { weight: r2(W), net: r2(W), gross: r2(W), catalog: false, kgm: 0, subs });
    }
    if (typeof tkSubs === 'function') { const tkSubs69 = tkSubs; tkSubs = function (m) { return buSubs70(m) || tkSubs69(m); }; }   // drawings, part lists: the plates as cut

    function weights70() {                                          // v66 tkWeights with the v70 part weight
      const asm = new Map(), part = new Map(); let W = 0, N = 0, G = 0, bolts = 0, n = 0;
      for (const b of S.bodies) { if (!b.st) continue; if (b.st.kind === 'bolts' || b.st.kind === 'bolt') { bolts++; continue; } const w = partWeight70(b); n++; W += w.weight; N += w.net; G += w.gross;
        const ak = b.st.amark || b.st.asm || ''; let a = asm.get(ak); if (!a) asm.set(ak, a = { weight: 0, net: 0, gross: 0, parts: 0 }); a.weight += w.weight; a.net += w.net; a.gross += w.gross; a.parts++;
        if (w.subs) { n += w.subs.length - 1; for (const x of w.subs) { let p = part.get(x.pos); if (!p) part.set(x.pos, p = { prof: x.prof, mat: x.mat || '', n: 0, weight: 0, net: 0, gross: 0 }); p.n++; p.weight += x.weight; p.net += x.weight; p.gross += x.weight; } continue; }   // X01: a built-up's rows are its plates
        const pk = b.st.pos || b.st.pmark || ''; let p = part.get(pk); if (!p) part.set(pk, p = { prof: String(b.st.tprof || b.st.prof || ''), mat: b.st.mat || '', n: 0, weight: 0, net: 0, gross: 0 }); p.n++; p.weight += w.weight; p.net += w.net; p.gross += w.gross; }
      const fx = o => Object.fromEntries([...o].map(([k, v]) => [k, Object.assign({}, v, { weight: r2(v.weight), net: r2(v.net), gross: r2(v.gross) })]));
      return { weight_t: Math.round(W) / 1000, net_t: Math.round(N) / 1000, gross_t: Math.round(G) / 1000, parts: n, boltBodiesExcluded: bolts, asm: fx(asm), part: fx(part),
        note: 'Tekla rules (v70): WEIGHT = catalog kg/m x L for standard profiles, otherwise the solid without bolt holes; round sections as Tekla polygons (rods 8, tubes 12 < D50 <= 16 sides), SHS/RHS square corners.' };
    }
    Object.assign(window.__st, { partWeight: id => partWeight70(typeof id === 'object' ? id : stBody(id)), weights: weights70, weightRules: Object.assign({}, R66, { tkArea70 }) });
  }

  // ---------- Generation of purlins (50): Profile is a text field (owner workflow 2026-11-26) ----------
  // v69's generic dialog makes a field a number box unless its default is non-numeric text; T50p's default profile is '' (= the PURLIN
  // property set), so 'Profile' was a number box and a typed name (CC200-2-20-60) was read as NaN and dropped. The default is now the
  // PURLIN set's profile itself (same result) and the field is text.
  if (CONN.T50p && !CONN.T50p.def.prof) CONN.T50p.def.prof = ST_SETS.PURLIN.prof;

  // ---------- C04 · one cleat per joint (owner 2026-11-26) ----------
  // Tekla has one cleat at each purlin joint (R12: 264 joints, 264 L140*60*6, no plate cleat). The purlin application (T50p) puts its
  // own plate cleat (Tpc) on every purlin end; adding a purlin cleat L (Tcl) on a rafter and purlin(s) now replaces the Tpc on that
  // rafter and those purlins (its plate and bolts go; the parts are rebuilt by the caller's stRegen, as for any new connection).
  {
    const stConnAdd70 = stConnAdd;
    stConnAdd = function (type, parts, q) {
      if (type === 'Tcl' && parts && parts.length >= 2) {
        const raf = parts[0], purs = new Set(parts.slice(1));
        const gone = new Set((S.stConns || []).filter(c => c.type === 'Tpc' && c.parts.length >= 2 && c.parts[0] === raf && purs.has(c.parts[1])).map(c => c.id));
        if (gone.size) { S.stConns = S.stConns.filter(c => !gone.has(c.id)); S.bodies = S.bodies.filter(b => !(b.st && gone.has(b.st.conn))); }
      }
      return stConnAdd70.apply(this, arguments);
    };
  }


  // ---------- C14 · Shear plate (146): vertical position of the bolt group (owner 2026-11-26) ----------
  // Tekla's 146 Bolts tab sets the bolt group's vertical position by a reference (Top / Middle / Below) and a dimension (video
  // MrhM4X9opLo 14:50: "Top", frame-checked; docs/steel/PARITY.md "C14"). v69 always centres the group on the secondary's depth. v70
  // (only when 'Vertical measurement' is set; old models and new ones with the default keep v69's centred group):
  //   Top    = the top bolt row this far below the secondary's top
  //   Below  = the bottom bolt row this far above the secondary's bottom
  //   Middle = the group's centre this far below the secondary's middle (0 = centred)
  // measured on the secondary's own section, not its coped zone (R12: the 68 joist tabs are 20 mm off if measured from the cope).
  // The tab follows the rows (edge distance e above and below), as in v69. Also from Tekla's 146 Bolts tab: the horizontal edge distance
  // (eh: bolts to the tab's far end and from the beam end; R12 35 with the vertical one 30) and, when a vertical measurement is set,
  // Tekla's bolt length: stack + 1.5 d + 2, rounded up to 5 mm (R12: M16, 18 mm -> L45), the grip = the plate stack, and the bolt heads
  // on the left looking along the secondary from the main part (J.Y x J.X; R12: 34 tabs on that side with heads on the tab, 34 on the
  // other side with heads on the beam web).
  ST_LBL.refV = ST_LBL.refV || 'Vertical measurement'; ST_LBL.posV = ST_LBL.posV || 'Vertical position';
  { const bt = TKD.T146.tabs.find(t => t.name === 'Bolts'); if (bt && !bt.dims.some(f => f.k === 'posV')) {
      bt.dims.push(TKF('posV', '1', { at: [8, 8], tip: 'Vertical position of the bolt group (from the reference)', dv: '' }));
      bt.dims.push(TKF('eh', '5', { at: [64, 8], tip: 'Horizontal edge distance (bolts to the tab end; empty = the vertical one)', dv: '' }));
      bt.groups[0][1].push(TKF('refV', 'Vertical measurement', { type: 'sel', dv: '', opts: [tkOpt('', 'Centred (v69)'), tkOpt('Top', 'Top', 'top'), tkOpt('Middle', 'Middle', 'mid'), tkOpt('Below', 'Below', 'bot')] })); } }
    FAM.ST = X => {   // v69 L14939 with the v70 vertical position (marked)
    const { U, q, A, cut, plate, bolts, weld } = X; const one = Bm => {
      const J = stJoint(A, Bm), Bp = J.B, t = q.t * U, e = q.e * U; const nC = Math.max(1, q.cols | 0); const n0 = q.rows ? q.rows | 0 : Math.max(2, tkRows(Bp.h)); const yc = (J.yHi + J.yLo) / 2;
      const room = J.yHi - J.yLo - 2 * (Bp.tf + (Bp.r || 10) + 5) * U; let n = n0; while (n > 1 && ((n - 1) * q.pitch + 2 * q.e) * U > room + 1e-9 && !q.full && !(X.c && X.c.type === 'T103' && +q.t103 === 1 && q.rows)) n--;   /* v70 T103: Tekla keeps the rows asked for (and warns about the edge distance) */
      let y1 = yc + ((n - 1) * q.pitch / 2 + q.e) * U, y0 = yc - ((n - 1) * q.pitch / 2 + q.e) * U;
      { const pv = q.posV === '' || q.posV === undefined ? NaN : +q.posV, sp = (n - 1) * q.pitch * U;    // v70: Tekla's vertical position of the bolt group (Bolts tab)
        const hb = Bp.h / 2 * U;   // from the secondary's own top / middle / bottom (not the coped zone J.yHi / J.yLo: R12, 68 tabs)
        let top = NaN; if (q.refV === 'Top' && isFinite(pv)) top = hb - pv * U; else if (q.refV === 'Below' && isFinite(pv)) top = -hb + pv * U + sp; else if (q.refV === 'Middle') top = sp / 2 - (isFinite(pv) ? pv : 0) * U;
        if (isFinite(top)) { y1 = top + q.e * U; y0 = top - sp - q.e * U; } }
      const mainBeam = Math.abs(J.M.a.z) < 0.9; const mr = ((J.M.r || 0) + 1) * U; if (q.full || q.top) { const yT = mainBeam && isFinite(J.yTop) ? J.yTop - mr : (Bp.h / 2 - Bp.tf - 5) * U, yB = mainBeam && isFinite(J.yBot) ? J.yBot + mr : -(Bp.h / 2 - Bp.tf - 5) * U; if (q.top || q.full) y1 = Math.max(y1, yT); if (q.full) y0 = Math.min(y0, yB); }
      const k147 = X.c && X.c.type === 'T147' && +q.t147 === 1 && q.top && mainBeam && isFinite(J.yTop) && !J.flange, c147 = ((+q.c147 > 0 ? +q.c147 : (J.M.r || 10) + 5)) * U;   /* v70 T147: Tekla's tab welded to the main top flange: up to the flange's underside, its web corner chamfered past the root radius */
      if (k147) y1 = J.yTop;
      const k103 = X.c && X.c.type === 'T103' && +q.t103 === 1, yB103 = y1 - q.e * U;   /* v70 T103 (web/v70/t103.js): Tekla's Shear plate (103): the plate between the secondary flanges less the clearances ct / cb (Picture tab), the bolts where the vertical position puts them */
      if (k103) { const hs = Bp.h / 2 * U, ft = Bp.tf * U; if (q.ct !== '' && q.ct !== undefined && isFinite(+q.ct)) y1 = hs - ft - q.ct * U; if (q.cb !== '' && q.cb !== undefined && isFinite(+q.cb)) y0 = -hs + ft + q.cb * U; }
      const hang = q.hang === 'face', sd0 = q.side === -1 ? -1 : 1;   /* v70 C17: a hanger under a sloped main part: everything measured from the main part's face at the tab's own plane (R12 gable hangers) */
      const xFT = hang ? Math.min(...[Bp.tw / 2 * U, -Bp.tw / 2 * U].map(z => J.xFace - z * J.Zb.dot(J.u) / (J.X.dot(J.u) || 1))) : J.xFace;   /* the face at the secondary web's uphill face (R12: 190 / 49.056 at all 14) */
      const xs0 = q.through ? J.xFace - (J.M.h - J.M.tw * 0) * U : xFT; const xe = (q.colstiff && !J.flange && !mainBeam && J.M.p.kind === 'I') ? (J.M.b / 2 - J.M.tw / 2) * U : 0; const xF2 = xFT + xe; const eH = q.eh === '' || q.eh === undefined || !isFinite(+q.eh) ? e : +q.eh * U;   /* v70: horizontal edge distance (Tekla 146 Bolts tab) */ const xb0 = k103 && +q.bxc > 0 ? J.Pc.clone().sub(J.E).dot(J.X) + q.bxc * U : +q.bx > 0 ? xF2 + q.bx * U : xF2 + q.gap * U + eH;   /* v70 T103: the first bolt from the main part's centre line (Bolts tab) */   /* v70 T35: the bolt group's distance from the main part along the secondary (Tekla 35 Bolts tab; blank = gap + edge distance, v69) */ const x1 = +q.tb > 0 ? xs0 + q.tb * U : xb0 + eH + (nC - 1) * q.pitchH * U;   /* v70 C20: Plates tab 'Tab plate b' sets the tab's length from the main part */ const z0 = Bp.tw / 2 * U; const sides = q.side === 2 || q.two ? [1, -1] : q.side === -1 ? [-1] : [1];
      /* v70 T35 (web/v70/t35.js; Tekla's Shear Pl Simple (35), video 0sJWxzgqeiA: "35 instead of 146 for skewed tabs"): a secondary skewed in plan to
         the main part's web: the tab reaches back to the web face and ends on it (welded along the web), and the secondary is cut parallel to
         the web at the gap (v69 cut it square at the gap from where its axis meets the web, so a flange corner ran into the web). */
      const s35 = Math.abs(J.Zb.dot(J.M.es)), sk35 = X.c && X.c.type === 'T35' && +q.t35 === 1 && !J.flange && s35 > 0.0017 && s35 < 0.9987, c35 = Math.sqrt(Math.max(0, 1 - s35 * s35));   /* skewed in plan: the secondary's web leans to the main web (a slope in elevation does not) */
      const F35 = sk35 ? stFrame3(J.P(J.xFace, 0, 0), J.M.es.clone().multiplyScalar(Math.sign(J.X.dot(J.M.es))), J.Y) : null, BIG35 = 60000 * U;   /* x = out of the web face towards the secondary, y = the secondary's own y (copes) */
      const nF103 = (J.flange ? J.M.eh : J.M.es).clone().multiplyScalar(Math.sign(J.u.dot(J.flange ? J.M.eh : J.M.es)) || 1), c103 = Math.abs(J.X.dot(nF103)), a103 = k103 && c103 < 0.9998 && c103 > 0.1;   /* v70 T103: a sloped or skewed secondary: the plate ends on the main part's face and the secondary is cut parallel to it at the gap */
      const xsT = a103 ? xs0 - (Math.sqrt(1 - c103 * c103) / c103 * Math.max(Math.abs(y0), Math.abs(y1), z0 + t) + 5 * U) : hang ? xs0 - (Math.abs(J.Zb.dot(J.u)) / (Math.abs(J.X.dot(J.u)) || 1) * t + 5 * U) : sk35 ? xs0 - ((z0 + t) * s35 / c35 + 1 * U) : xs0;   /* C17: the tab reaches the sloped face, then is cut by the main part */
      const sn = (+q.sn > 0 ? +q.sn : 15) * U;   /* v70 T187: the shaped tab's corner notch (Plates tab; v69 15) */
      let tabs = sides.map(sg => { const F = stFrame3(J.E, J.X, J.Y); return q.shaped ? F.poly([[xsT, y0], [x1 - sn, y0], [x1, y0 + sn], [x1, y1 - sn], [x1 - sn, y1], [xsT, y1]], sg * z0, sg * (z0 + t)) : F.box(xsT, x1, y0, y1, sg * z0, sg * (z0 + t)); });
      if (sk35) { const back = F35.box(-BIG35, 0, -BIG35, BIG35, -BIG35, BIG35); tabs = tabs.map(x => x.subtract(back)); }
      if (k147) { const F = stFrame3(J.E, J.X, J.Y), ch = F.poly([[xsT - 1 * U, y1 + 1 * U], [xsT + c147, y1 + 1 * U], [xsT - 1 * U, y1 - c147 - 1 * U]], -BIG35, BIG35); tabs = tabs.map(x => x.subtract(ch)); }
      let hs103 = null; if (a103) { const nn = nF103.clone().negate(), big = 20000 * U, ax = new THREE.Vector3().crossVectors(Math.abs(nn.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0), nn).normalize(), ay = new THREE.Vector3().crossVectors(nn, ax);
        const Pf = J.Pc.clone().addScaledVector(nF103, J.fOff); tabs = tabs.map(x => x.subtract(stBox3(Pf, ax, ay, -big, big, -big, big, 0, big))); hs103 = stBox3(Pf.clone().addScaledVector(nF103, q.gap * U), ax, ay, -big, big, -big, big, 0, big); }
      if (hang) { const Pf = J.Pc.clone().addScaledVector(J.u, J.fOff), nn = J.u.clone().negate(), big = 20000 * U;   /* the main part's face plane: the tab ends on it */
        const ax = new THREE.Vector3().crossVectors(Math.abs(nn.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0), nn).normalize(), ay = new THREE.Vector3().crossVectors(nn, ax);
        const hs = stBox3(Pf, ax, ay, -big, big, -big, big, 0, big); tabs = tabs.map(x => x.subtract(hs)); }
      const bl = []; const yb0 = k103 ? yB103 : y1 - (q.full || q.top ? Math.max(q.e, (y1 - y0) / U / 2 - (n - 1) * q.pitch / 2) : q.e) * U;
      for (let j = 0; j < nC; j++) for (let i = 0; i < n; i++) bl.push(J.P(xb0 + j * q.pitchH * U, yb0 - i * q.pitch * U, sides[0] * (z0 + t + (q.refV ? 0 : 0.1 * U))));
      const grip = sides.length * t + Bp.tw * U + (q.refV ? 0 : 2 * U); let bax = J.Zb.clone().multiplyScalar(-sides[0]);
      if (q.refV && new THREE.Vector3().crossVectors(J.Y, J.X).dot(bax) < 0) { for (let k = 0; k < bl.length; k++) bl[k] = bl[k].clone().addScaledVector(bax, grip); bax.negate(); }   /* v70: Tekla's heads on the Y x X side (R12: 68 / 68), grip = the plate stack */
      const BB = stBolts(bl, bax.toArray(), q.bolt, grip, U); let tb = tabs; for (const hc of BB.holes) { tb = tb.map(x => x.subtract(hc)); cut(Bm.id, hc); }
      if (sk35) { cut(Bm.id, J.box(-BIG35, xF2 + (q.gap - Bp.b / 2 * s35) * U / c35, -BIG35 / 10, BIG35 / 10, -BIG35 / 10, BIG35 / 10)); cut(Bm.id, F35.box(-BIG35, q.gap * U, -BIG35, BIG35, -BIG35, BIG35));   /* T35: square only where the parallel cut covers it, then parallel to the web */
        if (J.cope) { const hb = Bp.h / 2 * U, cL = (J.M.b / 2 - J.M.tw / 2) * U + 15 * U;   /* the copes parallel to the web too, 15 beyond the main part's flange (v69's square cope left a flange corner under it) */
          if (hb > J.yTop - 10 * U) cut(Bm.id, F35.box(-BIG35, cL, J.yTop - 10 * U, BIG35, -BIG35, BIG35)); if (-hb < J.yBot + 10 * U) cut(Bm.id, F35.box(-BIG35, cL, -BIG35, J.yBot + 10 * U, -BIG35, BIG35)); } }
      else if (hs103) cut(Bm.id, hs103); else J.cutEnd(xF2 + q.gap * U, cut, Bm.id);
      if (k103 && !J.flange && !mainBeam && Bp.b / 2 > J.M.h / 2 - J.M.tf) { const fcv = (q.fc === '' || q.fc === undefined || !isFinite(+q.fc) ? 20 : +q.fc) * U, xu = Math.abs(J.X.dot(J.u)) || 1;   /* v70 T103 (video 5:38): a secondary wider than the column's clear flange distance gets its flanges cut back fc past the column flange tips, the web stays at the gap */
        const xTip = J.Pc.clone().sub(J.E).dot(J.X) + J.M.b / 2 * U / xu + fcv, hs = Bp.h / 2 * U, ft = Bp.tf * U; for (const sg of [1, -1]) cut(Bm.id, J.box(-BIG35, xTip, sg > 0 ? hs - ft - 0.5 * U : -hs - 1 * U, sg > 0 ? hs + 1 * U : -hs + ft + 0.5 * U, -BIG35 / 10, BIG35 / 10)); } tb.forEach(x => plate('SHEAR TAB', x, q.t)); for (const s of [1, -1]) { const fy0 = s * (Bp.h / 2 - Bp.tf - (Bp.r || 0)) * U, fy1 = s * Bp.h / 2 * U; if ((s > 0 ? y1 > fy0 : y0 < fy0)) for (const sg of sides) cut(Bm.id, J.box(J.xFace - 1 * U, x1 + 20 * U, Math.min(fy0, fy1) - 1 * U, Math.max(fy0, fy1) + 1 * U, sg * (z0 - 0.5 * U), sg * (Bp.b / 2 + 5) * U)); } bolts(BB, bl.length, q.refV ? tkBoltLen70(q.bolt, sides.length * q.t + Bp.tw) : grip / U + 2 * q.bolt);   /* v70: Tekla's bolt length (stack + 1.5 d + 2, up to 5 mm; R12: M16 grip 18 -> L45, C04 M12 grip 8 -> L30) */
      if (q.through) cut(A.id, J.box(xs0 - 1 * U, J.xFace + 1 * U, y0 - 1 * U, y1 + 1 * U, sides.length > 1 ? -z0 - t - 1 * U : z0 - 1 * U, z0 + t + 1 * U));
      weld('Shear tab to main part', q.a, 2 * (y1 - y0) / U * sides.length, [[J.xFace, y0, z0], [J.xFace, y1, z0], [J.xFace, y1, z0 + t], [J.xFace, y0, z0 + t]].map(v => J.P(v[0], v[1], v[2]).toArray()));
      if (q.tee) { const F = stFrame3(J.E, J.X, J.Y); plate('TEE FLANGE', F.box(J.xFace, J.xFace + 12 * U, y0, y1, z0 + t / 2 - 60 * U, z0 + t / 2 + 60 * U), 12); }
      if (q.colstiff || q.stiff) { if (!mainBeam && J.flange) { const N = new THREE.Vector3().crossVectors(J.M.eh, J.M.es).normalize(); for (const yy of [Bp.h / 2 - Bp.tf / 2, -(Bp.h / 2 - Bp.tf / 2)]) stStiffPair(J.M, J.P(0, yy * U, 0).sub(J.M.c1).dot(N), Math.max(10, Bp.tf), 15 * U, [1, -1], plate); }
        else if (!mainBeam && !J.flange) { const N = new THREE.Vector3().crossVectors(J.M.eh, J.M.es).normalize(); const sg = (Math.sign(J.X.dot(J.M.es)) || 1) * (q.colstiff ? 1 : -1); for (const yy of [Bp.h / 2 - Bp.tf / 2, -(Bp.h / 2 - Bp.tf / 2)]) stStiffPair(J.M, J.P(0, yy * U, 0).sub(J.M.c1).dot(N), Math.max(10, Bp.tf), 15 * U, [sg], plate); }
        else if (mainBeam && J.M.p.kind === 'I') { const F = stFrame3(J.E, J.X, J.Y); const mh = (J.M.h / 2 - J.M.tf) * U; plate('STIFFENER', F.box(J.xFace - J.M.tw * U, J.xFace - J.M.tw * U - (J.M.b / 2 - J.M.tw / 2 - 5) * U, (isFinite(J.yBot) ? J.yBot : -mh) + mr, (isFinite(J.yTop) ? J.yTop : mh) - mr, z0, z0 + t), q.t); } }
    };
    one(X.B); if (X.B2) one(X.B2);
  };
  //
  // ---------- C09 · End plate (144) Haunch tab: Tekla's haunch plates (R12 PC7001 x 24) ----------
  // Proof (docs/steel/PARITY.md "C09"): Tekla's 144 help (Haunch tab: Top plate / Bottom plate t, b, h; Haunch plate chamfers 1-4 and
  // chamfer type; Haunch plate creation Automatic / Top and bottom / Not created) and the video rf0oBDvnNjE 10:53-12:22 (t set, b and h
  // left blank, then b = 5" and 4"). R12: the 24 monitor-post joints have two HAUNCH_PLATE t 8 in the post's web plane, standing on the
  // end plate against each post flange: the bottom edge on the end plate is b = 60 long (measured along the end plate), the outer edge runs
  // along the post, the top edge is square to the post at h = 60 above the lower bottom corner, the outer top corner is chamfered 15 x 15
  // (line) and the inner corner (flange / end plate weld) is cut 15 x 15. v69's 'Haunch plate creation' made a 250 mm FLANGE PLATE
  // ('comp'); old models keep it. v70 adds the Tekla plates under new keys (hpc = '' : none, as v69, so other 144 joints are unchanged).
  ST_LBL.hpc = 'Haunch plate creation';
  Object.assign(CONN.T144.def, { hpc: '', hpt1: 8, hpb1: '', hph1: '', hpt2: 8, hpb2: '', hph2: '', hc1: 15, hc2: 15, hc3: 15, hc4: 15, hct: 'line' });
  { const i = TKD.T144.tabs.findIndex(t => t.name === 'Haunch'); if (i >= 0) TKD.T144.tabs[i] = { name: 'Haunch',
      parts: [['Top plate', 'HAUNCH_PLATE', { t: 'hpt1', b: 'hpb1', h: 'hph1' }], ['Bottom plate', 'HAUNCH_PLATE', { t: 'hpt2', b: 'hpb2', h: 'hph2' }]],
      groups: [['Haunch plate chamfers', [TKF('hc1', '1 · Width of the top haunch plate chamfer'), TKF('hc2', '2 · Height of the top haunch plate chamfer'), TKF('hc3', '3 · Height of the bottom haunch plate chamfer'), TKF('hc4', '4 · Width of the bottom haunch plate chamfer'), TKF('hct', 'Chamfer type', { type: 'sel', dv: 'line', opts: [tkOpt('none', 'No chamfer'), tkOpt('line', 'Line chamfer'), tkOpt('convex', 'Convex arc chamfer'), tkOpt('concave', 'Concave arc chamfer')] })]],
        ['Haunch plate creation', [TKF('hpc', 'Haunch plate creation', { type: 'sel', dv: '', opts: [tkOpt('', 'Not created (v69)', 'off'), tkOpt('auto', 'Automatic', 'auto'), tkOpt('both', 'Top and bottom haunch plates are created', 'on'), tkOpt('none', 'Haunch plates are not created', 'off')], note: 'Automatic: a plate on each side where the end plate reaches past the flange. Thickness 0 = no plate on that side.' })]]] }; }
  const hp70 = (X, Bm) => {   // the haunch plates of one secondary (same frame as FAM.EP)
    const { U, q, A, plate, weld } = X; const J = stJoint(A, Bm), Bp = J.B; const { u, O } = ep70Face(J); const xu = J.X.dot(u) || 1;
    let FY = Bp.eh.clone().addScaledVector(u, -Bp.eh.dot(u)); if (FY.length() < 1e-6) FY = J.Y.clone().addScaledVector(u, -J.Y.dot(u)); FY.normalize();
    const onFace = p => { const s = p.clone().sub(O).dot(u) / xu; return p.clone().addScaledVector(J.X, -s); };
    const ys = []; for (const sy of [-1, 1]) for (const sz of [-1, 1]) ys.push(onFace(O.clone().addScaledVector(Bp.eh, sy * Bp.h / 2 * U).addScaledVector(Bp.es, sz * Bp.b / 2 * U)).sub(O).dot(FY));
    const fr = (q.front || q.double || q.stub || q.stiffT ? Math.max(q.tp, 10) : 0) * U; const n1 = ((q.gap || 0) + (q.shim || 0) + q.tp) * U + fr;
    const yh = Math.max(...ys) + q.ext * U, yl = Math.min(...ys) - q.extb * U; const num = (v, d) => v === '' || v === undefined || v === null || !isFinite(+v) ? d : +v;
    for (const s of [1, -1]) {
      const k = s > 0 ? 1 : 2, t = num(q['hpt' + k], 8); if (!(t > 0)) continue;
      const Pf = O.clone().addScaledVector(Bp.eh, s * Bp.h / 2 * U); const lam = (n1 - Pf.clone().sub(O).dot(u)) / (J.X.dot(u) || 1); const C = Pf.clone().addScaledVector(J.X, lam);
      const reach = s > 0 ? yh - C.clone().sub(O).dot(FY) : C.clone().sub(O).dot(FY) - yl;   // end plate past this flange, along the plate
      if (q.hpc === 'auto' && reach < 10 * U) continue;
      const e1 = Bp.eh.clone().multiplyScalar(s), e2 = J.X.clone(); const w = e1.clone().addScaledVector(u, -e1.dot(u)).normalize(); const we = w.dot(e1), wa = w.dot(e2);
      const b = num(q['hpb' + k], Math.max(reach / U, 10)) * U, h = num(q['hph' + k], b / U) * U, cw = (s > 0 ? num(q.hc1, 0) : num(q.hc4, 0)) * U, ch = (s > 0 ? num(q.hc2, 0) : num(q.hc3, 0)) * U, cl = 15 * U;
      const nP = new THREE.Vector3().crossVectors(e1, e2).normalize(), dl = t / 2 * U * Math.abs(u.dot(nP)) / (Math.abs(u.dot(e2)) || 1) + 0.01 * U;   // across a slope: down to the end plate, trimmed below
      const tz = Math.min(0, b * wa) + h, xo = b * we; const pts = [[0, cl], [cl * we, cl * wa - dl], [xo, b * wa - dl]];
      if (q.hct !== 'none' && cw > 0 && ch > 0) { if (q.hct === 'convex' || q.hct === 'concave') { for (let i = 0; i <= 8; i++) { const f = i / 8 * Math.PI / 2; pts.push(q.hct === 'concave' ? [xo - cw * Math.sin(f), tz - ch * Math.cos(f)] : [xo - cw + cw * Math.cos(f), tz - ch + ch * Math.sin(f)]); } } else pts.push([xo, tz - ch], [xo - cw, tz]); }
      else pts.push([xo, tz]);
      pts.push([0, tz]);
      const F = stFrame3(C, e1, e2), BIG = 60000 * U; plate('HAUNCH_PLATE', F.poly(pts, -t / 2 * U, t / 2 * U).subtract(stFrame3(O, u, FY).box(-BIG, n1, -BIG, BIG, -BIG, BIG)), t);
      weld('Haunch plate to end plate and flange', Math.min(5, q.a || 5), 2 * ((b - cl) + (tz - cl)) / U);
    }
  };
  // Bolts (R12, all 1,288 Tekla bolt groups: M12 grip 8 / 15.5 -> L30 / 35, M16 16 / 18-22 / 24-26.7 -> 40 / 45 / 50, M20 30 / 40 -> 60 / 70):
  // Tekla's length = grip + nut (ISO 4032 m) + washer (ISO 7089) + 5, rounded up to 5 mm, with the grip = the plate stack. 'Bolt length'
  // in the Bolts tab (Bolt assembly): v69 (grip + 2 mm + 2 d; old models and the default) / Tekla. R12 C09: M16 grip 22 -> L45, bolting
  // direction 2 (heads under the rafter flange).
  const tkBoltLen70 = (d, grip) => { const m = { 10: 8.4, 12: 10.8, 14: 12.8, 16: 14.8, 20: 18, 22: 19.4, 24: 21.5, 27: 23.8, 30: 25.6, 36: 31 }[d] || 0.9 * d, w = { 10: 2, 12: 2.5, 14: 2.5, 16: 3, 20: 3, 22: 3, 24: 4, 27: 4, 30: 4, 36: 5 }[d] || 0.16 * d; return Math.ceil((grip + m + w + 5) / 5 - 1e-6) * 5; };
  ST_LBL.blrule = 'Bolt length';
  { const bt = TKD.T144.tabs.find(t => t.name === 'Bolts'); const g = bt && bt.groups.find(x => x[0] === 'Bolt assembly'); if (g && !g[1].some(f => f.k === 'blrule')) { g[1] = g[1].slice(); g[1].push(TKF('blrule', 'Bolt length', { type: 'sel', dv: '', opts: [tkOpt('', 'v69 (grip + 2 d)'), tkOpt('tekla', 'Tekla (grip + nut + washer + 5, up to 5 mm)')] })); } }
  CONN.T144.def.blrule = '';
  // owner 2026-11-28 (PARITY.md "Skewed beams"): a beam skewed in plan gets its end plate ON the main part's face (flange or web), as Tekla,
  // and its end is cut to the skew by the plate's back face. stJoint's u is the beam direction less its part along the main part's axis:
  // for a beam square to the face (also a sloped rafter) that is the face normal, so nothing changes; for a skewed beam it is not, and
  // v69 made the plate square to the beam, into the flange. Then the frame takes the face normal and the point where the beam's axis
  // meets the face.
  const ep70Face = J => {
    const M = J.M, N0 = (J.flange ? M.eh : M.es).clone(); const n = N0.multiplyScalar(J.u.dot(N0) >= 0 ? 1 : -1).normalize();
    // skewed IN PLAN only: the horizontal parts of u and of the face normal differ. A sloped secondary (a rafter on a column, a stair
    // stringer into a landing beam's web) is not skewed and keeps v69's frame (owner: non-skewed goldens unchanged).
    const uh = new THREE.Vector3(J.u.x, J.u.y, 0), nh = new THREE.Vector3(n.x, n.y, 0);
    const plan = uh.length() > 1e-6 && nh.length() > 1e-6 && Math.abs(uh.normalize().dot(nh.normalize())) < 1 - 1e-9;
    if (!plan) return { u: J.u.clone(), O: J.E.clone().addScaledVector(J.X, J.xFace), skew: false };
    const F = J.Pc.clone().addScaledVector(n, J.fOff); const xn = J.X.dot(n) || 1; const s = F.clone().sub(J.E).dot(n) / xn;
    return { u: n, O: J.E.clone().addScaledVector(J.X, s), skew: true };
  };
  const FAM_EP70 = X => {   // v69 live FAM.EP (L15931658 of the v69 file) with the v70 bolt length (marked)
    const { U, q, A, cut, plate, bolts, weld } = X; const BIG = v49Big();
    const one = (Bm, sharedGrip) => {
      const J = stJoint(A, Bm), Bp = J.B; const { u, O } = ep70Face(J); const xu = J.X.dot(u) || 1;
      let FY = Bp.eh.clone().addScaledVector(u, -Bp.eh.dot(u)); if (FY.length() < 1e-6) FY = J.Y.clone().addScaledVector(u, -J.Y.dot(u)); FY.normalize(); const FZ = new THREE.Vector3().crossVectors(u, FY).normalize(); const Ff = stFrame3(O, u, FY);
      const onFace = p => { const s = p.clone().sub(O).dot(u) / xu; return p.clone().addScaledVector(J.X, -s); };   // carry a point along the beam onto the face plane
      const cs = []; for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const p = onFace(O.clone().addScaledVector(Bp.eh, sy * Bp.h / 2 * U).addScaledVector(Bp.es, sz * Bp.b / 2 * U)); cs.push([p.clone().sub(O).dot(FY), p.clone().sub(O).dot(FZ), p]); }
      const yT = Math.max(...cs.map(c => c[0])), yB = Math.min(...cs.map(c => c[0])); let zC = (Math.max(...cs.map(c => c[1])) + Math.min(...cs.map(c => c[1]))) / 2;
      const tp = q.tp * U, gp = (q.gap || 0) * U, sh = (q.shim || 0) * U, fr = (q.front || q.double || q.stub || q.stiffT ? Math.max(q.tp, 10) : 0) * U; const n0 = gp + fr + sh, n1 = n0 + tp;
      let yh = yT + q.ext * U, yl = yB - q.extb * U; if (J.cope) { const yTf = (J.yTop - 10 * U) / Math.max(0.2, Math.abs(J.Y.dot(FY))), yBf = (J.yBot + 10 * U) / Math.max(0.2, Math.abs(J.Y.dot(FY))); yh = Math.min(yh, yTf); yl = Math.max(yl, yBf); }
      const nc = (q.cols | 0) === 4 ? 4 : 2; const g = q.gauge * U, g2 = (q.gauge2 || q.gauge) * U; const zs = nc === 4 ? [-g / 2 - g2, -g / 2, g / 2, g / 2 + g2] : [-g / 2, g / 2]; const zw = (nc === 4 ? g / 2 + g2 : g / 2) + q.side * U; { const ph = +q.posH || 0, gw = zw - q.side * U; if (q.refH === 'Left') zC = zC - Bp.b / 2 * U + ph * U + gw; else if (q.refH === 'Right') zC = zC + Bp.b / 2 * U - ph * U - gw; else zC += ph * U; }
      let ep = Ff.box(n0, n1, yl, yh, zC - zw, zC + zw); const H = (yh - yl) / U; let nr = q.rows ? q.rows | 0 : tkRows(H); let ps = v49Pitches(q, nr); if (String(q.pitches || '').trim()) nr = ps.length + 1;
      let top = yh - q.e * U; { const sp = v58Span(ps, nr, q), pv = q.posV === '' || q.posV === undefined ? NaN : +q.posV; if (q.refV === 'Middle') top = (yh + yl) / 2 + sp / 2 * U + (isFinite(pv) ? pv : 0) * U; else if (q.refV === 'Below') top = yl + (isFinite(pv) ? pv : q.e) * U + sp * U; } const ys = []; if (!String(q.pitches || '').trim() && !(+q.pitch)) { for (let i = 0; i < nr; i++) ys.push(top - (top - (yl + q.e * U)) * i / Math.max(1, nr - 1)); } else { let y = top; for (let i = 0; i < nr; i++) { ys.push(y); y -= (ps[i] || ps[ps.length - 1] || 70) * U; } }
      const tkL = q.blrule === 'tekla'; const bl = []; for (const y of ys) for (const z of zs) bl.push(Ff.P(n1 + (tkL ? 0 : 0.1) * U, y, zC + z)); const grip = tkL ? tp + Math.max(0, gp) + sh + fr + J.tPrim * U + (sharedGrip || 0) : n1 + J.tPrim * U + (sharedGrip || 0) + 2 * U;   /* v70: Tekla's grip = the plate stack */
      const BB = stBolts(bl, u.clone().negate().toArray(), q.bolt, grip, U); for (const hc of BB.holes) { ep = ep.subtract(hc); cut(A.id, hc); }
      cut(Bm.id, Ff.box(-BIG, n1, -BIG, BIG, -BIG, BIG));   // the secondary ends on the plate's back face, parallel to the main face
      if (J.cope) { const hb = Bp.h / 2 * U; if (hb > J.yTop - 10 * U) cut(Bm.id, J.box(-BIG, J.xFace + J.copeL, J.yTop - 10 * U, BIG / 10, -BIG / 10, BIG / 10)); if (-hb < J.yBot + 10 * U) cut(Bm.id, J.box(-BIG, J.xFace + J.copeL, -BIG / 10, J.yBot + 10 * U, -BIG / 10, BIG / 10)); }
      plate('END PLATE', ep, q.tp); bolts(BB, bl.length, tkL ? tkBoltLen70(q.bolt, grip / U) : grip / U + 2 * q.bolt);   /* v70: Tekla's bolt length */
      if (sh) { let s = Ff.box(n0 - sh, n0, yl, yh, zC - zw, zC + zw); for (const hc of BB.holes) s = s.subtract(hc); plate('SHIM', s, q.shim); }
      if (fr) { const mr2 = ((J.M.r || 0) + 1) * U; let f = Ff.box(gp, gp + fr, Math.max(yl - 20 * U, isFinite(J.yBot) ? J.yBot + mr2 : -BIG), Math.min(yh + 20 * U, isFinite(J.yTop) ? J.yTop - mr2 : BIG), zC - zw - 10 * U, zC + zw + 10 * U); for (const hc of BB.holes) f = f.subtract(hc); plate(q.stub ? 'STUB PLATE' : 'FRONT PLATE', f, fr / U); weld('Front plate to main part', q.a, 2 * (yh - yl + 2 * zw) / U); }
      const lp = [cs[0], cs[1], cs[3], cs[2]].map(c => c[2].clone().addScaledVector(u, n1).toArray()); weld('Beam to end plate', q.a, 2 * (yT - yB) / U + 4 * Bp.b, lp);
      const x1J = J.xFace + n1 / xu;
      if (q.comp) for (const s of [1, -1]) { const y0 = s * Bp.h / 2 * U; plate('FLANGE PLATE', J.box(x1J, x1J + 250 * U, y0, y0 + s * Math.max(8, Bp.tf) * U, -Bp.b / 2 * U, Bp.b / 2 * U), Math.max(8, Bp.tf)); }
      if (q.seat && !(Math.abs(J.M.a.z) < 0.9 && !J.flange)) { const F = stFrame3(J.E, J.X, J.Y); plate('SEAT ANGLE', stLAngle(F, x1J, -Bp.h / 2 * U, 90 * U, 90 * U, 10 * U, 1, -1, -Bp.b / 2 * U, Bp.b / 2 * U), 10, 'L90*90*10'); }
      if ((q.stiff || q.stiffT) && J.flange && Math.abs(J.M.a.z) > 0.9) { const N = new THREE.Vector3().crossVectors(J.M.eh, J.M.es).normalize(); for (const c of [cs.reduce((a, b) => a[0] > b[0] ? a : b), cs.reduce((a, b) => a[0] < b[0] ? a : b)]) stStiffPair(J.M, c[2].clone().addScaledVector(FY, -Math.sign(c[0]) * Bp.tf / 2 * U).sub(J.M.c1).dot(N), Math.max(10, Bp.tf), 15 * U, [1, -1], plate); }
      return { n1 };
    };
    one(X.B, 0); if (X.B2) one(X.B2, q.shared ? (q.tp + (q.gap || 0)) * U : 0);
  };
  FAM.EP = X => { const r = FAM_EP70(X); const hpc = X.q.hpc; if ((hpc === 'auto' || hpc === 'both') && r !== null) for (const Bm of [X.B, X.B2].filter(Boolean)) hp70(X, Bm); return r; };
  //
  // ---------- C02h · Eave haunch (SolidSketch's own component; R12 eave x 48; docs/steel/PARITY.md "C02h") ----------
  // In the owner's Tekla model the eave haunch is exploded (plain plates, no component), so no dialog can be proven by Tekla itself.
  // Tekla's Eaves haunch (102) was tried first (help conn_102_help_eaves_haunch): its *Haunch length* (horizontal, from the column's
  // centre line to where the haunch flange meets the rafter's bottom flange) fits R12 (2,000 at both column sizes), but none of its depth
  // settings is one value over R12 (Picture 5, the haunch's whole height: 496.72 / 508.06; Parameters 2: 154.81 / 166.15), and 102 also
  // makes its own end plate and stiffeners, which R12's eaves do not have. So (owner's step 2) our own component with the fewest fields
  // that reproduce all 48: Haunch length (102's definition), Depth at the column (plumb, at the end plate: 82.926 / 82.900 -> 82.91),
  // web t, flange t and width. It sits with End plate (144) at each eave (C02) and starts at the back face of the End plate (144) joining
  // the same column and rafter (column face + gap + shim / front + plate), or at the column face when there is none. Parts: the web, a
  // triangle under the rafter's underside; the flange under its lower edge, ends cut plumb; both in the rafter's assembly. Welds as R12's
  // (a 6): web to rafter flange and to end plate both sides, flange to web all round, flange to end plate (2 x top outstand +
  // underside), flange end to rafter flange both sides.
  CONN.Teh = { label: 'Eave haunch', tekla: 'Eave haunch (SolidSketch, C02h)', code: 'C02h', parts: ['main part (column)', 'secondary part (rafter)'], fam: 'EH', grp: 'Haunch and moment', gen: false, ro: [],
    def: { hlen: 2000, hdep: 82.91, tw: 8, tf: 10, bf: 150, a: 6, nweb: 'Web', nfl: 'Bottom flange', cls: 1 } };
  ST_LBL.hlen = 'Haunch length (from the column axis)'; ST_LBL.hdep = 'Depth at the column';
  { const g = ST_CATALOG.find(x => x.g === 'Haunch and moment'); if (g && !g.items.includes('Teh')) g.items.splice(Math.max(0, g.items.indexOf('T102') + 1), 0, 'Teh'); }
  TKD.Teh = { help: 'conn_102_help_eaves_haunch', tabs: [
    { name: 'Picture', pic: 'apex', dims: [TKF('hdep', 'D', { at: [77, 64], tip: 'Depth at the column: the haunch web, plumb, at the end plate, below the rafter\'s bottom flange' }), TKF('hlen', 'L', { at: [72, 92], tip: 'Haunch length: horizontal, from the centre line of the column to where the haunch flange meets the rafter\'s bottom flange (as Tekla 102)' })] },
    { name: 'Parts', parts: [['Haunch web', 'Web', { t: 'tw' }], ['Haunch flange', 'Bottom flange', { t: 'tf', b: 'bf' }]] },
    tkGeneralTab(), tkWeldsTab()] };
  FAM.EH = X => {
    const { U, q, A, B, plate, weld } = X; if (!B) return null;
    const MC = stMF(A.st), M = stMF(B.st); const Z = new THREE.Vector3(0, 0, 1);
    let hd = M.a.clone().addScaledVector(Z, -M.a.dot(Z)); if (hd.length() < 1e-6) return null; hd.normalize();
    const col = MC.c1.clone(); const far = M.c1.clone().sub(col).dot(hd) > M.c2.clone().sub(col).dot(hd) ? M.c1 : M.c2; if (far.clone().sub(col).dot(hd) < 0) hd.negate();
    // the rafter's underside on its web plane: the section's lowest point along the plumb-ish direction square to the axis
    const dz = Z.clone().addScaledVector(M.a, -M.a.dot(Z)).normalize(); const sec = stSection(M.p || stProf(B.st.prof)); let lo = Infinity;
    for (const p of (sec ? sec.outer : [[0, -M.h / 2]])) lo = Math.min(lo, M.es.dot(dz) * p[0] + M.eh.dot(dz) * p[1]);
    const U0 = M.c1.clone().addScaledVector(dz, lo * U); const ad = M.a.dot(hd) || 1e-9;
    const under = x => U0.clone().addScaledVector(M.a, (x - U0.clone().sub(col).dot(hd)) / ad);   // underside point at horizontal distance x from the column axis
    // start: the back face of the 144 end plate at this joint, else the column face
    const half = Math.abs(MC.eh.dot(hd)) * MC.h / 2 + Math.abs(MC.es.dot(hd)) * MC.b / 2; let xs = half * U;
    const ep = (S.stConns || []).find(k => k !== X.c && k.type === 'T144' && k.parts && k.parts[0] === A.id && k.parts[1] === B.id);
    if (ep) { const e = Object.assign({}, CONN.T144.def, ep.q); xs += ((+e.gap || 0) + (+e.shim || 0) + (e.front || e.double || e.stub || e.stiffT ? Math.max(+e.tp, 10) : 0) + (+e.tp || 0)) * U; }
    const L = q.hlen * U, D = q.hdep * U; if (!(L > xs + 1 * U) || !(D > 0)) return null;
    const N0 = under(xs), Fp = under(L), N1 = N0.clone().addScaledVector(Z, -D);
    const O = col.clone().addScaledVector(Z, -col.dot(Z)); const Y = new THREE.Vector3().crossVectors(hd, Z).normalize();
    const zc = M.c1.clone().sub(O).dot(Y);   // the web plane
    const F2 = stFrame3(O.clone().addScaledVector(Y, zc), hd, Z); const p2 = P => [P.clone().sub(O).dot(hd), P.dot(Z)];
    const a0 = p2(N0), a1 = p2(Fp), a2 = p2(N1); const tw = q.tw * U, tf = q.tf * U, bf = q.bf * U;
    plate(q.nweb || 'Web', F2.poly([a0, a1, a2], -tw / 2, tw / 2), q.tw, 'PL' + q.tw);
    const m = (a1[1] - a2[1]) / (a1[0] - a2[0]), tv = tf * Math.sqrt(1 + m * m);
    plate(q.nfl || 'Bottom flange', F2.poly([a2, a1, [a1[0], a1[1] - tv], [a2[0], a2[1] - tv]], -bf / 2, bf / 2), q.tf, 'PL' + q.tf);
    const lw = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) / U, lf = Math.hypot(a1[0] - a2[0], a1[1] - a2[1]) / U;
    weld('Haunch web to rafter flange', q.a, 2 * lw); weld('Haunch web to end plate', q.a, 2 * D / U); weld('Haunch flange to web (around)', q.a, 2 * lf + 2 * q.tw);
    weld('Haunch flange to end plate', q.a, q.bf + (q.bf - q.tw)); weld('Haunch flange to rafter flange', q.a, 2 * q.bf);
  };
  { const own70 = stOwner; stOwner = function (c, name, ix) { const CN = CONN[c.type]; if (CN && CN.fam === 'EH') return c.parts[1]; return own70(c, name, ix); }; }
  //
  // ---------- C13 · End plate (144) Stiffeners tab: Tekla's column stiffeners (docs/steel/PARITY.md "C13") ----------
  // Tekla's 144 help (2025 / 2024), Stiffeners tab: Top NS / Top FS / Bottom NS / Bottom FS (t, b, h) in the main part; Stiffener
  // orientation (parallel to the secondary part / perpendicular to the main part); Stiffener creation (Automatic / created / not created);
  // Stiffener shape (line chamfered / square / gap for the main part web rounding); Stiffener positions 1 (gap to the main part's web) and
  // 2-5 (gaps between the top NS / bottom NS / bottom FS / top FS stiffener and the secondary's flange edge); chamfer 1 (vertical) / 2
  // (horizontal), default the profile's radius, and chamfer type. R12: at the 6 mezzanine 144 joints the column stiffeners are not 144's
  // (they are Column with stiffeners (186)'s, at all 15 columns), so C13's 144 has them 'not created'; this tab is proven on other sizes
  // (tools/golden/cases/t144.js t144_c13_*). Here: a stiffener's outer face is flush with the secondary's flange outer face (gap 0), it spans
  // between the main part's flanges (length h, blank = the clear depth, centred), from the web face + gap 1 (+ the root radius for the
  // 'gap' shape) out to the flange edge (width b, blank = to the edge), thickness t (blank = the secondary's flange thickness);
  // near side = the main part's +es side. v69's own 'stiff' (thickness list) stays for old models; the default 'scr' = '' keeps every
  // existing 144 unchanged.
  ST_LBL.scr = 'Stiffener creation';
  Object.assign(CONN.T144.def, { scr: '', sor: 'parallel', ssh: 'line', sg1: 0, sg2: 0, sg3: 0, sg4: 0, sg5: 0, sc1: '', sc2: '', sct: 'line', stt1: '', stb1: '', sth1: '', stt2: '', stb2: '', sth2: '', stt3: '', stb3: '', sth3: '', stt4: '', stb4: '', sth4: '' });
  { const i = TKD.T144.tabs.findIndex(t => t.name === 'Stiffeners'); if (i >= 0) TKD.T144.tabs[i] = { name: 'Stiffeners',
      parts: [['Top NS', 'STIFFENER', { t: 'stt1', b: 'stb1', h: 'sth1' }], ['Top FS', 'STIFFENER', { t: 'stt4', b: 'stb4', h: 'sth4' }], ['Bottom NS', 'STIFFENER', { t: 'stt2', b: 'stb2', h: 'sth2' }], ['Bottom FS', 'STIFFENER', { t: 'stt3', b: 'stb3', h: 'sth3' }]],
      groups: [['Stiffener orientation', [TKF('sor', 'Stiffener orientation', { type: 'sel', dv: 'parallel', opts: [tkOpt('parallel', 'Stiffeners are parallel to the secondary part'), tkOpt('perp', 'Stiffeners are perpendicular to the main part')] })]],
        ['Stiffener creation', [TKF('scr', 'Stiffener creation', { type: 'sel', dv: '', opts: [tkOpt('', 'Not created (v69)', 'off'), tkOpt('auto', 'Automatic: stiffeners are created when necessary', 'auto'), tkOpt('both', 'Stiffeners are created', 'on'), tkOpt('none', 'No stiffeners are created', 'off')] })]],
        ['Stiffener shape', [TKF('ssh', 'Stiffener shape', { type: 'sel', dv: 'line', opts: [tkOpt('line', 'Line chamfered stiffener plates'), tkOpt('square', 'Square stiffener plates'), tkOpt('gap', 'Stiffener plates with a gap for the main part web rounding')] })]],
        ['Stiffener positions', [TKF('sg1', '1 · Gap between the stiffener and the beam web edge'), TKF('sg2', '2 · Gap between the top near side stiffener and the beam flange edge'), TKF('sg3', '3 · Gap between the bottom near side stiffener and the beam flange edge'), TKF('sg4', '4 · Gap between the bottom far side stiffener and the beam flange edge'), TKF('sg5', '5 · Gap between the top far side stiffener and the beam flange edge')]],
        ['Chamfer dimensions', [TKF('sc1', '1 · Vertical dimension of the chamfer', { ph: 'radius' }), TKF('sc2', '2 · Horizontal dimension of the chamfer', { ph: 'radius' }), TKF('sct', 'Chamfer type', { type: 'sel', dv: 'line', opts: [tkOpt('none', 'No chamfer'), tkOpt('line', 'Line chamfer'), tkOpt('convex', 'Convex arc chamfer'), tkOpt('concave', 'Concave arc chamfer')] })]]] }; }
  const stiff70 = (X, Bm) => {
    const { U, q, A, plate, weld } = X; const J = stJoint(A, Bm), Bp = J.B, M = J.M; if (!J.flange) return;
    if (q.scr === 'auto' && !(Math.abs(M.a.z) > 0.9)) return;   // Automatic: a column with the secondary on its flange
    const num = (v, d) => v === '' || v === undefined || v === null || !isFinite(+v) ? d : +v;
    const O = J.E.clone().addScaledVector(J.X, J.xFace); const hb = Bp.h / 2 * U;
    const levels = [['top', O.clone().addScaledVector(Bp.eh, hb)], ['bot', O.clone().addScaledVector(Bp.eh, -hb)]];
    let dE = M.eh.clone(); if (q.sor !== 'perp') { const a = J.X.clone().addScaledVector(M.es, -J.X.dot(M.es)); if (a.length() > 1e-6) { a.normalize(); dE = a.dot(M.eh) < 0 ? a.negate() : a; } }
    let N = new THREE.Vector3().crossVectors(dE, M.es); if (N.dot(M.a) < 0) { dE.negate(); N.negate(); }
    const uin = (M.h / 2 - M.tf) * U / Math.max(0.2, Math.abs(dE.dot(M.eh))); const r = (M.r || 0) * U;
    const w0 = M.tw / 2 * U + num(q.sg1, 0) * U + (q.ssh === 'gap' ? r : 0); const ch1 = q.ssh === 'square' || q.ssh === 'gap' || q.sct === 'none' ? 0 : num(q.sc1, M.r || 0) * U, ch2 = q.ssh === 'square' || q.ssh === 'gap' || q.sct === 'none' ? 0 : num(q.sc2, M.r || 0) * U;
    for (const [lv, P] of levels) for (const sg of [1, -1]) {   // NS = +es side
      const k = lv === 'top' ? (sg > 0 ? 1 : 4) : (sg > 0 ? 2 : 3); const gap = num(q['sg' + (k === 1 ? 2 : k === 2 ? 3 : k === 3 ? 4 : 5)], 0) * U;
      const t = num(q['stt' + k], Math.max(8, Bp.tf)) * U; const b = num(q['stb' + k], (M.b / 2 * U - w0) / U) * U; const L = num(q['sth' + k], 2 * uin / U) * U / 2; const w1 = w0 + b;
      const s = P.clone().sub(M.c1).dot(N) / (M.a.dot(N) || 1); const Oz = M.c1.clone().addScaledVector(M.a, s); const z0 = lv === 'top' ? -gap - t : gap, z1 = z0 + t;
      const pts = []; const corner = (x0, xs) => {   // the chamfer at the web / flange corner (x0 = -L or +L side, xs = +1 toward the centre)
        if (!(ch1 > 0 && ch2 > 0) || Math.abs(Math.abs(x0) - uin) > 1e-6 * U) return [[x0, w0]];
        if (q.sct === 'convex' || q.sct === 'concave') { const o = []; for (let i = 0; i <= 8; i++) { const f = i / 8 * Math.PI / 2; o.push(q.sct === 'concave' ? [x0 + xs * ch1 * Math.sin(f), w0 + ch2 * Math.cos(f)] : [x0 + xs * (ch1 - ch1 * Math.cos(f)), w0 + ch2 - ch2 * Math.sin(f)]); } return o; }
        return [[x0, w0 + ch2], [x0 + xs * ch1, w0]]; };
      pts.push(...corner(-L, 1)); const right = corner(L, -1).reverse(); pts.push(...right); pts.push([L, w1], [-L, w1]);
      const F = stFrame3(Oz, dE, M.es), MF = stFrame3(M.c1, M.eh, M.es), BIG = 60000 * U, hi = (M.h / 2 - M.tf) * U;   // trimmed at the flanges' inner faces (a tilted stiffener's corners)
      const sm = F.poly(pts.map(p => [p[0], sg * p[1]]), z0, z1).subtract(MF.box(hi, BIG, -BIG, BIG, -BIG, BIG)).subtract(MF.box(-BIG, -hi, -BIG, BIG, -BIG, BIG));
      plate('STIFFENER', sm, t / U, 'PL' + Math.round(t / U * 10) / 10);
      weld('Stiffener to main part', Math.min(5, q.a || 5), 2 * (2 * L + b) / U);
    }
  };
  { const ep70 = FAM.EP; FAM.EP = X => { const r = ep70(X); if ((X.q.scr === 'auto' || X.q.scr === 'both') && r !== null) for (const Bm of [X.B, X.B2].filter(Boolean)) stiff70(X, Bm); return r; }; }
  //
  // == C05 ==
  // ---------- C05 · Tube gusset (20): the tube end, the connection plate, the end plates and the bolts (docs/steel/PARITY.md "C05") ----------
  // Tekla's 20 (conn_20_help 2025): the brace is bolted to the gusset through a connection plate inside its slot (Brace conn tab:
  // Connection plate t, Picture 4 = the brace length on the connection plate, default 150), the tube sealed by End plates (5) on both
  // sides of the plate. R12 (456 tube ends): the plate on the tube axis, 150 inside the tube, 165 (or 135) out of it; the two end plates
  // 5 thick on the tube's end face, each from the plate to the tube's wall (100 wide); 4 M16 L50 at 40 + 60 (or 30 + 50) from the
  // plate's tip, gauge 60 (50); grip = plate + gusset. The tube end itself is where Tekla cut the brace: R12's braces end there, so
  // 'Tube end' = 'brace end' keeps it (v69 cut the tube back to its own clearance rule: the tongues landed 23 to 162 mm off).
  // Bolt length: Tekla's rule (blrule 'tekla', as 144 / 146).
  ST_LBL.tend = 'Tube end'; ST_LBL.blrule = ST_LBL.blrule || 'Bolt length';
  Object.assign(CONN.Ttg.def, { tend: '', blrule: '' });
  { const v54tgSet69 = v54tgSet;
    v54tgSet = function (q, A, Br, plane, gRef) {   // 'Tube end' = 'brace end': the clearance that puts the tube end at the brace's own end
      const r = v54tgSet69(q, A, Br, plane, gRef); if (q.tend !== 'end') return r;
      const U = stU(), MA = stMF(A.st), MB = stMF(Br.st); const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); };
      const E = dl(MB.c1) <= dl(MB.c2) ? MB.c1 : MB.c2; const want = E.clone().sub(r.W).dot(r.d) - (q.L - q.ins) * U; const sinT = Math.max(0.2, Math.abs(r.d.dot(r.nF)));
      return v54tgSet69(Object.assign({}, q, { clear: q.clear + (want - r.sTip) * sinT / U }), A, Br, plane, gRef);
    };
    const tg70 = FAM.TG;
    FAM.TG = X => {
      const q = X.q; if (q.kind === 'cross' || q.tend !== 'end' || !X.B) return tgBl70(X, tg70);
      let s0; try { s0 = v54tgSet(Object.assign({}, q, { tend: '' }), X.A, X.B); } catch (e) { return tgBl70(X, tg70); }
      const s1 = v54tgSet(q, X.A, X.B); const sinT = Math.max(0.2, Math.abs(s0.d.dot(s0.nF)));   // the single-brace path computes its own tip: give it the same clearance
      return tgBl70(Object.assign({}, X, { q: Object.assign({}, q, { clear: q.clear + (s1.sTip - s0.sTip) * sinT / stU() }) }), tg70);
    };
    function tgBl70(X, f) {   // Tekla's bolt length: the bolt groups the family makes get L = grip + nut + washer + 5, up to 5
      if (X.q.blrule !== 'tekla') return f(X);
      const bolts0 = X.bolts; const Y = Object.assign({}, X, { bolts: (B, n, L, d, grade) => bolts0(B, n, tkBoltLen70(X.q.bolt, X.q.t + X.q.tf), d, grade) });
      return f(Y);
    }
  }

  // C05 · at a node (several braces on one gusset): Tekla lays every connection plate against the shared gusset, so a brace whose axis is
  // off the first brace's plane gets its plate off its own axis (R12: 9.4 / 11.3 / 46.9 mm at 52 strut and vertical-brace ends); v69
  // centred each tongue on its own tube. 'Connection plate position' = 'against the gusset' (tpos 'gusset').
  ST_LBL.tpos = 'Connection plate position'; CONN.Ttg.def.tpos = '';
  Object.assign(ST_LBL, { gshape: 'Gusset shape', gwa: 'Gusset edge, side toward +main axis', gwb: 'Gusset edge, side toward -main axis', gd: 'Gusset to end plate (Picture 5)' }); Object.assign(CONN.Ttg.def, { gshape: '', gwa: '', gwb: '', gd: 20, gpos: '' }); ST_LBL.gpos = 'Gusset plate position on the brace';
  Object.assign(CONN.Ttg.def, { gplane: '', gmid: '', pofs: '' }); Object.assign(ST_LBL, { gplane: 'Gusset plane at a node', gmid: 'First brace modelled from (mm before its tube end)', pofs: 'Connection plate off the brace axis (mm, toward the gusset)' });
  { let NODE = null; const tgEnd69 = tgEnd, set70 = v54tgSet;
    // v70 'Tube end' = 'brace end': Tekla's slot is the plate itself (R12: t wide, the length inside the tube), v69 cut t + 2 x ins + 11
    const tgEnd70 = (X, Br, S0, d, g, sTip, toff, out) => {
      const { U, q, cut, plate, weld } = X; const MB = stMF(Br.st); const pIn = new THREE.Vector3().crossVectors(g, d).normalize(); const t = q.t * U, w2 = q.w / 2 * U, e = q.e * U, p = q.p * U, BIG = v49Big();
      const sTube = sTip + (q.L - q.ins) * U; const F = stFrame3(S0, d, pIn);
      const tg = F.box(sTip, sTip + q.L * U, -w2, w2, toff - t / 2, toff + t / 2); const bl = []; for (const s of [sTip + e, sTip + e + p]) for (const z of [-q.g / 2 * U, q.g / 2 * U]) bl.push(F.P(s, z, toff - out * (t / 2 + (q.blrule === 'tekla' ? 0 : 0.1) * U)));   // Tekla's head point is on the plate face
      cut(Br.id, F.box(-BIG, sTube, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); const hw = tubeHalf(MB, pIn) * U, hg = tubeHalf(MB, g) * U;
      cut(Br.id, F.box(sTube - 1 * U, sTube + q.ins * U, -hw - 5 * U, hw + 5 * U, toff - t / 2, toff + t / 2));
      if (q.cap) for (const sg of [1, -1]) { const z0 = toff + sg * t / 2, z1 = sg * hg; if (Math.abs(z1 - z0) > 1 * U && Math.sign(z1 - z0) === sg) plate('END CAP', F.box(sTube - q.cap * U, sTube, -hw, hw, z0, z1), q.cap, 'FLT' + q.cap + '*' + Math.round(2 * hw / U)); }
      weld('Tongue in tube', q.a, 4 * q.ins); return { tg, bl, F };
    };
    // C05 / C06 gable nodes (gplane 'perp', docs/steel/PARITY.md "C06"): every plate turned square to the node's gusset normal (its normal =
    // the gusset normal made square to the brace, its width in the gusset plane); a plate whose brace is off the plates' plane crosses that
    // plane at its own gusset edge (Picture 5 before the end plate), or sits pofs off its brace axis (measured, toward the gusset +)
    const num70 = (v, dflt) => v === '' || v === undefined || v === null || !isFinite(+v) ? dflt : +v;
    const gTilt = (g, d) => { const n = NODE.gN.clone().addScaledVector(d, -NODE.gN.dot(d)).normalize(); return n.dot(g) < 0 ? n.negate() : n; };
    const nodeToff = (q, S0, d, g, sTip) => { const U = stU(); if (num70(q.pofs, null) !== null) return (+q.side || 1) * num70(q.pofs, 0) * U;
      const Pe = S0.clone().addScaledVector(d, sTip + (num70(q.L, 315) - num70(q.ins, 150) - num70(q.cap, 5) - num70(q.gd, 20)) * U); return -Pe.sub(NODE.P).dot(NODE.gN) / (g.dot(NODE.gN) || 1); };
    tgEnd = function (X, Br, S0, d, g, sTip, toff, out) { if (NODE && NODE.perp && toff === 0) toff = nodeToff(X.q, S0, d, g, sTip);
      else if (NODE && toff === 0 && Math.abs(g.dot(NODE.g)) > 0.99) toff = -S0.clone().sub(NODE.W).dot(g); return (X.q.tend === 'end' ? tgEnd70 : tgEnd69)(X, Br, S0, d, g, sTip, toff, out); };
    v54tgSet = function (q, A, Br, plane, gRef) { const r = set70(q, A, Br, plane, gRef); if (!NODE) return r;
      if (NODE.perp) { const U = stU(), g = gTilt(r.g, r.d), pIn = new THREE.Vector3().crossVectors(g, r.d).normalize(), toff = nodeToff(q, r.W, r.d, g, r.sTip), t = q.t * U, bl = [];
        for (const s of [r.sTip + q.e * U, r.sTip + (q.e + q.p) * U]) for (const z of [-q.g / 2 * U, q.g / 2 * U]) bl.push(r.W.clone().addScaledVector(r.d, s).addScaledVector(pIn, z).addScaledVector(g, toff - r.sg * (t / 2 + (q.blrule === 'tekla' ? 0 : 0.1) * U)));
        return Object.assign({}, r, { g, pIn, bl, toff }); }
      if (!(Math.abs(r.g.dot(NODE.g)) > 0.99)) return r;
      const sh = -r.W.clone().sub(NODE.W).dot(r.g); return Object.assign({}, r, { bl: r.bl.map(P => P.clone().addScaledVector(r.g, sh)) }); };
    const tgN0 = FAM.TG;
    const tgN = X => {   // C06 single brace: Tekla 20 makes its gusset (not a fin) by the same outline rule
      const r = tgN0(X); if (X.q.gshape !== 'tekla' || X.q.kind === 'cross' || !X.B) return r;
      const ix = X.out.parts.map(p => p.name).lastIndexOf('FIN PLATE'); if (ix < 0) return r;
      const s = v54tgSet(X.q, X.A, X.B); const fake = { c: X.c, q: X.q, Br: X.B, s };
      gusset70(Object.assign({}, X, { __single: [fake] }), { W: s.W, g: s.g, d: s.d, nF: s.nF, F0: s.F0, pIn: s.pIn }, ix);
      return r;
    };
    FAM.TG = X => {
      const q = X.q; if (q.tpos !== 'gusset' || q.kind === 'cross' || !q.node || !X.B || !X.c) return tgN(X);
      let L0 = null, all = []; const A = X.A; try { const me = v54tgSet(q, A, X.B), R = (q.nodeR || 450) * stU();
        all = v54group(X.c, A).filter(o => o.c === X.c || o.c.parts[1] !== X.B.id).map(o => { try { return Object.assign({}, o, { s: v54tgSet(o.q, A, o.Br) }); } catch (e) { return null; } }).filter(o => o && o.s.W.distanceTo(me.W) < R && o.s.nF.dot(me.nF) > 0.9);
        if (all.length >= 2) { const plane = all.some(o => o.s.steep) ? 'main' : null; all.sort((a, b) => (a.c.id ?? -1) - (b.c.id ?? -1)); L0 = v54tgSet(all[0].q, A, all[0].Br, plane); } } catch (e) { L0 = null; }
      if (!L0) return tgN(X);
      if (q.gplane === 'perp') {   // C06 gable nodes: Tekla's gusset plane is square to the brace most square to the main part; the plates' plane
        // passes through the middle of the first brace (its reference line: the tube end less gmid, the brace's start as modelled, to its far end)
        const U = stU(), MA = stMF(A.st), A0 = all[0]; let pb = all[0]; for (const o of all) if (Math.abs(o.s.d.dot(MA.a)) < Math.abs(pb.s.d.dot(MA.a)) - 1e-9) pb = o;
        const plane = all.some(o => o.s.steep) ? 'main' : null; const gN = v54tgSet(pb.q, A, pb.Br, plane).g.clone(); if (gN.dot(L0.g) < 0) gN.negate();
        const MB = stMF(A0.Br.st); const dl = P => { const v = P.clone().sub(MA.c1); return v.addScaledVector(MA.a, -v.dot(MA.a)).length(); }; const near = dl(MB.c1) <= dl(MB.c2); const E = near ? MB.c1 : MB.c2, Far = near ? MB.c2 : MB.c1;
        const P = num70(A0.q.gmid, null) === null ? L0.W.clone() : E.clone().addScaledVector(L0.d, (Far.distanceTo(E) - num70(A0.q.gmid, 0) * U) / 2);
        NODE = { W: P, g: gN, gN, P, perp: true }; try { const r = tgN(X); if (q.gshape === 'tekla') gusset70(X, Object.assign({}, L0, { W: P, g: gN })); return r; } finally { NODE = null; }
      }
      // Gusset tab 'Gusset plate position on the brace' = middle (Tekla's default): the gusset centred on the braces, every plate beside it
      const sh = q.gpos === 'middle' ? -(+q.side || 1) * (q.t + q.tf) / 2 * stU() : 0; const W0 = L0.W.clone().addScaledVector(L0.g, sh);
      NODE = { W: W0, g: L0.g }; try { const r = tgN(X); if (q.gshape === 'tekla') gusset70(X, Object.assign({}, L0, { W: W0 })); return r; } finally { NODE = null; }
    };
    // == C06 ==
    // C06 · Tekla 20's gusset outline (docs/steel/PARITY.md "C06", R12: 62 node gussets + 104 single-brace gussets): per brace an edge
    // square to it, Picture 5 (gd, default 20) before its end plate, its half-lengths gwa / gwb on the sides toward + / - the main part's
    // axis (Picture 3 / 6 / 7; default half the plate width); the outline is the convex hull of those edges' corners and of each corner
    // brought back onto the main part's face, square to the face and along its brace.
    function gusset70(X, L0, ixSingle) {
      const { U, q, A } = X; let S2, ix;
      if (X.__single) { S2 = X.__single; ix = ixSingle; }
      else { const R = (q.nodeR || 450) * U; const me = v54tgSet(q, A, X.B);
        const all = v54group(X.c, A).filter(o => o.c === X.c || o.c.parts[1] !== X.B.id).map(o => { try { return Object.assign({}, o, { s: v54tgSet(o.q, A, o.Br) }); } catch (e) { return null; } }).filter(o => o && o.s.W.distanceTo(me.W) < R && o.s.nF.dot(me.nF) > 0.9);
        if (all.length < 2) return; const plane = all.some(o => o.s.steep) ? 'main' : null; all.sort((a, b) => (a.c.id ?? -1) - (b.c.id ?? -1)); if (all[0].c !== X.c) return;
        S2 = all.map(o => Object.assign(o, { s: v54tgSet(o.q, A, o.Br, plane, L0.g) })); ix = X.out.parts.map(p => p.name).lastIndexOf('GUSSET PLATE'); if (ix < 0) return; }
      const gN = L0.g;
      const a1 = L0.d.clone().addScaledVector(gN, -L0.d.dot(gN)).normalize(), a2 = new THREE.Vector3().crossVectors(gN, a1).normalize(), O = L0.W, G = stFrame3(O, a1, a2);
      const MA = stMF(A.st), nF = L0.nF, F0 = L0.F0; const k = nF.clone().addScaledVector(gN, -nF.dot(gN)).normalize(); const pts = [];
      const num = (v, dflt) => v === '' || v === undefined || v === null || !isFinite(+v) ? dflt : +v;
      for (const o of S2) { const s = o.s, oq = o.q, sE = s.sTip + (num(oq.L, 315) - num(oq.ins, 150) - num(oq.cap, 5) - num(oq.gd, 20)) * U, w2 = num(oq.w, 140) / 2;
        const pa = s.pIn.dot(MA.a) >= 0 ? 1 : -1; const hp = num(pa > 0 ? oq.gwa : oq.gwb, w2) * U, hn = num(pa > 0 ? oq.gwb : oq.gwa, w2) * U;
        for (const y of [hp, -hn]) { let c = s.W.clone().addScaledVector(s.d, sE).addScaledVector(s.pIn, y), c0 = c;
          if (s.toff !== undefined) {   // a plate turned to the gusset (gplane 'perp'): Picture 5 is the least gap to the end plate, at the gusset face nearest it, so
            // the edge comes tf/2 x the plate's tilt nearer the tip; the corner lies on the plate's line, moved along the plate normal onto the gusset mid-plane
            const tf2 = num(q.tf, 12) / 2 * U; c.addScaledVector(s.d, -tf2 * Math.abs(s.d.dot(gN))).addScaledVector(s.g, s.toff); c0 = c.clone();
            const Om = O.clone().addScaledVector(gN, S2[0].s.sg * (num(q.t, 12) + num(q.tf, 12)) / 2 * U); c.addScaledVector(s.g, Om.clone().sub(c).dot(gN) / (s.g.dot(gN) || 1)); }
          // brought back to the main part from the plate's line (R13's gable nodes: Tekla's main part edge is 0.10-0.23 mm further, open)
          const cp = c0.clone().addScaledVector(k, -c0.clone().sub(F0).dot(nF) / (k.dot(nF) || 1));
          const ca = Math.abs(s.d.dot(nF)) > 1e-6 ? c0.clone().addScaledVector(s.d, -c0.clone().sub(F0).dot(nF) / s.d.dot(nF)) : cp;   // along the brace, back to the face
          for (const P of [c, cp, ca]) { const v = P.clone().sub(O); pts.push([v.dot(a1), v.dot(a2)]); } } }
      const t = q.t * U, tf = q.tf * U, sg = S2[0].s.sg, z0 = sg * t / 2, z1 = sg * (t / 2 + tf), BIG = v49Big();
      let gus = G.poly(v54ccw(stHull2(pts)), Math.min(z0, z1), Math.max(z0, z1));
      gus = gus.intersect(stBox3(F0, nF, L0.pIn.clone().addScaledVector(nF, -L0.pIn.dot(nF)).normalize(), -0.01 * U, BIG, -BIG, BIG, -BIG, BIG)); try { gus = gus.subtract(stEnvelope(A.st)); } catch (er) { /* keep */ }
      for (const o of S2) { const H = stBolts(o.s.bl, o.s.g.clone().multiplyScalar(o.s.sg).toArray(), o.q.bolt, t + tf + 2 * U, U); for (const hc of H.holes) gus = gus.subtract(hc); }
      X.out.parts[ix] = Object.assign({}, X.out.parts[ix], { man: gus, name: 'GUSSET PLATE' });
    }
  }
  // C05 · Ttg dialog (Tekla 20's Brace conn tab): Tube end, Connection plate position, gusset side; Bolts tab: Tekla's bolt length
  { const tabs = TKD.Ttg.tabs; const gt = tabs.find(t => t.name === 'Gusset');
    if (gt) { gt.groups = (gt.groups || []).map(g => g[0] === 'Gusset' ? [g[0], g[1].map(f => f.k === 'plane' ? TKF('plane', 'Gusset plane', { type: 'sel', opts: [tkOpt('auto', 'Automatic'), tkOpt('main', 'Main part plane'), tkOpt('vert', 'Vertical')] }) : f)] : g);
      gt.groups.push(['Brace connection', [TKF('tend', 'Tube end', { type: 'sel', dv: '', opts: [tkOpt('', 'Cut back to the clearance (v69)'), tkOpt('end', 'At the brace end (as Tekla)')] }),
        TKF('tpos', 'Connection plate position', { type: 'sel', dv: '', opts: [tkOpt('', 'Centred on the brace (v69)'), tkOpt('gusset', 'Against the gusset (as Tekla)')] }),
        TKF('side', 'Gusset side', { type: 'sel', dv: 1, opts: [tkOpt(1, 'Side 1'), tkOpt(-1, 'Side 2')] })]]);
      gt.groups.push(['Gusset plate shape', [TKF('gshape', 'Gusset shape', { type: 'sel', dv: '', opts: [tkOpt('', 'Hull of the tongues (v69)'), tkOpt('tekla', 'Tekla: edges square to the braces, to the main part')] }),
        TKF('gd', '5 · Gusset to the end plate', { ph: '20' }), TKF('gwa', 'Edge on the brace, side toward the main part end (3 / 6 / 7)', { ph: 'half the plate width' }), TKF('gwb', 'Edge on the brace, other side', { ph: 'half the plate width' }),
        TKF('gpos', 'Gusset plate position on the brace', { type: 'sel', dv: '', opts: [tkOpt('', 'Beside the first brace\'s plate'), tkOpt('middle', 'Middle of the brace (plates beside it)')] }),
        TKF('gplane', 'Gusset plane at a node', { type: 'sel', dv: '', opts: [tkOpt('', 'The first brace\'s plane'), tkOpt('perp', 'Tekla: square to the brace most square to the main part, plates turned to it, through the first brace\'s middle')] }),
        TKF('gmid', 'First brace modelled from (mm before its tube end)', { ph: '0' }), TKF('pofs', 'Connection plate off the brace axis (mm, toward the gusset)', { ph: 'at the gusset edge' })]]); }
    const bt = tabs.find(t => t.name === 'Bolts'); if (bt) { const g = (bt.groups || []).find(x => x[0] === 'Bolt assembly'); const f = TKF('blrule', 'Bolt length', { type: 'sel', dv: '', opts: [tkOpt('', 'v69 (grip + 2 d)'), tkOpt('tekla', 'Tekla (grip + nut + washer + 5, up to 5 mm)')] });
      if (g) { if (!g[1].some(x => x.k === 'blrule')) g[1] = g[1].concat([f]); } else bt.fields = (bt.fields || []).concat([f]); } }
  // == C07 ==
  // ---------- C07 · Tube crossing (Tekla 20 at a crossing): the halves end on a gusset through the continuous brace (docs/steel/PARITY.md "C07") ----------
  // R12 (52 crossings): each half's tube end as C05 (Tube end at the brace end, the connection plate on its axis, two end plates, Tekla's
  // slot and bolt length); the crossing gusset beside the plates (gusset side), through the continuous tube; its outline by C06's rule:
  // each half's edge square to it 20 before its end plate, the convex hull with those corners brought onto the continuous tube's far
  // face (square to the tube and along the half). v69's crossing (its own size and centre, tongues lapping the gusset) stays for old models.
  Object.assign(CONN.Ttgx.def, { tend: '', blrule: '', side: 1, gd: 20, gwa: '', gwb: '' });
  { const tabs = TKD.Ttgx.tabs; const gt = tabs.find(t => t.name === 'Gusset');
    if (gt) { gt.groups = (gt.groups || []).concat([['Crossing (Tekla 20)', [TKF('tend', 'Tube end', { type: 'sel', dv: '', opts: [tkOpt('', 'Cut back to the clearance (v69)'), tkOpt('end', 'At the brace end (as Tekla): gusset through the continuous brace, edges square to the halves')] }),
      TKF('side', 'Gusset side', { type: 'sel', dv: 1, opts: [tkOpt(1, 'Side 1'), tkOpt(-1, 'Side 2')] }), TKF('gd', '5 · Gusset to the end plate', { ph: '20' })]]]); }
    const bt = tabs.find(t => t.name === 'Bolts'); if (bt) { const g = (bt.groups || []).find(x => x[0] === 'Bolt assembly'); const f = TKF('blrule', 'Bolt length', { type: 'sel', dv: '', opts: [tkOpt('', 'v69 (grip + 2 d)'), tkOpt('tekla', 'Tekla (grip + nut + washer + 5, up to 5 mm)')] });
      if (g && !g[1].some(x => x.k === 'blrule')) g[1] = g[1].concat([f]); } }
  { const tgX = FAM.TG;
    FAM.TG = X => {
      const { U, q, A, cut, plate, bolts, weld } = X; if (q.kind !== 'cross' || q.tend !== 'end' || !X.B) return tgX(X);
      const MC = stMF(A.st), halves = [[X.B, 1], [X.B2, 2]].filter(h => h[0]); const M1 = stMF(X.B.st); let g = new THREE.Vector3().crossVectors(MC.a, M1.a); if (g.length() < 1e-6) return null; g.normalize();
      const w0 = MC.c1.clone().sub(M1.c1); const b = MC.a.dot(M1.a), dd = MC.a.dot(w0), ee = M1.a.dot(w0), den = (1 - b * b) || 1e-9; const P0 = MC.c1.clone().addScaledVector(MC.a, (b * ee - dd) / den);
      const pC = new THREE.Vector3().crossVectors(g, MC.a).normalize(); const G = stFrame3(P0, MC.a, pC); const hwC = tubeHalf(MC, pC) * U; const sg = +q.side || 1;
      const t = q.t * U, tf = q.tf * U, num = (v, dflt) => v === '' || v === undefined || v === null || !isFinite(+v) ? dflt : +v; const pts = [], ends = [];
      for (const [Hh] of halves) { const MH = stMF(Hh.st); const near = MH.c1.distanceTo(P0) <= MH.c2.distanceTo(P0); const E = near ? MH.c1 : MH.c2; const d = (near ? MH.c2 : MH.c1).clone().sub(E).normalize();
        const sTip = E.clone().sub(P0).dot(d) - (q.L - q.ins) * U; const r = tgEnd(Object.assign({}, X, { q: Object.assign({}, q, { tend: 'end' }) }), Hh, P0, d, g, sTip, 0, sg); ends.push(r);
        const pIn = new THREE.Vector3().crossVectors(g, d).normalize(); const sE = sTip + (q.L - q.ins - num(q.cap, 5) - num(q.gd, 20)) * U, w2 = q.w / 2;
        const side = Math.sign(d.dot(pC)) || 1; const pa = pIn.dot(MC.a) >= 0 ? 1 : -1; const hp = num(pa > 0 ? q.gwa : q.gwb, w2) * U, hn = num(pa > 0 ? q.gwb : q.gwa, w2) * U;
        for (const y of [hp, -hn]) { const c = P0.clone().addScaledVector(d, sE).addScaledVector(pIn, y); const vc = c.clone().sub(P0); const x0 = vc.dot(MC.a), y0 = vc.dot(pC), yF = -side * hwC;   // the far face of the continuous tube
          pts.push([x0, y0], [x0, yF]); const dy = d.dot(pC); if (Math.abs(dy) > 1e-6) { const k = (yF - y0) / dy; pts.push([x0 + k * d.dot(MC.a), yF]); } } }
      const z0 = sg * t / 2, z1 = sg * (t / 2 + tf); let gus = G.poly(v54ccw(stHull2(pts)), Math.min(z0, z1), Math.max(z0, z1));
      cut(A.id, G.poly(v54ccw(stHull2(pts)), Math.min(z0, z1), Math.max(z0, z1)));   // the continuous tube slotted for the gusset (Tekla: the gusset passes through)
      for (const r of ends) { const BB = stBolts(r.bl, g.clone().multiplyScalar(sg).toArray(), q.bolt, t + tf, U); let tg = r.tg; for (const hc of BB.holes) { tg = tg.subtract(hc); gus = gus.subtract(hc); }
        plate('TONGUE PLATE', tg, q.t, 'FLT' + q.t + '*' + q.w); bolts(BB, r.bl.length, q.blrule === 'tekla' ? tkBoltLen70(q.bolt, q.t + q.tf) : q.t + q.tf + 2 * q.bolt); }
      plate('CROSSING GUSSET', gus, q.tf); weld('Crossing gusset to brace', q.a, 4 * 2 * hwC / U);
    };
  }
  // C05 · Tekla's parametric hollow sections have square corners (R12's SHS100*3: 1,164 mm², the IFC solid; docs/steel/PARITY.md
  // "Weights"): a profile written in Tekla's * notation (SHS100*3, RHS200*100*5) gets r 0; v69's own names (SHS80x5) keep r = 2 t.
  { const stProf69 = stProf; stProf = function (name) { const r = stProf69(name); if (!r || r.kind !== 'R' || !/^\s*(SHS|RHS)\s*\d+(\.\d+)?\s*\*/i.test(String(name || ''))) return r;
      return Object.assign({}, r, { r: 0, m: (r.h * r.b - (r.h - 2 * r.t) * (r.b - 2 * r.t)) * 7.85e-3 }); };
    if (window.__st && window.__st.prof) window.__st.prof = stProf; }
  // ---------- C20 · Column with stiffeners (186): Tekla's shear tab + column stiffeners (docs/steel/PARITY.md "C20") ----------
  // Tekla's 186 help (conn_186_help 2025): a square shear tab welded to the main part web and stiffeners, bolted to the secondary web;
  // Stiffeners tab Top / Bottom NS / FS (t, b, h), orientation, creation, shape, Stiffener gap 1 (distance from the flange edge to the
  // stiffener edge) and 2 (gap between the flanges and the stiffener), positions 1-5, chamfer 1 / 2 (default 10) and chamfer type.
  // R12 (14 C20 joints + 4 EGC2002 joints): stiffeners t 10, b 70 / 90, 2 mm from each flange, flush with the secondary's flange outer
  // faces, near side = the secondary's side, web-side corners chamfered 0.7 x the main web (5.6 / 4.2), and the three welded edges (web,
  // both flanges) prepared for a K weld (45 deg double bevel, t / 3 deep from each face, root t / 3), as Tekla's IFC solid and NC show;
  // tab from the main web face, Tab plate b 150 / 100, the secondary 20 from the main part (Picture 1). v69's T186 (colstiff: v69's
  // stiffeners and the tab moved out past them) stays for old models: v70 applies when 'scr' is set.
  ST_LBL.sgap1 = 'Stiffener gap 1'; ST_LBL.sgap2 = 'Stiffener gap 2'; ST_LBL.sprep = 'Stiffener weld preparation';
  const colStiff70 = (X, Bm, o) => {   // Tekla's Top / Bottom NS / FS between the main part's flanges at the secondary's flange levels
    const { U, q, A, plate, weld } = X; const J = stJoint(A, Bm), Bp = J.B, M = J.M; const num = (v, d) => v === '' || v === undefined || v === null || !isFinite(+v) ? d : +v;
    const O = J.E.clone().addScaledVector(J.X, J.xFace); const hb = Bp.h / 2 * U; const levels = [['top', O.clone().addScaledVector(Bp.eh, hb)], ['bot', O.clone().addScaledVector(Bp.eh, -hb)]];
    let dE = M.eh.clone(); if (q.sor !== 'perp') { const a = J.X.clone().addScaledVector(M.es, -J.X.dot(M.es)); if (a.length() > 1e-6) { a.normalize(); dE = a.dot(M.eh) < 0 ? a.negate() : a; } }
    let N = new THREE.Vector3().crossVectors(dE, M.es); if (N.dot(M.a) < 0) { dE.negate(); N.negate(); }
    const g2 = num(q.sgap2, 0) * U, uin = ((M.h / 2 - M.tf) * U - g2) / Math.max(0.2, Math.abs(dE.dot(M.eh))); const r = (M.r || 0) * U;
    const w0 = M.tw / 2 * U + num(q.sg1, 0) * U + (q.ssh === 'gap' ? r : 0); const out = (M.b / 2 - M.tw / 2) * U;
    const chD = Math.max(o.chDef, M.r || 0);   // Tekla's default 10; on a rolled main part never less than the root radius (rule B: a 10 chamfer cuts into an HEA300's r 27)
    const ch1 = q.ssh === 'square' || q.ssh === 'gap' || q.sct === 'none' ? 0 : num(q.sc1, chD) * U, ch2 = q.ssh === 'square' || q.ssh === 'gap' || q.sct === 'none' ? 0 : num(q.sc2, chD) * U;
    const ns = o.nsSign(J);   // the near side
    const edges = {};   // per level: how far along the secondary (from J.E) the near side stiffener's outer edge reaches
    for (const [lv, P] of levels) for (const sg of [ns, -ns]) {
      const near = sg === ns, k = lv === 'top' ? (near ? 1 : 4) : (near ? 2 : 3); const gap = num(q['sg' + (k === 1 ? 2 : k === 2 ? 3 : k === 3 ? 4 : 5)], 0) * U;
      const t = num(q['stt' + k], Math.max(8, Bp.tf)) * U; const b = num(q['stb' + k], (out - num(q.sgap1, 0) * U - (w0 - M.tw / 2 * U)) / U) * U; const L = num(q['sth' + k], 2 * uin / U) * U / 2; const w1 = w0 + b;
      const s = P.clone().sub(M.c1).dot(N) / (M.a.dot(N) || 1); const Oz = M.c1.clone().addScaledVector(M.a, s); const z0 = lv === 'top' ? -gap - t : gap, z1 = z0 + t;
      if (near) edges[lv] = Oz.clone().sub(J.E).dot(J.X) + sg * w1 * M.es.dot(J.X) + L * Math.abs(dE.dot(J.X));
      if (o.dry || !(t > 0)) continue;   // v70 T186 video: t 0 = this stiffener is not created (Tekla; e.g. the Stiffeners_NS_only settings)
      const corner = (x0, xs) => { if (!(ch1 > 0 && ch2 > 0)) return [[x0, w0]];
        if (q.sct === 'convex' || q.sct === 'concave') { const o2 = []; for (let i = 0; i <= 8; i++) { const f = i / 8 * Math.PI / 2; o2.push(q.sct === 'concave' ? [x0 + xs * ch1 * Math.sin(f), w0 + ch2 * Math.cos(f)] : [x0 + xs * (ch1 - ch1 * Math.cos(f)), w0 + ch2 - ch2 * Math.sin(f)]); } return o2; }
        return [[x0, w0 + ch2], [x0 + xs * ch1, w0]]; };
      const pts = [...corner(-L, 1), ...corner(L, -1).reverse(), [L, w1], [-L, w1]];
      const F = stFrame3(Oz, dE, M.es), MF = stFrame3(M.c1, M.eh, M.es), BIG = 60000 * U, hi = (M.h / 2 - M.tf) * U;
      let sm = F.poly(pts.map(p => [p[0], sg * p[1]]), z0, z1).subtract(MF.box(hi, BIG, -BIG, BIG, -BIG, BIG)).subtract(MF.box(-BIG, -hi, -BIG, BIG, -BIG, BIG));
      if (q.sprep === 'K') {   // the welded edges (the web edge and both flange edges): 45 deg double bevel, t / 3 from each face
        const d = t / 3, e = 1 * U, zt = z1, zb = z0, wedge = (Fe, a0, a1) => [Fe.poly([[-e, zt + e], [-e, zt - d - e], [d + e, zt + e]], a0, a1), Fe.poly([[-e, zb - e], [-e, zb + d + e], [d + e, zb - e]], a0, a1)];   // 45 deg faces through (0, zt - d) / (0, zb + d)
        const cuts = [];
        { const Fe = stFrame3(Oz.clone().addScaledVector(M.es, sg * w0), M.es.clone().multiplyScalar(sg), N); cuts.push(...wedge(Fe, -L - e, L + e).map(m => m)); }   // web edge: n along +sg·es, extruded along es x N
        for (const sx of [1, -1]) { const Fe = stFrame3(Oz.clone().addScaledVector(dE, sx * L), dE.clone().multiplyScalar(-sx), N); cuts.push(...wedge(Fe, -BIG, BIG)); }
        for (const c of cuts) sm = sm.subtract(c);
      }
      plate(o.name || 'STIFFENER', sm, t / U, 'PL' + Math.round(t / U * 10) / 10);
      weld('Stiffener to main part', Math.min(5, q.a || 5), 2 * (2 * L + b) / U);
    }
    return { J, edges };
  };
  // Picture tab 2 (Tekla 186 help: 'Size of the strip made to the secondary part flange', default 20): R12 cuts both flanges of every
  // 186 beam back to 20 past the near side stiffener's outer edge (C20 70 + 20 = 90, EGC2002 90 + 20 = 110 from the web face), also
  // where the second beam at the column shares the first one's stiffeners ('No stiffeners are created'), so the strip is made from the
  // stiffener the settings would make. Square to the beam, the full flange width (and the root radius, as v69's strip).
  const strip70 = (X, Bm) => {
    const { U, q, cut } = X; const r0 = colStiff70(X, Bm, { chDef: 10, nsSign: J => (J.X.dot(J.M.es) >= 0 ? 1 : -1), dry: true }); const J = r0.J, Bp = J.B;
    if (Math.abs(J.M.a.z) < 0.9 || J.flange || J.M.p.kind !== 'I') return;
    const sp = q.strip === '' || q.strip === undefined || !isFinite(+q.strip) ? 20 : +q.strip;
    for (const [lv, s] of [['top', 1], ['bot', -1]]) { const xe = r0.edges[lv]; if (!isFinite(xe)) continue;
      const fy0 = s * (Bp.h / 2 - Bp.tf - (Bp.r || 0)) * U, fy1 = s * (Bp.h / 2 + 1) * U;
      cut(Bm.id, J.box(J.xFace - 1 * U, xe + sp * U, Math.min(fy0, fy1), Math.max(fy0, fy1), -(Bp.b / 2 + 5) * U, (Bp.b / 2 + 5) * U)); }
  };
  { const st70 = FAM.ST; FAM.ST = X => {
      if (!(X.c && (X.c.type === 'T186' || X.c.type === 'T187') && X.q.scr)) return st70(X);   // v70 T187: Column with stiffeners S = 186 with the shaped tab
      const n0 = X.out.parts.length; const r = st70(Object.assign({}, X, { q: Object.assign({}, X.q, { colstiff: 0, stiff: 0 }) }));
      if (r !== null) for (const Bm of [X.B, X.B2].filter(Boolean)) {   // a skewed secondary: the tab ends on the main part's web face (Tekla welds it there), not square to the beam
        const J = stJoint(X.A, Bm), M = J.M; if (Math.abs(J.X.dot(M.es)) > 0.9999 || J.flange) continue; const U = X.U, BIG = 60000 * U;
        const web = stFrame3(M.c1, M.es, M.a).box(-M.tw / 2 * U, M.tw / 2 * U, -BIG, BIG, -BIG, BIG);
        for (let i = n0; i < X.out.parts.length; i++) if (X.out.parts[i].name === 'SHEAR TAB') X.out.parts[i].man = X.out.parts[i].man.subtract(web); }
      if (r !== null) for (const Bm of [X.B, X.B2].filter(Boolean)) { if (X.q.scr === 'both' || X.q.scr === 'auto') colStiff70(X, Bm, { chDef: 10, nsSign: J => (J.X.dot(J.M.es) >= 0 ? 1 : -1) }); strip70(X, Bm); }
      return r; }; }
  Object.assign(CONN.T186.def, { scr: '', sor: 'parallel', ssh: 'line', sgap1: '', sgap2: '', sg1: 0, sg2: 0, sg3: 0, sg4: 0, sg5: 0, sc1: '', sc2: '', sct: 'line', sprep: '', tb: '', strip: 20, stt1: '', stb1: '', sth1: '', stt2: '', stb2: '', sth2: '', stt3: '', stb3: '', sth3: '', stt4: '', stb4: '', sth4: '' });
  TKD.T186 = JSON.parse(JSON.stringify({ help: 'conn_186_help' })); TKD.T186.tabs = TKD.T146.tabs.map(t => Object.assign({}, t));
  { const tabs = TKD.T186.tabs; tabs[0] = Object.assign({}, tabs[0], { dims: [...tabs[0].dims, TKF('strip', '2', { at: [60, 70], tip: 'Size of the strip made to the secondary part flange (from the stiffener edge)' })] }); const pi = tabs.findIndex(t => t.name === 'Plates'); if (pi >= 0) tabs[pi] = Object.assign({}, tabs[pi], { parts: [['Tab plate', 'SHEAR TAB', { t: 't', b: 'tb' }]] });
    const si = tabs.findIndex(t => t.name === 'Stiffeners'); const stiffTab = { name: 'Stiffeners',
      parts: [['Top NS', 'STIFFENER', { t: 'stt1', b: 'stb1', h: 'sth1' }], ['Top FS', 'STIFFENER', { t: 'stt4', b: 'stb4', h: 'sth4' }], ['Bottom NS', 'STIFFENER', { t: 'stt2', b: 'stb2', h: 'sth2' }], ['Bottom FS', 'STIFFENER', { t: 'stt3', b: 'stb3', h: 'sth3' }]],
      groups: [['Stiffener orientation', [TKF('sor', 'Stiffener orientation', { type: 'sel', dv: 'parallel', opts: [tkOpt('parallel', 'Stiffeners are parallel to the secondary part'), tkOpt('perp', 'Stiffeners are perpendicular to the main part')] })]],
        ['Stiffener creation', [TKF('scr', 'Stiffener creation', { type: 'sel', dv: '', opts: [tkOpt('', 'v69 (before v70)', 'off'), tkOpt('auto', 'Automatic: stiffeners are created when necessary', 'auto'), tkOpt('both', 'Stiffeners are created', 'on'), tkOpt('none', 'No stiffeners are created', 'off')] })]],
        ['Stiffener shape', [TKF('ssh', 'Stiffener shape', { type: 'sel', dv: 'line', opts: [tkOpt('line', 'Line chamfered stiffener plates'), tkOpt('square', 'Square stiffener plates'), tkOpt('gap', 'Stiffener plates with a gap for the main part web rounding')] })]],
        ['Stiffener gap', [TKF('sgap1', '1 · Distance from the edge of the flange to the edge of the stiffener'), TKF('sgap2', '2 · Size of the gap between the flanges and the stiffener')]],
        ['Stiffener positions', [TKF('sg1', '1 · Gap between the stiffener and the beam web edge'), TKF('sg2', '2 · Gap between the top near side stiffener and the beam flange edge'), TKF('sg3', '3 · Gap between the bottom near side stiffener and the beam flange edge'), TKF('sg4', '4 · Gap between the bottom far side stiffener and the beam flange edge'), TKF('sg5', '5 · Gap between the top far side stiffener and the beam flange edge')]],
        ['Chamfer dimensions', [TKF('sc1', '1 · Vertical dimension of the chamfer', { ph: '10' }), TKF('sc2', '2 · Horizontal dimension of the chamfer', { ph: '10' }), TKF('sct', 'Chamfer type', { type: 'sel', dv: 'line', opts: [tkOpt('none', 'No chamfer'), tkOpt('line', 'Line chamfer'), tkOpt('convex', 'Convex arc chamfer'), tkOpt('concave', 'Concave arc chamfer')] })]],
        ['Welds (stiffeners)', [TKF('sprep', 'Stiffener weld preparation', { type: 'sel', dv: '', opts: [tkOpt('', 'None'), tkOpt('K', 'K: 45 deg double bevel, t / 3 from each face')], note: 'Tekla sets this with the stiffener welds (Welds tab); R12 has K' })]]] };
    if (si >= 0) tabs[si] = stiffTab; else tabs.splice(3, 0, stiffTab);
    const hi = tabs.findIndex(t => t.name === 'Beam cut'); if (hi >= 0) tabs.splice(hi, 1, tkOff('Doubler plate', ['Doubler plates'])); }
  // ---------- C01 / C16 · Base plate 1042 / 1004 as Tekla: anchor rods as parts, nuts and washers, grout under the plate, cast plate under the grout ----------
  // Tekla's help (detail_1042_help / detail_1004_help, Anchor rods tab): "Base plate with: bolts / anchor rods"; 1 nut size (default
  // the rod diameter), 2 washer thickness (half the nut size), 3 gap plate to washer, 4 rod length (500), 5 rod above the base plate
  // (50), 6 distance between the cast plate and the base plate; hook type 1: a = hook radius (2 x diameter), b = hook width (1 / 5 of
  // the rod length); the washer has no hole by default. R12 (52 bases, docs/steel/PARITY.md "C01 / C16"): ROD20 (frame, gable and
  // mezzanine columns) length 600, a 40, b 120, a washer PD40*10 (10) and a nut PD40*10 (20) on the plate; ROD16 (stair posts) length
  // 250, a 32, b 68, no nut, no washer; hooks outward along the plate's X (column depth) or Y; Tekla's rod is an 8-gon swept round the
  // bend in two chords; holes in the base and cast plate are 24-gons of radius d / 2 + 1; the grout (no holes) lies directly under the
  // plate, the margin on every side; the cast plate under the grout. Old models (awith '' / gorder '') are v69's unchanged.
  for (const k of ['T1042', 'T1004']) { if (CONN[k]) Object.assign(CONN[k].def, { bnx: '', bpx: '', bny: '', bpy: '', bex: 50, bey: 50 }); const T = TKD[k]; if (!T) continue; const bi = T.tabs.findIndex(t => t.name === 'Bolts');
    T.tabs.splice(bi + 1, 0, { name: 'Bolt grid', pic: 'bolts', dims: [TKF('bnx', 'Lengthwise', { at: [64, 40], ph: 'v69', tip: 'Number of anchors along the column depth (blank = the anchor count and gauges)' }), TKF('bpx', 'spacings', { type: 'list', at: [83, 40], ph: '100', tip: 'Spacings along the column depth, e.g. 127 127' }),
      TKF('bny', 'Widthwise', { at: [8, 90], tip: 'Number of anchors across the column' }), TKF('bpy', 'spacings', { type: 'list', at: [30, 90], ph: '100', tip: 'Spacings across' }),
      TKF('bex', 'Edge lengthwise', { at: [8, 66], dv: 50, tip: 'The plate = the grid + 2 x edge' }), TKF('bey', 'Edge widthwise', { at: [30, 66], dv: 50 })] }); }
  for (const k of ['T1042', 'T1004']) if (CONN[k]) Object.assign(CONN[k].def, { awith: '', aL: '', aup: 50, ahr: '', ahw: '', ahdir: 'x', anut: 1, awash: 1, nutL: '', washT: '', gorder: '', castd: '', gslope: '' });
  for (const k of ['T1042', 'T1004']) { const T = TKD[k]; if (!T) continue; const at = T.tabs.find(t => t.name === 'Anchor rods'); if (!at) continue;
    at.groups = (at.groups || []).concat([['Base plate with', [TKF('awith', 'Base plate with', { type: 'sel', dv: '', opts: [tkOpt('', 'Bolts (v69: an anchor bolt group)'), tkOpt('rods', 'Anchor rods (parts: rod, nut, washer, as Tekla)')] })]],
      ['Anchor rod (Tekla)', [TKF('aL', '4 · Length of the anchor rod', { ph: '500' }), TKF('aup', '5 · Length of the anchor rod above the base plate', { ph: '50' }),
        TKF('ahr', 'a · Radius of the hook', { ph: '2 x diameter' }), TKF('ahw', 'b · Width of the hook', { ph: '1/5 of the length' }),
        TKF('ahdir', 'Hook direction', { type: 'sel', dv: 'x', opts: [tkOpt('x', 'Outward along the plate X (column depth)'), tkOpt('y', 'Outward along the plate Y'), tkOpt('-x', 'Inward along X'), tkOpt('-y', 'Inward along Y'), tkOpt('none', 'Straight rod')] }),
        TKF('anut', 'Nuts', { type: 'sel', dv: 1, opts: [tkOpt(0, 'None'), tkOpt(1, '1'), tkOpt(2, '2')] }), TKF('nutL', '1 · Size of the nut', { ph: 'rod diameter' }),
        TKF('awash', 'Washer', { type: 'sel', dv: 1, opts: [tkOpt(0, 'Not created'), tkOpt(1, 'Created (PD40*10 style ring)')] }), TKF('washT', '2 · Thickness of the washer', { ph: 'half the nut size' })]],
      ['Grout and cast plate (Tekla)', [TKF('gorder', 'Order under the plate', { type: 'sel', dv: '', opts: [tkOpt('', 'v69: cast plate under the plate, grout under it'), tkOpt('tekla', 'Tekla: grout under the plate, cast plate under the grout')] }),
        TKF('castd', '6 · Distance between the cast plate and the base plate', { ph: 'grout thickness' }),
        TKF('gslope', 'Grouting', { type: 'sel', dv: '', opts: [tkOpt('', 'Without slopes (a box, the margin on every side)'), tkOpt('slope', 'With slopes (the plate size at the top, the margin at the bottom)')] })]]]); }
  function bpGrid70(q, M, U) {   // Tekla 1042 / 1004 Bolts tab: lengthwise (along the column depth) bnx at the spacing list bpx, widthwise bny at bpy; edges bex / bey
    const blank = v => v === '' || v === undefined || v === null, num = (v, d) => blank(v) || !isFinite(+v) ? d : +v; if (!(num(q.bnx, 0) >= 1)) return null;
    const list = (s, n, dflt) => { const out = []; for (const tok of String(blank(s) ? '' : s).trim().split(/[\s,]+/)) { if (!tok) continue; const m = /^(\d+)\*(-?\d+(?:\.\d+)?)$/.exec(tok); if (m) for (let i = 0; i < +m[1]; i++) out.push(+m[2]); else if (isFinite(+tok)) out.push(+tok); }
      if (!out.length) for (let i = 0; i < n - 1; i++) out.push(dflt); while (out.length < n - 1) out.push(out[out.length - 1]); return out.slice(0, Math.max(0, n - 1)); };
    const at = sp => { const L = sp.reduce((a, b) => a + b, 0); const r = [-L / 2]; for (const v of sp) r.push(r[r.length - 1] + v); return r; };
    const xs = at(list(q.bpx, num(q.bnx, 2) | 0, 100)), ys = at(list(q.bpy, Math.max(1, num(q.bny, 2) | 0), 100)), pts = [];
    for (const x of xs) for (const y of ys) pts.push([x * U, y * U]);
    return { pts, L: Math.max(xs[xs.length - 1] + num(q.bex, 50), M.h / 2 + 10) * U, W: Math.max(ys[ys.length - 1] + num(q.bey, 50), M.b / 2 + 10) * U }; }
  function bpRod70(top, hd, n, d, L, a, b, U) {   // Tekla hook type 1: an 8-gon (vertices on the bend plane and across it) down from top, bent by a in two chords, b from the axis
    const r = d / 2, w = hd ? new THREE.Vector3().crossVectors(n, hd).normalize() : null, P = [top.clone()];
    const zl = top.clone().addScaledVector(n, -(L - r) * U);   // the hook leg's centre line level (the rod's lowest point is L below the top)
    if (!hd) P.push(top.clone().addScaledVector(n, -L * U)); else {
      const c = zl.clone().addScaledVector(n, a * U); P.push(c.clone());                                     // the shank's end
      P.push(zl.clone().addScaledVector(hd, a * U * (1 - Math.SQRT1_2)).addScaledVector(n, a * U * (1 - Math.SQRT1_2)));   // the middle of the bend (45 deg)
      P.push(zl.clone().addScaledVector(hd, a * U)); P.push(zl.clone().addScaledVector(hd, b * U - 0)); }   // the end of the bend, the hook's end face b from the axis
    const segs = []; for (let i = 0; i + 1 < P.length; i++) { const dv = P[i + 1].clone().sub(P[i]); if (dv.length() > 1e-9) segs.push([P[i], P[i + 1], dv.normalize()]); }
    let out = null;
    segs.forEach(([p0, p1, dv], i) => {
      const u = w ? new THREE.Vector3().crossVectors(w, dv).normalize() : new THREE.Vector3().crossVectors(Math.abs(dv.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0), dv).normalize(); const v = new THREE.Vector3().crossVectors(dv, u);
      const ext = 4 * r * U, len = p1.distanceTo(p0) + 2 * ext, poly = Array.from({ length: 8 }, (_, k) => [r * U * Math.cos(k * Math.PI / 4), r * U * Math.sin(k * Math.PI / 4)]);
      let m = C.placeInFrame(C.extrudeRegions([{ outer: poly, holes: [] }], len)[0], { origin: p0.clone().addScaledVector(dv, -ext).toArray(), u: u.toArray(), v: v.toArray(), n: dv.toArray() });
      const big = 4 * (L + b + 10 * r) * U, half = (o, nn) => { const x = new THREE.Vector3().crossVectors(Math.abs(nn.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0), nn).normalize(), y = new THREE.Vector3().crossVectors(nn, x); return stBox3(o, x, y, -big, big, -big, big, 0, big); };
      const mA = i === 0 ? dv : segs[i - 1][2].clone().add(dv).normalize(), mB = i === segs.length - 1 ? dv : dv.clone().add(segs[i + 1][2]).normalize();
      m = m.intersect(half(p0, mA)).subtract(half(p1, mB)); out = out ? out.add(m) : m; });
    return out;
  }
  function bpRing70(P, n, ro, ri, h, U) { const pg = R => Array.from({ length: 12 }, (_, k) => [R * U * Math.cos(k * Math.PI / 6), R * U * Math.sin(k * Math.PI / 6)]);
    const u = (Math.abs(n.z) < 0.9 ? new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), n) : new THREE.Vector3(1, 0, 0)).normalize(), v = new THREE.Vector3().crossVectors(n, u);
    return C.placeInFrame(C.extrudeRegions([{ outer: pg(ro), holes: ri > 0 ? [pg(ri).reverse()] : [] }], h * U)[0], { origin: P.toArray(), u: u.toArray(), v: v.toArray(), n: n.toArray() }); }
  function bpHole70(P, n, r, U) { const pg = Array.from({ length: 24 }, (_, k) => [r * U * Math.cos(k * Math.PI / 12), r * U * Math.sin(k * Math.PI / 12)]);
    const u = (Math.abs(n.z) < 0.9 ? new THREE.Vector3().crossVectors(new THREE.Vector3(0, 0, 1), n) : new THREE.Vector3(1, 0, 0)).normalize(), v = new THREE.Vector3().crossVectors(n, u);
    return C.placeInFrame(C.extrudeRegions([{ outer: pg, holes: [] }], 4000 * U)[0], { origin: P.clone().addScaledVector(n, -2000 * U).toArray(), u: u.toArray(), v: v.toArray(), n: n.toArray() }); }
  { const bp69 = FAM.BP;
    FAM.BP = X => {
      const { U, q, A, cut, plate, weld } = X; if (q.awith !== 'rods' && q.gorder !== 'tekla') return bp69(X);
      const M = stMF(A.st); const vert = Math.abs(M.a.z) > 0.8; const round = q.shape === 'round' || M.p.kind === 'O'; if (!vert || round || q.bearing) return bp69(X);
      const low = M.c1.z <= M.c2.z ? M.c1 : M.c2; const n = new THREE.Vector3(0, 0, 1); const Xd = M.eh.clone().addScaledVector(n, -M.eh.dot(n)).normalize(), Yd = new THREE.Vector3().crossVectors(n, Xd);
      const t = q.t * U; let L = (M.h / 2 + q.ext) * U, W = (M.b / 2 + q.side) * U; const O = low.clone();
      const grid = bpGrid70(q, M, U); if (grid) { L = grid.L; W = grid.W; }   // v70 T1042 videos: Tekla's Bolts tab grid (counts and spacings, the plate = the grid + 2 x edge)
      cut(A.id, stBox3(O, Xd, Yd, -L * 4, L * 4, -W * 4, W * 4, -1000 * U, t));
      const na = Math.max(2, q.anchors | 0); const ax = (q.gx > 0 ? q.gx / 2 : M.h / 2 + q.ext * 0.55) * U, ay = (q.gy > 0 ? q.gy / 2 : Math.max(M.b / 2 - 40, 50)) * U;
      let pts = []; if (grid) pts = grid.pts; else if (na === 2) pts.push([0, -ay], [0, ay]); else { for (const sx of [-1, 1]) for (const sy of [-1, 1]) pts.push([sx * ax, sy * ay]); if (na >= 6) pts.push([0, -ay], [0, ay]); if (na >= 8) pts.push([-ax, 0], [ax, 0]); }
      if (grid && q.awith === 'rods') { const del = new Set(String(q.bdel || '').split(/[\s,;]+/).filter(Boolean).map(Number)); pts = pts.filter((p, i) => !del.has(i + 1)); }   // rods are parts, not a bolt group: 'Bolts to delete' here
      const at = p => O.clone().addScaledVector(Xd, p[0]).addScaledVector(Yd, p[1]); const d = +q.bolt || 20, rods = q.awith === 'rods';
      const tol = tkNum(q.tol, d <= 24 ? 2 : 3), hr = (d + tol) / 2; let holes = null;
      let BB = null; if (rods) holes = stUnion(pts.map(p => bpHole70(at(p), n, hr, U)));
      else { const tw = q.pw ? 10 : 0; const bl = pts.map(p => at(p).addScaledVector(n, t + tw * U + 1.2 * d * U)); BB = stBolts(bl, [0, 0, -1], d, t + tw * U + q.anch * U, U); holes = stUnion(BB.holes); }
      let bp = stBox3(O, Xd, Yd, -L, L, -W, W, 0, t); if (holes) bp = bp.subtract(holes); plate('BASE PLATE', bp, q.t);
      if (!rods) X.out.parts.push({ name: 'ANCHOR BOLTS', man: BB.man, bolts: { pts: BB.pts, ax: BB.ax, d: q.bolt, n: pts.length, grade: q.grade, L: Math.round(q.anch + q.t + 2.6 * q.bolt) } });
      weld('Column to base plate', q.a, (M.p.P || 1.5) * 1000);
      const gt = +q.gt || 0, tek = q.gorder === 'tekla', cz = tek ? -(tkNum(q.castd, gt) || 0) * U : 0;   // the cast plate's top: Tekla 6 below the base plate (default: under the grout); v69 directly under the plate
      if (q.cast > 0) { let cp = stBox3(O, Xd, Yd, -L, L, -W, W, cz - q.cast * U, cz); if (holes) cp = cp.subtract(holes); plate('CAST PLATE', cp, q.cast); }
      const lev = rods && +q.alev === 1, lvT = tkNum(q.washT, tkNum(q.nutL, d) / 2), lvN = tkNum(q.nutL, d);   // v70 T1047: Tekla's levelling nut and washer under the base plate (the grout is cast round them)
      const levM = lev ? pts.map(p => [bpRing70(at(p).addScaledVector(n, -lvT * U), n, d, d / 2, lvT, U), bpRing70(at(p).addScaledVector(n, -(lvT + lvN) * U), n, d, d / 2, lvN, U)]) : [];
      if (gt > 0) { const z1 = tek ? 0 : -(q.cast || 0) * U, gm = q.gm * U; let gp = stBox3(O, Xd, Yd, -L - gm, L + gm, -W - gm, W + gm, z1 - gt * U, z1); if (!tek && holes) gp = gp.subtract(holes);
        if (q.gslope === 'slope' && gm > 0) { const big = 100 * (L + W + gt * U);   // Tekla's grouting with slopes: each side from the plate's edge at the top to the margin at the bottom
          for (const [e, h] of [[Xd, L], [Xd.clone().negate(), L], [Yd, W], [Yd.clone().negate(), W]]) { const nrm = e.clone().multiplyScalar(gt * U).addScaledVector(n, gm).normalize(), o = O.clone().addScaledVector(e, h).addScaledVector(n, z1);
            const x = new THREE.Vector3().crossVectors(n, e).normalize(), y = new THREE.Vector3().crossVectors(nrm, x); gp = gp.subtract(stBox3(o, x, y, -big, big, -big, big, 0, big)); } } if (lev && tek) for (const [wm, nm] of levM) gp = gp.subtract(wm).subtract(nm); X.out.parts.push({ name: 'GROUT', man: gp, prof: 'PL' + q.gt, mat: 'GROUT' }); }
      if (!rods) { if (q.pw) for (const p of pts) { const P = at(p); const r0 = d / 2 + 1; X.out.parts.push({ name: 'PLATE WASHER', man: v54ring(P.clone().addScaledVector(n, t), [0, 0, 1], 20, r0, 10, U), prof: 'PD40*10' });
          const zf = t + 10 * U + 1.2 * d * U - (t + 10 * U + q.anch * U); X.out.parts.push({ name: 'ANCHOR WASHER', man: v54ring(P.clone().addScaledVector(n, zf), [0, 0, 1], 20, r0, 20, U), prof: 'PD40*10' }); }
        return; }
      const Lr = tkNum(q.aL, 500), up = tkNum(q.aup, 50), a = tkNum(q.ahr, 2 * d), b = tkNum(q.ahw, Lr / 5), nutL = tkNum(q.nutL, d), wT = tkNum(q.washT, nutL / 2), nn = +q.anut || 0;
      for (const p of pts) { const P = at(p), top = P.clone().addScaledVector(n, t + up * U);
        const s = q.ahdir || 'x', hd = s === 'none' ? null : (s.endsWith('x') ? Xd : Yd).clone().multiplyScalar((s.startsWith('-') ? -1 : 1) * (Math.sign(s.endsWith('x') ? p[0] : p[1]) || 1));
        X.out.parts.push({ name: 'ANCHOR ROD', man: bpRod70(top, hd, n, d, Lr, a, b, U), prof: 'ROD' + d, hole: { pts: [top.clone().divideScalar(U).toArray()], ax: [0, 0, -1], d, d0: d + tol, L: Lr, poly: 24 } });
        const pd = 'PD' + 2 * d + '*' + d / 2;   // R12: PD40*10 on ROD20 (outside 2 d, wall d / 2)
        let z = t + 0; if (+q.awash) { X.out.parts.push({ name: 'WASHER', man: bpRing70(P.clone().addScaledVector(n, z), n, d, d / 2, wT, U), prof: pd }); z += wT * U; }
        for (let k = 0; k < Math.min(2, nn); k++) { X.out.parts.push({ name: 'NUT', man: bpRing70(P.clone().addScaledVector(n, z), n, d, d / 2, nutL, U), prof: pd }); z += nutL * U; }
        if (lev) { const [wm, nm] = levM[pts.indexOf(p)]; X.out.parts.push({ name: 'WASHER', man: wm, prof: pd }); X.out.parts.push({ name: 'NUT', man: nm, prof: pd }); } }
    }; }
  { const kid69 = tkKidSt; tkKidSt = function (c, p, asm) { const st = kid69(c, p, asm); if (p.hole && st && st.kind === 'conn') st.hole = p.hole; return st; }; }
  // ---------- C18 · Stairs as Tekla (R12): grating treads on L60*6 brackets bolted to the stringer webs; stringer end plates FLT12*150 ----------
  // R12 (2 flights, 23 treads, docs/steel/PARITY.md "C18"): each tread a bent plate PL10 (developed 335.7: a 300 x 40 channel, legs down,
  // inner bend radius 5 in 3 chords), material Grating (1,333 kg/m3), 990 long = 5 clear of each stringer web; treads on the stringer's
  // slope (going = rise x run / height), 12 at rise 156.67 and 11 at rise 170; under each tread's top plate two L60*6 x 140 brackets, the
  // vertical leg on the web, bolted with 2 M12 8.8 (90 apart, 30 below the bracket's top; head on the web's outer face). Tekla's stair
  // component is not in the IFC: our own Tekla mode of v69's Stair treads with the fewest fields that reproduce R12 (count, rise, first
  // tread's position along the run and its top above the stringer line, tread / bracket sizes). Old models (tmode '') are v69's.
  Object.assign(CONN.stairtreads.def, { tmode: '', ntr: 12, rise: 156.667, s0: 145.863, dz: 47.43, tw: 300, th: 40, tt: 10, tri: 5, tgap: 5, tmat: 'Grating', bl: 140, bleg: 60, bta: 6, bbolt: 12, bp: 90, bo: 5, bz: 30, bgrade: '8.8', blrule: 'tekla' });
  Object.assign(ST_LBL, { tmode: 'Treads', ntr: 'Number of treads', rise: 'Rise', s0: 'First tread: centre along the run from the stringer\'s lower end', dz: 'Tread top above the stringer centre line',
    tw: 'Tread depth (going side)', th: 'Tread height', tt: 'Tread plate thickness', tri: 'Bend inner radius', tgap: 'Gap to the stringer web', tmat: 'Tread material', bl: 'Bracket length', bleg: 'Bracket leg', bta: 'Bracket thickness', bbolt: 'Bracket bolt size', bp: 'Bracket bolt spacing', bo: 'Bracket bolts off the bracket centre (up the run)', bz: 'Bracket bolts below its top' });
  function st70Tread(q) {   // the bent tread's section (u along the going, v up from the legs' bottom), CCW
    const tt = +q.tt, ri = +q.tri, R = ri + tt, th = +q.th, tw = +q.tw, a = [0, 30, 60, 90].map(x => x * Math.PI / 180), P = [[0, 0], [tt, 0]];
    for (const t of a) P.push([R - ri * Math.cos(t), th - R + ri * Math.sin(t)]);
    for (const t of a.slice().reverse()) P.push([tw - R + ri * Math.cos(t), th - R + ri * Math.sin(t)]);
    P.push([tw - tt, 0], [tw, 0]); for (const t of a) P.push([tw - R + R * Math.cos(t), th - R + R * Math.sin(t)]);
    for (const t of a.slice().reverse()) P.push([R - R * Math.cos(t), th - R + R * Math.sin(t)]);
    const out = P.filter((p, i) => i === 0 || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-9); let A2 = 0; for (let i = 0; i < out.length; i++) { const p = out[i], n = out[(i + 1) % out.length]; A2 += p[0] * n[1] - n[0] * p[1]; }
    return A2 < 0 ? out.reverse() : out; }
  function st70Geom(c, q) {
    const U = stU(); const A = stBody(c.parts[0]), B = stBody(c.parts[1]); if (!A || !B) return null; const out = { parts: [], cuts: new Map(), welds: [] }; const cut = (id, m) => { if (!out.cuts.has(id)) out.cuts.set(id, []); out.cuts.get(id).push(m); };
    const M1 = stMF(A.st), M2 = stMF(B.st); const Z = new THREE.Vector3(0, 0, 1); const lo1 = M1.c1.z <= M1.c2.z ? M1.c1 : M1.c2, hi1 = lo1 === M1.c1 ? M1.c2 : M1.c1; const lo2 = M2.c1.z <= M2.c2.z ? M2.c1 : M2.c2;
    const H = hi1.z - lo1.z; const dh = hi1.clone().sub(lo1).setZ(0); const run = dh.length(); dh.normalize(); if (H <= 0 || run <= 0) return null;
    const lat0 = lo2.clone().sub(lo1).setZ(0); const lat = lat0.clone().addScaledVector(dh, -lat0.dot(dh)); const W = lat.length(); lat.normalize();
    const half = M => (Math.abs(lat.dot(M.es)) * M.b + Math.abs(lat.dot(M.eh)) * M.h) / 2 * U; const in0 = half(M1), in1 = W - half(M2);
    const n = Math.max(1, +q.ntr | 0), rise = +q.rise * U, go = rise * run / H, tt = +q.tt * U, th = +q.th * U, tw = +q.tw * U, gap = +q.tgap * U, sec = st70Tread(q).map(p => [p[0] * U, p[1] * U]);
    const dev = 2 * (+q.th - +q.tt - +q.tri) + (+q.tw - 2 * (+q.tt + +q.tri)) + Math.PI * +q.tri; const tprof = 'PL' + q.tt + '*' + Math.round(dev * 10) / 10;
    const bl = +q.bl * U, leg = +q.bleg * U, ta = +q.bta * U, d = +q.bbolt || 12; const Lsec = [[0, 0], [ta, 0], [ta, leg - ta], [leg, leg - ta], [leg, leg], [0, leg]].map(p => [p[0], p[1]]);
    const bl1 = [], bl2 = [], brs = [];
    for (let k = 0; k < n; k++) { const s = +q.s0 * U + k * go; const zt = lo1.z + s * H / run + +q.dz * U; const O = lo1.clone().addScaledVector(dh, s).setZ(zt);
      const o = O.clone().addScaledVector(dh, -tw / 2).addScaledVector(Z, -th).addScaledVector(lat, in0 + gap);
      const tl = in1 - in0 - 2 * gap, rh = new THREE.Vector3().crossVectors(dh, Z).dot(lat) > 0;   // a right-handed frame (u along the going, v up, n across)
      out.parts.push({ name: 'TREAD', man: C.placeInFrame(C.extrudeRegions([{ outer: sec, holes: [] }], tl)[0], { origin: (rh ? o : o.clone().addScaledVector(lat, tl)).toArray(), u: dh.toArray(), v: Z.toArray(), n: (rh ? lat : lat.clone().negate()).toArray() }), prof: tprof, mat70: q.tmat || 'Grating' });
      for (const [y0, sg, blist, M] of [[in0, 1, bl1, M1], [in1, -1, bl2, M2]]) { const ul = lat.clone().multiplyScalar(sg), ob = O.clone().addScaledVector(lat, y0).addScaledVector(Z, -tt - leg).addScaledVector(dh, -bl / 2);
        const nn = new THREE.Vector3().crossVectors(ul, Z); const m = C.placeInFrame(C.extrudeRegions([{ outer: Lsec, holes: [] }], bl)[0], { origin: (nn.dot(dh) > 0 ? ob : ob.clone().addScaledVector(dh, bl)).toArray(), u: ul.toArray(), v: Z.toArray(), n: (nn.dot(dh) > 0 ? dh : dh.clone().negate()).toArray() });
        const pts = [-1, 1].map(e => O.clone().addScaledVector(dh, e * +q.bp * U / 2 + (+q.bo || 0) * U).addScaledVector(Z, -tt - +q.bz * U).addScaledVector(lat, y0 - sg * (M.tw || 8) * U)); const grip = ((M.tw || 8) + +q.bta) * U;
        const BG = stBolts(pts, ul.toArray(), d, grip, U); let mm = m; for (const hc of BG.holes) { mm = mm.subtract(hc); cut(sg > 0 ? A.id : B.id, hc); }
        out.parts.push({ name: 'BRACKET', man: mm, prof: 'L' + q.bleg + '*' + q.bta, len70: +q.bl }); brs.push([BG, pts, grip]); } }
    for (const [BG, pts, grip] of brs) out.parts.push({ name: 'BOLTS', man: BG.man, bolts: { pts: BG.pts, ax: BG.ax, d, n: pts.length, grade: q.bgrade || '8.8', L: q.blrule === 'tekla' ? tkBoltLen70(d, grip / U) : Math.round(grip / U + 2 * d),
      d0: d + (d <= 24 ? 2 : 3), ...(q.grade ? { std: q.grade + 'XOX' } : {}), thr: String(q.thr) === '0' ? 'No' : 'Yes', sw: q.sw || 'Site' } });   // the v58 bolt fields (this mode returns past the v58 wrapper)
    // R12's stringer fit: each sloped stringer mitred to the piece it meets at either end (the plane through the centre lines' crossing,
    // square to the sum of the two directions): parts[2..3] adjoin A at its lower / upper end, parts[4..5] adjoin B (optional)
    for (const [sid, M, lo, ix] of [[A.id, M1, lo1, 2], [B.id, M2, lo2, 4]]) for (const [j, endP] of [[0, lo], [1, lo === M.c1 ? M.c2 : M.c1]]) {
      const P = c.parts[ix + j] != null ? stBody(c.parts[ix + j]) : null; if (!P) continue; const Mp = stMF(P.st);
      const u = endP === M.c1 ? M.c1.clone().sub(M.c2).normalize() : M.c2.clone().sub(M.c1).normalize();   // along the stringer, toward this end
      const w0 = Mp.c2.clone().sub(Mp.c1).normalize();
      // the centre lines' crossing (closest points), then the piece's direction away from it (toward its far end)
      const r = endP.clone().sub(Mp.c1), a = u.dot(u), b = u.dot(w0), cc = w0.dot(w0), d0 = u.dot(r), e0 = w0.dot(r), den = a * cc - b * b; if (Math.abs(den) < 1e-9) continue;
      const X0 = endP.clone().addScaledVector(u, (b * e0 - cc * d0) / den); const far = Mp.c1.distanceTo(X0) > Mp.c2.distanceTo(X0) ? Mp.c1 : Mp.c2; const w = far.clone().sub(X0).normalize();
      const m = u.clone().add(w).normalize(); const big = 20000 * U;
      const x = new THREE.Vector3().crossVectors(Math.abs(m.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0), m).normalize(), y = new THREE.Vector3().crossVectors(m, x);
      cut(sid, stBox3(X0, x, y, -big, big, -big, big, 0, big)); cut(P.id, stBox3(X0, x, y, -big, big, -big, big, -big, 0)); }   // both pieces on the one mitre plane (R12)
    c.nSteps = n; return out;
  }
  { const geom69 = stConnGeom; stConnGeom = function (c) { if (c && c.type === 'stairtreads') { const q = Object.assign({}, CONN.stairtreads.def, c.q); if (q.tmode === 'tekla') return st70Geom(c, q); } return geom69(c); }; }
  { const kid70 = tkKidSt; tkKidSt = function (c, p, asm) { const st = kid70(c, p, asm); if (p.mat70 && st && st.kind === 'conn' && !(((c.q || {}).P || {})[p.name] || {}).mat) st.mat = p.mat70; if (p.len70 > 0 && st && st.kind === 'conn') st.len70 = p.len70; return st; }; }
  // Stair end plate (SolidSketch, C18): R12's FLT12*150 plates on the stringer pieces' ends (feet, landing, top): a plate square to the
  // member at its end (t x b along the profile's width x h along its depth, centre offset de / dw), a bolt grid (nr x nc, pitch bp along
  // the depth, gauge bg, group offset bx / by) through the main part (head on its far side, toward the member: the landing posts'
  // flanges) or outward from the member end (the feet; the top, through a counter plate on the main part). The fewest fields that
  // reproduce R12's plates; no Tekla component for them is in the IFC.
  CONN.Tsep = { label: 'Stair end plate', tekla: 'Stair end plate (SolidSketch, C18)', code: 'C18', parts: ['stringer piece', 'main part (optional)'], fam: 'SEP', grp: 'Other', gen: false, ro: [],
    def: { t: 12, b: 150, h: 320, de: 0, dw: 0, end: '', cplate: 0, bd: 16, nr: 4, nc: 2, bp: 85, bg: 70, bx: 0, by: 0, bside: 'main', mgrip: '', bgrip: 0, bL: '', bgrade: '8.8', a: 6, cls: 1 } };
  Object.assign(ST_LBL, { de: 'Plate centre along the depth', dw: 'Plate centre along the width', end: 'Member end', cplate: 'Counter plate on the main part', bd: 'Bolt size', nr: 'Bolt rows', nc: 'Bolt columns', bp: 'Bolt pitch (along the depth)', bg: 'Bolt gauge (along the width)', bx: 'Bolt group offset along the width', by: 'Bolt group offset along the depth', bside: 'Bolt heads', mgrip: 'Main part thickness at the bolts', bgrip: 'Extra grip', bL: 'Bolt length' });
  { const g = ST_CATALOG.find(x => x.g === 'Other'); if (g && !g.items.includes('Tsep')) g.items.unshift('Tsep'); }
  TKD.Tsep = { help: 'detail_1002_help', tabs: [
    { name: 'Picture', pic: 'ep', dims: [TKF('h', 'h', { at: [80, 30], tip: 'Plate height (along the member depth)' }), TKF('b', 'b', { at: [50, 92], tip: 'Plate width' }), TKF('t', 't', { at: [30, 64], tip: 'Plate thickness' })] },
    { name: 'Plates', parts: [['End plate', 'STAIR PLATE', { t: 't', b: 'b', h: 'h' }]], groups: [['Position', [TKF('de', 'Plate centre along the depth'), TKF('dw', 'Plate centre along the width'), TKF('end', 'Member end', { type: 'sel', dv: '', opts: [tkOpt('', 'Nearest the main part (else the lower end)'), tkOpt('1', 'Start'), tkOpt('2', 'End')] }),
      TKF('cplate', 'Counter plate on the main part', { type: 'sel', dv: 0, opts: [tkOpt(0, 'No'), tkOpt(1, 'Yes')] })]]] },
    tkBoltsTab({ dims: [TKF('nr', 'rows', { at: [8, 50], tip: 'Bolt rows (along the depth)' }), TKF('bp', 'p', { at: [8, 34], tip: 'Bolt pitch' }), TKF('nc', 'cols', { at: [30, 95], tip: 'Bolt columns' }), TKF('bg', 'g', { at: [64, 95], tip: 'Bolt gauge' })],
      fields: [TKF('bd', 'Bolt size', { type: 'sel', opts: [12, 16, 20, 24].map(v => tkOpt(v, 'M' + v)) }), TKF('bx', 'Group offset along the width'), TKF('by', 'Group offset along the depth'), TKF('bside', 'Bolt heads', { type: 'sel', dv: 'main', opts: [tkOpt('main', 'On the main part\'s far side'), tkOpt('out', 'On the member end, outward')] }),
        TKF('mgrip', 'Main part thickness at the bolts', { ph: 'flange thickness' }), TKF('bgrip', 'Extra grip'), TKF('bL', 'Bolt length', { ph: 'Tekla rule' })] }),
    tkGeneralTab(), tkWeldsTab()] };
  FAM.SEP = X => {
    const { U, q, A, B, plate, weld, cut } = X; const M = stMF(A.st); const N = new THREE.Vector3().crossVectors(M.eh, M.es).normalize();
    let atEnd; if (q.end === '1' || q.end === '2') atEnd = q.end === '2' ? 1 : 0;
    else if (B) { const Mb = stMF(B.st), seg = (p) => { const d = Mb.c2.clone().sub(Mb.c1), t = Math.max(0, Math.min(1, p.clone().sub(Mb.c1).dot(d) / d.lengthSq())); return Mb.c1.clone().addScaledVector(d, t).distanceTo(p); }; atEnd = seg(M.c2) < seg(M.c1) ? 1 : 0; }
    else atEnd = M.c2.z < M.c1.z ? 1 : 0;
    const endP = atEnd ? M.c2 : M.c1, out = atEnd ? M.a.clone() : M.a.clone().negate(), sg = out.dot(N) >= 0 ? 1 : -1, t = q.t * U;
    const h2 = q.h / 2 * U, b2 = q.b / 2 * U, de = (+q.de || 0) * U, dw = (+q.dw || 0) * U;
    const box = (z0, z1) => stBox3(endP, M.eh, M.es, de - h2, de + h2, dw - b2, dw + b2, sg > 0 ? z0 : -z1, sg > 0 ? z1 : -z0);
    const mg = tkNum(q.mgrip, B ? (stMF(B.st).tf || 10) : 0), ct = +q.cplate && B ? t : 0, main = q.bside !== 'out' && B;
    const pts = []; for (let i = 0; i < (q.nr | 0); i++) for (let j = 0; j < (q.nc | 0); j++) { const e = (+q.by || 0) + (i - ((q.nr | 0) - 1) / 2) * q.bp, w = (+q.bx || 0) + (j - ((q.nc | 0) - 1) / 2) * q.bg;
      pts.push(endP.clone().addScaledVector(M.eh, e * U).addScaledVector(M.es, w * U).addScaledVector(out, main ? t + mg * U : 0)); }
    const grip = main ? t + mg * U : t + ct + (+q.bgrip || 0) * U; const d = +q.bd || 16;
    const BG = pts.length ? stBolts(pts, (main ? out.clone().negate() : out).toArray(), d, grip, U) : null;
    let pm = box(0, t); if (BG) for (const hc of BG.holes) pm = pm.subtract(hc); plate('STAIR PLATE', pm, q.t, 'FLT' + q.t + '*' + q.b);
    if (ct) { let cm = box(t, 2 * t); if (BG) for (const hc of BG.holes) cm = cm.subtract(hc); X.out.parts.push({ name: 'COUNTER PLATE', man: cm, prof: 'FLT' + q.t + '*' + q.b }); }
    if (BG) { if (main) for (const hc of BG.holes) cut(B.id, hc);
      X.out.parts.push({ name: 'BOLTS', man: BG.man, bolts: { pts: BG.pts, ax: BG.ax, d, n: pts.length, grade: q.bgrade || '8.8', L: String(q.bL ?? '').trim() !== '' ? +q.bL : tkBoltLen70(d, grip / U) } }); }
    weld('Plate to member', q.a, (M.p.P || 1) * 1000);
  };
  { const own70 = stOwner; stOwner = function (c, name, ix) { if (c.type === 'Tsep') return name === 'COUNTER PLATE' ? c.parts[1] : c.parts[0]; return own70(c, name, ix); }; }
  // C18: Stair treads in the catalog (group Other, after Stair end plate) with a Tekla-style dialog for the Tekla mode
  { const g = ST_CATALOG.find(x => x.g === 'Other'); if (g && !g.items.includes('stairtreads')) g.items.splice(g.items.indexOf('Tsep') + 1, 0, 'stairtreads'); }
  TKD.stairtreads = { help: 'conn_s71_help', tabs: [
    { name: 'Treads', groups: [['Treads', [TKF('tmode', 'Treads', { type: 'sel', dv: '', opts: [tkOpt('', 'v69: flat plates on angle supports (riser rule)'), tkOpt('tekla', 'Tekla (R12): bent grating treads on bolted brackets')] }),
      TKF('ntr', 'Number of treads'), TKF('rise', 'Rise'), TKF('s0', 'First tread: centre along the run from the stringer\'s lower end'), TKF('dz', 'Tread top above the stringer centre line')]],
      ['Tread (Tekla)', [TKF('tw', 'Tread depth'), TKF('th', 'Tread height'), TKF('tt', 'Tread plate thickness'), TKF('tri', 'Bend inner radius'), TKF('tgap', 'Gap to the stringer web'), TKF('tmat', 'Tread material', { type: 'text' })]],
      ['v69', [TKF('tread', 'Tread plate thickness (v69)'), TKF('riserMax', 'Maximum riser (v69)'), TKF('nosing', 'Nosing (v69)'), TKF('foot', 'Foot plates (v69)', { type: 'sel', opts: [tkOpt(1, 'Yes'), tkOpt(0, 'No')] })]]] },
    { name: 'Brackets', groups: [['Brackets (Tekla)', [TKF('bl', 'Bracket length'), TKF('bleg', 'Bracket leg'), TKF('bta', 'Bracket thickness')]]] },
    { name: 'Bolts', groups: [['Bracket bolts (Tekla)', [TKF('bbolt', 'Bolt size', { type: 'sel', opts: [10, 12, 16].map(v => tkOpt(v, 'M' + v)) }), TKF('bp', 'Bolt spacing'), TKF('bo', 'Bolts off the bracket centre (up the run)'), TKF('bz', 'Bolts below the bracket top'),
      TKF('bgrade', 'Bolt standard', { type: 'sel', opts: [tkOpt('8.8', '8.8XOX'), tkOpt('10.9', '10.9XOX'), tkOpt('4.6', '4.6XOX')] }), TKF('blrule', 'Bolt length', { type: 'sel', dv: 'tekla', opts: [tkOpt('', 'grip + 2 d'), tkOpt('tekla', 'Tekla (grip + nut + washer + 5, up to 5 mm)')] })]]] },
    tkGeneralTab()] };
  // ---------- X01 · Fittings: a member end fitted to a component's plate face (Tekla's Fitting) ----------
  // Tekla fits a beam to its end plate: the end is moved to the plate's face whatever the beam's own end, so a sloped rafter's plumb
  // end reaches the face over its whole depth (R12: R3011's top flange ends 4.5 past the rafter's end point at the apex, its bottom
  // flange 45.4 short of it). v69 cut the member by the plate but kept its square end, so the top corner stopped short. A component's
  // geometry may now list fits (g.fits: part id -> [{ end: 1 | 2, P, n, ext }]): the member is built ext longer at that end and cut by
  // the plane through P (n points to the side removed), before the component cuts.
  const half70 = (P, n) => { const U = stU(), N = n.clone().normalize(), X = new THREE.Vector3().crossVectors(N, Math.abs(N.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize(), Y = new THREE.Vector3().crossVectors(N, X).normalize(), big = 1e5 * U;
    return stBox3(P, X, Y, -big, big, -big, big, 0, big); };   // X x Y = N: the box starts on the plane and runs to the removed side
  if (typeof stApplyCuts === 'function') { const ac69 = stApplyCuts;
    stApplyCuts = function (man, id, st, cache) {
      const fits = []; for (const c of S.stConns || []) { if (!c.parts.includes(id)) continue; let g = cache && cache.get(c.id);
        if (g === undefined) { try { g = stConnGeom(c); } catch (e) { console.warn(e); g = null; } if (cache) cache.set(c.id, g); } const f = g && g.fits && g.fits.get(id); if (f) fits.push(...f); }
      if (fits.length && st && st.kind === 'member') { const st2 = Object.assign({}, st); for (const f of fits) { const k = f.end === 1 ? 'dx1' : 'dx2'; st2[k] = (+st2[k] || 0) + f.ext; }
        try { let m2 = stBuild(st2); for (const f of fits) m2 = m2.subtract(half70(f.P, f.n)); man = m2; } catch (e) { console.warn(e); } }
      return ac69(man, id, st, cache); }; }
  const fitAdd70 = (g, id, f) => { if (!g.fits) g.fits = new Map(); if (!g.fits.has(id)) g.fits.set(id, []); g.fits.get(id).push(f); };

  // ---------- C03 · Apex haunch as Tekla 106 (R12): length horizontal from the apex, depth plumb at the end plate, flange ends plumb; end plate stiffeners ----------
  // R12 (24 apexes, docs/steel/PARITY.md "C03"): the haunch web is the triangle under the rafter from the end plate's back face to 2000
  // (horizontal) from the apex joint, 83.38 deep (plumb) at the end plate; the flange (10 x 150) under its lower edge, both ends plumb
  // (as C02h's eave haunch). Behind each end plate, where it stands 70 above the rafter, a stiffener FLT10*60 in the web plane: 60 along
  // the rafter (horizontal), from the rafter top to the plate top, the far top corner chamfered 30 x 30. v54's apex measured the haunch
  // along the rafter and perpendicular to it, flange ends square; old models (hrule '') are unchanged.
  Object.assign(CONN.apex.def, { hrule: '', ast: 0, asl: 60, ach: 30, att: 10, ash: '' });
  Object.assign(ST_LBL, { hrule: 'Haunch dimensions', ast: 'End plate stiffeners above the rafter', asl: 'Stiffener length (horizontal)', ach: 'Stiffener chamfer', att: 'Stiffener thickness', ash: 'Stiffener height at its far end (empty: to the rafter top)' });
  ST_TAB.Plates.push('hrule', 'ast', 'asl', 'ach', 'att', 'ash');
  { const geomA = stConnGeom;
    stConnGeom = function (c) {
      if (!c || c.type !== 'apex') return geomA(c); const q = Object.assign({}, CONN.apex.def, c.q); if (!(q.ph > 0)) return geomA(c); const plain = q.hrule !== 'tekla' && !+q.ast;   // X01: every Tekla apex (ph > 0) fits its rafters
      const U = stU(); const A = stBody(c.parts[0]), Bb = stBody(c.parts[1]); if (!A || !Bb) return geomA(c); const as = A.st, bs0 = Bb.st;
      let best = null; for (const a of [as.p1, as.p2]) for (const b of [bs0.p1, bs0.p2]) { const d = V3(a).distanceTo(V3(b)); if (!best || d < best.d) best = { d, a, b }; }
      const apex = best.a, aFar = apex === as.p1 ? as.p2 : as.p1; const F = stLF([apex[0], apex[1], 0], [apex[0] - aFar[0], apex[1] - aFar[1]]);
      const run = Math.hypot(apex[0] - aFar[0], apex[1] - aFar[1]) || 1, tanp = (apex[2] - aFar[2]) / run, th = Math.atan(tanp), cs = Math.cos(th), sn = Math.sin(th);
      const rp = stProf(as.prof) || {}; const rh = (rp.h || 400) * U, rhv = rh / cs;
      const zTop = s => apex[2] - Math.abs(s) * tanp + (as.depth === 'Front' ? rhv : as.depth === 'Middle' ? rhv / 2 : 0), zBot = s => zTop(s) - rhv;
      const fitR = out => { for (const [B0, sg] of [[A, -1], [Bb, 1]]) { const e = best[B0 === A ? 'a' : 'b'] === B0.st.p1 ? 1 : 2;   // X01: each rafter fitted to its end plate's face
          fitAdd70(out, B0.id, { end: e, P: stLP(F, sg * q.tp * U, 0), n: F.h.clone().multiplyScalar(-sg), ext: (rhv * Math.abs(sn) + 2 * q.tp * U) / U + 20 }); } return out; };
      if (plain) { const o0 = geomA(c); return o0 ? fitR(o0) : o0; }
      const tek = q.hrule === 'tekla' && +q.len > 0, q2 = Object.assign({}, c.q || {});
      if (tek) { q2.len = (+q.len - +q.tp) / cs; q2.depth = +q.depth * cs; }   // Tekla: horizontal from the apex joint, plumb at the end plate -> v54's along / square
      const out = geomA(Object.assign({}, c, { q: q2 })); if (!out) return out; const tp = q.tp * U;
      if (tek) { const Lw = q2.len * U, Dv = +q.depth * U; let k = 0;
        for (const sg of [-1, 1]) { const s0 = sg * tp, P0 = [s0, zBot(s0)], P1 = [P0[0] + sg * cs * Lw, P0[1] - sn * Lw], Pd = [s0, P0[1] - Dv];
          const m = (P1[1] - Pd[1]) / (P1[0] - Pd[0]), tv = (q.hf || rp.tf || 10) * U * Math.sqrt(1 + m * m), hb2 = (q.hb || rp.b || 150) / 2 * U;
          const ix = out.parts.findIndex((p, i) => p.name === 'APEX HAUNCH FLANGE' && i >= k); if (ix < 0) break; k = ix + 1;
          out.parts[ix] = Object.assign({}, out.parts[ix], { man: stPrism(F, v54ccw([Pd, P1, [P1[0], P1[1] - tv], [Pd[0], Pd[1] - tv]]), -hb2, hb2) }); } }
      if (+q.ast) { const z1 = String(q.top ?? '').trim() !== '' ? zTop(0) + (+q.top || 0) * U : null;
        if (z1 != null) for (const sg of [-1, 1]) { const L = +q.asl * U, ch = +q.ach * U, a = sg * tp, b = sg * (tp + L);
          if (!(z1 - zTop(tp) > ch + 1 * U)) continue;
          const zb = String(q.ash ?? '').trim() !== '' ? z1 - +q.ash * U : zTop(tp + L);   // R12: 88 at the far end (Tekla's height), 0.24 above the rafter's line
          out.parts.push({ name: 'APEX STIFFENER', man: stPrism(F, v54ccw([[a, zTop(tp)], [b, zb], [b, z1 - ch], [b - sg * ch, z1], [a, z1]]), -q.att / 2 * U, q.att / 2 * U), prof: 'FLT' + q.att + '*' + q.asl }); } }
      return fitR(out); }; }
  // C03: Apex haunch (106) from the catalog with a Tekla dialog; with a plate height (ph > 0) it is v54's Tekla apex (+ the C03 rules)
  Object.assign(CONN.T106.def, { ph: 0, pw: 0, tp: 20, top: '', bot: '', rowsAt: '', gauge: 100, bolt: 20, grade: '8.8', len: 0, depth: 250, hw: 8, hf: 10, hb: 0, hrule: '', ast: 0, asl: 60, ach: 30, att: 10, ash: '', a: 5 });
  TKD.T106 = { help: 'conn_106_help', tabs: [
    { name: 'Picture', pic: 'apex', dims: [TKF('tp', 't', { at: [50, 10], tip: 'End plate thickness' }), TKF('ph', 'h', { at: [80, 40], tip: 'End plate height (0 = v69 apex)' }), TKF('top', 'a', { at: [20, 10], tip: 'End plate above the rafter top' })] },
    { name: 'Plates', parts: [['End plate', 'END PLATE', { t: 'tp', b: 'pw', h: 'ph' }]], groups: [['End plate', [TKF('bot', 'Plate below the haunch (empty = centred)')]]] },
    { name: 'Haunch', parts: [['Haunch web', 'APEX HAUNCH WEB', { t: 'hw' }], ['Haunch flange', 'APEX HAUNCH FLANGE', { t: 'hf', b: 'hb' }]], groups: [['Haunch', [TKF('hrule', 'Haunch dimensions', { type: 'sel', dv: '', opts: [tkOpt('', 'v69: length along the rafter, depth square to it'), tkOpt('tekla', 'Tekla: length horizontal from the apex, depth plumb at the end plate')] }),
      TKF('len', 'Haunch length'), TKF('depth', 'Haunch depth')]]] },
    { name: 'Stiffeners', parts: [['End plate stiffener', 'APEX STIFFENER', { t: 'att', b: 'asl' }]], groups: [['End plate stiffeners above the rafter', [TKF('ast', 'Stiffeners', { type: 'sel', dv: 0, opts: [tkOpt(0, 'Not created'), tkOpt(1, 'Created')] }), TKF('asl', 'Length (horizontal)'), TKF('ach', 'Chamfer'), TKF('ash', 'Height at the far end', { ph: 'to the rafter top' })]]] },
    tkBoltsTab({ dims: [TKF('rowsAt', 'rows', { at: [8, 50], tip: 'Bolt rows from the plate top (e.g. 50 120 260 330)' }), TKF('gauge', 'g', { at: [64, 95], tip: 'Bolt gauge' })] }),
    tkGeneralTab(), tkWeldsTab()] };
  { const ha69 = FAM.HA; FAM.HA = X => { if (X.q.kind === 'apex' && +X.q.ph > 0) { const c = Object.assign({}, X.c, { type: 'apex', q: Object.assign({}, X.q) }); const g = stConnGeom(c); if (!g) return null;
      X.out.parts.push(...g.parts); for (const [k, v] of g.cuts) for (const m of v) X.cut(k, m); X.out.welds.push(...g.welds); if (g.fits) for (const [k, v] of g.fits) for (const f of v) fitAdd70(X.out, k, f); return; } return ha69(X); }; }   // X01: the rafters' fits too
  // C17: 146's 'Main part face' option (a hanger under a sloped main part, R12's gable column tops) in the Plates tab
  { const pt = TKD.T146.tabs.find(t => t.name === 'Plates'); if (pt) { const g = (pt.groups || []).find(x => x[0] === 'Shear tab'); const f = TKF('hang', 'Main part face', { type: 'sel', dv: '', opts: [tkOpt('', 'At the secondary\'s axis (v69)'), tkOpt('face', 'At the secondary web\'s uphill face; the tab ends on the face (hanger under a sloped part)')] });
      if (g && !g[1].some(x => x.k === 'hang')) g[1] = g[1].concat([f]); } }
  { const pt = TKD.T146.tabs.find(t => t.name === 'Plates'); if (pt && pt.parts) pt.parts = pt.parts.map(p => p[1] === 'SHEAR TAB' && !p[2].b ? [p[0], p[1], Object.assign({}, p[2], { b: 'tb' })] : p); }   // C17: the tab's length from the main part ('Tab plate b')

  // ---------- X02 · Column tops: 144's column end fitted to the beam's top face; Column cap plate ----------
  // R12 (docs/steel/PARITY.md "X02"): where a rafter's end plate (144) is bolted to the flange of a column that ends there (the 12 eave
  // columns, the 24 monitor posts), Tekla cuts the column's top along the rafter's top face, the plane of its top flange's upper side
  // extended over the column (C2017: 7,547.7 at the face toward the rafter, 7,475.0 at the far face; the slope of the rafter). 144's
  // Plates tab: 'Main part end' = 'Fitted to the secondary's top face'. On that top (or on a flat column top) R12 has 30 cap plates
  // FLT8*150 that no Tekla component in the IFC made: the 18 on the interior columns flat, centred, h - 2 tf long (200 / 300); the 12 on
  // the eave columns on the sloped top, 320 / 215 long, their far end 5.64 (along the slope) inside the column's far face. Column cap plate:
  // t x b x L on the column's end face (the secondary's top face when one is picked), e = its far end from the far face (empty: centred).
  CONN.T144.def.cfit = '';
  Object.assign(ST_LBL, { cfit: 'Main part end' });
  { const pt = TKD.T144.tabs.find(t => t.name === 'Plates'); if (pt) { const f = TKF('cfit', 'Main part end', { type: 'sel', dv: '', opts: [tkOpt('', 'As modelled'), tkOpt('top', 'Fitted to the secondary\'s top face')] });
      if (pt.groups && pt.groups.length) { const g = pt.groups[pt.groups.length - 1]; if (!g[1].some(x => x.k === 'cfit')) g[1] = g[1].concat([f]); } else pt.groups = [['Main part', [f]]]; } }
  const topFace70 = (st) => { const U = stU(), M = stMF(st), n = M.eh.z >= 0 ? M.eh.clone() : M.eh.clone().negate();   // a beam's top face: point and upward normal
    return { P: M.c1.clone().addScaledVector(n, M.h / 2 * U), n }; };
  function endFit70(col, beam) {                                     // the column end nearest the beam, fitted to the beam's top face
    const U = stU(), M = stMF(col.st), T = topFace70(beam.st), Mb = stMF(beam.st);
    const seg = p => { const d = Mb.c2.clone().sub(Mb.c1), t = Math.max(0, Math.min(1, p.clone().sub(Mb.c1).dot(d) / d.lengthSq())); return Mb.c1.clone().addScaledVector(d, t).distanceTo(p); };
    const e2 = seg(M.c2) <= seg(M.c1), endP = e2 ? M.c2 : M.c1, out = e2 ? M.a.clone() : M.a.clone().negate(), an = out.dot(T.n); if (Math.abs(an) < 0.2) return null;
    let ext = 0; for (const sv of [-1, 1]) for (const sw of [-1, 1]) { const p = endP.clone().addScaledVector(M.eh, sv * M.h / 2 * U).addScaledVector(M.es, sw * M.b / 2 * U); ext = Math.max(ext, T.P.clone().sub(p).dot(T.n) / an); }
    return { end: e2 ? 2 : 1, P: T.P, n: an > 0 ? T.n.clone() : T.n.clone().negate(), ext: Math.max(0, ext / U) + 10 };
  }
  { const g144 = stConnGeom;
    stConnGeom = function (c) { const out = g144(c); if (!out || !c || c.type !== 'T144') return out;
      const A = stBody(c.parts[0]), B = stBody(c.parts[1]); if (!A || !B || !A.st || !B.st || A.st.kind !== 'member' || B.st.kind !== 'member') return out;
      if (c.q && c.q.cfit === 'top') { const f = endFit70(A, B); if (f) fitAdd70(out, A.id, f); }
      // X01: the secondary fitted to the end plate's face (Tekla's fitting: its end reaches the plate over its whole depth, R12's monitor
      // rafters PR: the top flange 2.1 past the rafter's end point); the face's normal is the main part's face toward the secondary
      const ep = out.parts.find(p => p.name === 'END PLATE' && p.man); if (ep) { const U = stU(), M = stMF(A.st), Mb = stMF(B.st);
        const near = Mb.c1.distanceTo(M.c1.clone().add(M.c2).multiplyScalar(0.5)) <= Mb.c2.distanceTo(M.c1.clone().add(M.c2).multiplyScalar(0.5)) ? 1 : 2;
        const w = Mb.c1.clone().add(Mb.c2).multiplyScalar(0.5).sub(M.c1);   /* toward the secondary's middle: its end may lie on the main part's axis (crane brackets) */ w.addScaledVector(M.a, -w.dot(M.a));
        const n = [M.eh, M.es, M.eh.clone().negate(), M.es.clone().negate()].reduce((b, v) => v.dot(w) > b.dot(w) ? v : b);
        const g = ep.man.getMesh(), vp = g.vertProperties, np = g.numProp; let best = -Infinity, P = null; for (let i = 0; i < vp.length; i += np) { const v = new THREE.Vector3(vp[i], vp[i + 1], vp[i + 2]), d = v.dot(n); if (d > best) { best = d; P = v; } }
        const out2 = (near === 1 ? Mb.a.clone().negate() : Mb.a.clone()), an = Math.abs(out2.dot(n));
        if (P && an > 0.2) fitAdd70(out, B.id, { end: near, P, n: n.clone().negate(), ext: (Mb.h / 2 * Math.sqrt(Math.max(0, 1 - an * an)) / an + 20) }); }
      return out; }; }

  CONN.Tcolcap = { label: 'Column cap plate', tekla: 'Column cap plate (SolidSketch, X02)', code: 'X02', parts: ['column', 'beam (optional: the cap lies on its top face)'], fam: 'CAP', grp: 'Other', gen: false, ro: [],
    def: { t: 8, b: '', L: '', e: '', cname: 'Cap Plate', a: 6, cls: 1 } };
  Object.assign(ST_LBL, { L: 'Length', e: 'Far end inside the column\'s far face (empty: centred)', cname: 'Name' });
  { const g = ST_CATALOG.find(x => x.g === 'Other'); if (g && !g.items.includes('Tcolcap')) g.items.push('Tcolcap'); }
  TKD.Tcolcap = { help: 'detail_1002_help', tabs: [
    { name: 'Picture', pic: 'ep', dims: [TKF('L', 'L', { at: [80, 30], tip: 'Cap length (along the column depth; empty: h - 2 tf)' }), TKF('b', 'b', { at: [50, 92], tip: 'Cap width (empty: the flange width)' }), TKF('t', 't', { at: [30, 64], tip: 'Cap thickness' })] },
    { name: 'Plates', parts: [['Cap plate', 'CAP PLATE', { t: 't', b: 'b', h: 'L' }]], groups: [['Position', [TKF('e', 'Far end inside the column\'s far face', { ph: 'centred' }), TKF('cname', 'Name')]]] },
    tkGeneralTab(), tkWeldsTab()] };
  FAM.CAP = X => {
    const { U, q, A, B, plate, weld } = X; const M = stMF(A.st), t = (+q.t || 8) * U;
    const e2 = B ? (() => { const Mb = stMF(B.st), seg = p => { const d = Mb.c2.clone().sub(Mb.c1), k = Math.max(0, Math.min(1, p.clone().sub(Mb.c1).dot(d) / d.lengthSq())); return Mb.c1.clone().addScaledVector(d, k).distanceTo(p); }; return seg(M.c2) <= seg(M.c1); })() : M.c2.z >= M.c1.z;
    const endP = e2 ? M.c2 : M.c1, out = e2 ? M.a.clone() : M.a.clone().negate();
    let P = endP, n = out.clone(); if (B) { const T = topFace70(B.st); P = T.P; n = T.n.dot(out) >= 0 ? T.n : T.n.clone().negate(); }
    const an = out.dot(n); if (Math.abs(an) < 0.2) return null; const Pc = endP.clone().addScaledVector(out, P.clone().sub(endP).dot(n) / an);   // the column axis on the face
    const dd = M.eh.clone().addScaledVector(n, -M.eh.dot(n)).normalize(), ww = new THREE.Vector3().crossVectors(n, dd).normalize();
    const L = (String(q.L ?? '').trim() !== '' ? +q.L : M.h - 2 * M.tf) * U, b = (String(q.b ?? '').trim() !== '' ? +q.b : M.b) * U;
    let s0 = -L / 2, s1 = L / 2;
    if (String(q.e ?? '').trim() !== '') { const sf = M.h / 2 * U / Math.abs(dd.dot(M.eh));   // the far face along the cap's direction
      const so = B ? ((stMF(B.st).c1.clone().add(stMF(B.st).c2).multiplyScalar(0.5).sub(Pc).dot(dd) > 0) ? -1 : 1) : 1;   // far = away from the beam
      const a = sf - (+q.e) * U; s0 = so > 0 ? a - L : -a; s1 = so > 0 ? a : -a + L; }
    plate(q.cname || 'Cap Plate', stBox3(Pc, dd, ww, s0, s1, -b / 2, b / 2, 0, t), +q.t || 8, 'FLT' + (+q.t || 8) + '*' + Math.round(b / U * 10) / 10);
    weld('Cap to column', q.a, 2 * (M.b * 2 + M.h) / 1000 * 1000);
  };

  // == C08 ==
  // C08 (docs/steel/PARITY.md "C08"): Tekla's sag rods have no nut or washer parts (the R13 inputs switch them off). When a model
  // keeps v69's nuts / washers (Parts tab on), they are bored for the rod (radius d / 2 + 0.05): v69 made them solid cylinders that
  // sat 1.8 / 3.7 mm deep in the rod (rule B). Same in the app (FamSR).
  { const sr69 = FAM.SR; FAM.SR = X => { const r = sr69(X); if (r === null || !X.B) return r; const U = stU(), MR = stMF(X.B.st), d = MR.h || 12, L = MR.c1.distanceTo(MR.c2);
      const bore = stCyl(MR.c1.clone().addScaledVector(MR.a, -10000 * U), MR.a.toArray(), (d / 2 + 0.05) * U, L + 20000 * U, 32);
      for (const p of X.out.parts) if ((p.name === 'NUT' || p.name === 'WASHER') && p.man) p.man = p.man.subtract(bore);
      return r; }; }
