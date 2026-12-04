// Vertical bracing (S56) (Bracing, docs/steel/PARITY.md "TS56 · Vertical bracing (S56)"): new components ('ts56: 1', web/v70/ts56.js, app
// GenRun): X or single-diagonal bracing in the bay between two parts, the corners from the picked points, the diagonals beside each other, the
// offset from the frame plane, Tube gusset (20) / Bolted gusset (11) at every end. GEN cases (gen: [key, [member indexes], q], pts = the taps):
// standard / odd profile / skewed (rule B gated), the dialog-only cases, the video case (VIDEO_1.txt).
'use strict';
const COL = (x, y, h, prof) => ({ set: 'COLUMN', extra: { prof: prof || 'HEA300', p1: [x, y, 0], p2: [x, y, h], rot: 'Top' } });
const BEAM = (z, prof) => ({ set: 'BEAM', extra: { prof: prof || 'HEA300', p1: [0, 0, z], p2: [6000, 0, z], rot: 'Front' } });
const G = q => ['TS56', [0, 1], Object.assign({ ts56: 1 }, q)];
module.exports = [
  { name: 'ts56_std_pl80', description: 'Two HEA300 columns 6000 apart, 6000 high, no picked points: X bracing of PL80*10 (the v69 profile), corners 300 from the column ends, the diagonals beside each other with a 10 clear gap, Bolted gusset (11) at every end.',
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], gen: G({}) },
  { name: 'ts56_odd_heb240_d24', description: 'Two HEB240 columns 5000 apart: D24 diagonals, offset 40 from the frame plane, Tube gusset (20) at every end.',
    members: [COL(0, 0, 5000, 'HEB240'), COL(5000, 0, 5000, 'HEB240')], conns: [], gen: G({ prof: 'D24', of56: 40 }) },
  { name: 'ts56_skewed_cols', description: 'Two HEA300 columns of different heights, the second 1000 off the line: L70*70*7 diagonals, corners 400 from the first column\'s ends.',
    members: [COL(0, 0, 6000), COL(6000, 1000, 7500)], conns: [], gen: G({ prof: 'L70*70*7', in56: 400 }) },
  // help page not reachable: dialog-only options, not in the video
  { name: 'ts56_help_single_points', helpOnly: true, description: 'Dialog only, not in the video: a single L70*70*7 diagonal between two columns from the picked points (the first column at 800, the second at 5200).',
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], pts: [[0, 0, 800], [6000, 0, 5200]], gen: G({ prof: 'L70*70*7', ty56: 'single' }) },
  { name: 'ts56_help_bf_gap', helpOnly: true, description: 'Dialog only, not in the video: X of D20 from the picked points, the translation reversed, a 20 clear gap.',
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], pts: [[0, 0, 500], [6000, 0, 5000]], gen: G({ prof: 'D20', tr56: 'bf', dw56: 20 }) },
  {
    name: 'ts56_v1', videoFaithful: true,
    description: 'Video 1 (aO1bhghbPRg, Lucián Lesňák, "Tekla structures - wind bracing easy"; read by Gemini without frames): X bracing of ROD50 (D50), offset 40 from the frame plane, Tube gusset (20) at every end; HEA300 column stand-ins 6000 apart, 6000 high, corners 300 from the column ends.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL(0, 0, 6000), COL(6000, 0, 6000)], conns: [], gen: G({ prof: 'D50', of56: 40 }),
  },
];
