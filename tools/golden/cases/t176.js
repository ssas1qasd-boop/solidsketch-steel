// Parallel L profiles (176) (Splices, docs/steel/PARITY.md "T176 · Parallel L profiles (176)"): new components ('t176: 1', web/v70/t176.js,
// app FamT176): two angles fitted to an overlap and bolted through both legs (two bolt groups), no plates; the secondary angle sits moved up by
// the L thickness (nested in the main angle, as Tekla's help asks). Standard / odd profile / sloped cases (rule B gated); the help-page-only
// cases; the video case (VIDEO_1.txt).
'use strict';
// main angle a → m + 100, secondary m − 100 → b moved by the thickness (pOff / dOff: the heel to the main angle's inner corner)
const pair = (prof, a, m, b, xd, t, o = {}, ob = {}) => {
  const k = (p, s) => p.map((v, i) => v + s * xd[i]);
  return [{ set: 'BEAM', extra: Object.assign({ prof, p1: a, p2: k(m, 100) }, o) }, { set: 'BEAM', extra: Object.assign({ prof, p1: k(m, -100), p2: b, pOff: t, dOff: t }, o, ob) }];
};
const X = [1, 0, 0], S10 = [Math.cos(10 * Math.PI / 180), 0, Math.sin(10 * Math.PI / 180)];
module.exports = [
  { name: 't176_std_l100', description: 'Two L100*100*10 end to end (the secondary moved up by 10 into the main angle), Parallel L profiles (176) with the defaults: 1 M20 row 35 from each leg toe, 2 columns at 70 (edges 40 / 40), so a 150 overlap.',
    members: pair('L100*100*10', [0, 0, 3000], [3000, 0, 3000], [6000, 0, 3000], X, 10), conns: [['T176', [0, 1], {}]] },
  { name: 't176_odd_l150x100_unequal', description: 'Unequal angles L150*100*12 (the 150 leg up): upper bolts 2 rows at 60 (edge 30), 3 columns at 60, M16; the lower group as the upper apart from 1 row 40 from the toe.',
    members: pair('L150*100*12', [0, 0, 3000], [3000, 0, 3000], [6000, 0, 3000], X, 12),
    conns: [['T176', [0, 1], { bolt: 16, ue76: 30, un76: 2, usp76: '60', uhn76: 3, uhsp76: '60', le76: 40, ln76: 1 }]] },
  { name: 't176_sloped_l120_10deg', description: 'Two L120*120*12 rising 10 deg, the defaults with 3 columns at 60.',
    members: pair('L120*120*12', [0, 0, 3000], [2954, 0, 3521], [5909, 0, 4042], S10, 12), conns: [['T176', [0, 1], { uhn76: 3, uhsp76: '60' }]] },
  // help page only, not in the video
  { name: 't176_help_chamfers', helpOnly: true, description: 'Help page only, not in the video: Picture horizontal chamfer 30, vertical chamfer 20 at the leg toes of both part ends (L100*100*10, the defaults).',
    members: pair('L100*100*10', [0, 0, 3000], [3000, 0, 3000], [6000, 0, 3000], X, 10), conns: [['T176', [0, 1], { chh76: 30, chv76: 20 }]] },
  { name: 't176_help_delete_staggered', helpOnly: true, description: 'Help page only, not in the video: L150*150*15, upper bolts 2 rows at 50 x 3 columns at 60, staggered type 1 (one option for both groups, as in the Tekla bolt basic properties), the upper group also deletes bolt 3, the lower group the same grid (M16).',
    members: pair('L150*150*15', [0, 0, 3000], [3000, 0, 3000], [6000, 0, 3000], X, 15),
    conns: [['T176', [0, 1], { bolt: 16, ue76: 35, un76: 2, usp76: '50', uhn76: 3, uhsp76: '60', udel76: '3', st76: 1 }]] },
  { name: 't176_help_overlap_turned', helpOnly: true, description: 'Help page only, not in the video: the angles turned (rotation Front), overlap 250 entered (the columns from the secondary end, edge 50), the lower group edge 40 with 3 columns at 60 and edge 35.',
    members: pair('L120*120*12', [0, 0, 3000], [3000, 0, 3000], [6000, 0, 3000], X, 0, { rot: 'Front' }, { pOff: -12, dOff: 12 }),
    conns: [['T176', [0, 1], { ov76: 250, uh176: 50, le76: 40, lhn76: 3, lhsp76: '60', lh176: 35 }]] },
  {
    name: 't176_v1', videoFaithful: true,
    description: 'Video 1 (Yi8AR6gH-3A, Gani sk, "Tekla Structures Tutorial 54 | How to Create Parallel L profiles Connection", inch): two angles end to end, the second moved up by the thickness (4:00, the end view: L200*200*16 stand-in, the size is not legible); Bolts 1/2" (M12), tolerance 1/16", upper group 2 rows at 3" (edge 2"), 2 columns at 3" (edges 2" / 2"), so a 7" overlap (7:00); the lower group edge 1 15/16" (10:00).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: pair('L200*200*16', [0, 0, 3000], [3000, 0, 3000], [6000, 0, 3000], X, 16),
    conns: [['T176', [0, 1], { bolt: 12, tol: 1.6, ue76: 50.8, un76: 2, usp76: '76.2', uh176: 50.8, uh276: 50.8, uhn76: 2, uhsp76: '76.2', le76: 49.2 }]],
  },
];
