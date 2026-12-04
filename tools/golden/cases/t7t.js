// Tensioner (7) (Bracing, docs/steel/PARITY.md "T7t · Tensioner (7)"): new components ('t7t: 1', web/v70/t7t.js, app FamT7t): a gusset welded
// to the main part's face in the rod's plane, a forked plate (Part 1 with a circular end / Part 2 a simple plate) slotted into the rod end and
// welded, lapped on the gusset and bolted. Pick order as Tekla: the main part (column or beam), then the brace. Standard / odd profile /
// skewed cases (rule B gated); the help-page-only cases; the video case (VIDEO_1.txt).
'use strict';
const COL = { set: 'COLUMN', extra: { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 6000], rot: 'Top' } };   // rotation Top: the flange faces +x
const BEAM = (prof, p1, p2) => ({ set: 'BEAM', extra: { prof, p1, p2 } });
const BR = (prof, p1, p2) => ({ set: 'BRACING', extra: { prof, p1, p2 } });
module.exports = [
  { name: 't7t_std_d24', description: 'A D24 rod into the HEA300 column flange (x-z plane), Tensioner (7) with the defaults: gusset 12 welded to the flange, forked plate Part 1 12 x 80, 1 M20 70 from the flange, the rod 110 beyond the bolt and 80 on the plate.',
    members: [COL, BR('D24', [150, 0, 4000], [4000, 0, 500])], conns: [['T7t', [0, 1], {}]] },
  { name: 't7t_odd_d30_beam', description: 'A D30 rod up into the bottom flange of an IPE330 beam: Part 2 plate 15 x 100, 2 M24 at 70, gusset 15.',
    members: [BEAM('IPE330', [-500, 0, 5000], [5000, 0, 5000]), BR('D30', [500, 0, 4835], [3500, 0, 1000])],
    conns: [['T7t', [0, 1], { bolt: 24, fs7t: 'part2', ft7t: 15, fw7t: 100, gt7t: 15, nb7t: 2, pb7t: '70', fe7t: 45, ge7t: 55 }]] },
  { name: 't7t_skewed_d20', description: 'A D20 rod into the column flange skewed out of the column plane (1500 across), 1 M16.',
    members: [COL, BR('D20', [150, 0, 4000], [3500, 1500, 800])], conns: [['T7t', [0, 1], { bolt: 16, fw7t: 70 }]] },
  // help page only, not in the video
  { name: 't7t_help_part2_side2', helpOnly: true, description: 'Help page only, not in the video: the forked plate Part 2 (a simple plate, 45 end distance), 15 thick, the gusset on side 2.',
    members: [COL, BR('D24', [150, 0, 4000], [4000, 0, 500])], conns: [['T7t', [0, 1], { fs7t: 'part2', fe7t: 45, ft7t: 15, sd7t: -1 }]] },
  { name: 't7t_help_gusset_fork_dims', helpOnly: true, description: 'Help page only, not in the video: gusset 15 with 60 bolt edges, the first bolt 90 from the flange, the forked plate 100 wide, the rod 130 beyond the bolt and 100 on the plate, weld 8.',
    members: [COL, BR('D24', [150, 0, 4000], [4000, 0, 500])], conns: [['T7t', [0, 1], { gt7t: 15, ge7t: 60, bh7t: 90, fw7t: 100, fl7t: 130, lw7t: 100, a7t: 8 }]] },
  {
    name: 't7t_v1', videoFaithful: true,
    description: 'Video 1 (En0dtRVaPmE, Tritio Darma, "TUTORIAL TEKLA STRUCTURE - COMPONENT TENSIONER 7"): a rod brace into the purple column flange (HEA300 / D20 stand-ins; the sizes are not legible at 640 x 360); the gusset welded to the flange, the forked plate Part 1 on the rod lapped on it (4:37 - 6:17), two bolts along the rod at 7:57 - 8:47 (M16 at 50).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL, BR('D20', [150, 0, 4500], [3500, 0, 500])],
    conns: [['T7t', [0, 1], { bolt: 16, nb7t: 2, pb7t: '50', fw7t: 70 }]],
  },
];
