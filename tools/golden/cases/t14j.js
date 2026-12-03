// Joining plates (14) (Splices, docs/steel/PARITY.md "T14j · Joining plates (14)"): new components ('t14j: 1', web/v70/t14j.js, app FamT14j):
// the two end plates by their edge distances, one bolt group through both (Bolts tab as 144), fitting plates between them, stiffeners where a
// plate reaches past a flange. Standard / odd profile / sloped cases (rule B gated); the dialog-only cases; the video case (VIDEO_1.txt).
// The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o, prof2) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o || {}) }, { set, extra: Object.assign({ prof: prof2 || prof, p1: m, p2: b }, o || {}) }];
const beam = (prof, prof2) => pair('BEAM', prof, [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000], { rot: 'Top', plane: 'Middle', depth: 'Middle' }, prof2);
module.exports = [
  { name: 't14j_std_ipe400', description: 'Two IPE400 beams end to end, Joining plates (14) with the v70 defaults: end plates 20, 10 beyond both flanges, the beam width; 4 rows (by the depth) at 70 x 2 at 90 M20, centred.',
    members: beam('IPE400'), conns: [['T14j', [0, 1], {}]] },
  { name: 't14j_odd_heb300_column', description: 'An HEB300 column spliced at +4000: end plates 25 flush with the flanges (edges 0), 3 rows at 80 x 2 at 160 M24.',
    members: pair('COLUMN', 'HEB300', [0, 0, 0], [0, 0, 4000], [0, 0, 8000]), conns: [['T14j', [0, 1], { tp: 25, ext: 0, extb: 0, bolt: 24, rows: 3, pitches: '80', pitchH: '160' }]] },
  { name: 't14j_sloped_ipe360_10deg', description: 'An IPE360 rafter rising 10 deg, spliced mid-span: plates square to the rafter, 4 rows at 75, bolts from the Top 60.',
    members: pair('RAFTER', 'IPE360', [0, 0, 5000], [3000, 0, 5529], [6000, 0, 6058], { rot: 'Top', plane: 'Middle', depth: 'Middle' }), conns: [['T14j', [0, 1], { rows: 4, pitches: '75', refV: 'Top', posV: 60 }]] },
  // dialog only, not in the video
  { name: 't14j_help_fitting_plates', helpOnly: true, description: 'Dialog only, not in the video: Fitting plate 1 5 mm x 2 and Fitting plate 2 3 mm between the end plates (the bolt group plus 30 up / down).',
    members: beam('IPE400'), conns: [['T14j', [0, 1], { ft1: 5, nf1: 2, ft2: 3, sev: 30 }]] },
  { name: 't14j_help_stiffeners_extended', helpOnly: true, description: 'Dialog only, not in the video: end plates 80 above / 80 below the flanges, a bolt row in each extension (6 rows: 75 / 120 / 70 x 2 / 120 / 75), stiffeners 10 x 100 with the edge inclination 25 (both beams, top and bottom).',
    members: beam('IPE400'), conns: [['T14j', [0, 1], { ext: 80, extb: 80, rows: 6, pitches: '115 125 70 125 115', tst: 10, bst: 100, sinc: 25 }]] },
  { name: 't14j_help_different_depths', helpOnly: true, description: 'Dialog only, not in the video: parts of different depths (IPE400 main, IPE300 secondary, top flanges level): the main end plate 10 beyond its own flanges, the secondary one by its edges, bolts from the Top 50, Left 30.',
    members: [{ set: 'BEAM', extra: { prof: 'IPE400', p1: [0, 0, 5000], p2: [3000, 0, 5000], rot: 'Top', plane: 'Middle', depth: 'Behind' } }, { set: 'BEAM', extra: { prof: 'IPE300', p1: [3000, 0, 5000], p2: [6000, 0, 5000], rot: 'Top', plane: 'Middle', depth: 'Behind' } }],
    conns: [['T14j', [0, 1], { rows: 3, refV: 'Top', posV: 50, refH: 'Left', posH: 30, pitchH: '90' }]] },
  {
    name: 't14j_v1', videoFaithful: true,
    description: 'Video 1 (QHVImAx8X1k, Tritio Darma, "Tekla Structure 2021 - Component Joining Plates (14)", mm): two beams end to end (11:30); Picture the secondary end plate upper edge -50 (3:00); Bolts M12, 3 vertical at 50, 2 horizontal at 150, Middle / Middle (9:00); the end plate single-part drawing 8 x 200 x 220, 6 holes 14 (14:00). Profile not legible (wider than 200): HEA320 here.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: beam('HEA320'),
    conns: [['T14j', [0, 1], { tp: 8, epb: 200, eph: 220, ext: -50, bolt: 12, rows: 3, pitches: '50', cols: 2, pitchH: '150', refV: 'Middle', posV: 0, refH: 'Middle', posH: 0 }]],
  },
];
