// Wraparound gusset cross (60) (Bracing, docs/steel/PARITY.md "T60w · Wraparound gusset cross (60)"): new components ('t60w: 1',
// web/v70/t60w.js, app FamT60w): a gusset in the corner of two parts held to each by bolted clip angles (upper and lower, or one side), the
// open brace cut clear of the angles and lapped on the gusset, bolted through both. Pick order as Tekla: the main part, the brace, the
// secondary part that forms the corner. Standard / odd profile / skewed cases (rule B gated); the help-page-only cases; the video case
// (VIDEO_1.txt).
'use strict';
const COL = { set: 'COLUMN', extra: { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 6000], rot: 'Top' } };   // rotation Top: the flange faces +x
const BEAM = (prof, p1, p2, ex) => ({ set: 'BEAM', extra: Object.assign({ prof, p1, p2 }, ex || {}) });
const BR = (prof, p1, p2) => ({ set: 'BRACING', extra: { prof, p1, p2 } });
// the video's plan bracing: an IPE400 main beam along y, an IPE220 secondary beam (the channel's stand-in: v69's stFaceToward takes a channel's web as centred) along x framing into its web, the brace in the plan between them
// the brace set off the work plane by the gusset's position on its back, so the gusset lies on the parts' web planes (as Tekla's work point)
const PLAN = br => [BEAM('IPE400', [0, -3000, 0], [0, 3000, 0]), br, BEAM('IPE220', [100, 0, -100], [6000, 0, -100])];
module.exports = [
  { name: 't60w_std_l100', description: 'An L100*100*10 brace into the corner of an HEA300 column flange and the IPE360 beam on it (x-z plane), Wraparound gusset cross (60) with the defaults: gusset 12, 10 clear of both parts, upper and lower L100*100*10 clip angles with 2 M20 at 64 (edges 38, gauges 55), the brace 10 clear of the angles, 2 x 2 brace bolts (60 across, 70 along, edge 40).',
    members: [COL, BEAM('IPE360', [150, 0, 5850], [6000, 0, 5850]), BR('L100*100*10', [150, 56, 5400], [4000, 56, 1500])], conns: [['T60w', [0, 2, 1], { bn60w: 1 }]] },
  { name: 't60w_odd_upn160_base', description: 'A UPN160 brace (the web back on the gusset) into the corner of the column foot and an HEB240 floor beam: L80*80*8 angles, M16, 3 bolts at 50 on the column, 2 x 2 brace bolts at 60 / 80, gusset 10.',
    members: [COL, BEAM('HEB240', [-1000, 0, -120], [3500, 0, -120]), BR('UPN160', [150, 37.5, 0], [3000, 37.5, 2500])],
    conns: [['T60w', [0, 2, 1], { bolt: 16, ap60w: 'L80*80*8', ag60w: 45, af60w: 45, an60w: 3, as60w: '50', ae60w: 30, gt60w: 10, bsp60w: '60', lsp60w: '80' }]] },
  { name: 't60w_skewed_rafter', description: 'An L120*120*12 brace into the corner of the column and a sloped IPE360 rafter (600 rise over 5850), 1 x 3 brace bolts at 70.',
    members: [COL, BEAM('IPE360', [150, 0, 5600], [6000, 0, 6200]), BR('L120*120*12', [150, 66, 5300], [3500, 66, 1500])], conns: [['T60w', [0, 2, 1], { bn60w: 1, ln60w: 3 }]] },
  // help page only, not in the video
  { name: 't60w_help_upper_only_gaps', helpOnly: true, description: 'Help page only, not in the video: the upper clip angles only (the side away from the brace), the gusset 20 clear of the main part and 15 of the secondary part, the brace 30 / 40 clear, gusset edge 25 beyond the brace.',
    members: [COL, BEAM('IPE360', [150, 0, 5850], [6000, 0, 5850]), BR('L100*100*10', [150, 56, 5400], [4000, 56, 1500])],
    conns: [['T60w', [0, 2, 1], { cs60w: 'upper', ga60w: 20, gc60w: 15, bd60w: 30, bd260w: 40, ge60w: 25, bn60w: 1 }]] },
  { name: 't60w_help_lower_conn2', helpOnly: true, description: 'Help page only, not in the video: the lower clip angles only (the brace side), Gusset conn 1 with 3 bolts at 70, Gusset conn 2 with 2 at 90, edge 35, gauges 60 / 50.',
    members: [COL, BEAM('IPE360', [150, 0, 5850], [6000, 0, 5850]), BR('L100*100*10', [150, 56, 5400], [4000, 56, 1500])],
    conns: [['T60w', [0, 2, 1], { cs60w: 'lower', an60w: 3, as60w: '70', an260w: 2, as260w: '90', ae60w: 35, ag60w: 60, af60w: 50, bn60w: 1 }]] },
  {
    name: 't60w_v1', videoFaithful: true,
    description: 'Video 1 (R_RklR-f7EY, "Tekla Bracing - Wraparound Gusset Cross Connection (60)", 0:59; imperial): a plan bracing, the WT6X15 brace (L150*150*15 stand-in: no tee sections in the catalog) into the corner of the red W beam (IPE400) and the green C8X11.5 channel (IPE220, 203 deep: the v69 face finder takes a channel web as centred); the gusset PL1/2 (12), upper and lower L3X3X3/8 clip angles (L80*80*8) on both parts (0:32), 4 bolts in the brace, 2 across x 2 along (0:20).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: PLAN(BR('L150*150*15', [300, 300, -129], [4000, 4500, -129])),
    conns: [['T60w', [0, 1, 2], { bolt: 20, gt60w: 12, ap60w: 'L80*80*8', ag60w: 45, af60w: 45, ae60w: 30, bn60w: 2, bsp60w: '70', ln60w: 2, lsp60w: '70' }]],
  },
];
