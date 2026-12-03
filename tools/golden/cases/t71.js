// U.S. Base plate connection (71) (Group 2, docs/steel/PARITY.md "T71 · U.S. Base plate connection (71)"): Tekla's column-on-beam joint
// (web/v70/t71.js, app FamT71): the base plate on the beam's top flange under the column, bolted through the flange, beam web stiffeners
// under the column flanges, column stiffeners 3 / 6 on request. Standard / odd profile / column turned / skewed beam cases with the
// defaults (rule B gated); the video cases from tests/steel/videos/T71/VIDEO_*.txt (inch values converted to mm).
'use strict';
const member = (set, extra) => ({ set, extra });
const TOP = 4000;   // the beam's top (BEAM: depth Behind, so its axis points are its top)
const BEAM = (prof, deg) => { const a = (deg || 0) * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); return member('BEAM', { prof, p1: [-3000 * s, -3000 * c, TOP], p2: [3000 * s, 3000 * c, TOP] }); };
const BEAMX = prof => member('BEAM', { prof, p1: [-3000, 0, TOP], p2: [3000, 0, TOP] });
const COL = prof => member('COLUMN', { prof, p1: [0, 0, TOP], p2: [0, 0, TOP + 3500] });
const W16X40 = 'BI406.4-7.75-177.8-12.83', W16X50 = 'BI413-9.65-179.6-16', W8X18 = 'BI206.8-5.84-133.4-8.38';
module.exports = [
  { name: 't71_std_ipe400_hea200', description: 'IPE400 beam, HEA200 column standing on it (its depth along the beam), U.S. Base plate (71) with the defaults: plate 25, column + 2 x 75 long, the beam flange wide, 2 x 2 bolts, beam stiffeners 10 under the column flanges.',
    members: [BEAM('IPE400'), COL('HEA200')], conns: [['T71', [0, 1], {}]] },
  { name: 't71_odd_hea300_heb160', description: 'HEA300 beam, HEB160 column, plate 20 x 360 x 300, 3 x 2 bolts M16, column stiffeners 3 and 6 (8 thick, 120 high).',
    members: [BEAM('HEA300'), COL('HEB160')], conns: [['T71', [0, 1], { t: 20, bp: 360, hp: 300, rows: 3, bolt: 16, spos: '3 6', tcs: 8, hcs: 120 }]] },
  { name: 't71_turned_ipe400_hea200', description: 'IPE400 beam along x, HEA200 column with its depth across the beam: plate column flange width + 2 x 75 long, beam stiffeners at the column centre line +- half its width.',
    members: [BEAMX('IPE400'), COL('HEA200')], conns: [['T71', [0, 1], {}]] },
  { name: 't71_skew_ipe400_hea200_20deg', description: 'IPE400 beam turned 20 deg in plan, HEA200 column square to the grid: the plate and the stiffeners follow the beam.',
    members: [BEAM('IPE400', 20), COL('HEA200')], conns: [['T71', [0, 1], {}]] },
  {
    name: 't71_v1',
    description: 'Video 1 (419IdVvVBvw, "Tekla Column Stands on Beam US BasePlate Connection (71)", 1:01, inch): W8X18 column standing on a W16X40 beam (built-up BI206.8-5.84-133.4-8.38 / BI406.4-7.75-177.8-12.83); Parts: plate t 3/8" (9.525; 1 1/2" before 0:45), b 1\'-1 3/4" (349.25) along the beam, h 7" (177.8) across; 4 bolts at the plate corners (values not shown: the defaults), a beam stiffener under the column (Bright Data 720p frames 0:12-0:58).',
    videoFaithful: true,
    videoStatus: { tekla: [{ t: '00:58', where: 'frame bd_419IdVvVBvw_0-58.png', text: '' }], expect: [], symbol: 'green (0:12, 0:20)', noWarning: 'No warning in the frames' },
    members: [BEAM(W16X40), COL(W8X18)], conns: [['T71', [0, 1], { t: 9.525, bp: 349.25, hp: 177.8 }]],
  },
  {
    name: 't71_v2',
    description: 'Video 2 (SbHbYS1mvSA, Gani sk, "How to Create U S Base Plate Connection 71", 8:01, inch): W16X50 column standing on a W16X40 beam (BI413-9.65-179.6-16 / BI406.4-7.75-177.8-12.83); Parts: plate 1/2" (12.7), b 1\'-10" (558.8), h 8" (203.2); Bolts: 5/8" (M16), tolerance 1/16", 2 across at 4" (101.6), 4 along at 6" 7" 6" (152.4 177.8 152.4); Beam Stiff t 1/2", b 3 1/4" (82.55), h 1\'-3" (381), chamfer 1/2"; Stiffeners 3 6, t 1/4", b 2 3/4" (69.85), h 4" (101.6), chamfer 1" (Gemini read + Bright Data 720p frames 2:58-7:18).',
    videoFaithful: true,
    videoStatus: { tekla: [{ t: '07:18', where: 'frame bd_SbHbYS1mvSA_7-18.png', text: '' }], expect: [], symbol: 'green (7:18)', noWarning: 'No warning in the frames' },
    members: [BEAM(W16X40), COL(W16X50)],
    conns: [['T71', [0, 1], { t: 12.7, bp: 558.8, hp: 203.2, bolt: 16, tol: 1.5875, cols: 2, gauge: 101.6, rows: 4, pitch: '152.4 177.8 152.4',
      bst: 12.7, bsb: 82.55, bsh: 381, bsc: 12.7, spos: '3 6', tcs: 6.35, bcs: 69.85, hcs: 101.6, ccs: 25.4 }]],
  },
];
