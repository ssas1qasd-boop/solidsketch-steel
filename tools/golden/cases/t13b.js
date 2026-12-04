// Tensioner brace (13) (Bracing, docs/steel/PARITY.md "T13b · Tensioner brace (13)"): new components ('t13b: 1', web/v70/t13b.js, app
// GenRun): one or two crosses of rods between two main parts, the first rod Forwards and the second Backwards of the plane through the main
// part axes (clear gap = distance between windbracings), Tensioner (7) at each rod end.
// Pick order as Tekla: the first main part, the second main part. GEN cases (gen: [key, [member indexes], q]; q = the dialog's values):
// standard / odd profile / skewed (rule B gated), the help-page-only cases.
'use strict';
const COL = (x, y, h, prof) => ({ set: 'COLUMN', extra: { prof: prof || 'HEA300', p1: [x, y, 0], p2: [x, y, h], rot: 'Top' } });   // rotation Top: the flange faces +x
const G = q => ['T13b', [0, 1], Object.assign({ t13b: 1 }, q)];
module.exports = [
  { name: 't13b_std_d20', description: 'Two HEA300 columns 6000 apart, 6000 high: one cross of D20 rods with the defaults: levels 300 from the column ends, the first rod Forwards and the second Backwards with a 10 clear gap, Tensioner (7) at every rod end.',
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], gen: G({}) },
  { name: 't13b_odd_heb240_d24', description: 'Two HEB240 columns 5000 apart, 5000 high: D24 rods, 12 clear gap, levels 400 / 350.',
    members: [COL(0, 0, 5000, 'HEB240'), COL(5000, 0, 5000, 'HEB240')], conns: [], gen: G({ prof: 'D24', dw13b: 12, l113b: 400, l413b: 350 }) },
  { name: 't13b_skewed_cols', description: 'Two HEA300 columns of different heights, the second 1500 off the line (6000 / 7500 high): levels measured along each column.',
    members: [COL(0, 0, 6000), COL(5500, 1500, 7500)], conns: [], gen: G({}) },
  // help page only, not in the video
  { name: 't13b_help_two_crosses', helpOnly: true, description: 'Help page only, not in the video: two crosses between columns 9000 high, level 2 at 4500 and level 3 at 4700 from the column feet.',
    members: [COL(0, 0, 9000), COL(6000, 0, 9000)], conns: [], gen: G({ nc13b: 2, l213b: 4500, l313b: 4700 }) },
  { name: 't13b_help_split_both', helpOnly: true, description: 'Help page only, not in the video: both diagonals split at the crossing (four rods), the translation reversed (first Backwards).',
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], gen: G({ sp13b: 'both', tr13b: 'bf' }) },
  { name: 't13b_help_no_joints_offset', helpOnly: true, description: 'Help page only, not in the video: Creation of joints No (the rods only), bracing offset 60, the first diagonal split.',
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], gen: G({ jn13b: 0, of13b: 60, sp13b: 'first' }) },
];
