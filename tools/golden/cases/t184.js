// Full depth (184) (Group 1, docs/steel/PARITY.md "T184"): Tekla's full depth shear tab between the main beam's flanges, the secondary cut
// from the main web and coped (web/v70/t129.js "T184", app FamT129). Standard / deep secondary / stiffener / skew 30 cases (rule B gated),
// then the video case (tests/steel/videos/T184/VIDEO_1.txt; one video + Tekla's help page).
'use strict';
const member = (set, extra) => ({ set, extra });
const MAIN = (prof) => member('BEAM', { prof, p1: [0, -3000, 7000], p2: [0, 3000, 7000] });
const SEC = (prof, deg) => { const a = (deg || 0) * Math.PI / 180; return member('BEAM', { prof, p1: [0, 0, 7000], p2: [6000 * Math.cos(a), 6000 * Math.sin(a), 7000] }); };
module.exports = [
  { name: 't184_std_ipe500_ipe300', description: 'IPE500 main beam, IPE300 secondary into its web, tops flush, Full depth (184) with the defaults: the tab between the main flanges, the secondary cut 20 from the web and coped.',
    members: [MAIN('IPE500'), SEC('IPE300')], conns: [['T184', [0, 1], {}]] },
  { name: 't184_deep_ipe450_ipe400', description: 'IPE450 main beam, IPE400 secondary, 3 rows at 75, tab 12, gaps 10 / 10.',
    members: [MAIN('IPE450'), SEC('IPE400')], conns: [['T184', [0, 1], { rows: 3, pitch: 75, t: 12, g2: 10, g3: 10 }]] },
  { name: 't184_stiff_ipe600_ipe330', description: 'IPE600 main beam, IPE330 secondary, a 10 mm stiffener on the main web\'s other side, 2 columns at 60.',
    members: [MAIN('IPE600'), SEC('IPE330')], conns: [['T184', [0, 1], { stt: 10, cols: 2, pitchH: 60 }]] },
  { name: 't184_skew30_ipe500_ipe300', description: 'IPE500 main beam, IPE300 secondary skewed 30 deg: the tab clipped on the web face, the secondary cut and coped parallel to the web.',
    members: [MAIN('IPE500'), SEC('IPE300', 30)], conns: [['T184', [0, 1], {}]] },
  {
    name: 't184_v1',
    description: 'Video 1 (cOJ7ymAG2q0, "Tekla Beam to Beam Shear Plate Bolt Connection Full depth (184)", 1:01, Tekla 2024): W150X18 girder (built-up equivalent BI152-5.8-102-7.1), a C150X12 secondary skewed into its web (an I stand-in IPE160 skewed 30 deg, NOT from the video: a channel); Full depth (184): Picture 1 13, 2 12.9, 3 15.9; Plates tab 10 (S.S., the thumbnail: a frame of the dialog); Bolts tolerance 1.59, Top 25, 2 rows at 60, bottom edge 25, horizontal edge 45. Values read by Gemini 3 Flash preview (static) without frames.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '00:56', where: 'status bar (Gemini read, read_v1_cOJ7ymAG2q0.json)', text: '1 bolt or a bolt group.' }],
      expect: [],
      symbol: 'yellow while selected (thumbnail); not read otherwise',
      noWarning: 'No warning read in the clip',
    },
    members: [MAIN('BI152-5.8-102-7.1'), SEC('IPE160', 30)],
    conns: [['T184', [0, 1], { g1: 13, g2: 12.9, g3: 15.9, t: 10, tol: 1.59, refV: 'Top', posV: 25, rows: 2, pitch: 60, e: 25, eh: 45, cols: 1 }]],
  },
];
