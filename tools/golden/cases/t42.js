// Column splice (42) (Splices, docs/steel/PARITY.md "T42 · Column splice (42)"): new components ('t42: 1', web/v70/t42.js, app FamT42):
// web plates on both sides of the webs and flange plates on the outer faces, bolted to both parts (Web bolts / Flange bolts tabs along each
// part from the joint), shim plates where the depths differ, the lifting hole. Standard / odd profile / sloped cases (rule B gated); the
// dialog-only cases; the video case (VIDEO_1.txt). The S9 comp cases stay in s9_sp_pu.js.
'use strict';
const pair = (set, prof, a, m, b, o, prof2) => [{ set, extra: Object.assign({ prof, p1: a, p2: m }, o || {}) }, { set, extra: Object.assign({ prof: prof2 || prof, p1: m, p2: b }, o || {}) }];
const col = (prof, prof2) => pair('COLUMN', prof, [0, 0, 0], [0, 0, 4000], [0, 0, 8000], null, prof2);
module.exports = [
  { name: 't42_std_heb300_column', description: 'An HEB300 column spliced at +4000, Column splice (42) with the v70 defaults: gap 0, web plates 10 on both sides (190 across the clear web), flange plates 15 x 300, 2 x 2 M20 at 70 on each part (edges 50).',
    members: col('HEB300'), conns: [['T42', [0, 1], {}]] },
  { name: 't42_odd_ipe360_beam', description: 'Two IPE360 beams end to end (a beam splice): gap 10, web plates 8, 3 rows at 70 x 2 across at 120, flange plates 12 x 170 with 2 x 3 M20 at 80 each side.',
    members: pair('BEAM', 'IPE360', [0, 0, 5000], [3000, 0, 5000], [6000, 0, 5000], { rot: 'Top', plane: 'Middle', depth: 'Middle' }), conns: [['T42', [0, 1], { gap: 10, twp: 8, wnM: 3, wpM: '70', wph: '120', tfp: 12, fnM: 3, fpM: '80', fph: '100' }]] },
  { name: 't42_sloped_ipe400_10deg', description: 'An IPE400 rafter rising 10 deg, spliced mid-span: the plates square to the rafter, gap 5, web bolts 3 at 80, flange bolts 2 at 100.',
    members: pair('RAFTER', 'IPE400', [0, 0, 5000], [3000, 0, 5529], [6000, 0, 6058], { rot: 'Top', plane: 'Middle', depth: 'Middle' }), conns: [['T42', [0, 1], { gap: 5, wnM: 3, wpM: '80', fpM: '100' }]] },
  // dialog only, not in the video
  { name: 't42_help_shims_different_depths', helpOnly: true, description: 'Dialog only, not in the video: HEB300 main, HEB260 secondary (centred): shim plates 20 on the secondary flanges under the flange plates (the depth difference).',
    members: col('HEB300', 'HEB260'), conns: [['T42', [0, 1], { gap: 5 }]] },
  { name: 't42_help_lifting_hole_right', helpOnly: true, description: 'Dialog only, not in the video: Parameters "Lifting hole is created" (diameter 50, 40 off the centre line, 80 from the plate end) and "Right side web plate is created".',
    members: col('HEB300'), conns: [['T42', [0, 1], { lift: 'yes', ld: 50, lx: 40, ly: 80, wside: 'Right', wnS: 3, wpS: '70' }]] },
  { name: 't42_help_picture_lengths_shim', helpOnly: true, description: 'Dialog only, not in the video: Picture web plates 250 on the main part, 350 on the secondary; shim plate 25 typed (HEB300 / HEB260: 5 packing on the deeper part too).',
    members: col('HEB300', 'HEB260'), conns: [['T42', [0, 1], { lw1: 250, lw2: 350, tsh: 25, wnS: 3, wpS: '90' }]] },
  {
    name: 't42_v1', videoFaithful: true,
    description: 'Video 1 (ew1yPX1F9M4, Tritio Darma, "TUTORIAL TEKLA STRUCTURE - COMPONENT COLUMN SPLICE (42)", mm): H-300X150X6.5X9 columns (11:45); Picture gap 20, web plates 300 / 300 (2:15); Parts web plates 15 x 280, flange plates 15 x 150 x 800 (4:15); Web bolts M20 tolerance 5, 2 at 150 across, 2 at 100 on the main part, 3 at 100 on the secondary (13:00); Flange bolts M20, 2 at 80 across, 2 at 300 along each part (11:45). The H-300 section is not in the catalog (and its root radius leaves under 280 clear): IPE360 here.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: col('IPE360'),
    conns: [['T42', [0, 1], { gap: 20, lw1: 300, lw2: 300, twp: 15, bwp: 280, tfp: 15, bfp: 150, hfp: 800, bolt: 20, tol: 5, wnc: 2, wph: '150', wnM: 2, wpM: '100', wnS: 3, wpS: '100', fbolt: 20, fnc: 2, fph: '80', fnM: 2, fpM: '300', fnS: 2, fpS: '300' }]],
  },
];
