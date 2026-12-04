// Hollow brace wraparound gusset (59) (Bracing, docs/steel/PARITY.md "T59 · Hollow brace wraparound gusset (59)"): new components ('t59: 1',
// web/v70/t59.js, app FamT59): a gusset in the corner of two parts held to each by a pair of bolted clip angles, the hollow brace slotted on
// it and welded. Pick order as Tekla: the main part, the brace, the secondary part that forms the corner. Standard / odd profile / skewed
// cases (rule B gated); the help-page-only cases; the video case (VIDEO_1.txt).
'use strict';
const COL = { set: 'COLUMN', extra: { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 6000], rot: 'Top' } };   // rotation Top: the flange faces +x
const BEAM = (prof, p1, p2) => ({ set: 'BEAM', extra: { prof, p1, p2 } });
const BR = (prof, p1, p2) => ({ set: 'BRACING', extra: { prof, p1, p2 } });
module.exports = [
  { name: 't59_std_shs100', description: 'An SHS100x100x5 brace into the corner of an HEA300 column flange and the IPE360 beam on it (x-z plane), Hollow brace wraparound gusset (59) with the defaults: gusset 10, 10 clear of both parts, L100*100*10 clip angle pairs with 2 M20 at 64 (edges 38, gauges 55), the brace 10 clear of both parts, slotted 150 and welded 5.',
    members: [COL, BEAM('IPE360', [150, 0, 5850], [6000, 0, 5850]), BR('SHS100x100x5', [150, 0, 5400], [4000, 0, 1500])], conns: [['T59', [0, 2, 1], {}]] },
  { name: 't59_odd_chs89_base', description: 'A CHS88.9x4 brace into the corner of the column foot and an HEB240 floor beam: L80*80*8 angles, M16, 3 bolts at 50 on the column, gusset 12.',
    members: [COL, BEAM('HEB240', [-1000, 0, -120], [3500, 0, -120]), BR('CHS88.9x4', [150, 0, 0], [3000, 0, 2500])],
    conns: [['T59', [0, 2, 1], { bolt: 16, ap59: 'L80*80*8', ag59: 45, af59: 45, an59: 3, as59: '50', ae59: 30, gt59: 12 }]] },
  { name: 't59_skewed_rafter', description: 'An RHS120x80x5 brace into the corner of the column and a sloped IPE360 rafter (600 rise over 5850).',
    members: [COL, BEAM('IPE360', [150, 0, 5600], [6000, 0, 6200]), BR('RHS120x80x5', [150, 0, 5300], [3500, 0, 1500])], conns: [['T59', [0, 2, 1], {}]] },
  // help page only, not in the video
  { name: 't59_help_gaps_slot', helpOnly: true, description: 'Help page only, not in the video: the gusset 20 clear of the main part and 15 of the secondary part, the brace 30 / 40 clear, slot 200, weld 6, gusset edge 25 beyond the brace.',
    members: [COL, BEAM('IPE360', [150, 0, 5850], [6000, 0, 5850]), BR('SHS100x100x5', [150, 0, 5400], [4000, 0, 1500])],
    conns: [['T59', [0, 2, 1], { ga59: 20, gc59: 15, bd59: 30, bd259: 40, ls59: 200, aw59: 6, ge59: 25 }]] },
  { name: 't59_help_conn2_bolts', helpOnly: true, description: 'Help page only, not in the video: Gusset conn 1 with 3 bolts at 70, Gusset conn 2 with 2 at 90, edge 35, gauges 60 / 50.',
    members: [COL, BEAM('IPE360', [150, 0, 5850], [6000, 0, 5850]), BR('SHS100x100x5', [150, 0, 5400], [4000, 0, 1500])],
    conns: [['T59', [0, 2, 1], { an59: 3, as59: '70', an259: 2, as259: '90', ae59: 35, ag59: 60, af59: 50 }]] },
  {
    name: 't59_v1', videoFaithful: true,
    description: 'Video 1 (k3SkZuodwIg, Gani sk, "Tekla Structures Tutorial 104 | Bracing Connection in Tekla"; imperial): an HSS brace into the corner of the purple column and the green beam (SHS100x100x5 / HEA300 / IPE360 stand-ins); L4X4X3/8 clip angles (L100*100*10), 1/2" bolts (M12), 2 at 2 1/2" (64) with 1 1/2" (38) edges in each pair (9:36), the brace slot welded 3/16" (5).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL, BEAM('IPE360', [150, 0, 5850], [6000, 0, 5850]), BR('SHS100x100x5', [150, 0, 5400], [4000, 0, 1500])],
    conns: [['T59', [0, 2, 1], { bolt: 12, ap59: 'L100*100*10', an59: 2, as59: '64', ae59: 38, aw59: 5 }]],
  },
];
