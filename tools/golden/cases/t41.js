// Cranked beam (41) (Group 3, docs/steel/PARITY.md "T41 · Cranked beam (41)"): v69's WF mitre (both members cut on the knee's bisector, no
// plates, no bolts) replaced by Tekla's 41 (web/v70/t41.js, app FamT41) for new components: an end plate on each member on the knee plane,
// bolted through both, plated haunches on the secondary (1) and on the main part (2), stiffeners at the haunch tips.
// Standard / odd profile / sloped cases (rule B gated); the dialog-only cases; the video case from tests/steel/videos/T41/VIDEO_1.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = (prof, top, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, top], rot: 'Top' }, o || {}));   // rot Top: the web in the knee's plane (XZ)
const RAF = (prof, p1, p2, o) => member('RAFTER', Object.assign({ prof, p1, p2 }, o || {}));
const W12X53 = 'BI306.3-8.76-253.9-14.6', W16X40 = 'BI406.9-7.75-177.7-12.8';   // built-up from the AISC tables (as t1014_v2)
module.exports = [
  { name: 't41_std_hea300_ipe360', description: 'HEA300 column ending at +6000, IPE360 rafter from the column top rising 1000 over 10 m, Cranked beam (41) with the v70 defaults: end plates 20 on the knee bisector, 10 beyond both corners, 4 rows x 2 M20 at gauge 100, no haunch.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 7000])], conns: [['T41', [0, 1], {}]] },
  { name: 't41_odd_heb400_ipe450_haunch', description: 'HEB400 column, IPE450 rafter, both haunches 500 x 250 (plates 10), M16, 3 rows.',
    members: [COL('HEB400', 6500), RAF('IPE450', [0, 0, 6500], [9000, 0, 7400])], conns: [['T41', [0, 1], { bolt: 16, nr: 3, hL1: 500, hD1: 250, hL2: 500, hD2: 250 }]] },
  { name: 't41_sloped_ipe400_crank', description: 'A cranked beam: two IPE400 in one vertical plane, the first level, the second rising 800 over 6 m (a 7.6 deg crank), plates 15 / 15, M20.',
    members: [RAF('IPE400', [-6000, 0, 5000], [0, 0, 5000]), RAF('IPE400', [0, 0, 5000], [6000, 0, 5800])], conns: [['T41', [0, 1], { tp1: 15, tp2: 15, nr: 3 }]] },
  // dialog only, not in the videos
  { name: 't41_help_stiffeners', helpOnly: true, description: 'Dialog only, not in the videos: Column stiffener 10 and Beam stiffener 10 at the haunch tips (the video leaves them blank).',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 7000])], conns: [['T41', [0, 1], { hL1: 600, hD1: 250, hL2: 600, hD2: 250, cst: 10, bst: 10 }]] },
  { name: 't41_help_haunch_prof', helpOnly: true, description: 'Dialog only, not in the videos: Haunch prof IPE240 (the web and flange plates take its tw / tf / b).',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 7000])], conns: [['T41', [0, 1], { hprof: 'IPE240', hL1: 500, hD1: 250, hL2: 500, hD2: 250 }]] },
  { name: 't41_help_bolt_rows', helpOnly: true, description: 'Dialog only, not in the videos: row spacing "80 60" from 50 clearance, gauge 120, plate width 260, outer / inner extensions 0 / 30.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 7000])], conns: [['T41', [0, 1], { nr: 3, rs: '80 60', cl: 50, gg: 120, pwb: 260, eo: 0, ei: 30 }]] },
  {
    name: 't41_v1', videoFaithful: true,
    description: 'Video 1 (jD-f8uQjg5c, Mohamed Magdi, "03I Cranked Beam 41 in Tekla Structures", Tekla 2026, mm): the column top and the rafter end cut on the knee plane, an end plate on each, bolted; Parts Plate 20, Sec plate 20, Vert / Horiz haunch pl 10 (4:30); Parameters haunch 500 x 250 on the rafter and on the column (13:30); Bolts M16, tolerance 2, Middle / Middle, 4 rows x 2 (10:00). Profiles not legible: IPE450 column to +6500 and IPE450 rafter rising 1:10 here.',
    videoStatus: { tekla: [{ t: '13:30', where: 'frame bd_jD-f8uQjg5c_13-30.png', text: 'Polygon cannot have less than three points' }], expect: [], symbol: 'green', noWarning: 'Status bar: "Polygon cannot have less than three points -- Material name specified not found in the catalog" (Tekla\'s own message from the blank second haunch profile)' },
    members: [COL('IPE450', 6500), RAF('IPE450', [0, 0, 6500], [10000, 0, 7500])],
    conns: [['T41', [0, 1], { bolt: 16, tol: 2, tp1: 20, tp2: 20, hvt: 10, hht: 10, nr: 4, nc: 2, hL1: 500, hD1: 250, hL2: 500, hD2: 250 }]],
  },
  {
    name: 't41_v2', videoFaithful: true,
    description: 'Video 2 (peuBZNhdPec, Gani sk, "How to Create Cranked Beam", inch): the column top and the rafter end on the knee plane, two plates bolted; Parts Plate / Sec plate 1/2" (12.7) x 2\'-0" (609.6, b: the length along the knee) x 8" (203.2, h: the width), haunch plates 1/4", Column / Beam stiffener 1/4" (6.35) (3:30, 7:30); Bolts 3/4" (M20 here), tolerance 1/16", 4 rows at 4" (101.6), 2 across at 3" (76.2), Middle / Middle, slotted (5:30). No haunch dimensions seen: the stiffeners at the knee\'s inner corner (the 7:30 3D). Profiles not legible: W12X53 column to +6000 and W16X40 rafter rising 1:4 here (built-up from the AISC tables).',
    videoStatus: { tekla: [{ t: '5:30', where: 'frame bd_peuBZNhdPec_5-30.png', text: '' }], expect: [], symbol: 'green' },
    members: [COL(W12X53, 6000), RAF(W16X40, [0, 0, 6000], [8000, 0, 8000])],
    conns: [['T41', [0, 1], { bolt: 20, tp1: 12.7, tp2: 12.7, plb: 609.6, pwb: 203.2, hvt: 6.35, hht: 6.35, cst: 6.35, bst: 6.35, nr: 4, rs: '3*101.6', nc: 2, gg: 76.2 }]],
  },
];
