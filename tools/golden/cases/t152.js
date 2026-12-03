// 2L Splice (152) (Splices, docs/steel/PARITY.md "T152 · 2L Splice (152)"): new components ('t152: 1', web/v70/t152.js, app FamT152): an
// angle pair at each beam end bolted through the web, the outstanding legs bolted to each other across the gap, flange plates. Standard /
// odd profile / sloped cases (rule B gated); the help-page-only cases; the video case (VIDEO_1.txt). The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o = {}) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o) }, { set, extra: Object.assign({ prof, p1: m, p2: b }, o) }];
module.exports = [
  { name: 't152_std_ipe400', description: 'Two IPE400 beams end to end, 2L Splice (152) with the defaults: L100*100*10 both sides, 50 between the angles, edge distance flange + root radius + 5, 3 M20 at 70 (edge 40) on each web, the same rows across the gap.',
    members: pair('BEAM', 'IPE400', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]), conns: [['T152', [0, 1], {}]] },
  { name: 't152_odd_heb300_unequal', description: 'Two HEB300 beams, unequal angles L120*80*10 (secondary L150*90*10, longest leg parallel with the web on the secondary), 30 between them, edge 50, 2 M24 at 120 (edge 45).',
    members: pair('BEAM', 'HEB300', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]),
    conns: [['T152', [0, 1], { ppL52: 'L120*80*10', psL52: 'L150*90*10', sa52: 'par', gl52: 30, ed52: 50, bolt: 24, sn52: 2, ssp52: '120', se52: 45 }]] },
  { name: 't152_sloped_ipe300_8deg', description: 'An IPE300 rafter rising 8 deg split mid-length: the defaults with 2 bolts at 90.',
    members: pair('BEAM', 'IPE300', [0, 0, 5000], [2971, 0, 5418], [5942, 0, 5836]), conns: [['T152', [0, 1], { sn52: 2, ssp52: '90' }]] },
  // help page only, not in the video
  { name: 't152_help_flange_plates', helpOnly: true, description: 'Help page only, not in the video: Parts top flange plate 12 x 160 and bottom 10 (width blank = the flange), overlaps 150 / 120 top, 100 / 100 bottom.',
    members: pair('BEAM', 'IPE400', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]), conns: [['T152', [0, 1], { tt52: 12, tb52: 160, bt52: 10, o152: 150, o252: 120 }]] },
  { name: 't152_help_near_side_primary_bolts', helpOnly: true, description: 'Help page only, not in the video: angles on the near side only; primary bolts M16 tolerance 3, 4 at 60, horizontal position 60 from the leg back.',
    members: pair('BEAM', 'IPE400', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]), conns: [['T152', [0, 1], { al52: 'near', pb52: 16, pt52: 3, pn52: 4, psp52: '60', pv52: 60 }]] },
  { name: 't152_help_far_side_top_rows', helpOnly: true, description: 'Help page only, not in the video: angles on the far side only, the bolt group 50 from the top of the angle, main angle longest leg parallel (L120*80*10).',
    members: pair('BEAM', 'IPE400', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]), conns: [['T152', [0, 1], { al52: 'far', sv52: 50, ppL52: 'L120*80*10', ma52: 'par' }]] },
  {
    name: 't152_v1', videoFaithful: true,
    description: 'Video 1 (jAMouaT2uWk, Tritio Darma, "Component 2L Splice (152) dan 2L Splice (63)", mm): two beams end to end (the size is not legible: IPE500); 2L Splice (152) Picture 50 between the angles, edge distance 100 (3:00); Parts primary side L L100X100X13 (4:30); Bolts M16 tolerance 5 both groups, primary spacing 60 (6:00); 5 bolt rows (the picture).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: pair('BEAM', 'IPE500', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]),
    conns: [['T152', [0, 1], { gl52: 50, ed52: 100, ppL52: 'L100*100*13', bolt: 16, tol: 5, pb52: 16, pt52: 5, sn52: 5, ssp52: '60', psp52: '60', se52: 40 }]],
  },
];
