// Bolted gusset (11) (Bracing, docs/steel/PARITY.md "T11 · Bolted gusset (11)"): new components ('t11: 1', web/v70/t11.js, app FamT11):
// the gusset welded to the main part's face in the plane of the brace, each brace cut back clear of the main part and lapped on the gusset
// with its flat back, bolted through both (Brace bolts: across x along, staggering, delete). Standard / odd profile / skewed cases (rule B
// gated); the help-page-only cases; the video case (VIDEO_1.txt).
'use strict';
const COL = { set: 'COLUMN', extra: { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7000], rot: 'Top' } };   // rotation Top: the flange faces +x
const BEAM = { set: 'BEAM', extra: { prof: 'IPE400', p1: [0, 0, 6000], p2: [8000, 0, 6000] } };
const BR = (prof, p1, p2) => ({ set: 'BRACING', extra: { prof, p1, p2 } });
module.exports = [
  { name: 't11_std_l100', description: 'An L100*100*10 brace onto an HEA300 column flange (x-z plane, 37 deg), Bolted gusset (11) with the defaults: gusset 12, M20 2 across at 50 (Middle) x 3 along at 100, edges 45, the brace 20 clear of the flange.',
    members: [COL, BR('L100*100*10', [150, 0, 3000], [4150, 0, 6000])], conns: [['T11', [0, 1], {}]] },
  { name: 't11_odd_upn160_beam', description: 'A UPN160 brace from below onto an IPE400 beam (the web back on the gusset): 2 across at 70, 2 along at 80, M16, gusset 10.',
    members: [BEAM, BR('UPN160', [4000, 0, 5600], [1000, 0, 2600])], conns: [['T11', [0, 1], { bolt: 16, bsp11: '70', ln11: 2, lsp11: '80', gt11: 10 }]] },
  { name: 't11_skewed_l80', description: 'An L80*80*8 plan brace skewed in plan (3000 x 2500, level), its horizontal leg on the level gusset on the column flange, 1 bolt across (Middle) x 3 along at 70, M16, edge 35.',
    members: [COL, BR('L80*80*8', [150, 0, 3000], [3150, 2500, 3000])], conns: [['T11', [0, 1], { bolt: 16, bn11: 1, lsp11: '70', le11: 35 }]] },
  // help page only, not in the video
  { name: 't11_help_two_braces', helpOnly: true, description: 'Help page only, not in the video: two L100*100*10 braces (up and down) on one gusset on the column flange; Brace bolts 2: 1 across x 4 along at 80.',
    members: [COL, BR('L100*100*10', [150, 0, 3300], [4150, 0, 6300]), BR('L100*100*10', [150, 0, 2700], [4150, 0, 0])],
    conns: [['T11', [0, 1, 2], { bn211: 1, ln211: 4, lsp211: '80' }]] },
  { name: 't11_help_staggered_delete', helpOnly: true, description: 'Help page only, not in the video: L120*120*12, 2 across at 60 x 4 along at 80, staggered type 1, bolt 1 deleted as well.',
    members: [COL, BR('L120*120*12', [150, 0, 3000], [4150, 0, 6000])], conns: [['T11', [0, 1], { bsp11: '60', ln11: 4, lsp11: '80', st11: 1, del11: '1' }]] },
  { name: 't11_help_position_gusset', helpOnly: true, description: 'Help page only, not in the video: 1 bolt across at Top (edge 35, offset -5), the brace 40 clear, the gusset 15 thick, edge 30 beyond the brace and 25 beyond on the column face.',
    members: [COL, BR('L100*100*10', [150, 0, 3000], [4150, 0, 6000])], conns: [['T11', [0, 1], { bn11: 1, bp11: 'top', be11: 35, bo11: -5, bd11: 40, gt11: 15, ge11: 30, gf11: 25 }]] },
  {
    name: 't11_v1', videoFaithful: true,
    description: 'Video 1 (ypfHxv6esaE, GEAR Channel, "Use to Bolted gusset -11 in Tekla Structures"): a channel brace (UPN160 stand-in, the size is not legible) onto the orange column flange (HEA300 stand-in), the gusset welded to the flange; Brace bolts 1 (3:00, 4:30): M20, 7990, tolerance 2.00, Middle 0.00, 2 across at 50, 3 along at 100, edges 45 / 45 (the sixth bolt, row 2 at the brace end, is behind the component symbol at 4:30).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL, BR('UPN160', [150, 0, 3000], [4150, 0, 5800])],
    conns: [['T11', [0, 1], { bolt: 20, tol: 2, bp11: 'middle', bo11: 0, bn11: 2, bsp11: '50', ln11: 3, lsp11: '100', le11: 45, be11: 45 }]],
  },
];
