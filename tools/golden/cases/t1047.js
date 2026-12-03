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
  { name: 't1047_stiff_heb300_3678', description: 'HEB300 column, stiffeners 3 6 7 8 (12 thick, 80 out, 150 high: 3 / 6 on the web line outside the flanges, 7 / 8 between the flanges each side of the web), 2 x 2 rods M24 at 450, edges 50.',
    members: [col('HEB300')], conns: [['T1047', [0], { t: 25, bolt: 24, bnx: 2, bpx: 450, bny: 2, bpy: 450, bex: 50, bey: 50, spos: '3 6 7 8', st3: 12, sb3: 80, sh3: 150 }]] },
  // help page only, not in the videos (detail_1047_help): one case per dialog option the two videos do not show
  { name: 't1047_help_stiff1245', helpOnly: true, description: 'Help page only, not in the videos: HEB300, stiffeners 1 2 4 5 with the Tekla defaults (t = the flange 19, out to the plate edge, h = 1.75 b), plate 2 x 2 at 450 / 450 (rods outside the stiffeners).',
    members: [col('HEB300')], conns: [['T1047', [0], { t: 25, bolt: 24, bnx: 2, bpx: 450, bny: 2, bpy: 450, bex: 50, bey: 50, spos: '1 2 4 5' }]] },
  { name: 't1047_help_stiff_chamfer_offset', helpOnly: true, description: 'Help page only, not in the videos: HEB300, stiffeners 1 2 3 4 5 6 7 8; 1 2 4 5 12 x 80 x 140 with a 20 x 30 top chamfer and a 15 weld gap; 3 6 7 8 12 x 80 x 150 with a 25 x 25 top chamfer and a 15 weld gap; stiffener 3 offset 40, 7 offset -40.',
    members: [col('HEB300')], conns: [['T1047', [0], { t: 25, bolt: 24, bnx: 2, bpx: 450, bny: 2, bpy: 450, bex: 50, bey: 50, spos: '1 2 3 4 5 6 7 8', st1: 12, sb1: 80, sh1: 140, c1w: 20, c1h: 30, c1k: 15, st3: 12, sb3: 80, sh3: 150, c3w: 25, c3h: 25, c3k: 15, so3: 40, so7: -40 }]] },
  { name: 't1047_help_shear_key', helpOnly: true, description: 'Help page only, not in the videos: HEA200, shear key HEA100 200 long under the plate, 10 below it, 20 off along X, turned 90 deg; grout 38.1 cut round it.',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20, kprof: 'HEA100', kL: 200, kdz: 10, kdx: 20, krot: 90 }]] },
  { name: 't1047_help_leveling_plate', helpOnly: true, description: 'Help page only, not in the videos: HEA200, leveling plate 10 x 120 x 100 with a 30 hole on the foundation at the grout bottom (grout 38.1, cut round it).',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20, lpt: 10, lpb: 120, lph: 100, lpd: 30 }]] },
  { name: 't1047_help_shims_holes', helpOnly: true, description: 'Help page only, not in the videos: HEA200, 2 shim plates 3 thick the size of the base plate with the rod holes (levelling nuts off: the shims take their place), grout 38.1 cut round them.',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20, alev: 0, shn: 2, sht: 3 }]] },
  { name: 't1047_help_shims_finger', helpOnly: true, description: 'Help page only, not in the videos: HEA200, 1 finger shim plate 5 x 300 x 300, horizontal slots from the nearest edge to each rod (levelling nuts off).',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20, alev: 0, shn: 1, sht: 5, shb: 300, shh: 300, shs: 'fingerh' }]] },
  { name: 't1047_help_slotted_holes', helpOnly: true, description: 'Help page only, not in the videos: HEA200, slotted rod holes in the base plate, 30 along X (2) and 0 along Y (1), rotated (the slots along Y).',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20, hty: 'slot', slx: 30, sly: 0, hrot: 1 }]] },
  { name: 't1047_help_oversized_holes', helpOnly: true, description: 'Help page only, not in the videos: HEA200, oversized rod holes in the base plate (+8).',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20, hty: 'over', hov: 8 }]] },
  { name: 't1047_help_chamfers_grout_hole', helpOnly: true, description: 'Help page only, not in the videos: HEA200, base plate corner chamfers 1 30, 2 30*20, 3 25, 4 40*15 and a 50 grout hole at X 0 / Y 60.',
    members: [col('HEA200')], conns: [['T1047', [0], { t: 20, bolt: 20, cc1: 30, cc2: '30*20', cc3: 25, cc4: '40*15', ghd: 50, ghx: 0, ghy: 60 }]] },
  {
    name: 't1047_v1', videoFaithful: true,
    description: 'Video 1 (hFtiwdb3eVs, Detailio, "How to Model A Base Plate with #1047 U.S. Base Plate Component", inch): W10X39 column (built-up BI252-8-202.8-13.5); Parts plate 1" (25.4) x 1\'-4" x 1\'-4" (406.4), A36 (3:47); Bolts tolerance 9/16" (14.2875), edges 2" (50.8) each side, 2 x 2 (5:58: the plate = 12" grid + 2 x 2"); Anchor rods ROD3/4 (19.05; M20 here) F1554-GR36, 3/4 heavy hex nut, 3/4 USS washer, levelling nut and washer under the plate, grout 1 1/2" (38.1) Above with slope, rod 1\'-9 1/4" (539.75), 2" (50.8) above the plate, hook b 3" (76.2) (12:15) (Bright Data 720p frames 3:47 5:58 8:43 12:15).',
    videoStatus: { tekla: [{ t: '12:15', where: 'frame bd_hFtiwdb3eVs_12-15.png', text: '' }], expect: [], symbol: 'green (2:04, 2:11, 13:00)', noWarning: 'No warning in the frames (status bar: polygon depth / material name information only)' },
    members: [col(W10X39)],
    conns: [['T1047', [0], { t: 25.4, bolt: 20, tol: 14.2875, bnx: 2, bpx: 304.8, bny: 2, bpy: 304.8, bex: 50.8, bey: 50.8, aL: 539.75, aup: 50.8, ahw: 76.2, anut: 1, awash: 1, alev: 1, gt: 38.1, gslope: 'slope' }]],
  },
  {
    name: 't1047_v2', videoFaithful: true,
    description: 'Video 2 (evPQnGWCmUc, Engr Maidul / teklabd, "U.S. Base Plate (1047) in Tekla Structures", mm): a W-shape column whose size is not shown (IPE300 here: 300 x 150 fits the 500 x 350 plate with the rods outside the flange tips); Parts plate 20 x 350 x 500, stiffeners 3,6,7,8 5 x 100 x 100 (6:05); Stiffeners positions 3 6 7 8 (5:05); Anchor rods D25 (M24 here), NUT_M25, nut 25, washer 3, rod 500, 80 above the plate, hook b 150 (hooks outward across the column, 9:16), grout blank (none) (7:55); Bolts 4 lengthwise at 120 x 2 widthwise at 220 (edges 70 / 65: the 500 x 350 plate), slotted holes (not built: rods get round holes) (9:16) (Bright Data 720p frames 5:05 6:05 7:55 9:16 9:20).',
    videoStatus: { tekla: [{ t: '09:20', where: 'frame bd_evPQnGWCmUc_9-20.png', text: '' }], expect: [], symbol: 'green (0:12, 2:17, 5:05, 7:16, 9:20)', noWarning: 'No warning in the frames' },
    members: [col('IPE300')],
    conns: [['T1047', [0], { t: 20, bolt: 24, nutL: 25, washT: 3, aL: 500, aup: 80, ahw: 150, ahdir: 'y', anut: 1, awash: 1, alev: 1, gt: 0, bnx: 4, bpx: 120, bex: 70, bny: 2, bpy: 220, bey: 65, spos: '3 6 7 8', st3: 5, sb3: 100, sh3: 100 }]],
  },
];
