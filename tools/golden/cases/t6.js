// Tube splice (6) (Splices, docs/steel/PARITY.md "T6 · Tube splice (6)"): new components ('t6: 1', web/v70/t6.js, app FamT6): the end
// plates, the connection plates through them into slots in the tubes, the splice plates bolted across the joint. Standard / odd profile /
// sloped cases (rule B gated); the dialog-only cases; the video case from tests/steel/videos/T6/VIDEO_1.txt. The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o || {}) }, { set, extra: Object.assign({ prof, p1: m, p2: b }, o || {}) }];
const beam = prof => pair('BEAM', prof, [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]);
module.exports = [
  { name: 't6_std_shs200', description: 'Two SHS200x200x10 beams end to end, Tube splice (6) with the v70 defaults: end plates 20 (15 beyond the tube), connection plates 10, 150 into the tubes, 20 apart; splice plates 10, 10 clear of the end plates; 2 x 2 M20 each side (50 from the joint, 70 along, 100 across, 40 edges).',
    members: beam('SHS200x200x10'), conns: [['T6', [0, 1], {}]] },
  { name: 't6_odd_chs219_column', description: 'A CHS219.1x8 column spliced at +4000: round end plates (20 beyond the tube), splice plates 12, 3 x 2 M16 each side at 60, 120 across, connection plates 12, 200 into the tubes.',
    members: pair('COLUMN', 'CHS219.1x8', [0, 0, 0], [0, 0, 4000], [0, 0, 8000]),
    conns: [['T6', [0, 1], { tsp: 12, tcp: 12, cd: 200, epr: 20, bolt: 16, bnx: 3, bsx: '60', bsz: '120' }]] },
  { name: 't6_sloped_rhs250x150_10deg', description: 'An RHS250x150x10 rafter rising 10 deg, spliced mid-span: the plates follow the rafter; 2 x 3 M20 each side at 80 along, 50 across.',
    members: pair('RAFTER', 'RHS250x150x10', [0, 0, 5000], [3000, 0, 5529], [6000, 0, 6058]), conns: [['T6', [0, 1], { bnz: 3, bsz: '50', bsx: '80' }]] },
  // dialog only, not in the video
  { name: 't6_help_round_cut', helpOnly: true, description: 'Dialog only, not in the video: "Connection plate creates a round cut" (radius 25 at the slot end), cut depth 120.',
    members: beam('SHS200x200x10'), conns: [['T6', [0, 1], { ccut: 'round', ccr: 25, cd: 120 }]] },
  { name: 't6_help_end_plate_not_cut', helpOnly: true, description: 'Dialog only, not in the video: "End plate is not cut": the connection plate stops on the end plate and goes on behind it in the slot.',
    members: beam('SHS200x200x10'), conns: [['T6', [0, 1], { epc: 'none' }]] },
  { name: 't6_help_end_plate_round_sizes', helpOnly: true, description: 'Dialog only, not in the video: End plates tab: a round end plate on a square tube (30 beyond its corners), then square plates 40 x 10 beyond the tube on an RHS.',
    members: beam('SHS200x200x10').concat(pair('BEAM', 'RHS250x150x10', [0, 3000, 5000], [3000, 3000, 5000], [6000, 3000, 5000])),
    conns: [['T6', [0, 1], { eps: 'round', epr: 30 }], ['T6', [2, 3], { eps: 'square', epx: 40, epy: 10 }]] },
  {
    name: 't6_v1', videoFaithful: true,
    description: 'Video 1 (_nhfBUY5IPw, Structural Arena, "How to Create a Tube Splice in Tekla Structures", mm): two tubes end to end (4:00), the target drawing (6:30 / 9:30 / 4:40 section A): splice plates 10, 4 across at 100 with 55 edges (410 wide), 2 along at 100 from 60 off the joint, 55 end edges, connection plates 10 apart and 150 into the tubes, 16 M20; the Tube splice (6) dialog Bolts tab (14:40): 55 / 4 x 100 / 55 across, 55 / 2 x 100 along. The tube size is not legible: SHS400x400x12.5 here.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: beam('SHS400x400x12.5'),
    conns: [['T6', [0, 1], { bolt: 20, tsp: 10, cg: 10, cd: 150, sd: 10, bx: 60, bnx: 2, bsx: '100', bex: 55, bnz: 4, bsz: '100', bez: 55 }]],
  },
];
