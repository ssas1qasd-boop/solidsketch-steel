// Seat type 5 (60) (Group 2, docs/steel/PARITY.md "T60 · Seat type 5 (60)"): v69's seat angle on a column face replaced by Tekla's 60
// (web/v70/t60.js, app FamT60) for new components on a main beam: the seat angle on the main's top flange, the secondary's web standing
// on it (its lower part cut back past the vertical leg), bolts down through the seat and the main flange. Standard / odd profile / skewed
// cases (rule B gated); the dialog-only cases (help page 404: options in the video's dialog that the video leaves at 0 / blank); the video
// case from tests/steel/videos/T60/VIDEO_1.txt. v69's seats on a column face (s9 t60_*) are unchanged.
'use strict';
const member = (set, extra) => ({ set, extra });
const TOP = 5000;
// the main beam along Y (reference line on its top), the secondary along X over its top flange, its top dz above
const MAIN = prof => member('BEAM', { prof, p1: [0, -3000, TOP], p2: [0, 3000, TOP] });
const SEC = (prof, dz, deg, x0) => { const a = (deg || 0) * Math.PI / 180, s = x0 === undefined ? -40 : x0;
  return member('BEAM', { prof, p1: [s * Math.cos(a), s * Math.sin(a), TOP + dz], p2: [4000 * Math.cos(a), 4000 * Math.sin(a), TOP + dz] }); };
const W16 = 'BI406-7.9-178-12.8';
module.exports = [
  { name: 't60_std_ipe400_ipe360', description: 'IPE400 main beam, an IPE360 secondary over its top flange (top 150 higher), Seat type 5 (60) with the v70 defaults: seat L100*100*10, 1 x 2 bolts M20 (50 from the heel, 100 across, edges 50), the secondary cut back past the vertical leg.',
    members: [MAIN('IPE400'), SEC('IPE360', 150)], conns: [['T60', [0, 1], { bolt: 20 }]] },
  { name: 't60_odd_hea300_ipe300_m16', description: 'HEA300 main beam, IPE300 secondary (top 100 higher), M16 bolts 2 along at 40 x 2 across at 80, seat L120*80*8.',
    members: [MAIN('HEA300'), SEC('IPE300', 100)], conns: [['T60', [0, 1], { bolt: 16, bnh: 2, bsh: '40', be1: 30, bsv: '80', bet: 40, beb: 40, pt: 8, pb: 80, ph: 120 }]] },
  { name: 't60_skew_ipe400_ipe360_30deg', description: 'The standard joint with the secondary turned 30 deg in plan: the seat and the cuts stay square to the main beam, the bolts centred on the secondary web.',
    members: [MAIN('IPE400'), SEC('IPE360', 150, 30)], conns: [['T60', [0, 1], { bolt: 20 }]] },
  // dialog only, not in the video (help page 404): options the video's dialog shows at 0 / blank
  { name: 't60_help_gap', helpOnly: true, description: 'Dialog only, not in the video: the secondary end 20 from the seat toe (Picture top). (Picture left, the seat Z offset, is covered with no bolts in t60_help_no_bolts: with bolts it leaves air on the shank.)',
    members: [MAIN('IPE400'), SEC('IPE360', 150)], conns: [['T60', [0, 1], { bolt: 20, g1: 20 }]] },
  { name: 't60_help_cut_length', helpOnly: true, description: 'Dialog only, not in the video: the secondary cut length 160 from the main web (Picture bottom) instead of past the vertical leg.',
    members: [MAIN('IPE400'), SEC('IPE360', 150)], conns: [['T60', [0, 1], { bolt: 20, c3: 160 }]] },
  { name: 't60_help_no_bolts', helpOnly: true, description: 'Dialog only, not in the video: no bolts (across 0): the seat 160 long (Parts: seat length if no bolts), 3 over the flange (Bolts: seat Z offset if no bolts), welded to the main part.',
    members: [MAIN('IPE400'), SEC('IPE360', 150)], conns: [['T60', [0, 1], { bolt: 20, bnv: 0, sl: 160, szn: 3 }]] },
  { name: 't60_help_eliminate', helpOnly: true, description: 'Dialog only, not in the video: HEA300 main, seat L130*100*10, 2 along (30 from the heel, 45 apart) x 3 across at 60 (edges 40): bolts 2 and 5 (the middle ones, on the secondary web line) eliminated ("2 5").',
    members: [MAIN('HEA300'), SEC('IPE360', 150)], conns: [['T60', [0, 1], { bolt: 16, bnh: 2, bsh: '45', be1: 30, bnv: 3, bsv: '60', bet: 40, beb: 40, ph: 130, elim: '2 5' }]] },
  { name: 't60_help_edge_tolerance', helpOnly: true, description: 'Dialog only, not in the video: HEA300 main, seat L150*100*10, 2 along (40 from the heel, 60 apart) with the edge tolerance 35: the row 30 from the main flange tip is deleted, the row 50 from the toe kept.',
    members: [MAIN('HEA300'), SEC('IPE360', 150)], conns: [['T60', [0, 1], { bolt: 20, bnh: 2, bsh: '60', be1: 40, ph: 150, etol: 35 }]] },
  { name: 't60_help_offset', helpOnly: true, description: 'Dialog only, not in the video: the bolt group 20 off the secondary web line across (the left box of the Bolts picture), edges 60 / 60.',
    members: [MAIN('IPE400'), SEC('IPE360', 150)], conns: [['T60', [0, 1], { bolt: 20, bdv: 20, bet: 60, beb: 60 }]] },
  {
    name: 't60_v1', videoFaithful: true,
    description: 'Video (ydbu5ZglvpE, Gani sk, "Tekla Structures Tutorial: Seat Type 5 (60)", inch): W16X40 main beam (built-up BI406-7.9-178-12.8 here), a W16X40 secondary over its top flange (top 200 higher here: the video moves it up, the value is not legible); Parts seat profile L 5 x 3 15/16 x 3/16 (127 x 100 x 4.8, typed at 3:00); Bolts 7/8" (M22 here) A325N, tolerance 1/16, slotted / parallel, 1 along at 2" (50.8) from the heel, 2 across at 4 1/2" (114.3) with 2" edges (4:10).',
    videoStatus: { tekla: [{ t: '04:40', where: 'frame bd_ydbu5ZglvpE_4-40.png', text: '' }], expect: [], symbol: 'green (2:00 yellow before the values, 4:40 green)', noWarning: 'Status bar 2:00-4:30: "Bolt edge distance of the bolt with id ... is too small" (with the blank defaults; gone at 4:40 after the values)' },
    members: [MAIN(W16), SEC(W16, 200)],
    conns: [['T60', [0, 1], { bolt: 22, pt: 4.8, pb: 100, ph: 127, bnh: 1, be1: 50.8, bnv: 2, bsv: '114.3', bet: 50.8, beb: 50.8 }]],
  },
];
