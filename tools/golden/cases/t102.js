// Eaves haunch (102) (Group 3, docs/steel/PARITY.md "T102 · Eaves haunch (102)"): v69's eaves knee with CONN.knee's fixed defaults replaced
// by Tekla's 102 for new components (web/v70/t102.js on T40's v70 generator, app FamT40 via FamT102): the end plate on the column flange 100
// above the rafter and 100 under the haunch, the haunch from plates or a profile, the compression stiffener, bolt groups on the rafter and
// the haunch. Standard / odd profile / sloped cases (rule B gated); the dialog-only cases; the video case from tests/steel/videos/T102/VIDEO_1.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = (prof, top, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, top], rot: 'Top' }, o || {}));   // rot Top: the flanges face the rafter (X)
const RAF = (prof, p1, p2, o) => member('RAFTER', Object.assign({ prof, p1, p2 }, o || {}));
module.exports = [
  { name: 't102_std_hea300_ipe360', description: 'HEA300 column ending at the eaves (+6000), IPE360 rafter rising 500 over 10 m, Eaves haunch (102) with the v70 defaults: end plate 20, 100 above the rafter and 100 under the haunch, the haunch cut from the rafter profile (span / 20, rafter h), cap plate 10, compression stiffener 15, 3 + 2 bolt rows M16 at gauge 100.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T102', [0, 1], {}]] },
  { name: 't102_odd_heb300_ipe450_plates', description: 'HEB300 column running on above the joint (to +7500), IPE450 rafter on its depth Middle, a plated haunch (vertical 10, horizontal 15; L 1200, depth 250), M20.',
    members: [COL('HEB300', 7500), RAF('IPE450', [0, 0, 6000], [9000, 0, 6800], { depth: 'Middle' })], conns: [['T102', [0, 1], { bolt: 20, hvt: 10, hht: 15, hL2: 1200, hH2: 250 }]] },
  { name: 't102_sloped_hea300_ipe360_15deg', description: 'A steep rafter (15 deg, rising 2143 over 8 m), haunch 1500 / 300.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [8000, 0, 8143.6])], conns: [['T102', [0, 1], { hL2: 1500, hH2: 300 }]] },
  // dialog only, not in the videos
  { name: 't102_help_top_stiffener', helpOnly: true, description: 'Dialog only, not in the video: a top stiffener 12 in the column at the rafter top flange and a beam stiffener 10 at the haunch tip (the video has neither).',
    members: [COL('HEA300', 6500), RAF('IPE360', [0, 0, 5800], [10000, 0, 6300])], conns: [['T102', [0, 1], { ast: 12, bst: 10, hH2: 300 }]] },
  { name: 't102_help_haunch_profile', helpOnly: true, description: 'Dialog only, not in the video: Haunch Profile IPE240 (the video leaves it blank).',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T102', [0, 1], { hprof: 'IPE240', hL2: 1200, hH2: 260 }]] },
  { name: 't102_help_bolt_groups', helpOnly: true, description: 'Dialog only, not in the video (its bolt dimensions are blank): rafter group 2 rows at 100 from 160 under the plate top, haunch group 3 rows 80 / 80 from 60 over the plate bottom, gauge 120.',
    members: [COL('HEA300', 6000), RAF('IPE360', [0, 0, 6000], [10000, 0, 6500])], conns: [['T102', [0, 1], { nu: 2, su: '100', du: 160, nl: 3, sl: '80 80', dl: 60, bg: 120, hH2: 360 }]] },
  {
    name: 't102_v1', videoFaithful: true,
    description: 'Video 1 (wBX6BCwW9bo, Mohamed Magdi, "04I Eaves Haunch 102 in Tekla Structures", Tekla 2026, mm): the rafter into the column flange, the column running on above it (views Plan +5000 / +6500), the haunch under the rafter (3:30); Picture end plate 100 above / 100 under (1:30); Parts End plate 20, Comp stiffener 15, Morris 0, Rib 0, Cap plate 10 (3:30); Bolts M16 (6914), tolerance 2, Middle, 3 rows x 2 on the rafter (8:00). Profiles not legible: IPE400 column to +6500, IPE360 rafter from +5000 rising 1:10 here.',
    videoStatus: { tekla: [{ t: '8:00', where: 'frame bd_wBX6BCwW9bo_8-00.png', text: 'Stiffener must lie within flanges of Beam' }], expect: [], symbol: 'green', noWarning: 'Status bar 5:30 / 8:00: "Stiffener must lie within flanges of Beam" (Tekla\'s own message for its Morris / rib stiffeners at 0)' },
    members: [COL('IPE400', 6500), RAF('IPE360', [0, 0, 5000], [10000, 0, 6000])],
    conns: [['T102', [0, 1], { bolt: 16, tol: 2, ept: 20, ext1: 100, ext2: 100, cst: 15, cpt: 10, nu: 3 }]],
  },
  {
    name: 't102_v2', videoFaithful: true,
    description: 'Video 2 (yIbbC1_Eiuc, Mohamed Hamada, "CH2_4 Column Connections With Rafter (Eaves Haunch 102)", 8:22, mm): the column ending at the eaves under a cap plate (4:00), the rafter into its flange, the haunch under the rafter, the compression stiffener across the column at the haunch flange; Picture 50 under the haunch, top blank (1:00); Parts End plate blank, Comp stiffener 15, Morris 0, Rib 0, Cap plate 10 (2:30); Vertic/rafter bolts 16, 8.8XOX, 75 from the plate top, 5 rows at 175 (the count / spacing boxes, as T106 video 1: "5 | 100" with 5 bolts on its 3D) (4:00, 5:30). Profiles not legible: IPE450 column to +6000, IPE400 rafter rising 1:10 here. Haunch depth not legible: 500 here (the 5 rafter rows at 175 reach down past a rafter-deep haunch: rows 27 apart, rule check).',
    videoStatus: { tekla: [{ t: '5:30', where: 'frame bd_yIbbC1_Eiuc_5-30.png', text: 'Outdated component was updated to match the current component definition.' }], expect: [], symbol: 'green', noWarning: 'Status bar: "Outdated component was updated to match the current component definition." (an information line)' },
    members: [COL('IPE450', 6000), RAF('IPE400', [0, 0, 6000], [10000, 0, 7000])],
    conns: [['T102', [0, 1], { bolt: 16, grade: '8.8', ext2: 50, cst: 15, cpt: 10, du: 75, nu: 5, su: '175', hH2: 500 }]],
  },
];
