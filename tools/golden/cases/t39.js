// Seating (39) (Group 2, docs/steel/PARITY.md "T39 · Seating (39)"): v69's cap plate replaced by Tekla's 39 (web/v70/t39.js, app FamT39)
// for new components: the end plate on the column head bolted through the beam's lower flange (one or two beams), stiffeners in the column
// flange planes, washer plates. Standard / odd profile / skewed cases (rule B gated); the help-page-only cases; the video case from
// tests/steel/videos/T39/VIDEO_1.txt. v69's Lp plate size (R12 / R13's MBC2001, the s8 t39_lp* goldens) is unchanged.
'use strict';
const member = (set, extra) => ({ set, extra });
const COLTOP = 5000;
// rot Top: the column web along the beam (x), as in the video (the COLUMN set's default Front turns it across)
const COL = (prof, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, COLTOP], rot: 'Top' }, o || {}));
// a continuous beam over the column (depth Behind: its bottom on the end plate, column top + tp)
const beam = (prof, h, tp, deg) => { const a = (deg || 0) * Math.PI / 180, c = Math.cos(a) * 3000, s = Math.sin(a) * 3000, z = COLTOP + tp + h;
  return member('BEAM', { prof, p1: [-c, -s, z], p2: [c, s, z] }); };
// two beams meeting over the column centre
const half = (prof, h, tp, side) => member('BEAM', { prof, p1: [0, 0, COLTOP + tp + h], p2: [side * 3000, 0, COLTOP + tp + h] });
const UC254 = 'BI254-8.6-254.6-14.2', UB406 = 'BI406-7.9-178-12.8';
module.exports = [
  { name: 't39_std_hea300_ipe400', description: 'HEA300 column, a continuous IPE400 over it, Seating (39) with the v70 defaults: end plate 10 (d / 2) the size of the column head, 2 x 2 bolts M20 (70 along, the flange gauge across), no stiffeners (none without a thickness).',
    members: [COL('HEA300'), beam('IPE400', 400, 10)], conns: [['T39', [0, 1], { bolt: 20 }]] },
  { name: 't39_odd_heb240_ipe360_m16', description: 'HEB240 column, IPE360, M16 bolts 3 along at 60 x 2, stiffeners 10 in both column flange planes.',
    members: [COL('HEB240'), beam('IPE360', 360, 8)], conns: [['T39', [0, 1], { bolt: 16, bnh: 3, bsh: '60', st: 10 }]] },
  { name: 't39_skew_hea300_ipe400_30deg', description: 'The standard joint with stiffeners 10, turned 30 deg in plan (the column rAng 30, the beam along it).',
    members: [COL('HEA300', { rAng: 30 }), beam('IPE400', 400, 10, 30)], conns: [['T39', [0, 1], { bolt: 20, st: 10 }]] },
  // help page only, not in the video (conn_39_help): one case per dialog option the video does not show
  { name: 't39_help_two_beams', helpOnly: true, description: 'Help page only, not in the video: two IPE400 meeting over the HEA300 (picks column, beam 1, beam 2), 10 apart, ends cut square; one 2 x 2 group under each beam; stiffeners 10 (one pair under each beam).',
    members: [COL('HEA300'), half('IPE400', 400, 10, 1), half('IPE400', 400, 10, -1)], conns: [['T39', [0, 1, 2], { bolt: 20, st: 10, bsh: '60' }]] },
  { name: 't39_help_two_beams_gap', helpOnly: true, description: 'Help page only, not in the video: the two beams 30 apart (Picture: distance between the beams), no stiffeners.',
    members: [COL('HEA300'), half('IPE400', 400, 10, 1), half('IPE400', 400, 10, -1)], conns: [['T39', [0, 1, 2], { bolt: 20, g2: 30, bsh: '50' }]] },
  { name: 't39_help_washers', helpOnly: true, description: 'Help page only, not in the video: washer plates 10 on the beam flange under each bolt (60 along, across clear of the IPE400 root radius), 2 at 120.',
    members: [COL('HEA300'), beam('IPE400', 400, 10)], conns: [['T39', [0, 1], { bolt: 20, wt: 10, bsh: '120' }]] },
  { name: 't39_help_plate_edges', helpOnly: true, description: 'Help page only, not in the video: the end plate 20 past the column edges along the beam (Picture 3 = -20) and 10 inside across (10), 20 thick.',
    members: [COL('HEA300'), beam('IPE400', 400, 20)], conns: [['T39', [0, 1], { bolt: 20, te: 20, c1: -20, c2: 10 }]] },
  { name: 't39_help_rounding', helpOnly: true, description: 'Help page only, not in the video: plate sizes rounded up to 25 (the HEA300 head 290 x 300 -> 300 x 300).',
    members: [COL('HEA300'), beam('IPE400', 400, 10)], conns: [['T39', [0, 1], { bolt: 20, rnd: 25 }]] },
  { name: 't39_help_stiff_gap_offset', helpOnly: true, description: 'Help page only, not in the video: stiffeners 12, 5 short of each beam flange (gap), 30 outward of the column flange planes.',
    members: [COL('HEA300'), beam('IPE400', 400, 10)], conns: [['T39', [0, 1], { bolt: 20, st: 12, sg: 5, so: 30 }]] },
  { name: 't39_help_chamfer_convex', helpOnly: true, description: 'Help page only, not in the video: stiffeners 10 with convex chamfers 25.',
    members: [COL('HEA300'), beam('IPE400', 400, 10)], conns: [['T39', [0, 1], { bolt: 20, st: 10, chty: 'convex', chs: 25 }]] },
  { name: 't39_help_chamfer_concave', helpOnly: true, description: 'Help page only, not in the video: stiffeners 10 with concave chamfers 25.',
    members: [COL('HEA300'), beam('IPE400', 400, 10)], conns: [['T39', [0, 1], { bolt: 20, st: 10, chty: 'concave', chs: 25 }]] },
  { name: 't39_help_chamfer_none', helpOnly: true, description: 'Help page only, not in the video: stiffeners 10 without chamfers; the beam a built-up I without root radii.',
    members: [COL('HEA300'), beam('BI400-8.6-180-13.5', 400, 10)], conns: [['T39', [0, 1], { bolt: 20, st: 10, chty: 'none' }]] },
  { name: 't39_help_bolt_refs', helpOnly: true, description: 'Help page only, not in the video: the horizontal group from Left at 50 (2 at 120), the vertical group from Top at 80 (2 at 140: lines at -70 and +70 across the flange).',
    members: [COL('HEA300'), beam('IPE400', 400, 10)], conns: [['T39', [0, 1], { bolt: 20, brh: 'left', bdh: 50, bsh: '120', brv: 'top', bdv: 80, bsv: '140' }]] },
  {
    name: 't39_v1', videoFaithful: true,
    description: 'Video (9GSUvvBIFp0, Tritio Darma, "Tekla Structures 2021 - Component Seating (39)", mm): UC254*254*73 column (built-up BI254-8.6-254.6-14.2), top 5000, a continuous beam over it (profile not legible: UB406*178*60 = BI406-7.9-178-12.8 here, NOT from the video); Picture all blank (standard); Parts End plate t blank, Stiffeners 10, Washer plates blank (3:45); Bolts Default (M20 here), the horizontal group 3 Middle, the vertical group 2 Middle (5:00) (Bright Data 720p frames 1:30 2:15 3:00 3:20 3:45 4:30 5:00 5:30 6:00).',
    videoStatus: { tekla: [{ t: '05:30', where: 'frame bd_9GSUvvBIFp0_5-30.png', text: '' }], expect: [], symbol: 'green (3:00, 3:20)', noWarning: 'Status bar at 3:00-3:45: "...is too small" (a part id cut off: not read); none at 4:30-6:00' },
    members: [COL(UC254), beam(UB406, 406, 10)],
    conns: [['T39', [0, 1], { bolt: 20, st: 10, bnh: 3, bnv: 2, brh: 'middle', brv: 'middle' }]],
  },
];
