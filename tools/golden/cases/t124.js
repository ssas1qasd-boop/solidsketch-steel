// Round joining plates (124) (Splices, docs/steel/PARITY.md "T124 · Round joining plates (124)"): new components ('t124: 1',
// web/v70/t124.js, app FamT124): base plates back to back with the parts through them, tube stiffeners, a bolt between every two
// stiffeners on the bolt circle. Standard / odd profile / sloped cases (rule B gated); the help-page-only cases; the video case from
// tests/steel/videos/T124/VIDEO_1.txt. The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o || {}) }, { set, extra: Object.assign({ prof, p1: m, p2: b }, o || {}) }];
const beam = prof => pair('BEAM', prof, [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]);
module.exports = [
  { name: 't124_std_chs219', description: 'Two CHS219.1x8 beams end to end, Round joining plates (124) with the v70 defaults: round base plates 20 (the bolt circle + 4 bolt diameters), holes the pipe + 2, 4 stiffeners 10 (to the plate edge, twice as tall), chamfers 10, 4 M20 on the pipe + 4 bolt diameters.',
    members: beam('CHS219.1x8'), conns: [['T124', [0, 1], {}]] },
  { name: 't124_odd_chs273_column', description: 'A CHS273x10 column spliced at +4000: 6 stiffeners 12 x 80 x 160, base plates 25 on a 420 bolt circle (diameter 520), M24, bolt angle 15.',
    members: pair('COLUMN', 'CHS273x10', [0, 0, 0], [0, 0, 4000], [0, 0, 8000]),
    conns: [['T124', [0, 1], { tp: 25, ns: 6, ts1: 12, sb1: 80, sh1: 160, bcd: 420, bpw: 520, bolt: 24, ba: 15 }]] },
  { name: 't124_sloped_chs168_10deg', description: 'A CHS168.3x8 rafter rising 10 deg, spliced mid-span: the plates square to the rafter, 4 stiffeners, defaults.',
    members: pair('RAFTER', 'CHS168.3x8', [0, 0, 5000], [3000, 0, 5529], [6000, 0, 6058]), conns: [['T124', [0, 1], {}]] },
  // help page only, not in the video
  { name: 't124_help_square_no_hole_gap', helpOnly: true, description: 'Help page only, not in the video: "Square base plate" 400, inner diameters 0 (no holes: the pipes stop on the plates), weld gap 3, chamfers 15 / 0 / 20.',
    members: beam('CHS219.1x8'), conns: [['T124', [0, 1], { bps: 'square', bpw: 400, id1: 0, id2: 0, wg: 3, ch1: 15, ch2: 0, ch3: 20 }]] },
  { name: 't124_help_bisect_kinked', helpOnly: true, description: 'Help page only, not in the video: a kinked pipe line (the secondary 20 deg up): base plate direction "bisects the angle of the main and secondary parts", 4 stiffeners.',
    members: [{ set: 'BEAM', extra: { prof: 'CHS219.1x8', p1: [0, 0, 5000], p2: [3000, 0, 5000] } }, { set: 'BEAM', extra: { prof: 'CHS219.1x8', p1: [3000, 0, 5000], p2: [5819, 0, 6026] } }],
    conns: [['T124', [0, 1], { bpd: 'bisect' }]] },
  { name: 't124_help_secondary_direction_sizes', helpOnly: true, description: 'Help page only, not in the video: a kinked line (secondary 15 deg up) with the plates "perpendicular to the secondary part"; different pipes (CHS273x10 main, CHS219.1x8 secondary): stiffeners 2 none (thickness 0), stiffeners 1 12 x 90 x 150.',
    members: [{ set: 'BEAM', extra: { prof: 'CHS273x10', p1: [0, 0, 5000], p2: [3000, 0, 5000] } }, { set: 'BEAM', extra: { prof: 'CHS219.1x8', p1: [3000, 0, 5000], p2: [5898, 0, 5776] } }],
    conns: [['T124', [0, 1], { bpd: 'sec', ts1: 12, sb1: 90, sh1: 150, ts2: 0 }]] },
  {
    name: 't124_v1', videoFaithful: true,
    description: 'Video 1 (n7EGX8RSNlo, Tritio Darma, "Tekla Structures 2021 - Component Round Joining Plates (124)", mm): two pipes end to end (1:30); Parts base plate 10, tube stiffeners 1 / 2 thickness 5 / 10, widths and heights blank (2:00-2:50); Parameters 3 stiffeners, chamfers 10 / 10 / 10, weld gap 0, round plate (3:30, 4:15); Bolts M20 8.8 tolerance 5, bolt circle 300, inner diameters 180 / 180, bolt angle 0 (5:30). The pipe size is not legible (under the 180 hole): CHS168.3x8.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: beam('CHS168.3x8'),
    conns: [['T124', [0, 1], { tp: 10, ts1: 5, ts2: 10, ns: 3, ch1: 10, ch2: 10, ch3: 10, wg: 0, bps: 'round', bolt: 20, tol: 5, bcd: 300, id1: 180, id2: 180, ba: 0 }]],
  },
];
