// Splice connection (77) (Splices, docs/steel/PARITY.md "T77 · Splice connection (77)"): new components ('t77: 1', web/v70/t77.js, app FamT77):
// external and internal flange plates (top / bottom), web plates, spacers where the parts differ, bolted or welded; the gap type; the
// lifting hole. Standard / odd profile / sloped cases (rule B gated); the dialog-only cases; the video case (VIDEO_1.txt). The S9 comp cases
// stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o, prof2) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o || {}) }, { set, extra: Object.assign({ prof: prof2 || prof, p1: m, p2: b }, o || {}) }];
const beam = (prof, prof2) => pair('BEAM', prof, [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000], { rot: 'Top', plane: 'Middle', depth: 'Middle' }, prof2);
module.exports = [
  { name: 't77_std_ipe400', description: 'Two IPE400 beams end to end, Splice connection (77) with the v70 defaults: gap 5 (center fit), flange plates 10 external and internal, web plates 10 both sides, M20: web 3 at 85 x 3 at 85 each part, flange gauge 75 edge 45, 3 at 85 each part.',
    members: beam('IPE400'), conns: [['T77', [0, 1], {}]] },
  { name: 't77_odd_heb300_column', description: 'An HEB300 column spliced at +4000: gap 10, flange plates 15 / 12, web plates 12, M24: 2 per side across at 60 (gauge 100, edge 40), 2 at 90 along; web 2 at 90 vertical.',
    members: pair('COLUMN', 'HEB300', [0, 0, 0], [0, 0, 4000], [0, 0, 8000]), conns: [['T77', [0, 1], { gap: 10, tte: 15, tbe: 15, tti: 12, tbi: 12, twp: 12, bolt: 24, fn: 2, fpa: '60', fg: 100, fe: 40, fnM: 2, fpM: '90', wnr: 2, wpr: '90', wnM: 2, wpM: '90' }]] },
  { name: 't77_sloped_ipe360_10deg', description: 'An IPE360 rafter rising 10 deg, spliced mid-span: the plates square to the rafter, web 2 at 100 vertical, flange 4 at 80 along each part.',
    members: pair('RAFTER', 'IPE360', [0, 0, 5000], [3000, 0, 5529], [6000, 0, 6058], { rot: 'Top', plane: 'Middle', depth: 'Middle' }), conns: [['T77', [0, 1], { wnr: 2, wpr: '100', fnM: 4, fpM: '80' }]] },
  // dialog only, not in the video
  { name: 't77_help_offset_fit_welded_web', helpOnly: true, description: 'Dialog only, not in the video: Picture gap 10 "Offset fit: only the secondary part is cut"; Parameters "Web plates are welded/bolted" (welded to the main part, bolted to the secondary); web plates on the front side only.',
    members: beam('IPE400'), conns: [['T77', [0, 1], { gap: 10, gapt: 'offsetS', watt: 'welded', wside: 'Front' }]] },
  { name: 't77_help_welded_flanges_lifting_hole', helpOnly: true, description: 'Dialog only, not in the video: Parameters "Flange plates are welded" (no flange bolts, welds to both parts), lifting hole in the secondary part side (diameter 50, 60 above the web centre line, 120 from the secondary end), no internal plates (0), main part cut only.',
    members: beam('IPE400'), conns: [['T77', [0, 1], { fatt: 'welded', tti: 0, tbi: 0, lift: 'S', ld: 50, lv: 60, lh: 120, gapt: 'offsetM' }]] },
  { name: 't77_help_spacers_different_parts', helpOnly: true, description: 'Dialog only, not in the video: HEB300 main, HEA300 secondary (centred): flange spacers 5 on the secondary flanges under the external plates, web spacers 1.25 on the thinner web, separate internal plates on each part.',
    members: beam('HEB300', 'HEA300'), conns: [['T77', [0, 1], { wnr: 2, wpr: '85' }]] },
  {
    name: 't77_v1', videoFaithful: true,
    description: 'Video 1 (QSZ4cPNItjM, MJQ Machinery, "Tekla2021/How to create 77 splice connection", mm): two ISMB300 beams end to end (1:15); Parts top / bottom external and internal flange plates 10 (3:20); Web bolts M20 tolerance 2, 3 at 85 vertical with edge 50, 50 / 3 at 85 / 50 along each part (6:00, the model 9:00: 50 / 85 / 85 / 320 and 50 / 85 / 85 / 50); Flange bolts M20 tolerance 2, gauge 75, edge 45, 1 per side, 50 / 3 at 85 / 50 along each part (8:00). ISMB300 is not in the catalog, and its root radius leaves under 270 for the web plate: IPE360 here.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: beam('IPE360'),
    conns: [['T77', [0, 1], { gap: 5, tte: 10, tti: 10, tbe: 10, tbi: 10, bolt: 20, tol: 2, wev: 50, wnr: 3, wpr: '85', weM: 50, woM: 50, wnM: 3, wpM: '85', weS: 50, woS: 50, wnS: 3, wpS: '85', fbolt: 20, fg: 75, fe: 45, fn: 1, feM: 50, foM: 50, fnM: 3, fpM: '85', feS: 50, foS: 50, fnS: 3, fpS: '85' }]],
  },
];
