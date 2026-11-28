// End plate (29) (Group 1, docs/steel/PARITY.md "T29 · End plate (29)"): Tekla's End plate (29) dialog, the plate from the bolt group when
// Picture 1 / 2 are blank, vertical reference Default = centred, the "Stiffeners" row (column stiffeners when one of t / b / h is given).
// Standard / odd profile / sloped / beam web / skewed cases with the defaults (rule B gated), then the video examples
// (tests/steel/videos/T29/VIDEO_1.txt, VIDEO_2.txt).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = member('COLUMN', { prof: 'HEA300', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] });
const beam = (prof, o) => member('BEAM', Object.assign({ prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] }, o || {}));
module.exports = [
  { name: 't29_std_hea300_ipe360', description: 'HEA300 column, IPE360 beam on its flange, End plate (29) with the defaults (Picture blank: the plate from the bolt group, centred; gap 0).',
    members: [COL, beam('IPE360')], conns: [['T29', [0, 1], {}]] },
  { name: 't29_odd_heb200_ipe270_stiff', description: 'HEB200 column, IPE270 beam on its flange, 3 rows at 70, edge 40, Stiffeners t 12 (column stiffeners, full width / depth).',
    members: [member('COLUMN', { prof: 'HEB200', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] }), beam('IPE270')], conns: [['T29', [0, 1], { rows: 3, pitch: 70, e: 40, stt1: 12 }]] },
  { name: 't29_sloped_hea300_ipe360_10deg', description: 'HEA300 column, IPE360 rafter at 10 deg on its flange, 4 x 2 at 80, centred (Default).',
    members: [COL, member('RAFTER', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 8058] })], conns: [['T29', [0, 1], { rows: 4, pitches: '80 80 80' }]] },
  { name: 't29_beam_web_ipe500_ipe300', description: 'IPE500 main beam, IPE300 floor beam into its web (coped), End plate (29) with the defaults (the plate clear of the main beam\'s flanges and web rounding).',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), beam('IPE300')], conns: [['T29', [0, 1], {}]] },
  { name: 't29_skew_hea300_ipe300_10deg', description: 'HEA300 column, IPE300 beam skewed 10 deg in plan into its flange, 3 rows at 80: the plate on the column face, the beam end cut to the skew (owner 2026-11-28).',
    members: [COL, member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [5908.8, 1041.9, 7000] })], conns: [['T29', [0, 1], { rows: 3, pitch: 80 }]] },
  {
    name: 't29_v2',
    description: 'Video 2 (G7ILRDoE0GU, YounghoSsam, Korean UI): UC305*305*118 column, UB203*102*23 beam on its flange (read from the detail drawing the presenter models from, 01:23 / 03:23; not in the catalog: built-up equivalents BI314.5-12-307.4-18.7 / BI203.2-5.4-101.8-9.3, the real dimensions without the root radius). Picture: gap 1 (02:43 / 07:11 reads), 1 / 2 blank; Parts: End plate t 10, b 120, h 230 (owner frames), Stiffeners t 10 after Modify (column stiffeners); Bolts: M16 T.S.B (not in the list: 8.8), tolerance 2, thread Yes, Site; vertical Default (centred), edges 60 / 60, 3 at 55; horizontal Middle, edges 30 / 30, 2 at 60 (owner frame G7IL_bolts.png; the drawing 60 / 55 / 55 / 60 and 30 / 60 / 30, 6 x Ø18 for M16). Tekla bolt length.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '06:44 / 06:55', where: 'status bar (gemini-3-flash-preview reads; no message beyond the pick prompts)', text: '(no warning)' }],
      expect: [],
      level: 1,   // green (06:44, 06:55)
      symbol: 'green (06:44, 06:55)',
    },
    members: [member('COLUMN', { prof: 'BI314.5-12-307.4-18.7', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7000] }), member('BEAM', { prof: 'BI203.2-5.4-101.8-9.3', p1: [0, 0, 6000], p2: [6000, 0, 6000] })],
    conns: [['T29', [0, 1], { tp: 10, epb: 120, eph: 230, gap: 1, ext: '', extb: '', stt1: 10, bolt: 16, grade: '8.8', tol: 2, sw: 'Site', refV: 'Default', posV: '', e: 60, rows: 3, pitch: 55, pitches: '', refH: 'Middle', posH: 0, side: 30, cols: 2, gauge: 60, blrule: 'tekla' }]],
  },
];
