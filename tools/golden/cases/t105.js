// Portal bracing (105) (Bracing, docs/steel/PARITY.md "T105 · Portal bracing (105)"): new components ('t105: 1', web/v70/t105.js, app
// FamT105): the gusset welded to the main part's face, tees on the hollow brace ends (flange across the end, web in the gusset plane) bolted
// to it. Standard / odd profile / skewed cases (rule B gated); the help-page-only cases; the video case (VIDEO_1.txt).
'use strict';
const COL = { set: 'COLUMN', extra: { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7000], rot: 'Top' } };   // rotation Top: the flange faces +x
const BEAM = { set: 'BEAM', extra: { prof: 'IPE400', p1: [0, 0, 6000], p2: [8000, 0, 6000] } };
const BR = (prof, p1, p2) => ({ set: 'BRACING', extra: { prof, p1, p2 } });
module.exports = [
  { name: 't105_std_chs114', description: 'A CHS114.3x5 brace onto an HEA300 column flange (x-z plane, 37 deg), Portal bracing (105) with the defaults: gusset 10, tee web / flange 10, M20 2 across at 60 x 2 along at 100, edges 40.',
    members: [COL, BR('CHS114.3x5', [150, 0, 3000], [4150, 0, 6000])], conns: [['T105', [0, 1], {}]] },
  { name: 't105_odd_rhs150_beam', description: 'An RHS150x100x6 brace from below onto an IPE400 beam: 3 along at 80, M16, gusset 12, the tee on the right of the gusset.',
    members: [BEAM, BR('RHS150x100x6', [4000, 0, 5600], [1000, 0, 2600])], conns: [['T105', [0, 1], { bolt: 16, ln105: 3, lsp105: '80', gt105: 12, tp105: 'right' }]] },
  { name: 't105_skewed_shs100', description: 'An SHS100x100x5 plan brace skewed in plan (3000 x 2500, level), 1 bolt across x 3 along at 70, M16, edge 35.',
    members: [COL, BR('SHS100x100x5', [150, 0, 3000], [3150, 2500, 3000])], conns: [['T105', [0, 1], { bolt: 16, bn105: 1, ln105: 3, lsp105: '70', le105: 35, be105: 35 }]] },
  // help page only, not in the video
  { name: 't105_help_two_braces', helpOnly: true, description: 'Help page only, not in the video: two CHS88.9x4 braces (up and down) on one gusset on the column flange (the braces in one plane); Bolts 2: 1 across x 3 along at 70.',
    members: [COL, BR('CHS88.9x4', [150, 0, 3300], [4150, 0, 6300]), BR('CHS88.9x4', [150, 0, 2700], [4150, 0, 0])],
    conns: [['T105', [0, 1, 2], { bn2105: 1, ln2105: 3, lsp2105: '70' }]] },
  { name: 't105_help_tee_dims', helpOnly: true, description: 'Help page only, not in the video: tee length 260 and depth 180 entered, tee web 12 / flange 15 extending 20, gusset 25 short of the tee flange, the tee 40 clear of the column.',
    members: [COL, BR('CHS139.7x5', [150, 0, 3000], [4150, 0, 6000])], conns: [['T105', [0, 1], { tl105: 260, td105: 180, tw105: 12, tf105: 15, fo105: 20, gp105: 25, bd105: 40 }]] },
  { name: 't105_help_staggered', helpOnly: true, description: 'Help page only, not in the video: 3 across at 50 x 3 along at 70, staggered type 2 (CHS168.3x6.3).',
    members: [COL, BR('CHS168.3x6.3', [150, 0, 3000], [4150, 0, 6000])], conns: [['T105', [0, 1], { bn105: 3, bsp105: '50', ln105: 3, lsp105: '70', st105: 2 }]] },
  {
    name: 't105_v1', videoFaithful: true,
    description: 'Video 1 (_WuIr0fDUX4, GEAR Channel, "Use to Portal bracing-105 in Tekla Structures"): a CHS brace (CHS139.7x5 stand-in, the size is not legible) onto the purple column flange (HEA300 stand-in), the tee on the brace end bolted to the gusset; Bolts 1 (2:30, 4:00): M20, tolerance 2.00, across 2 at 60 (edges 40 / 40), along 2 at 100 (edge 40).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL, BR('CHS139.7x5', [150, 0, 3000], [4150, 0, 5800])],
    conns: [['T105', [0, 1], { bolt: 20, tol: 2, bn105: 2, bsp105: '60', be105: 40, ln105: 2, lsp105: '100', le105: 40 }]],
  },
];
