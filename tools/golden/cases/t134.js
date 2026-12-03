// Bolted moment connection (134) (Group 3, docs/steel/PARITY.md "T134 · Bolted moment connection (134)"): new components ('t134: 1',
// web/v70/t134.js, app FamT134): the shear tab (FAM.ST with 134's Shear bolts), the flange plates over the deck fills, bolted to the beam
// flanges and welded to the main part, the Top / Bottom NS / FS stiffeners (C20's) at the plates. Standard / odd profile / sloped cases
// (rule B gated); the dialog-only cases; the video case from tests/steel/videos/T134/VIDEO_1.txt. The S9 comp cases stay in s9_mf_ha.js.
'use strict';
const COL = (prof, o) => ({ set: 'COLUMN', extra: Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, 6000] }, o || {}) });
const BM = (prof, p1, p2, o) => ({ set: 'BEAM', extra: Object.assign({ prof, p1, p2, rot: 'Top', plane: 'Middle', depth: 'Middle' }, o || {}) });
const IN = v => Math.round(v * 25.4 * 10) / 10;   // the video's imperial values
module.exports = [
  { name: 't134_std_heb300_ipe400', description: 'IPE400 beam into an HEB300 column flange (the column turned), Bolted moment connection (134) with the v70 defaults: shear tab 10 (3 M20 at 75, 50 edges, centred), flange plates 20 over the upper deck fill 10, 3 x 2 M20 per plate (50 from the beam end, 75 along, gauge 100), stiffeners Top / Bottom NS / FS as the plates.',
    members: [COL('HEB300', { rot: 'Top' }), BM('IPE400', [0, 0, 5000], [6000, 0, 5000])], conns: [['T134', [0, 1], {}]] },
  { name: 't134_odd_hea360_web_hea240', description: 'HEA240 beam into an HEA360 column web: the flange plates between the column flanges, only the far side stiffeners; flange plates 15 / 15 inset 10, no deck fill, M16 flange bolts 2 x 4 at 60 gauge 120, shear tab 12 with 2 rows at 70, 40 edges.',
    members: [COL('HEA360'), BM('HEA240', [0, 0, 5000], [5000, 0, 5000])],
    conns: [['T134', [0, 1], { tfp: 15, tfpl: 15, fpe: 10, dft: 0, fbolt: 16, fnr: 4, fsp: '60', fg: 120, t: 12, rows: 2, pitch: 70, e: 40 }]] },
  { name: 't134_sloped_ipe360_10deg', description: 'IPE360 rafter rising 10 deg from an HEB320 column flange: the plates follow the beam and end on the column face, 4 x 2 flange bolts at 80.',
    members: [COL('HEB320', { rot: 'Top' }), BM('IPE360', [0, 0, 5000], [6000, 0, 6058])], conns: [['T134', [0, 1], { fnr: 4, fsp: '80' }]] },
  // dialog only, not in the video
  { name: 't134_help_no_stiffeners', helpOnly: true, description: 'Dialog only, not in the video: Stiffener creation "No stiffeners are created", lower deck fill 8 x 150, upper deck fill 0.',
    members: [COL('HEB300', { rot: 'Top' }), BM('IPE400', [0, 0, 5000], [6000, 0, 5000])], conns: [['T134', [0, 1], { scr: 'none', dft: 0, dftl: 8, dfwl: 150 }]] },
  { name: 't134_help_shear_top', helpOnly: true, description: 'Dialog only, not in the video: shear bolts measured from the Top (80 under the beam top), 4 rows as a list, two columns at 70.',
    members: [COL('HEB300', { rot: 'Top' }), BM('IPE450', [0, 0, 5000], [6000, 0, 5000])], conns: [['T134', [0, 1], { refV: 'Top', posV: 80, rows: 4, pitch: 70, cols: 2, pitchH: 70 }]] },
  { name: 't134_help_stiffener_sizes', helpOnly: true, description: 'Dialog only, not in the video: stiffeners typed in (Top NS / FS 12 x 100, Bottom 15), with a gap for the web rounding (and none to the flanges), perpendicular to the main part, flange bolts 2 along at 90, gauge 120.',
    members: [COL('HEB300', { rot: 'Top' }), BM('IPE400', [0, 0, 5000], [6000, 0, 5000])],
    conns: [['T134', [0, 1], { stt1: 12, stb1: 100, stt4: 12, stb4: 100, stt2: 15, stt3: 15, ssh: 'gap', sgap2: 0, sor: 'perp', fnr: 2, fsp: '90', fg: 120 }]] },
  {
    name: 't134_v1', videoFaithful: true,
    description: 'Video 1 (Jp5LKPvpeoM, Gani sk, "Tekla Structures Tutorial 43 | How to Create Bolted Moment Connection", imperial): a W beam between two W columns, at the column flanges (1:00); Picture cut 1/2" (2:30); Flange Pl upper / lower 1/2" (6:30); the deck fill 7/16 x 6 1/2 (the shim on the top flange, 2:30); Stiffeners Top / Bottom NS / FS 1/4" (9:00); Shear Blt 3/4", 3 rows at 3", 2" edges, Middle, 1 1/2" horizontal (5:30); Flange Blt 3/4", 2 across at 4", 1 1/2" edges, 3 along (7:30). Profiles not legible (W16 beam): IPE400 into an HEB300 here, bolts M20.',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: [COL('HEB300', { rot: 'Top' }), BM('IPE400', [0, 0, 5000], [6000, 0, 5000])],
    conns: [['T134', [0, 1], { bolt: 20, fbolt: 20, gap: IN(0.5), tfp: IN(0.5), tfpl: IN(0.5), dft: IN(7 / 16), dfw: IN(6.5), stt1: IN(0.25), stt2: IN(0.25), stt3: IN(0.25), stt4: IN(0.25),
      rows: 3, pitch: IN(3), e: IN(2), refV: 'Middle', posV: 0, eh: IN(1.5), fng: 2, fg: IN(4), fe: IN(1.5), fx: IN(2), fnr: 3, fsp: String(IN(3)) }]],
  },
];
