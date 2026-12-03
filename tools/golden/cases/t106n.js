// Apex haunch (106) (Group 3, docs/steel/PARITY.md "T106 · Apex haunch (106)"): new components ('t106: 1', web/v70/t106.js, app FamT106)
// on C03's Tekla apex: the plate from 90 above the rafter top to 20 under the haunch, the haunch horizontal from the apex / plumb at the plate,
// cut from a haunch profile or from plates, bolt rows from the plate top (first row + count at spacing). Standard / odd profile / sloped
// cases (rule B gated); the dialog-only cases; the video case from tests/steel/videos/T106/VIDEO_1.txt. The R12 cases stay in t106.js.
'use strict';
const RAF = (prof, p1, p2, o) => ({ set: 'RAFTER', extra: Object.assign({ prof, p1, p2, rot: 'Top', plane: 'Middle', depth: 'Middle' }, o || {}) });
// two rafters from the eaves (x = 0 and x = 2 * half) to the apex at x = half
const PAIR = (prof, half, zE, zA) => [RAF(prof, [0, 0, zE], [half, 0, zA]), RAF(prof, [2 * half, 0, zE], [half, 0, zA])];
module.exports = [
  { name: 't106_std_ipe360_10pct', description: 'IPE360 rafters rising 1:10 over 8 m to the apex, Apex haunch (106) with the v70 defaults: end plates 20 from 90 above the rafter top to 20 under the haunch, haunch 900 horizontal / 250 plumb (web 8, flange 10), 4 rows M20 from 70 under the plate top at 100, gauge 100.',
    members: PAIR('IPE360', 8000, 6000, 6800), conns: [['T106', [0, 1], {}]] },
  { name: 't106_odd_hea300_plates', description: 'HEA300 rafters (5 deg), haunch plates web 10 / flange 15 x 260, haunch 1200 / 300, M24, 5 rows at 95 from 130, gauge 160.',
    members: PAIR('HEA300', 6000, 5000, 5524.9), conns: [['T106', [0, 1], { bolt: 24, hw: 10, hf: 15, hb: 260, len: 1200, depth: 300, du: 130, nr: 5, sp: '95', gauge: 160 }]] },
  { name: 't106_sloped_ipe400_15deg', description: 'Steep IPE400 rafters (15 deg, 1608 over 6 m), haunch 1500 / 300, rows 70 + 4 at 90.',
    members: PAIR('IPE400', 6000, 6000, 7607.7), conns: [['T106', [0, 1], { len: 1500, depth: 300, nr: 5, sp: '90' }]] },
  // dialog only, not in the video
  { name: 't106_help_haunch_square', helpOnly: true, description: 'Dialog only, not in the video: Haunch dimensions v69 (length along the rafter, depth square to it), IPE360 1:10.',
    members: PAIR('IPE360', 8000, 6000, 6800), conns: [['T106', [0, 1], { hrule: '' }]] },
  { name: 't106_help_stiffeners', helpOnly: true, description: 'Dialog only, not in the video: end plate stiffeners above the rafter (10 x 60, chamfer 30), plate top 120.',
    members: PAIR('IPE360', 8000, 6000, 6800), conns: [['T106', [0, 1], { top: 120, du: 60, nr: 4, ast: 1, asl: 60, ach: 30, att: 10 }]] },
  { name: 't106_help_rows_list', helpOnly: true, description: 'Dialog only, not in the video: plate height 700 typed in, rows as a list 50 120 320 420 520 (as R12\'s apex), gauge 120.',
    members: PAIR('IPE360', 8000, 6000, 6800), conns: [['T106', [0, 1], { ph: 700, rowsAt: '50 120 320 420 520', gauge: 120 }]] },
  {
    name: 't106_v1', videoFaithful: true,
    description: 'Video 1 (DowBas-ihFs, Mohamed Magdi, "Apex haunch 106 in Tekla Structures", Tekla 2026, mm): a portal on grids A-B-C, the rafters from the eaves +5000 to the apex +6500 on grid B (4:30); Parts End Plate 20, Haunch Profile IPE300 (3:00); Bolts M20, 6914, tolerance 2, Site, first row 70 under the plate top, 5 rows at 100 (6:30). Rafter profile, plate top and bay not legible: IPE450 rafters over 10 m here (the 5 rows from 70 clear both flanges), the plate top 90 above the rafter (the default).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: PAIR('IPE450', 10000, 5000, 6500),
    conns: [['T106', [0, 1], { bolt: 20, tol: 2, tp: 20, hprof: 'IPE300', du: 70, nr: 5, sp: '100' }]],
  },
  {
    name: 't106_v2', videoFaithful: true,
    description: 'Video 2 (73cfMsdikeY, Mohamed Hamada, Tekla, mm): the apex of a portal under purlins; Picture haunch length 2000 / 2000, the other boxes blank (2:00); Parts End Plate 20 x 250, haunch web / flange / profile blank (4:00); Bolts M16, 8.8XOX, Site, first row 50 under the plate top, 4 rows at 220, 2 across at 150 (7:30). Rafter profile and slope not legible: IPE500 rafters rising 1:10 over 10 m here.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: PAIR('IPE500', 10000, 6000, 7000),
    conns: [['T106', [0, 1], { bolt: 16, grade: '8.8', tp: 20, pw: 250, len: 2000, du: 50, nr: 4, sp: '220', gauge: 150 }]],
  },
];
