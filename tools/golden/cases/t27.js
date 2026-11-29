// Bolted cap plate (27) (Group 1, docs/steel/PARITY.md "T27 · Bolted cap plate (27)"): v69's cap plate with stiffeners on one beam replaced by
// Tekla's 27 (web/v70/t27.js, app FamT27): one base plate on the column top under two beams meeting end to end, a bolt grid through the plate
// and the beams' bottom flanges (bolts with no flange over them deleted). Standard / odd profile / offsets / main part a beam cases with the
// defaults (rule B gated); the video case from tests/steel/videos/T27/VIDEO_1.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const COLTOP = 7000;
// the beams hang below their axis (depth Behind): their bottoms on the base plate's top (column top + the plate thickness)
const beam = (prof, h, side, tp, L) => member('BEAM', { prof, p1: [0, 0, COLTOP + tp + h], p2: [side * L, 0, COLTOP + tp + h] });
const COL = (prof, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, COLTOP] }, o || {}));
module.exports = [
  { name: 't27_std_hea300_ipe300', description: 'HEA300 column, two IPE300 beams meeting end to end on its top, Bolted cap plate (27) with the defaults: base plate 20 over the column, bolts 2 across x 4 along (those under the beam joint deleted).',
    members: [COL('HEA300'), beam('IPE300', 300, 1, 20, 6000), beam('IPE300', 300, -1, 20, 6000)], conns: [['T27', [0, 1, 2], {}]] },
  { name: 't27_odd_heb240_ipe360', description: 'HEB240 column, two IPE360 beams, base plate 25, 10 beyond the column edges, bolts 2 x 6 at 60.',
    members: [COL('HEB240'), beam('IPE360', 360, 1, 25, 6000), beam('IPE360', 360, -1, 25, 6000)], conns: [['T27', [0, 1, 2], { bpt: 25, o4: 10, nh: 6, sh: '60' }]] },
  { name: 't27_mainbeam_hea300_ipe300', description: 'Picks as the video: a beam first (main part), then the column and the other beam; the same joint as the standard case.',
    members: [COL('HEA300'), beam('IPE300', 300, 1, 20, 6000), beam('IPE300', 300, -1, 20, 6000)], conns: [['T27', [1, 0, 2], {}]] },
  { name: 't27_size_hea240_ipe270', description: 'HEA240 column, two IPE270 beams, base plate 15 x 200 x 400 (given size), bolts 2 across at 70, 4 along at 70 150 70.',
    members: [COL('HEA240'), beam('IPE270', 270, 1, 15, 6000), beam('IPE270', 270, -1, 15, 6000)], conns: [['T27', [0, 1, 2], { bpt: 15, bpb: 200, bph: 400, sv: '70', sh: '70 150 70' }]] },
  {
    name: 't27_v1',
    description: 'Video 1 (sgBzqi2n2Yg, Gani sk, Tutorial 47, inch): two beams meeting end to end over a column (picks right beam, column, left beam; profiles not readable: HEA300 / IPE400 stand in, NOT from the video; IPE400 so that the 4" gauge clears the 1" edge tolerance, as the video\'s wide-flange beams); Parts base plate 1/2" x 8" x 1\'-5" (12.7 x 203.2 x 431.8); Bolts 3/4" (M20), tolerance 1/16", across 2 at 4" (101.6), along 4 at 3" 6" 3" (76.2 152.4 76.2), both Middle, edge tolerance for deleting 1" (frames 04:50 / 06:00, Apify HD).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '04:00', where: 'status bar (frame sgBzqi2n2Yg_0-04-00.jpg)', text: 'Pick main part' }],
      expect: [],
      symbol: 'green (06:10, frame sgBzqi2n2Yg_0-06-10.jpg)',
      noWarning: 'No warning readable in the frames',
    },
    members: [COL('HEA300'), beam('IPE400', 400, 1, 12.7, 6000), beam('IPE400', 400, -1, 12.7, 6000)],
    conns: [['T27', [1, 0, 2], { bpt: 12.7, bpb: 203.2, bph: 431.8, bolt: 20, tol: 1.5875, nv: 2, sv: '101.6', nh: 4, sh: '76.2 152.4 76.2', etol: 25.4 }]],
  },
];
