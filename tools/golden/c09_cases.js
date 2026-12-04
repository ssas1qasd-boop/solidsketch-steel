// C02 / C09 / C13 End plate (144), C02h Teh and C20 Column with stiffeners (186) cases for rule B (owner method: the R12 settings on other sizes / slopes): the t144_c0* cases of
// tools/golden/cases/t144.js built in web v70, every body dumped with its mesh and every connection, like c14_cases.js, for
// geom_checks.py.   node tools/golden/c09_cases.js -> build/c09/case_<name>-web.json
'use strict';
const fs = require('fs'), path = require('path');
const { REPO, openV69 } = require('./lib/v69');
const CASES = require('./cases/t144.js').filter(c => /^t144_c(0[29]|13)_/.test(c.name)).concat(require('./cases/teh.js'), require('./cases/t186.js'), require('./cases/t20.js'), require('./cases/t20g.js'), require('./cases/t20x.js'), require('./cases/t1042.js'), require('./cases/t18.js'), require('./cases/t19.js'), require('./cases/t106.js'), require('./cases/t146h.js'), require('./cases/t142.js'), require('./cases/t101.js'), require('./cases/t29.js'), require('./cases/t32.js'), require('./cases/t34.js'), require('./cases/t119.js'), require('./cases/t50.js'), require('./cases/t14.js'), require('./cases/t2.js'), require('./cases/t27.js'), require('./cases/t1002.js'), require('./cases/tcap.js'), require('./cases/t146v.js'), require('./cases/t35.js'), require('./cases/t32t.js'), require('./cases/t141.js'), require('./cases/t143.js'), require('./cases/t129.js'), require('./cases/t184.js'), require('./cases/t187.js'), require('./cases/t147.js'), require('./cases/t103.js'), require('./cases/t71.js'), require('./cases/t1014.js'), require('./cases/t1047.js'), require('./cases/t1068.js'), require('./cases/t30.js'), require('./cases/t37.js'), require('./cases/t39.js'), require('./cases/t60.js'), require('./cases/t40.js'), require('./cases/t41.js'), require('./cases/t102.js'), require('./cases/t106n.js'), require('./cases/t134.js'), require('./cases/t6.js'), require('./cases/t14j.js'), require('./cases/t33t.js'), require('./cases/t42.js'), require('./cases/t77.js'), require('./cases/t124.js'), require('./cases/t125.js'), require('./cases/t126.js'), require('./cases/t137.js'), require('./cases/t152.js'), require('./cases/t176.js'), require('./cases/t11.js'), require('./cases/t105.js'), require('./cases/t169.js'), require('./cases/t57.js'), require('./cases/t59.js'), require('./cases/t60w.js'), require('./cases/t7t.js'), require('./cases/t13b.js'), require('./cases/t13c.js'), require('./cases/ts56.js'), require('./cases/t1c.js'), require('./cases/t186v.js'));   // t101 skew gated again: skewed beams' plates on the face (owner 2026-11-28)
// Video-faithful cases (the video's own values) are not gated by rule B; tools/golden/video_status.js checks their warnings instead.
// `--video <name> [...]` dumps those video-faithful cases instead, to build/c09_video/ (rule B for information only, never gated).
const VI = process.argv.indexOf('--video'), VIDEO = VI >= 0 ? process.argv.slice(VI + 1) : null;
const GATED0 = VIDEO ? CASES.filter(c => c.videoFaithful && VIDEO.includes(c.name)) : CASES.filter(c => !c.videoFaithful);
const GATED = process.env.C09_FILTER ? GATED0.filter(c => c.name.includes(process.env.C09_FILTER)) : GATED0;   // C09_FILTER=t14_: only those cases (quick checks)
(async () => {
  const { browser, page } = await openV69({ log: false });
  try {
    for (const c of GATED) {
      const out = await page.evaluate(c => {
        const S = __ss.S, st = __st; st.noAutoCheck = true; S.bodies = []; S.stConns = []; S.stNextConn = 1;
        const ids = c.members.map(m => st.add(Object.assign({ kind: 'member' }, st.ST_SETS[m.set], m.extra), 'c09').id);
        if (c.gen) { const [gk, gp, gq] = c.gen; localStorage.removeItem('ss.connDef'); if (gq) localStorage.setItem('ss.connDef', JSON.stringify({ [gk]: gq }));   // GEN cases: __st.genRun with q as the defaults
          try { st.genRun(gk, gp.map(i => ids[i]), c.pts || []); } finally { localStorage.removeItem('ss.connDef'); } }
        for (const [k, p, q] of c.conns || []) st.connect(k, p.map(i => ids[i]), q);
        const mesh = b => { const g = b.man.getMesh(); const n = g.numProp; const v = []; for (let i = 0; i < g.vertProperties.length; i += n) v.push([g.vertProperties[i], g.vertProperties[i + 1], g.vertProperties[i + 2]]); return { v, t: Array.from(g.triVerts) }; };
        return { bodies: S.bodies.map(b => ({ id: b.id, name: b.st && b.st.name, kind: b.st && b.st.kind, st: Object.fromEntries(Object.entries(b.st || {}).filter(([k]) => ['prof', 'p1', 'p2', 'conn', 'pts', 'ax', 'd', 'L', 'n', 'grade', 'grip', 'hole'].includes(k))), m: mesh(b) })),
          conns: S.stConns.map(c => ({ id: c.id, type: c.type, parts: c.parts, q: c.q })) };
      }, c);
      const f = path.join(REPO, 'build', VIDEO ? 'c09_video' : 'c09', `case_${c.name}-web.json`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(out)); console.log(f, out.bodies.length, 'bodies');
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
