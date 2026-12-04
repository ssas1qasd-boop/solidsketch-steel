// Cold rolled overlap (1) (Purlins and cold rolled, docs/steel/PARITY.md "T1c · Cold rolled overlap (1)"): new components ('t1c: 1',
// web/v70/t1c.js, app FamT1c): the purlins trimmed to the overlap length past the cleat centre, a plate cleat welded to the rafter on the
// front of the purlin web(s), bolts through the cleat and the web(s), overlap bolts near both purlin ends. Pick order as Tekla: the rafter,
// the first purlin, the second purlin. The purlins clash in the overlap by design (Tekla's help), listed in tools/ci/ruleB_known.txt.
// Standard / odd profile / skewed cases (rule B gated); the help-page-only cases; the video case (VIDEO_1.txt).
'use strict';
const RAF = { set: 'RAFTER', extra: { prof: 'IPE360', p1: [0, 0, 6000], p2: [8000, 0, 6000] } };
const RAF4 = { set: 'RAFTER', extra: { prof: 'IPE400', p1: [0, 0, 6000], p2: [8000, 0, 6000] } };
const PU = (prof, p1, p2, o) => ({ set: 'PURLIN', extra: Object.assign({ prof, p1, p2 }, o || {}) });
// two purlins along y over the rafter at x, drawn 1000 past it (the component trims them to the overlap); the second one t off the first
const pair = (prof, x, z, t) => [PU(prof, [x, -6000, z], [x, 1000, z]), PU(prof, [x, -1000, z], [x, 6000, z], { pOff: t })];
module.exports = [
  { name: 't1c_std_z200', description: 'Two Z200-2.5 purlins lapped over an IPE360 rafter, Cold rolled overlap (1) with the defaults: overlap 600 each side of the cleat centre, a 150 x 180 x 6 cleat welded to the rafter, 2 x 2 M12 (40 above the rafter, 75 / 100 apart), overlap bolts 40 from the purlin ends.',
    members: [RAF, ...pair('Z200-2.5-20-70', 4000, 6000, 2.5)], conns: [['T1c', [0, 1, 2], {}]] },
  { name: 't1c_odd_c250', description: 'Two C250-3 purlins: overlap 900, M16, rows 100 apart, cleat 200 high and 8 thick.',
    members: [RAF, ...pair('C250-3-25-80', 4000, 6000, 3)], conns: [['T1c', [0, 1, 2], { ol1c: 900, bolt: 16, pv1c: 100, ch1c: 200, ct1c: 8 }]] },
  { name: 't1c_skewed', description: 'An IPE400 rafter, two Z200-2.5 purlins skewed in plan (1000 over 6000, about 9.5 degrees), the cleat along the purlins.',
    members: [RAF4, PU('Z200-2.5-20-70', [3500, -3000, 6000], [4166.67, 1000, 6000]), PU('Z200-2.5-20-70', [3833.33, -1000, 6000], [4500, 3000, 6000], { pOff: 2.5 })], conns: [['T1c', [0, 1, 2], {}]] },
  // help page only, not in the videos
  { name: 't1c_help_one_purlin', helpOnly: true, description: 'Help page only, not in the videos: one purlin (a gable end or butt connection): the cleat and its bolts only.',
    members: [RAF, PU('Z200-2.5-20-70', [4000, -6000, 6000], [4000, 0, 6000])], conns: [['T1c', [0, 1], {}]] },
  { name: 't1c_help_overlap_not_created', helpOnly: true, description: 'Help page only, not in the videos: Overlap creation "Overlap not created" and no overlap bolts (the purlins stay as modelled).',
    members: [RAF, ...pair('Z200-2.5-20-70', 4000, 6000, 2.5)], conns: [['T1c', [0, 1, 2], { oc1c: 'no', ob1c: 0 }]] },
  { name: 't1c_help_bolts_3x2', helpOnly: true, description: 'Help page only, not in the videos: 3 rows 50 apart from 35 above the rafter, 2 bolts 120 apart, cleat 160 x 8, edge 45.',
    members: [RAF, ...pair('Z200-2.5-20-70', 4000, 6000, 2.5)], conns: [['T1c', [0, 1, 2], { nv1c: 3, pv1c: 50, bv1c: 35, ph1c: 120, ce1c: 45, ch1c: 160, ct1c: 8 }]] },
  {
    name: 't1c_v1', videoFaithful: true,
    description: 'Video 1 (CbOBUXL_4EI, read by Gemini without frames): two Z20020 purlins (Z200-2.5-20-70) lapped over the rafter (IPE360 stand-in), overlap 600 each side, bolts 50 from the centre (100 apart), M12.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [RAF, ...pair('Z200-2.5-20-70', 4000, 6000, 2.5)], conns: [['T1c', [0, 1, 2], { ol1c: 600, ph1c: 100 }]],
  },
];
