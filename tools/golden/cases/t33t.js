// Tab plate (33) (Splices, docs/steel/PARITY.md "T33t · Tab plate (33)"): new components ('t33t: 1', web/v70/t33t.js, app FamT33t):
// the plate welded to the main part's web and bolted to the secondary part's web (webs in one plane), the clearance split between the beams,
// the Bolts tab from Top / Middle / Below and from the main part's end. Standard / odd profile / sloped cases (rule B gated); the dialog-only
// cases; the video case (VIDEO_1.txt). The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o, prof2) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o || {}) }, { set, extra: Object.assign({ prof: prof2 || prof, p1: m, p2: b }, o || {}) }];
const beam = (prof, prof2) => pair('BEAM', prof, [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000], { rot: 'Top', plane: 'Middle', depth: 'Middle' }, prof2);
module.exports = [
  { name: 't33t_std_ipe300', description: 'Two IPE300 beams end to end, Tab plate (33) with the v70 defaults: gap 10, plate 10 (half of M20) on the right side, 2 rows at 70 x 1 column, the plate clear of the flanges (tf + r + 5), as wide on the main part.',
    members: beam('IPE300'), conns: [['T33t', [0, 1], {}]] },
  { name: 't33t_odd_heb300_column', description: 'An HEB300 column spliced at +4000 (webs in one plane): plate 15, 3 rows at 60 x 2 columns at 70, M24, edges 40 (the plate 200 between the root radii).',
    members: pair('COLUMN', 'HEB300', [0, 0, 0], [0, 0, 4000], [0, 0, 8000]), conns: [['T33t', [0, 1], { tp: 15, bolt: 24, rows: 3, pitches: '60', cols: 2, pitchH: '70', e: 40, eh: 50 }]] },
  { name: 't33t_sloped_ipe360_10deg', description: 'An IPE360 rafter rising 10 deg, spliced mid-span: the plate square to the rafter, 3 rows at 80 from the Top 70, 2 columns at 70.',
    members: pair('RAFTER', 'IPE360', [0, 0, 5000], [3000, 0, 5529], [6000, 0, 6058], { rot: 'Top', plane: 'Middle', depth: 'Middle' }), conns: [['T33t', [0, 1], { rows: 3, pitches: '80', refV: 'Top', posV: 70, cols: 2, pitchH: '70', e: 40 }]] },
  // dialog only, not in the video
  { name: 't33t_help_middle_both_sides', helpOnly: true, description: 'Dialog only, not in the video: Parameters "Middle, plates on both sides of the secondary part": two plates 10, the bolts through both and the web.',
    members: beam('IPE300'), conns: [['T33t', [0, 1], { side: 'Middle', cols: 2, pitchH: '60' }]] },
  { name: 't33t_help_left_picture', helpOnly: true, description: 'Dialog only, not in the video: Parameters Left side; Picture 1 = 150 on the main part, 2 = 20 clearance, 3 = 30 from the upper / lower edge; bolts from Below 60.',
    members: beam('IPE300'), conns: [['T33t', [0, 1], { side: 'Left', w1: 150, gap: 20, ext: 30, extb: 30, refV: 'Below', posV: 60, rows: 3, pitches: '60' }]] },
  { name: 't33t_help_different_depths', helpOnly: true, description: 'Dialog only, not in the video: an IPE400 main part and an IPE300 secondary, top flanges level: the plate measured on the secondary part and clear of the thicker main web, 2 rows at 100 from the Top 70.',
    members: [{ set: 'BEAM', extra: { prof: 'IPE400', p1: [0, 0, 5000], p2: [3000, 0, 5000], rot: 'Top', plane: 'Middle', depth: 'Behind' } }, { set: 'BEAM', extra: { prof: 'IPE300', p1: [3000, 0, 5000], p2: [6000, 0, 5000], rot: 'Top', plane: 'Middle', depth: 'Behind' } }],
    conns: [['T33t', [0, 1], { refV: 'Top', posV: 70, pitches: '100', e: 40 }]] },
  {
    name: 't33t_v1', videoFaithful: true,
    description: 'Video 1 (l-pXMyTGMOc, MJQ Machinery, "Tekla2021/How to create Tab plate(33) connection", mm): two ISMB250 beams end to end (1:30); Bolts M16 tolerance 2, 2 vertical at 70, edges 25 / 25, Middle (6:00), 2 horizontal at 60, the first 45 from the main part end, edge 35 (6:40); the target drawing PL12*120, main side 100, 4*D18 (4:30); the model 145 / 60 / 35, 25 / 70 / 25 (7:50). ISMB250 is not in the catalog: IPE240 here.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: beam('IPE240'),
    conns: [['T33t', [0, 1], { tp: 12, w1: 100, bolt: 16, tol: 2, rows: 2, pitches: '70', e: 25, eb: 25, refV: 'Middle', posV: 0, cols: 2, pitchH: '60', posH: 45, eh: 35 }]],
  },
];
