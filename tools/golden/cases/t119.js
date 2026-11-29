// Stub connection (119) (Group 1, docs/steel/PARITY.md "T119 · Stub connection (119)"): v69's end plate with a "STUB PLATE" replaced by
// Tekla's stub (web/v70/t119.js, app FamT119): top / bottom / middle plates welded to the main part, end plate 1 on the stub, end plate 2
// on the secondary, bolted together; column stiffeners at the stub's flange levels. Standard / odd profile / sloped / beam web / skewed
// cases with the defaults (rule B gated); the video cases are added from tests/steel/videos/T119/VIDEO_1.txt and VIDEO_2.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = member('COLUMN', { prof: 'HEA300', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] });
const beam = (prof, o) => member('BEAM', Object.assign({ prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] }, o || {}));
module.exports = [
  { name: 't119_std_hea300_ipe360', description: 'HEA300 column, IPE360 beam on its flange, Stub connection (119) with the defaults: stub 100 long (the IPE360\'s flanges and web as plates), end plates 20 thick, auto rows at 70 centred, gauge 90; column stiffeners (Full).',
    members: [COL, beam('IPE360')], conns: [['T119', [0, 1], {}]] },
  { name: 't119_odd_heb200_ipe270', description: 'HEB200 column, IPE270 beam on its flange, stub 150, end plates 15 / 12, plates 12 / 12 / 8, 3 rows at 70, Top 50.',
    members: [member('COLUMN', { prof: 'HEB200', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] }), beam('IPE270')],
    conns: [['T119', [0, 1], { d1: 150, tp: 15, tp2: 12, ttp: 12, tbp: 12, tmp: 8, rows: 3, pitch: 70, refV: 'Top', posV: 50 }]] },
  { name: 't119_sloped_hea300_ipe360_10deg', description: 'HEA300 column, IPE360 rafter at 10 deg on its flange, Stub connection (119), 3 rows at 80, Middle.',
    members: [COL, member('RAFTER', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 8058] })], conns: [['T119', [0, 1], { rows: 3, pitch: 80 }]] },
  { name: 't119_beam_web_ipe500_ipe300', description: 'IPE500 main beam, IPE300 floor beam into its web (coped), Stub connection (119) with the defaults (no column stiffeners: the main part is a beam).',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), beam('IPE300')], conns: [['T119', [0, 1], {}]] },
  { name: 't119_skew_hea300_ipe300_10deg', description: 'HEA300 column, IPE300 beam skewed 10 deg in plan into its flange: the stub square to the column face, the end plates parallel to the face, the beam end cut to them.',
    members: [COL, member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [5908.8, 1041.9, 7000] })], conns: [['T119', [0, 1], { rows: 3, pitch: 70 }]] },
  {
    name: 't119_v1',
    description: 'Video 1 (mSadxBSb5kM, Gani sk, inch): W16X50 column, W16X50 beam into its WEB (built-up equivalents BI413-9.7-179.6-16 with the W16X50 dimensions, NOT the catalog section); Picture 1 stub 10" (254); the top / bottom plates fill the clear width between the column flanges at the web and taper to the beam\'s flange width, straight 3 1/2" (88.9, measured by the presenter at 10:12, frame 9:59) before end plate 1; Parts top / bottom / middle plate 1/4" (6.35), end plates 1/2" (12.7); Bolts 5/8" (M16), tolerance 1/16", Middle, 3 at 5" (127), edges 4" (101.6) top and bottom, 2 across at 4" (101.6), edge 2" (50.8): the end plates 18" x 8" from the bolts and edges.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '09:00', where: 'status bar (gemini-3.6-flash static read, read_v1.json)', text: 'Information: polygon depth value put as zero' }],
      expect: [],
      symbol: 'green (09:03, selected; gemini-3.6-flash)',
      noWarning: 'Tekla shows only the information line on the status bar, no warning',
    },
    members: [member('COLUMN', { prof: 'BI413-9.7-179.6-16', p1: [0, 0, 0], p2: [0, 0, 7500] }), member('BEAM', { prof: 'BI413-9.7-179.6-16', p1: [0, 0, 7000], p2: [6000, 0, 7000] })],
    conns: [['T119', [0, 1], { d1: 254, ttp: 6.35, tbp: 6.35, tmp: 6.35, tp: 12.7, tp2: 12.7, bolt: 16, tol: 1.5875, refV: 'Middle', posV: '', rows: 3, pitch: 127, pitches: '', e: 101.6, eb: 101.6, cols: 2, gauge: 101.6, side: 50.8 }]],
  },
];
