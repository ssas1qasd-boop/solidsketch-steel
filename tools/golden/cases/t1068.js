// Tapered column base plate (1068) (Group 2, docs/steel/PARITY.md "T1068 · Tapered column base plate (1068)"): the plate under the tapered
// column's bottom section (web/v70/t1068.js on the v70 1042 / 1004 path, app FamBP.gen68): Tekla's Bolts tab grid, anchor rods as parts,
// grout, web stiffeners. Standard / odd profile / column turned in plan cases (rule B gated); the video cases from tests/steel/videos/T1068/VIDEO_*.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
// a tapered column: p1 at the bottom (depth h1), p2 at the top (h2); 'Behind' keeps the top flange (eh side) straight, the other one sloped
const col = (prof, rAng, depth) => member('COLUMN', { prof, p1: [0, 0, 0], p2: [0, 0, 6000], rot: 'Top', rAng: rAng || 0, plane: 'Middle', depth: depth || 'Behind' });
module.exports = [
  { name: 't1068_std_phi400_defaults', description: 'Tapered column PHI400-800-8-200-12 (one flange straight, \'Behind\'), Tapered column base plate (1068) with the v70 defaults: plate 20, 2 x 2 ROD20 at 100 / 100 (the plate = the column + 10 each side), straight rods L 500, 50 above, nut + washer, grout 50 with slopes.',
    members: [col('PHI400-800-8-200-12')], conns: [['T1068', [0], { bolt: 20 }]] },
  { name: 't1068_odd_mid_unequal_3x2_stiff', description: 'Tapered column with unequal flanges PHI450-700-10-250-15-200-12 tapering both ways (\'Middle\'), 3 rods M24 along at 150 x 2 across at 160, edges 40 / 45, plate b 300, web stiffeners 10 thick 160 apart 150 high, grout 40 without slopes.',
    members: [col('PHI450-700-10-250-15-200-12', 0, 'Middle')], conns: [['T1068', [0], { t: 30, bolt: 24, bnx: 3, bpx: 150, bex: 40, bny: 2, bpy: 160, bey: 45, pb: 300, wst: 10, wsd: 160, wsh: 150, gt: 40, gslope: '' }]] },
  { name: 't1068_turned_phi500_25deg', description: 'Tapered column PHI500-900-8-220-14 turned 25 deg in plan, the sloped flange on the other side (\'Front\'), 2 x 2 rods M20 at 200 / 120, hooks along X outward.',
    members: [col('PHI500-900-8-220-14', 25, 'Front')], conns: [['T1068', [0], { t: 25, bolt: 20, bnx: 2, bpx: 200, bny: 2, bpy: 120, ahdir: 'x', ahw: 100 }]] },
  {
    name: 't1068_v1', videoFaithful: true,
    description: 'Video 1 (5snS7pxrrEM, Tekla Learning House, "Create Tapered Column with Base plate Connection & Anchor Bolt (connection:1068)", mm): a built-up tapered column (sizes not shown: PHI520-900-8-300-16 here, one flange straight, the plate = the grid + edges 540 long = the column + 10 each side); Parts end plate 40 x 325, web stiffeners 8 (1:50 2:03); Bolts M36 8.8, tolerance 3 (final; 8 at 2:39), slotted with no slot (round), 3 along at 140 with edges 130 / 130 (5:30), 2 across at 150 (5:30); Anchor rods ROD36, nut HEX46, washer, grout 40 Above with slope, 200 above the plate (4:36); Picture web stiffeners 140 high, 140 apart (5:46); rod length 1331 (4:36) (Bright Data 720p frames 2:03 4:36 5:30 5:46 7:30).',
    videoStatus: { tekla: [{ t: '07:30', where: 'frame bd_5snS7pxrrEM_7-30.png', text: '' }], expect: [], symbol: 'green (1:41, 3:06, 7:30)', noWarning: 'Status bar: "Information: polygon depth value put as zero" only (4:39)' },
    members: [col('PHI520-900-8-300-16')],
    conns: [['T1068', [0], { t: 40, bolt: 36, tol: 3, bnx: 3, bpx: 140, bex: 130, bny: 2, bpy: 150, pb: 325, aL: 1331, aup: 200, ahdir: 'none', anut: 1, awash: 1, gt: 40, gslope: 'slope', wst: 8, wsh: 140, wsd: 140 }]],
  },
  {
    name: 't1068_v2', videoFaithful: true,
    description: 'Video 2 (4FP8oDzLAKw, DW, "TAPERED COLUMN BASE PLATE", PEB, mm): a PEB tapered column (sizes not shown: PHI320-600-6-165-10 here: the 340 plate = the column + 10 each side, 3 / 6 at 3:22 / 3:33); Parts end plate 16 x 185, web / flange stiffeners t 0 (none) (4:17-4:41); Bolts M20 8.8, tolerance 6, slotted (no slot: round), 2 along at 100 with edges 120 / 120, 2 across at 100 with edges 42.5 / 42.5 (6:13-6:38); straight anchor rods (the default 500, 50 above), grout 50 Above with slope (the defaults: the Anchor rods tab is not opened).',
    videoStatus: { tekla: [{ t: '08:10', where: 'pass 2 07:30-08:40', text: '' }], expect: [], symbol: 'green (2:45, 5:28, 8:09, 8:13)', noWarning: 'Status bar: "Material name specified not found in the catalog." (5:28, 7:30) only' },
    members: [col('PHI320-600-6-165-10')],
    conns: [['T1068', [0], { t: 16, bolt: 20, tol: 6, bnx: 2, bpx: 100, bex: 120, bny: 2, bpy: 100, bey: 42.5, pb: 185, ahdir: 'none' }]],
  },
];
