// U.S. Base plate (1047) (Group 2, docs/steel/PARITY.md "T1047 · U.S. Base plate (1047)"): Tekla's Bolts tab grid, anchor rods as parts
// (hooked rod, heavy hex nut and washer on the plate, levelling nut and washer under it), grout with slopes under the plate
// (web/v70/t1047.js on the v70 1042 / 1004 path, app FamBP.bp70). Standard / odd profile / column turned in plan cases (rule B gated);
// the video cases from tests/steel/videos/T1047/VIDEO_*.txt (inch values converted to mm).
'use strict';
const W10X39 = 'BI252-8-202.8-13.5';
const member = (set, extra) => ({ set, extra });
const col = (prof, rAng) => member('COLUMN', { prof, p1: [0, 0, 0], p2: [0, 0, 4000], rot: 'Top', rAng: rAng || 0, plane: 'Middle', depth: 'Middle' });
module.exports = [
  { name: 't1047_std_hea200_defaults', description: 'HEA200 column, U.S. Base plate (1047) with the v70 defaults: plate 20, 2 x 2 ROD20 at 304.8 (12"), edges 50.8, hooked rods L 539.75 (b 76.2), nut + washer on the plate, levelling nut + washer under it, grout 38.1 with slopes.',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20 }]] },
  { name: 't1047_odd_heb240_3x2_nolev', description: 'HEB240 column, 3 lengthwise at 170 x 2 widthwise at 330 (rods outside the flange tips), M24 rods L 600 hooked along Y, two nuts on the plate, no levelling nut, grout 30 without slopes.',
    members: [col('HEB240')], conns: [['T1047', [0], { t: 30, bolt: 24, bnx: 3, bpx: 170, bny: 2, bpy: 330, bex: 60, bey: 55, aL: 600, ahw: 100, ahdir: 'y', anut: 2, alev: 0, gt: 30, gslope: '' }]] },
  { name: 't1047_turned_ipe400_3x3_del5', description: 'IPE400 column turned 30 deg in plan, 3 x 3 rods M20 at 280 / 150 with rod 5 (the centre, inside the column) deleted, hooks inward along X, levelling nuts.',
    members: [col('IPE400', 30)], conns: [['T1047', [0], { t: 25, bolt: 20, bnx: 3, bpx: 280, bny: 3, bpy: 150, bdel: '5', ahdir: '-x' }]] },
  {
    name: 't1047_v1', videoFaithful: true,
    description: 'Video 1 (hFtiwdb3eVs, Detailio, "How to Model A Base Plate with #1047 U.S. Base Plate Component", inch): W10X39 column (built-up BI252-8-202.8-13.5); Parts plate 1" (25.4) x 1\'-4" x 1\'-4" (406.4), A36 (3:47); Bolts tolerance 9/16" (14.2875), edges 2" (50.8) each side, 2 x 2 (5:58: the plate = 12" grid + 2 x 2"); Anchor rods ROD3/4 (19.05; M20 here) F1554-GR36, 3/4 heavy hex nut, 3/4 USS washer, levelling nut and washer under the plate, grout 1 1/2" (38.1) Above with slope, rod 1\'-9 1/4" (539.75), 2" (50.8) above the plate, hook b 3" (76.2) (12:15) (Bright Data 720p frames 3:47 5:58 8:43 12:15).',
    videoStatus: { tekla: [{ t: '12:15', where: 'frame bd_hFtiwdb3eVs_12-15.png', text: '' }], expect: [], symbol: 'green (2:04, 2:11, 13:00)', noWarning: 'No warning in the frames (status bar: polygon depth / material name information only)' },
    members: [col(W10X39)],
    conns: [['T1047', [0], { t: 25.4, bolt: 20, tol: 14.2875, bnx: 2, bpx: 304.8, bny: 2, bpy: 304.8, bex: 50.8, bey: 50.8, aL: 539.75, aup: 50.8, ahw: 76.2, anut: 1, awash: 1, alev: 1, gt: 38.1, gslope: 'slope' }]],
  },
];
