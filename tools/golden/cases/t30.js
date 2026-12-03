// Seating (30) (Group 2, docs/steel/PARITY.md "T30 · Seating (30)"): v69's crossing plate replaced by Tekla's 30 (web/v70/t30.js, app
// FamT30): two beams crossing in parallel planes, the bolt grid through both flanges, stiffeners in the beams at the crossing, a plate in the
// gap. Standard / odd profile / skewed cases (rule B gated); the help-page-only cases; the video case from tests/steel/videos/T30/VIDEO_1.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const Z = 5000;
// beams hang below their axis (depth Behind): the main part's top at Z, the secondary part's bottom at Z + gap
const mainX = prof => member('BEAM', { prof, p1: [-3000, 0, Z], p2: [3000, 0, Z] });
const secAt = (prof, h, gap, deg) => { const a = (deg === undefined ? 90 : deg) * Math.PI / 180, c = Math.cos(a) * 3000, s = Math.sin(a) * 3000;
  return member('BEAM', { prof, p1: [-c, -s, Z + gap + h], p2: [c, s, Z + gap + h] }); };
const W250X49 = 'BI247-7.4-202-11', S310X60 = 'BI305-11.7-133-16.7';
module.exports = [
  { name: 't30_std_hea300_ipe300', description: 'HEA300 main beam, IPE300 on it at 90 deg (no gap), Seating (30) with the v70 defaults: 2 bolts at 70 along the main part x 2 at 130 along the secondary, sec stiffeners 10 each side of the IPE300 web (tolerance 1.5, chamfers 32 x 32 line), no prim stiffeners.',
    members: [mainX('HEA300'), secAt('IPE300', 300, 0)], conns: [['T30', [0, 1], { bolt: 20 }]] },
  { name: 't30_odd_heb240_hea200_m16', description: 'HEB240 main beam, HEA200 on it, M16 bolts 2 at 110 along the main part x 2 at 150, sec stiffeners 8, prim stiffeners 10 (tolerance 0) in the HEB240 (an odd bolt count would put a row on a web line).',
    members: [mainX('HEB240'), secAt('HEA200', 190, 0)], conns: [['T30', [0, 1], { bolt: 16, bsh: 110, bsv: 150, st2: 8, st1: 10 }]] },
  { name: 't30_skew_ipe400_ipe270_60deg', description: 'IPE400 main beam, IPE270 crossing it at 60 deg in plan, the default grid (a parallelogram along both parts), sec stiffeners 10.',
    members: [mainX('IPE400'), secAt('IPE270', 270, 0, 60)], conns: [['T30', [0, 1], { bolt: 20, bsv: 120 }]] },
  // help page only, not in the video (conn_30_help): one case per dialog option the video does not show
  { name: 't30_help_gap_plate', helpOnly: true, description: 'Help page only, not in the video: HEA300 / IPE300 with a 20 gap: the connection plate 20 thick (= the gap) in it, the secondary flange + 20 along the main part, the main flange + 20 across; bolts through both flanges and the plate.',
    members: [mainX('HEA300'), secAt('IPE300', 300, 20)], conns: [['T30', [0, 1], { bolt: 20 }]] },
  { name: 't30_help_gap_round', helpOnly: true, description: 'Help page only, not in the video: the 20 gap with a round connection plate (diameter 320).',
    members: [mainX('HEA300'), secAt('IPE300', 300, 20)], conns: [['T30', [0, 1], { bolt: 20, ptype: 'round', pb: 320, ph: 320 }]] },
  { name: 't30_help_gap_over50', helpOnly: true, description: 'Help page only, not in the video: an 80 gap: the connection plate 15 on the main beam, bolted to its flange, a vertical plate 15 under the IPE300 web up to its flange, internal stiffeners 10 each side.',
    members: [mainX('HEA300'), secAt('IPE300', 300, 80)], conns: [['T30', [0, 1], { bolt: 20, pt: 15, ti: 10 }]] },
  { name: 't30_help_prim_stiff_d1', helpOnly: true, description: 'Help page only, not in the video: prim stiffeners 12 in the HEA300 (tolerance 2), sec stiffeners 10, both as two pairs 30 in from the other part\'s flange edges (Picture 1).',
    members: [mainX('HEA300'), secAt('IPE300', 300, 0)], conns: [['T30', [0, 1], { bolt: 20, st1: 12, tol1: 2, d1: 30 }]] },
  { name: 't30_help_chamfer_convex', helpOnly: true, description: 'Help page only, not in the video: convex chamfers 25 x 40 on the sec stiffeners.',
    members: [mainX('HEA300'), secAt('IPE300', 300, 0)], conns: [['T30', [0, 1], { bolt: 20, chty: 'convex', ch2: 25, cv2: 40 }]] },
  { name: 't30_help_chamfer_concave', helpOnly: true, description: 'Help page only, not in the video: concave chamfers 20 x 20 on the sec stiffeners.',
    members: [mainX('HEA300'), secAt('IPE300', 300, 0)], conns: [['T30', [0, 1], { bolt: 20, chty: 'concave', ch2: 20, cv2: 20 }]] },
  { name: 't30_help_chamfer_none', helpOnly: true, description: 'Help page only, not in the video: no chamfer (rectangular sec stiffeners); the secondary a built-up I without root radii (the help page: no chamfer clashes with an I profile\'s rounding).',
    members: [mainX('HEA300'), secAt('BI300-7.1-150-10.7', 300, 0)], conns: [['T30', [0, 1], { bolt: 20, chty: 'none' }]] },
  { name: 't30_help_bolt_refs', helpOnly: true, description: 'Help page only, not in the video: the horizontal group from Left at 40, the vertical group from Below at 50.',
    members: [mainX('HEA300'), secAt('IPE300', 300, 0)], conns: [['T30', [0, 1], { bolt: 20, brh: 'left', bdh: 40, brv: 'below', bdv: 50 }]] },
  {
    name: 't30_v1', videoFaithful: true,
    description: 'Video 1 (5UnVVz5owo0, "Tekla Beam Hangs on Beam - Seating Connection (30)", mm): W250X49 main beam (built-up BI247-7.4-202-11) under an S310X60.7 beam (BI305-11.7-133-16.7) at 90 deg, no gap; Picture 3 (sec stiffener tolerance) 1.5 (0:31); Parts Prim stiffeners 0, Sec stiffeners 10 (0:33); Parameters chamfers 32 / 32 (0:36); Bolts 19.05 (M20 here) A325N tol 1.59, 2 at 70 Middle along the main part, 2 at 130 Middle along the secondary (0:39) (Bright Data 720p frames 0:08 0:21 0:31 0:32 0:35 0:36 0:37 0:39 0:46 0:52).',
    videoStatus: { tekla: [{ t: '00:52', where: 'frame bd_5UnVVz5owo0_0-52.png', text: '' }], expect: [], symbol: 'green (0:20, 0:44)', noWarning: 'No warning in the frames (status bar: "1 objects and 0 handles selected")' },
    members: [mainX(W250X49), secAt(S310X60, 305, 0)],
    conns: [['T30', [0, 1], { bolt: 20, tol: 1.59, st1: 0, st2: 10, tol2: 1.5, ch2: 32, cv2: 32, ch1: 32, cv1: 32, bnh: 2, bsh: 70, bnv: 2, bsv: 130 }]],
  },
];
