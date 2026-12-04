// Tensioner brace and compression bar (13) (Bracing, docs/steel/PARITY.md "T13c · Tensioner brace and compression bar (13)"): new components
// ('t13c: 1', web/v70/t13b.js, app GenRun): Tensioner brace (13) plus a compression bar at the top level of each cross, between the main parts.
// GEN cases (gen: [key, [member indexes], q]): standard / odd profile / skewed (rule B gated), the help / dialog-only cases, the video case.
'use strict';
const COL = (x, y, h, prof) => ({ set: 'COLUMN', extra: { prof: prof || 'HEA300', p1: [x, y, 0], p2: [x, y, h], rot: 'Top' } });
const G = q => ['T13c', [0, 1], Object.assign({ t13c: 1 }, q)];
module.exports = [
  { name: 't13c_std_l70', description: 'Two HEA300 columns 6000 apart, 6000 high: one cross with the defaults (L70*70*7, levels 200, Bolted gusset (11)) and the compression bar (L70*70*7) at the top level.',
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], gen: G({}) },
  { name: 't13c_odd_heb240_d24', description: 'Two HEB240 columns 5000 apart: D24 diagonals, a D30 compression bar 300 above the top level, levels 400 / 500.',
    members: [COL(0, 0, 5000, 'HEB240'), COL(5000, 0, 5000, 'HEB240')], conns: [], gen: G({ prof: 'D24', cp13b: 'D30', cz13b: 300, l113b: 400, l413b: 500 }) },
  { name: 't13c_skewed_cols', description: 'Two HEA300 columns of different heights, the second 1500 off the line: D20 diagonals and bar (a sloped bar between the top levels).',
    members: [COL(0, 0, 6000), COL(5500, 1500, 7500)], conns: [], gen: G({ prof: 'D20' }) },
  // help page only (modtool_13_help, tests/steel/videos/T13c/help_13_2025.txt), not in the video
  { name: 't13c_help_two_crosses', helpOnly: true, description: 'Help page only, not in the video: two crosses of D20 (levels 2 / 3 at 4300 / 4700), a compression bar at the top of each.',
    members: [COL(0, 0, 9000), COL(6000, 0, 9000)], conns: [], gen: G({ prof: 'D20', nc13b: 2, l213b: 4300, l313b: 4700 }) },
  { name: 't13c_help_three_bars', helpOnly: true, description: 'Help page only, not in the video: two crosses of D20 (levels 2 / 3 at 4300 / 4700) and three compression bars (Create bars: also at the bottom of the lowest cross).',
    members: [COL(0, 0, 9000), COL(6000, 0, 9000)], conns: [], gen: G({ prof: 'D20', nc13b: 2, l213b: 4300, l313b: 4700, cb13c: 'all' }) },
  {
    name: 't13c_v1', videoFaithful: true,
    description: 'Video 1 (NQmfdzY8RMU, Tritio Darma, "Tekla Structures 2021 - Component Tensioner Brace and Compresion Bar (13)"; read by Gemini without frames): the final model, one cross of D50 round bars with a D50 compression bar at the top level, levels 300, gussets welded to the columns, 2 bolts on each end (Tensioner (7), 2 bolts); HEA300 stand-ins 6000 apart, 6000 high.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], gen: G({ prof: 'D50', nb13b: 2, l113b: 300, l413b: 300 }),
  },
];
