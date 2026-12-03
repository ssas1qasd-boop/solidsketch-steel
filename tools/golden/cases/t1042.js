// v70 C01 / C16 · Base plate 1042 / 1004 as Tekla (docs/steel/PARITY.md "C01 / C16"): anchor rods as parts (hooked rod, washer, nut),
// grout under the plate with slopes, cast plate under the grout. R12's frame, gable and stair-post bases, then other sizes and a skewed column.
'use strict';
const W8X18 = 'BI206.8-5.84-133.4-8.38';
const member = (set, extra) => ({ set, extra });
const col = (prof, p, top, rot, rAng) => member('COLUMN', { prof, p1: p, p2: [p[0], p[1], top], rot, rAng: rAng || 0, plane: 'Middle', depth: 'Middle' });
const R12 = { t: 20, ext: 20, anchors: 4, bolt: 20, anch: 528, awith: 'rods', aL: 600, aup: 50, ahr: 40, ahw: 120, ahdir: 'x', anut: 1, awash: 1, gt: 30, gm: 30, gslope: 'slope', cast: 4, castd: 30, gorder: 'tekla' };
module.exports = [
  { name: 't1042_r12_c2020', description: 'R12 C2020: BI320-8-150-10 frame column, plate 20 x 360 x 200, 4 ROD20 L600 (a 40, b 120) hooked along the column depth, washer + nut PD40*10, grout PL30 with slopes, cast plate PL4 under it.',
    members: [col('BI320-8-150-10', [52838, 16785, 230], 7547.745, 'Below')], conns: [['T1042', [0], Object.assign({}, R12, { side: 25, gx: 100, gy: 100 })]] },
  { name: 't1042_r12_egc2001', description: 'R12 EGC2001: BI220-6-200-10 gable column (rot Front), plate 20 x 240 x 260, gauges 80 / 100.',
    members: [col('BI220-6-200-10', [49290.5, 27890, 230], 8043.935, 'Front')], conns: [['T1042', [0], Object.assign({}, R12, { side: 20, gx: 80, gy: 100 })]] },
  { name: 't1004_r12_str9001', description: 'R12 STR9001: BI162-6-150-6 stair landing post on base plate 1004, plate 16 x 200 x 170, 4 ROD16 L250 (a 32, b 68), no nut / washer, grout PL30 with slopes, no cast plate.',
    members: [col('BI162-6-150-6', [598, 12235.01, 30], 2080, 'Back')], conns: [['T1004', [0], { t: 16, ext: 19, side: 10, anchors: 4, bolt: 16, gx: 70, gy: 100, anch: 192, awith: 'rods', aL: 250, aup: 50, ahr: 32, ahw: 68, ahdir: 'x', anut: 0, awash: 0, gt: 30, gm: 30, gslope: 'slope', gorder: 'tekla' }]] },
  { name: 't1042_hea300_defaults_y_2nuts', description: 'HEA300 column, rods with Tekla defaults (L 500, a 2d, b L/5), hooks along Y, two nuts, grout box without slopes, cast plate 60 below the base plate (Tekla 6 default).',
    members: [col('HEA300', [0, 0, 0], 4000, 'Top')], conns: [['T1042', [0], { t: 25, ext: 75, side: 50, anchors: 4, bolt: 24, awith: 'rods', ahdir: 'y', anut: 2, awash: 1, gt: 40, gm: 40, cast: 6, castd: 60, gorder: 'tekla' }]] },
  { name: 't1042_ipe360_skew30_inward_6', description: 'IPE360 column turned 30 deg, 6 ROD20, hooks inward along X, M20 L400 (b 80), grout with slopes, no cast plate.',
    members: [col('IPE360', [1000, 2000, 0], 5000, 'Top', 30)], conns: [['T1042', [0], { t: 20, ext: 60, side: 40, anchors: 6, bolt: 20, awith: 'rods', aL: 400, ahdir: '-x', anut: 1, awash: 1, gt: 30, gm: 25, gslope: 'slope', gorder: 'tekla' }]] },
  // v70 T1042 two-video test (docs/steel/PARITY.md "T1042"): Tekla's Bolts tab grid (lengthwise x widthwise counts at spacing lists, the
  // plate = the grid + 2 x edge), rods deleted by number; the video cases from tests/steel/videos/T1042/VIDEO_*.txt.
  { name: 't1042_grid_hea300_2x3_rods', description: 'HEA300 column, Bolt grid 2 lengthwise at 400 x 3 widthwise at 150, edges 60 / 50, ROD20 anchor rods (Tekla defaults), plate 25.',
    members: [col('HEA300', [0, 0, 0], 4000, 'Top')], conns: [['T1042', [0], { t: 25, bolt: 20, awith: 'rods', bnx: 2, bpx: 400, bny: 3, bpy: 150, bex: 60, bey: 50, gorder: 'tekla' }]] },
  { name: 't1042_grid_heb240_4x2_bolts', description: 'HEB240 column, v69 anchor bolts (not rods) on a 4 x 2 grid at 100 120 100 / 160, edges 50, cast plate 6 (no grout: the Tekla-order grout is not drilled for bolts, see HANDOFF).',
    members: [col('HEB240', [0, 0, 0], 4000, 'Top')], conns: [['T1042', [0], { t: 20, bolt: 20, bnx: 4, bpx: '100 120 100', bny: 2, bpy: 160, cast: 6, gorder: 'tekla' }]] },
  { name: 't1042_grid_ipe360_skew30_3x3_del5', description: 'IPE360 column turned 30 deg, 3 x 3 rods at 200 / 120 with rod 5 (the centre, inside the column) deleted, hooks inward along X.',
    members: [col('IPE360', [1000, 2000, 0], 5000, 'Top', 30)], conns: [['T1042', [0], { t: 20, bolt: 20, awith: 'rods', bnx: 3, bpx: 200, bny: 3, bpy: 120, bdel: '5', ahdir: '-x', gorder: 'tekla' }]] },
  { name: 't1042_v1', videoFaithful: true,
    description: 'Video 1 (sOIIUmpj7Mo, Gani sk, "how to create standard column base plate 1042 in Tekla", inch): W16X40 column (built-up BI406.4-7.75-177.8-12.83); Parts plate 1/2" (12.7); Anchor rods ROD1 (1" -> 24 here), 1" heavy hex nut, 1" washer, grout 0; Bolts tolerance 5/16" (7.9375), lengthwise edge 5" (127), 3 at 5" (127), widthwise edges 2" (50.8), 2 at 5" (Bright Data 720p frame 5:39; Gemini pass 1).',
    videoStatus: { tekla: [{ t: '06:12', where: 'frame bd_sOIIUmpj7Mo_6-12.png', text: '' }], expect: [], symbol: 'green (2:37, 7:01)', noWarning: 'No warning in the frames' },
    members: [col('BI406.4-7.75-177.8-12.83', [0, 0, 0], 4000, 'Top')],
    conns: [['T1042', [0], { t: 12.7, bolt: 24, tol: 7.9375, awith: 'rods', anut: 1, awash: 1, bnx: 3, bpx: 127, bex: 127, bny: 2, bpy: 127, bey: 50.8, gorder: 'tekla' }]] },
  { name: 't1042_v2', videoFaithful: true,
    description: 'Video 2 (mF6ESX_rJ-A, BIM360.CONSTRUCCIONES, "Base Plate Connection (1042)", mm, Spanish UI, US bolts A325N 5/8"): W8X18 column (built-up BI206.8-5.84-133.4-8.38: the plan view at 9:58 / 11:49 shows a 207 x 133 I, not the HEB300 Gemini read at 0:28); Partes plate t 25 (6:01); Anclajes rod ANCLAJE_M12 (11:49): 4 rods M12 at the corners; Tornillos (READ in the 1080p frame at 9:58): 15.88 A325N, tolerance 4, 2 at 250 along the column depth x 2 at 160 across, edge fields blank; plate measured on the 9:58 plan against the read spacings: about 320 x 220 (edges 35 / 30).',
    videoStatus: { tekla: [{ t: '09:58', where: 'frame bd_mF6ESX_rJ-A_9-58.png (1080p), Tornillos: 2 | 250.00, 2 | 160.00', text: '' }, { t: '11:49', where: 'frame bd_mF6ESX_rJ-A_11-49.png', text: '' }], expect: [], symbol: 'green (8:25, 10:12, 11:49)', noWarning: 'No warning in the frames' },
    members: [col(W8X18, [0, 0, 0], 4000, 'Top')],
    conns: [['T1042', [0], { t: 25, bolt: 12, tol: 4, awith: 'rods', anut: 1, awash: 1, bnx: 2, bpx: 250, bex: 35, bny: 2, bpy: 160, bey: 30, gorder: 'tekla' }]] },
];
