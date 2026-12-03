// Turnbuckle connection (126) (Splices, docs/steel/PARITY.md "T126 · Turnbuckle connection (126)"): new components ('t126: 1',
// web/v70/t126.js, app FamT126): a turnbuckle centred between two parallel rods, the rods cut back to the distance between the thread
// cuts, the thread zones. Standard / odd profile / sloped cases (rule B gated); the help-page-only cases; the video case (VIDEO_1.txt).
// The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b) => [{ set, extra: { prof, p1: a, p2: m } }, { set, extra: { prof, p1: m, p2: b } }];
module.exports = [
  { name: 't126_std_d20', description: 'Two D20 rods end to end, Turnbuckle connection (126) with the help defaults: turnbuckle 50 long, opening 30, outer diameter 40 (the rod + 2 x 10), opening width 19, thread cuts 100, 25 between them.',
    members: pair('BEAM', 'D20', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]), conns: [['T126', [0, 1], {}]] },
  { name: 't126_odd_d24_vertical', description: 'Two D24 rods end to end, vertical: turnbuckle 200 long, opening 110, outer diameter 56, opening width 28, thread cuts 80, 120 between them.',
    members: pair('COLUMN', 'D24', [0, 0, 0], [0, 0, 3000], [0, 0, 6000]), conns: [['T126', [0, 1], { tbl: 200, tbo: 110, tbd: 56, tbw: 28, tcl: 80, tcd: 120 }]] },
  { name: 't126_sloped_d16_diagonal', description: 'A D16 bracing rod rising 35 deg in plan and elevation, the turnbuckle mid-length: 150 long, opening 90, defaults otherwise.',
    members: pair('BRACING', 'D16', [0, 0, 0], [2000, 1400, 2400], [4000, 2800, 4800]), conns: [['T126', [0, 1], { tbl: 150, tbo: 90 }]] },
  // help page only, not in the video
  { name: 't126_help_no_thread_cut_smaller', helpOnly: true, description: 'Help page only, not in the video: Parameters "Threads are not cut" with "Thread is created 1 mm smaller"; turnbuckle 160 long, thickness 8.',
    members: pair('BEAM', 'D20', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]), conns: [['T126', [0, 1], { tcut: 'no', tsz: 'smaller', tbl: 160, tbt: 8 }]] },
  { name: 't126_help_no_cut_lhrh_single', helpOnly: true, description: 'Help page only, not in the video: threads not cut, thread size not changed (no thread zone), thread type LH - RH, single parts; turnbuckle 240 long, opening 0 (a closed sleeve).',
    members: pair('BEAM', 'D20', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000]), conns: [['T126', [0, 1], { tcut: 'no', tsz: 'same', thr: 'lhrh', tasm: 'single', tbl: 240, tbo: 0 }]] },
  {
    name: 't126_v1', videoFaithful: true,
    description: 'Video 1 (3CgJ6LdlP0w, HANNA TV1, "TEKLA TURNBUCKLE", mm): a diagonal bracing rod split for the turnbuckle (1:00); Turnbuckle connection (126) Picture: length 300, opening 120, outer diameter 50, opening width 30, thread cut 100, 100 between the thread cuts (2:30 - 5:30). The rod size is not legible: D20, diagonal in plan.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: pair('BRACING', 'D20', [0, 0, 5000], [2600, 2600, 5000], [5200, 5200, 5000]),
    conns: [['T126', [0, 1], { tbl: 300, tbo: 120, tbd: 50, tbw: 30, tcl: 100, tcd: 100, tcut: 'yes', thr: 'rhlh', tasm: 'assembly' }]],
  },
];
