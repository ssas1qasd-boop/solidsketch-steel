// Corner bolted gusset (57) (Bracing, docs/steel/PARITY.md "T57 · Corner bolted gusset (57)"): new components ('t57: 1', web/v70/t57.js, app
// FamT57): one gusset in the corner of two parts, welded, the brace cut clear of both and lapped on it, bolted through both. Pick order as
// Tekla: the main part, the brace, the secondary part that forms the corner. Standard / odd profile / skewed cases (rule B gated); the
// help-page-only cases; the video case (VIDEO_1.txt).
'use strict';
const COL = (x, ex) => ({ set: 'COLUMN', extra: Object.assign({ prof: 'HEA300', p1: [x, 0, 0], p2: [x, 0, 6000], rot: 'Top' }, ex || {}) });   // rotation Top: the flange faces +x
const BEAM = (prof, p1, p2) => ({ set: 'BEAM', extra: { prof, p1, p2 } });
const BR = (prof, p1, p2) => ({ set: 'BRACING', extra: { prof, p1, p2 } });
module.exports = [
  { name: 't57_std_l80', description: 'An L80*80*8 brace into the corner of an HEA300 column flange and the IPE300 beam on it (x-z plane), Corner bolted gusset (57) with the defaults: gusset 12, M20 1 x 2 at 70 (edge 40), the brace 10 clear of both parts, the gusset 10 beyond the brace, welded to the beam.',
    members: [COL(0), BEAM('IPE300', [150, 0, 5850], [6000, 0, 5850]), BR('L80*80*8', [150, 0, 5700], [4000, 0, 1500])], conns: [['T57', [0, 2, 1], {}]] },
  { name: 't57_odd_upn120_base', description: 'A UPN120 brace into the corner of the column foot and an HEB200 floor beam (the web back on the gusset): 2 across at 60, 2 along at 80, M16, gusset 10, welded to both parts.',
    members: [COL(0), BEAM('HEB200', [-1000, 0, -100], [3500, 0, -100]), BR('UPN120', [150, 0, 0], [3000, 0, 2500])],
    conns: [['T57', [0, 2, 1], { bolt: 16, bn57: 2, bsp57: '60', ln57: 2, lsp57: '80', gt57: 10, gw57: 'both' }]] },
  { name: 't57_skewed_rafter', description: 'An L90*90*9 brace into the corner of the column and a sloped IPE330 rafter (600 rise over 5850), 3 bolts along at 65, M20.',
    members: [COL(0), BEAM('IPE330', [150, 0, 5600], [6000, 0, 6200]), BR('L90*90*9', [150, 0, 5400], [3500, 0, 1500])], conns: [['T57', [0, 2, 1], { ln57: 3, lsp57: '65' }]] },
  // help page only, not in the video
  { name: 't57_help_weld_main_gap', helpOnly: true, description: 'Help page only, not in the video: the gusset welded to the main part, 15 clear of the secondary part (Picture 5), the brace 30 / 40 clear of the parts (Picture 4 / 2).',
    members: [COL(0), BEAM('IPE300', [150, 0, 5850], [6000, 0, 5850]), BR('L80*80*8', [150, 0, 5700], [4000, 0, 1500])], conns: [['T57', [0, 2, 1], { gw57: 'main', gc57: 15, bd57: 30, bd257: 40 }]] },
  { name: 't57_help_staggered', helpOnly: true, description: 'Help page only, not in the video: an L120*120*12 brace, 2 across at 50 x 3 along at 70, staggered type 1.',
    members: [COL(0), BEAM('IPE300', [150, 0, 5850], [6000, 0, 5850]), BR('L120*120*12', [150, 0, 5700], [4000, 0, 1500])], conns: [['T57', [0, 2, 1], { bn57: 2, bsp57: '50', ln57: 3, st57: 1 }]] },
  { name: 't57_help_position_gusset', helpOnly: true, description: 'Help page only, not in the video: 1 bolt across at Top (edge 30, offset -5), the gusset 15 thick, 20 beyond the brace and 30 beyond along the faces, 10 clear of the main part (Picture 1), welded to both.',
    members: [COL(0), BEAM('IPE300', [150, 0, 5850], [6000, 0, 5850]), BR('L100*100*10', [150, 0, 5700], [4000, 0, 1500])],
    conns: [['T57', [0, 2, 1], { bp57: 'top', be57: 30, bo57: -5, gt57: 15, ge57: 20, gf57: 30, ga57: 10, bd57: 25, gw57: 'secondary' }]] },
  {
    name: 't57_v1', videoFaithful: true,
    description: 'Video 1 (r9Gx0rVV23Q, "Tekla Angle Bracing - Corner Bolted Gusset connection", 0:59): an angle brace into the corner of the purple column and its base (the base plate as an HEB200 floor beam stand-in; the sizes are not legible at 640 x 338); Picture tab (0:20): 10.00 for the brace distances and the gusset edge; 2 bolts along the leg (0:52); the gusset welded to the base.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL(0), BEAM('HEB200', [-1000, 0, -100], [3500, 0, -100]), BR('L80*80*8', [150, 0, 0], [5000, 0, 2500])],
    conns: [['T57', [0, 2, 1], { bolt: 20, bd57: 10, bd257: 10, ge57: 10, bn57: 1, ln57: 2 }]],
  },
];
