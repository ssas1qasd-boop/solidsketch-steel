// Moose splice (125) (Splices, docs/steel/PARITY.md "T125 · Moose splice (125)"): new components ('t125: 1', web/v70/t125.js, app FamT125):
// moose plates welded to the lower column (coped below the joint), tab plates welded to the upper column beside them, two plate pairs on
// each flange face, bolted; lifting holes; weld access holes. Standard / odd profile / sloped cases (rule B gated); the help-page-only
// cases; the video case (VIDEO_1.txt). The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o || {}) }, { set, extra: Object.assign({ prof, p1: m, p2: b }, o || {}) }];
const col = (prof, o) => pair('COLUMN', prof, [0, 0, 0], [0, 0, 4000], [0, 0, 8000], o);
module.exports = [
  { name: 't125_std_hea400_column', description: 'An HEA400 column spliced at +4000, Moose splice (125) with the v70 defaults: moose and tab plates 10 x 180, 80 between the plate pairs, 2 M20 at 70 (edges 30 / 40), bolt origin 64 above the joint, moose plate 250 below it, cope 100 below it, lifting hole bolt + 2 at 100.',
    members: col('HEA400'), conns: [['T125', [0, 1], {}]] },
  { name: 't125_odd_heb300_rotated', description: 'An HEB300 column (rotated 90 deg) spliced at +4000: moose plates 15 x 150, tab plates 12 x 150 x 260, 60 between the pairs, 3 M24 at 75 / 85, horizontal edge 45, vertical edge 40, moose length 300, cope 120.',
    members: col('HEB300', { rot: 'Front' }), conns: [['T125', [0, 1], { mt: 15, mb: 150, tt: 12, tb: 150, th: 260, cl2: 60, bolt: 24, bn: 3, bsp: '75 85', beh: 45, bev: 40, bml: 300, bce: 120, pv: 80 }]] },
  { name: 't125_sloped_ipe400_5deg', description: 'An IPE400 column leaning 5 deg, spliced mid-height: the plates along the column, defaults with M16.',
    members: pair('COLUMN', 'IPE400', [0, 0, 0], [349, 0, 3985], [698, 0, 7970]), conns: [['T125', [0, 1], { bolt: 16 }]] },
  // help page only, not in the video
  { name: 't125_help_ratholes_both_standard', helpOnly: true, description: 'Help page only, not in the video: Rat holes tab "Both", Standard (1): diameter 30, height 50, in the upper and the lower column webs.',
    members: col('HEA400'), conns: [['T125', [0, 1], { rh: 'both', rt: 'std', rd: 30, rhh: 50 }]] },
  { name: 't125_help_ratholes_top_quarter', helpOnly: true, description: 'Help page only, not in the video: Rat holes "Top", Quarter circle (3) radius 25 (the upper column only); clearance between the tab plate and the moose plate 3.',
    members: col('HEA400'), conns: [['T125', [0, 1], { rh: 'top', rt: 'quarter', rr: 25, cl1: 3 }]] },
  { name: 't125_help_bottom_drilled_web_lifting', helpOnly: true, description: 'Help page only, not in the video: Rat holes "Bottom", Drilled hole (2) centre 30, radius 12, height 40; the column web lifting hole 300 below the joint (tolerance 10); moose plate height 400, tab plate height 200; horizontal bolt group location 130.',
    members: col('HEA400'), conns: [['T125', [0, 1], { rh: 'bottom', rt: 'drill', rc: 30, rr: 12, rhh: 40, wlv: 300, wlt: 10, mh: 400, th: 200, ph: 130 }]] },
  {
    name: 't125_v1', videoFaithful: true,
    description: 'Video 1 (Y8xp-cYg0AI, Gani sk, "Tekla 2021 Tutorial 20 | Connection with Example", mm): a column spliced (1:00); Moose splice (125), Picture clearance between the plates 80 (2:30); the drawing (4:00): PL10*180 moose and tab plates, 2 BOLTM16*45 at 70 with edges 30, 40 from the plate edge, the moose plate 250 below the bolt origin, the cope 34 + 30 below / above the joint, a D30 lifting hole 100 above the moose plate bottom; Rat holes None (5:15). The column size is not legible: IPE400 (400 between the flange faces on the drawing).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: col('IPE400'),
    conns: [['T125', [0, 1], { mt: 10, mb: 180, tt: 10, tb: 180, cl1: 0, cl2: 80, bolt: 16, beh: 40, bev: 30, bn: 2, bsp: '70', bml: 250, bce: 100, pv: 64, mlt: 14, mlv: 100, rh: 'none' }]],
  },
];
