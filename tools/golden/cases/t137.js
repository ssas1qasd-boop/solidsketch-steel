// Column site weld splice (137) (Splices, docs/steel/PARITY.md "T137 · Column site weld splice (137)"): new components ('t137: 1',
// web/v70/t137.js, app FamT137): gusset plates on two opposite column faces split at the joint, splice plates either side bolted through
// them, inner diaphragms, the upper backing plate and the lower support plate. Standard / odd profile / sloped cases (rule B gated); the
// help-page-only cases; the video case (VIDEO_1.txt). The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (prof, a, m, b, o = {}) => [{ set: 'COLUMN', extra: Object.assign({ prof, p1: a, p2: m }, o) }, { set: 'COLUMN', extra: Object.assign({ prof, p1: m, p2: b }, o) }];
module.exports = [
  { name: 't137_std_rhs250', description: 'RHS250x150x8 columns 0-3000-6000, Column site weld splice (137) with the defaults: gussets 12 x 100 on the faces across the height, 10 apart at the joint, splice plates 6, 3 M20 at 70 (edge 40) each side of the gap.',
    members: pair('RHS250x150x8', [0, 0, 0], [0, 0, 3000], [0, 0, 6000]), conns: [['T137', [0, 1], {}]] },
  { name: 't137_odd_rhs300_width_faces', description: 'RHS300x200x10 columns, rotated Front: the gussets on the faces across the width (Splice orientation), 15 x 120, splice plates 8 x 100, 120 between them, 2 M24 at 90 (edge 45), the gap 20 and 50 above the lower column top.',
    members: pair('RHS300x200x10', [0, 0, 0], [0, 0, 3500], [0, 0, 7000], { rot: 'Front' }),
    conns: [['T137', [0, 1], { so7: 'b', gt7: 15, gw7: 120, st7: 8, sb7: 100, sd7: 120, bolt: 24, bn7: 2, bsp7: '90', be7: 45, gc7: 20, gp7: 50 }]] },
  { name: 't137_sloped_rhs200_raking', description: 'RHS200x100x8 raking column 8 deg off vertical, split mid-length: the defaults with 2 bolts at 80.',
    members: pair('RHS200x100x8', [0, 0, 0], [418, 0, 2975], [836, 0, 5950]), conns: [['T137', [0, 1], { bn7: 2, bsp7: '80' }]] },
  // help page only, not in the video
  { name: 't137_help_diaphragms_line_holes', helpOnly: true, description: 'Help page only, not in the video: Diaphragm tab, upper and lower diaphragms 12 / 10 at 150 / 120 (Middle), clearance 2, corner holes 20 at 25, a centre hole 60, line chamfers 20.',
    members: pair('RHS250x150x8', [0, 0, 0], [0, 0, 3000], [0, 0, 6000]),
    conns: [['T137', [0, 1], { dt17: 12, dt27: 10, dl17: 150, dl27: 120, dpos7: 'middle', dcl7: 2, dhd7: 20, dhe7: 25, dcd7: 60, dch7: 'line', dcs7: 20 }]] },
  { name: 't137_help_backing_support_gap', helpOnly: true, description: 'Help page only, not in the video: Columns tab, clearance between the columns 6, upper backing plate 8 x 60 with corner radius 16, lower support plate 6 x 40, convex diaphragm chamfers (upper diaphragm 10 Up at 200).',
    members: pair('RHS250x150x8', [0, 0, 0], [0, 0, 3000], [0, 0, 6000]),
    conns: [['T137', [0, 1], { cg7: 6, bt7: 8, bw7: 60, br7: 16, ct7: 6, cw7: 40, dt17: 10, dl17: 200, dpos7: 'up', dch7: 'convex', dcs7: 15 }]] },
  { name: 't137_help_arc_chamfer_concave', helpOnly: true, description: 'Help page only, not in the video: Gussets "Arc chamfer" 30, splice plates 6 x 90 x 500, the lower diaphragm 12 Below at 150 with concave chamfers 20, loose parts Secondary.',
    members: pair('RHS250x150x8', [0, 0, 0], [0, 0, 3000], [0, 0, 6000]),
    conns: [['T137', [0, 1], { gch7: 'arc', gcr7: 30, sb7: 90, sh7: 500, dt27: 12, dl27: 150, dpos7: 'below', dch7: 'concave', dcs7: 20, loose7: 'secondary' }]] },
  {
    name: 't137_v1', videoFaithful: true,
    description: 'Video 1 (AKEsGHn1eR0, MJQ Machinery, "How To Create RHS Column With Splice(137) Connection", mm): RHS250*150*8 columns, rotation Front, 0-3000 and 3000-6000 (3:00); Col site weld splice (137) Gussets tab: gusset plate 12, splice plates 6 (4:30); the finished splice, 3 bolts each side of the gap on each splice (6:50).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: pair('RHS250x150x8', [0, 0, 0], [0, 0, 3000], [0, 0, 6000], { rot: 'Front' }),
    conns: [['T137', [0, 1], { gt7: 12, st7: 6 }]],
  },
];
