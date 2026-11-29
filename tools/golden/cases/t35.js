// Shear Pl Simple (35) (Group 1, docs/steel/PARITY.md "T35 · Shear Pl Simple (35)"): v69's generic ST tab with Tekla's 35 on a skewed
// secondary (web/v70/t35.js + the v70 FAM.ST chain): the tab reaches back to the main part's web and ends on its face, the secondary is cut
// parallel to the web at the gap, the bolt group's distance from the main part (Bolts tab) measured along the secondary. Standard / odd
// profile / skewed 30 deg / skewed 45 deg with the bolt distance, and the two video cases (tests/steel/videos/T35/VIDEO_*.txt).
'use strict';
const member = (set, extra) => ({ set, extra });
const deg = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
const skew = (prof, a, L) => { const [c, s] = deg(a); return member('BEAM', { prof, p1: [0, 0, 4000], p2: [L * c, L * s, 4000] }); };
module.exports = [
  { name: 't35_std_hea300_ipe360', description: 'HEA300 column, IPE360 beam into its web, Shear Pl Simple (35) with the defaults (square: as v69).',
    members: [member('COLUMN', { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7500] }), member('BEAM', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 7000] })], conns: [['T35', [0, 1], {}]] },
  { name: 't35_odd_ipe500_hea260', description: 'IPE500 main beam, HEA260 secondary (wide flanges) into its web, 2 rows, plate 12.',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 4000], p2: [0, 3000, 4000] }), member('BEAM', { prof: 'HEA260', p1: [0, 0, 4000], p2: [6000, 0, 4000] })], conns: [['T35', [0, 1], { rows: 2, t: 12 }]] },
  { name: 't35_skew30_ipe500_ipe300', description: 'IPE500 main beam, IPE300 secondary skewed 30 deg in plan: the tab ends on the web face, the secondary cut parallel to the web at the gap 15.',
    members: [member('BEAM', { prof: 'IPE500', p1: [-3000, 0, 4000], p2: [3000, 0, 4000] }), skew('IPE300', 60, 6000)], conns: [['T35', [0, 1], {}]] },
  { name: 't35_skew45_ipe500_ipe400_bx', description: 'IPE500 main beam, IPE400 secondary skewed 45 deg, the bolt group 100 from the main part along the secondary, 3 rows at 75.',
    members: [member('BEAM', { prof: 'IPE500', p1: [-3000, 0, 4000], p2: [3000, 0, 4000] }), skew('IPE400', 45, 6000)], conns: [['T35', [0, 1], { bx: 100, rows: 3, pitch: 75 }]] },
  {
    name: 't35_v2',
    description: 'Video 2 (0sJWxzgqeiA, Keyack Technology Solutions, "Skewed Shear Tab", Tekla 2023, inch): a secondary skewed 45 deg in plan into a girder web (plan view 02:50 / 05:30), tops flush, the secondary coped at the top (04:00); profiles never named (IPE600 girder / IPE450 secondary stand in (deep enough for the 4 rows), NOT from the video); Shear Pl Simple (35) "Skewed" preset: Bolts (04:00) bolt size and standard Default (M20 for 3/4"), tolerance 1/16" (1.5875), Top, 4 rows (3D 04:00 / 05:30) at 3" (76.2), one column, the bolt group 4" (101.6) from the main part along the secondary (05:30: 4" = 2 13/16" x 2 13/16"); slotted holes (not built as slots).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '04:00', where: 'status bar (frame sd_0sJWxzgqeiA_4-00.png)', text: '' }],
      expect: [],
      symbol: 'green (04:00 / 05:30, frames)',
      noWarning: 'No warning in the frames',
    },
    members: [member('BEAM', { prof: 'IPE600', p1: [-3000, 0, 4000], p2: [3000, 0, 4000] }), skew('IPE450', 45, 6000)],
    conns: [['T35', [0, 1], { bolt: 20, tol: 1.5875, refV: 'Top', rows: 4, pitch: 76.2, cols: 1, bx: 101.6 }]],
  },
  {
    name: 't35_v1',
    description: 'Video 1 (4fnkuZZYnjs, Tritio Darma, Tekla 2021 Educational, mm): a beam into a column flange (profiles never named: HEA300 column / IPE300 beam stand in, NOT from the video); Shear Pl Simple (35): Parts (02:00) Shear Plate t 10 (b / h blank), Btm Web Ext 10 x 100 (NOT built); Bolts (03:30) bolt size 12, 1 bolt row (the 3D shows one bolt), the rest blank (defaults).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '03:30', where: 'status bar (frame sd_4fnkuZZYnjs_3-30.png)', text: '...is too small' }],
      expect: [],
      symbol: 'green (03:30, frame)',
      noWarning: 'Tekla shows a "... is too small" message line (a GUID, not readable in full)',
    },
    members: [member('COLUMN', { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7500], rot: 'Top' }), member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [6000, 0, 7000] })],
    conns: [['T35', [0, 1], { t: 10, bolt: 12, rows: 1 }]],
  },
];
