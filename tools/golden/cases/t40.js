// Haunch (40) (Group 3, docs/steel/PARITY.md "T40 · Haunch (40)"): v69's eaves knee with CONN.knee's fixed defaults replaced by
// Tekla's 40 (web/v70/t40.js, app FamT40) for new components: the end plate on the column flange with its top / bottom extensions, the
// haunch cut from the haunch profile (L2 horizontal, H2 plumb), column stiffeners at the rafter top flange and the haunch flange, the
// diagonal and beam stiffeners, bolt groups from the plate ends, the column cut with a cap plate only where it ends at the joint.
// Standard / odd profile / sloped-skewed cases (rule B gated); the dialog-only cases (help page not reachable: options the videos leave
// at 0 / blank); the video cases from tests/steel/videos/T40/VIDEO_1.txt / VIDEO_2.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = (prof, top, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, top], rot: 'Top' }, o || {}));   // rot Top: the flanges face the rafter (X)
const RAF = (prof, p1, p2, o) => member('RAFTER', Object.assign({ prof, p1, p2 }, o || {}));
module.exports = [
  { name: 't40_std_hea300_ipe360', description: 'HEA300 column ending at the eaves (+6000), IPE360 rafter rising 500 over 10 m, Haunch (40) with the v70 defaults: end plate 20 (10 above the rafter, 15 under the haunch), the haunch cut from the rafter profile (L2 span / 20 = 1000, H2 = rafter h), cap plate 15, stiffeners 12 at the rafter top flange and the haunch flange, 2 + 2 bolt rows M20 at gauge 100.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T40', [0, 1], {}]] },
  { name: 't40_odd_heb300_ipe450_middle', description: 'HEB300 column running on above the joint (to +7500: no cut, no cap plate), IPE450 rafter on its depth Middle, haunch from IPE240 (L2 1200, H2 250), M16 bolts at gauge 90.',
    members: [COL('HEB300', 7500, { rot: 'Top' }), RAF('IPE450', [0, 0, 6000], [9000, 0, 6800], { depth: 'Middle' })], conns: [['T40', [0, 1], { bolt: 16, hprof: 'IPE240', hL2: 1200, hH2: 250, bg: 90 }]] },
  { name: 't40_sloped_hea300_ipe360_15deg', description: 'A steep rafter (15 deg, rising 2143 over 8 m), haunch L2 1500 / H2 300: the end plate top follows the rafter top at the plate face, the beam stiffener square to the rafter (Beam stiffener 10).',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [8000, 0, 8143.6])], conns: [['T40', [0, 1], { hL2: 1500, hH2: 300, bst: 10 }]] },
  // dialog only, not in the videos: options the videos' dialogs leave at 0 / blank
  { name: 't40_help_diagonal', helpOnly: true, description: 'Dialog only, not in the videos: Parameters Diagonal stiffener 12 (the videos keep 0): a pair in the column web panel from the Add. stiffener at the far flange to the Compr. stiffener at the rafter side.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T40', [0, 1], { dst: 12, hH2: 300, dl: 150 }]] },
  { name: 't40_help_no_cap', helpOnly: true, description: 'Dialog only, not in the videos: the column ending at the joint with Cap plate 0: the column cut flush with the rafter top, no cap plate.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T40', [0, 1], { cpt: 0 }]] },
  { name: 't40_help_bolt_groups', helpOnly: true, description: 'Dialog only, not in the videos (the videos leave the Bolts tab dimensions blank): upper group 3 rows 80 / 100 from 60 under the plate top, lower group 1 row 70 over the plate bottom, gauge 120.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T40', [0, 1], { nu: 3, su: '80 100', du: 60, nl: 1, dl: 70, bg: 120, hH2: 300 }]] },
  { name: 't40_help_plate_width', helpOnly: true, description: 'Dialog only, not in the videos: End plate b 240 (the videos leave it blank) and no top extension (Picture top 0).',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T40', [0, 1], { epb: 240, ext1: 0 }]] },
  {
    name: 't40_v1', videoFaithful: true,
    description: 'Video 1 (NIm2RdvRTJ0, Mohamed Magdi, "07I Haunch 40 in Tekla Structures", Tekla 2026, mm): IPE600 column running on above the joint (views Plan +5000 / +6500), IPE600 rafter (the sketch at 3:00; slope not legible, 1:10 here), haunch IPE200 (Haunch tab 18:00-21:00: L2 1500, H2 200); Parameters End plate 20, Add. stiffener 10, Compr. stiffener 10, Cap plate 0, Diagonal 0, Beam stiffener 10, chamfers b / c 5 (8:00-16:30); Picture end plate 50 above the rafter / 50 under the haunch (6:00); Bolts M20, upper group Top / lower group Below, Middle, dimensions blank (27:00).',
    videoStatus: { tekla: [{ t: '16:30', where: 'frame bd_NIm2RdvRTJ0_16-30.png', text: '' }], expect: [], symbol: 'green', noWarning: 'Status bar 21:00 / 27:00: "polygon depth value put as zero" (an information line, no error)' },
    members: [COL('IPE600', 6500), RAF('IPE600', [0, 0, 5000], [10000, 0, 6000])],
    conns: [['T40', [0, 1], { bolt: 20, ept: 20, ext1: 50, ext2: 50, ast: 10, cst: 10, cpt: 0, dst: 0, bst: 10, chb: 5, chc: 5, hprof: 'IPE200', hL2: 1500, hH2: 200 }]],
  },
  {
    name: 't40_v2', videoFaithful: true,
    description: 'Video 2 (-c3tamBHRT4, Civilianoo, "Column To Rafter Connection ( Haunch 40 )", mm): the column ending at the eaves (+6.00) under a cap plate, the rafter into its flange, the haunch (cut profile) under the rafter; Parameters End plate 20, Add. stiffener 10, Compr. stiffener 10 (10:00); Bolts M20 8.8XOX, tolerance 3 (22:00). Profiles not legible: HEA400 column, IPE400 rafter (slope 1:10) here; cap plate 10.',
    videoStatus: { tekla: [{ t: '28:00', where: 'frame bd_-c3tamBHRT4_28-00.png', text: '' }], expect: [], symbol: 'green' },
    members: [COL('HEA400', 6000), RAF('IPE400', [0, 0, 6000], [10000, 0, 7000])],
    conns: [['T40', [0, 1], { bolt: 20, ept: 20, ast: 10, cst: 10, cpt: 10, tol: 3 }]],
  },
];
