// Stiffened base plate (1014) (Group 2, docs/steel/PARITY.md "T1014 · Stiffened base plate (1014)"): Tekla's Stiffeners and Bolts
// tabs (web/v70/t1014.js, app FamBP.bp1014): web stiffeners on the column web line outside the flanges (top outer corner chamfered),
// chair plates parallel to the flanges at their ends, the anchor grid lengthwise x widthwise with the plate = the grid + 2 x edge.
// Standard / odd profile / column turned in plan / v69 anchor layout cases (rule B gated); the video case from
// tests/steel/videos/T1014/VIDEO_2.txt (inch values converted to mm).
'use strict';
const member = (set, extra) => ({ set, extra });
const col = (prof, rAng) => member('COLUMN', { prof, p1: [0, 0, 0], p2: [0, 0, 4000], rAng: rAng || 0, plane: 'Middle', depth: 'Middle' });
const W12X53 = 'BI306.3-8.76-253.9-14.6';
module.exports = [
  { name: 't1014_std_hea300_web', description: 'HEA300 column, Stiffened base plate (1014) with Tekla web stiffeners (10 thick, 150 high, to the plate end, chamfer 20 x 20), 2 x 2 anchors M20 at 400 / 200, edges 50.',
    members: [col('HEA300')], conns: [['T1014', [0], { s14: 'web', t: 20, bolt: 20, bnx: 2, bpx: 400, bny: 2, bpy: 200 }]] },
  { name: 't1014_odd_heb160_chair', description: 'HEB160 column, chair plates (12 thick, 140 high, chamfer 30) at the end of 80 wide web stiffeners, 4 x 2 anchors M16 at 90 / 120, edges 40.',
    members: [col('HEB160')], conns: [['T1014', [0], { s14: 'chair', t: 16, bolt: 16, bnx: 4, bpx: 90, bny: 2, bpy: 120, bex: 40, bey: 40, wsw: 80, wsh: 140, fst: 12, fsh: 140, fsc: 30 }]] },
  { name: 't1014_turned_ipe400_chair_30deg', description: 'IPE400 column turned 30 deg in plan, chair plates, 3 x 2 anchors M24 at 3*170 / 150 (uneven spacing list), web stiffeners 12.',
    members: [col('IPE400', 30)], conns: [['T1014', [0], { s14: 'chair', t: 25, bolt: 24, bnx: 3, bpx: '220 220', bny: 2, bpy: 150, bex: 60, bey: 45, wst: 12, wsw: 100, wc1: 30, wc2: 40 }]] },
  { name: 't1014_v69layout_hea200_web', description: 'HEA200 column, Tekla web stiffeners with the v69 anchor layout (4 anchors, ext 120, side 60: the Bolts 1014 counts left blank).',
    members: [col('HEA200')], conns: [['T1014', [0], { s14: 'web', t: 20, ext: 120, side: 60, anchors: 4 }]] },
  { name: 't1014_tips_heb300_8anchors', description: 'HEB300 column, flange plates 4 pcs at the flange tips (12 thick, 200 high) and web plates closing the H (10 thick, 200 high), 3 x 3 anchors M20 at 250 / 200 with the centre one deleted.',
    members: [col('HEB300')], conns: [['T1014', [0], { s14: 'tips', t: 25, bolt: 20, bnx: 3, bpx: 250, bny: 3, bpy: 200, bdel: '5', wsh: 200, fst: 12, fsh: 200 }]] },
  {
    name: 't1014_v2',
    description: 'Video 2 (GTEllBic1K8, Gani sk, "Stiffened base plate (1014)", inch): W12X53 column (built-up BI306.3-8.76-253.9-14.6); Bolts 1" (M24 here; tolerance 5/16"), 4 lengthwise at 7" (177.8), 2 widthwise at 7", edges 2" (50.8): plate 1/2" (12.7) x 25" x 11"; web stiffeners (Web plates 1/4") 6" high (152.4), 4" out (101.6), chamfer 2" x 2"; flange (chair) plates 1/4", 11" wide (279.4), 6" high, chamfer 2" (Gemini read + Bright Data 720p frames 5:40-11:40).',
    videoFaithful: true,
    videoStatus: { tekla: [{ t: '11:40', where: 'frame bd_GTEllBic1K8_11-40.png', text: '' }], expect: [], symbol: 'green (2:09, 5:00, 6:58, 11:40)', noWarning: 'No warning in the frames' },
    members: [col(W12X53)],
    conns: [['T1014', [0], { s14: 'chair', t: 12.7, bolt: 24, tol: 7.9375, bnx: 4, bpx: 177.8, bny: 2, bpy: 177.8, bex: 50.8, bey: 50.8,
      wst: 6.35, wsh: 152.4, wsw: 101.6, wc1: 50.8, wc2: 50.8, fst: 6.35, fsb: 279.4, fsh: 152.4, fsc: 50.8 }]],
  },
  {
    name: 't1014_v1',
    description: 'Video 1 (qaf63qsjFuU, "Stiffened base plate (1014)", mm): HEB450 column; Parts: plate 20, web plates 10, flange plates 4 pcs 10; Bolts M24, tolerance 4, 3 lengthwise at 300, 3 widthwise at 225, bolt 5 deleted (the one inside the column); Stiffeners: flange plates 4 pcs and web plates, both 300 high (Bright Data 720p frames 1:12-5:34; the edge distances and chamfers are not shown: 50 / 25 defaults).',
    videoFaithful: true,
    videoStatus: { tekla: [{ t: '05:34', where: 'frame bd_qaf63qsjFuU_5-34.png', text: '' }], expect: [], symbol: 'green (4:36)', noWarning: 'No warning in the frames' },
    members: [col('HEB450')],
    conns: [['T1014', [0], { s14: 'tips', t: 20, bolt: 24, tol: 4, bnx: 3, bpx: 300, bny: 3, bpy: 225, bdel: '5', wst: 10, wsh: 300, fst: 10, fsh: 300 }]],
  },
];
