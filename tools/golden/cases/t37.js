// Seating cap (37) (Group 2, docs/steel/PARITY.md "T37 · Seating cap (37)"): v69's cap plate replaced by Tekla's 37 (web/v70/t37.js, app
// FamT37): the prim end plate (cap) on the column head bolted through the beam's bottom flange, the sec end plate on the beam end bolted to
// the column's outer flange, sec stiffeners in the beam web over the column's inner flange. Standard / odd profile / skewed cases (rule B
// gated); the help-page-only cases; the video case from tests/steel/videos/T37/VIDEO_1.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const COLTOP = 7000;
// rot Top: the column web along the beam (x), as in the video (the COLUMN set's default Front turns it across)
const COL = (prof, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, COLTOP], rot: 'Top' }, o || {}));
// the beam hangs below its axis (depth Behind): its bottom on the cap (column top + tp); its end over the column's outer edge (-x0)
const beam = (prof, h, tp, x0, deg) => { const a = (deg || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), z = COLTOP + tp + h;
  return member('BEAM', { prof, p1: [-x0 * c, -x0 * s, z], p2: [6000 * c, 6000 * s, z] }); };
const W16X50 = 'BI413-9.7-180-16', W10X30 = 'BI266-7.6-148-13';
module.exports = [
  { name: 't37_std_hea300_ipe300', description: 'HEA300 column, IPE300 beam on its head (end at the column\'s outer edge), Seating cap (37) with the v70 defaults: cap 10 (d / 2) over the column, 2 x 2 bolts M20 through the beam flange, sec end plate 12 from 10 above the beam to under 2 rows at 75 bolted to the column flange, sec stiffeners 12 over the inner flange.',
    members: [COL('HEA300'), beam('IPE300', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20 }]] },
  { name: 't37_odd_heb240_ipe360_m16', description: 'HEB240 column, IPE360 beam, M16 bolts 3 along at 70 x 2 (at 80 the inner shank lands on the HEB240 flange under the cap), the cap 50 past the inner edge (Picture 3 -50), 3 rows in the sec end plate at 60, stiffeners 10.',
    members: [COL('HEB240'), beam('IPE360', 360, 8, 120)], conns: [['T37', [0, 1], { bolt: 16, bnh: 3, bsh: '70', c4: -50, bnv: 3, bsv: '60', bdv: 60, ts: 10 }]] },
  { name: 't37_skew_hea300_ipe300_30deg', description: 'The standard joint turned 30 deg in plan (the column rAng 30, the beam along it): the cap, the end plate and the stiffeners follow the beam.',
    members: [COL('HEA300', { rAng: 30 }), beam('IPE300', 300, 10, 145, 30)], conns: [['T37', [0, 1], { bolt: 20 }]] },
  // help page only, not in the video (conn_37_help): one case per dialog option the video does not show
  { name: 't37_help_washers', helpOnly: true, description: 'Help page only, not in the video: washer plates 10 (60 along x 42.9 across: clear of the IPE300 root radius) on the beam flange under each cap bolt, 2 at 150.',
    members: [COL('HEA300'), beam('IPE300', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20, wt: 10, bsh: '150' }]] },
  { name: 't37_help_no_end_plate', helpOnly: true, description: 'Help page only, not in the video: sec end plate thickness 0: no end plate and no bolts in it, the cap and stiffeners only.',
    members: [COL('HEA300'), beam('IPE300', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20, te: 0 }]] },
  { name: 't37_help_plate_size', helpOnly: true, description: 'Help page only, not in the video: the cap given as 20 x 260 x 400 (Parts): its outer edge stays against the sec end plate, 110 past the column\'s inner edge; bolts 3 along at 100.',
    members: [COL('HEA300'), beam('IPE300', 300, 20, 145)], conns: [['T37', [0, 1], { bolt: 20, tp: 20, bp: 260, hp: 400, bnh: 3, bsh: '100' }]] },
  { name: 't37_help_rounding', helpOnly: true, description: 'Help page only, not in the video: round the plate dimensions to 25 (the HEA300 cap 297 x 300 -> 300 x 300, the extra 3 on the inner side), the cap 7 past the column edge (Picture 3 -7).',
    members: [COL('HEA300'), beam('IPE300', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20, rnd: 25, c4: -7 }]] },
  { name: 't37_help_stiff_offset', helpOnly: true, description: 'Help page only, not in the video: stiffeners offset 40 toward the span (Parameters 2) with convex chamfers 20.',
    members: [COL('HEA300'), beam('IPE300', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20, so: 40, chty: 'convex', chs: 20 }]] },
  { name: 't37_help_chamfer_concave', helpOnly: true, description: 'Help page only, not in the video: concave chamfers 25 on the stiffeners.',
    members: [COL('HEA300'), beam('IPE300', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20, chty: 'concave', chs: 25 }]] },
  { name: 't37_help_chamfer_none', helpOnly: true, description: 'Help page only, not in the video: no chamfer (rectangular stiffeners); the beam a built-up I without root radii.',
    members: [COL('HEA300'), beam('BI300-7.1-150-10.7', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20, chty: 'none' }]] },
  { name: 't37_help_bolt_refs', helpOnly: true, description: 'Help page only, not in the video: the cap bolts from Left at 50, 2 at 150; the end plate rows 60 below the beam at 70.',
    members: [COL('HEA300'), beam('IPE300', 300, 10, 145)], conns: [['T37', [0, 1], { bolt: 20, brh: 'left', bdh: 50, bsh: '150', bdv: 60, bsv: '70' }]] },
  {
    name: 't37_v1', videoFaithful: true,
    description: 'Video 1 (nvHJyAEayok, "Seating cap (37)", inch): W16X50 column (built-up BI413-9.7-180-16) with a W10X30 beam (BI266-7.6-148-13, the profile read at 0:05, uncertain) on its head; Picture: sec end plate 1/2" above the beam top (-1/2"), 1\'-1" below its bottom (-1\'-1"), the cap 4" past the column\'s inner edge (-4"); Parts sec stiffeners 3/8", sec end plate 1/2", cap blank (d / 2); Bolts 3/4" (M20 here), 5 along at 3*3 7 Middle, 2 across, the end plate 4 rows at 3" from 3" below the beam (Bright Data 720p frames 0:02 0:05 0:12 0:22 0:25 0:30 0:38 0:42 0:45 0:52).',
    videoStatus: { tekla: [{ t: '00:52', where: 'frame bd_nvHJyAEayok_0-52.png', text: '' }], expect: [{ check: 'edge', plate: 'END PLATE' }], symbol: 'green (0:45)', noWarning: 'No warning in the frames; the video\'s own values leave 1" (25.4) under the lowest row (rows from 3" at 3", the plate to 1\'-1"): AISC\'s 1" minimum for 3/4" bolts, under the checker\'s 1.5 d' },
    members: [COL(W16X50), beam(W10X30, 266, 10, 206.5)],
    conns: [['T37', [0, 1], { bolt: 20, c4: -101.6, e2: -12.7, e5: -330.2, te: 12.7, ts: 9.525, bnh: 5, bsh: '3*76.2 177.8', brh: 'middle', bng: 2, bnv: 4, bsv: '76.2', bdv: 76.2 }]],
  },
];
