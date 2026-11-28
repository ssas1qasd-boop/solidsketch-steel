// End plate (101) (Group 1, docs/steel/PARITY.md "T101 · End plate (101)"): Tekla's End plate (101) dialog and its blank Picture 2 (the
// plate's upper / lower edge from the bolt group). Standard / odd profile / sloped / beam web / skewed cases with the defaults (rule B
// gated), then the one video example (tests/steel/videos/T101/VIDEO_1.txt). No second video exists (34 YouTube queries, 20 videos screened):
// Tekla's help page conn_101_help is the second reference (its dialog layout and defaults: gap 2, Picture 2 blank, reference Top).
// Tekla's default gap 2 in every case: rule B subtracts the component's own configured gap from the air along its bolts (owner
// 2026-11-28); t101_gap5 is the golden case for that rule (5 mm of configured gap, 0 failures).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = member('COLUMN', { prof: 'HEA300', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] });
const beam = (prof, o) => member('BEAM', Object.assign({ prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] }, o || {}));
module.exports = [
  { name: 't101_std_hea300_ipe360', description: 'HEA300 column, IPE360 beam on its flange, End plate (101) with the defaults (Picture 2 blank: the plate from the bolt group; gap 2).',
    members: [COL, beam('IPE360')], conns: [['T101', [0, 1], {}]] },
  { name: 't101_odd_heb200_ipe270', description: 'HEB200 column, IPE270 beam on its flange, 3 rows at 70, edge 40.',
    members: [member('COLUMN', { prof: 'HEB200', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] }), beam('IPE270')], conns: [['T101', [0, 1], { rows: 3, pitch: 70, e: 40 }]] },
  { name: 't101_sloped_hea300_ipe360_10deg', description: 'HEA300 column, IPE360 rafter at 10 deg on its flange, Middle bolt group 4 x 2 at 80.',
    members: [COL, member('RAFTER', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 8058] })], conns: [['T101', [0, 1], { refV: 'Middle', rows: 4, pitches: '80 80 80' }]] },
  { name: 't101_beam_web_ipe500_ipe300', description: 'IPE500 main beam, IPE300 floor beam into its web (coped), End plate (101) with the defaults (the plate kept 10 mm clear of the main beam\'s flanges).',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), beam('IPE300')], conns: [['T101', [0, 1], {}]] },
  { name: 't101_skew_hea300_ipe300_10deg', description: 'HEA300 column, IPE300 beam skewed 10 deg in plan into its flange, Middle 3 rows at 80, Picture 2 top 10 (given) / bottom blank: the plate on the column face, the beam end cut to the skew (owner 2026-11-28).',
    members: [COL, member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [5908.8, 1041.9, 7000] })], conns: [['T101', [0, 1], { refV: 'Middle', rows: 3, pitch: 80, ext: 10 }]] },
  { name: 't101_gap5_hea300_ipe360', description: 'Rule B golden for the configured gap (owner 2026-11-28): HEA300 column, IPE360 beam, End plate (101) with gap 5: 5 mm of air between the plate and the flange on every bolt, subtracted by rule B (0 failures); any other air still fails.',
    members: [COL, beam('IPE360')], conns: [['T101', [0, 1], { gap: 5 }]] },
  {
    name: 't101_v1',
    description: 'Video 1 (GhD-Ba6Mr2s, Dizar Smart, Tekla Educational, mm): column and beam framing into its FLANGE, square, level. Profiles never named in the video (owner 2026-11-28: stand-ins, NOT FROM THE VIDEO; owner frames: the plate PL10*150 SS400 about as tall as the beam, so about 300; one gemini-3.6-flash read "HEB200 / IPE200, visual inspection"; gemini-3.8-flash: not shown): HEB200 / IPE300 stand in (with the video\'s own bolts, 3 at 90 centred and edge 60, Picture 2 blank gives a 300 mm plate; on an IPE200 the outer nuts would sit in the beam flanges while Tekla shows green). Picture as Tekla\'s defaults (gap 2, 2 blank); End plate t 10 (00:54); Bolts M16 H.T.B (not in SolidSketch\'s list: 8.8), tolerance blank = the default 2 (owner frames 01:45 / 02:10; the models\' "0.00" were the slot boxes), thread in mat Yes, Site; vertical: edge 60 (01:42), 3 bolts at 90 (01:44-01:45), reference Top -> Middle (02:00); horizontal: edge 30 (02:08); horizontal number / spacing blank (Tekla\'s default; the dialog picture shows 2 columns): 2 across at 90 (b 150 = 30 + 90 + 30, the PL10*150 of the property pane at 01:23; the 3D views show only the near side of the web). Tekla bolt length.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '02:40-03:04', where: 'status bar (gemini-3.6-flash reread_focus_GhD-Ba6Mr2s.json; gemini-3.8-flash read_x_GhD-Ba6Mr2s.json; no frame)', text: '"1 + 0 object(s) selected" only: no warning' }],
      expect: [],
      level: 1,   // green (00:18, 02:40; both models)
      symbol: 'green (00:18 not selected, both models; 02:40 selected, gemini-3.6-flash and gemini-3.8-flash)',
      noWarning: 'Tekla shows no warning after the Modify at 02:44 / OK at 02:58.',
    },
    members: [member('COLUMN', { prof: 'HEB200', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7000] }), member('BEAM', { prof: 'IPE300', p1: [0, 0, 6000], p2: [6000, 0, 6000] })],
    conns: [['T101', [0, 1], { tp: 10, gap: 2, ext: '', extb: '', bolt: 16, grade: '8.8', tol: '', thr: 1, sw: 'Site', e: 60, rows: 3, pitch: 90, pitches: '', refV: 'Middle', posV: '', side: 30, cols: 2, gauge: 90, refH: 'Middle', posH: 0, blrule: 'tekla' }]],
  },
];
