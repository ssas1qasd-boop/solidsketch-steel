// Welded to top flange (147) (Group 1, docs/steel/PARITY.md "T147"): the ST tab welded to the main beam's web and top flange (v70 FAM.ST
// chain 'v70 T147', app Fam.st): standard / deep main / chamfer 25 cases (rule B gated), then the video case (tests/steel/videos/T147/
// VIDEO_1.txt; one video + Tekla's help page).
'use strict';
const member = (set, extra) => ({ set, extra });
const MAIN = (prof) => member('BEAM', { prof, p1: [0, -3000, 7000], p2: [0, 3000, 7000] });
const SEC = (prof) => member('BEAM', { prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] });
module.exports = [
  { name: 't147_std_ipe500_ipe300', description: 'IPE500 main beam, IPE300 secondary, tops flush, Welded to top flange (147) with the defaults: the tab up to the top flange, chamfered at the web corner, the secondary cut 20.',
    members: [MAIN('IPE500'), SEC('IPE300')], conns: [['T147', [0, 1], {}]] },
  { name: 't147_deep_ipe600_ipe400', description: 'IPE600 main beam, IPE400 secondary, 4 rows at 70, tab 12.',
    members: [MAIN('IPE600'), SEC('IPE400')], conns: [['T147', [0, 1], { rows: 4, pitch: 70, t: 12 }]] },
  { name: 't147_chamfer30_hea400_ipe270', description: 'HEA400 main beam (root radius 27), IPE270 secondary, chamfer 30, 2 rows at 70.',
    members: [MAIN('HEA400'), SEC('IPE270')], conns: [['T147', [0, 1], { c147: 30, rows: 2, pitch: 70 }]] },
  {
    name: 't147_v1',
    description: 'Video 1 (KYdjYuRgjAs, Tawatchai Pinpiti, "tekla appendix 15 Beam To Beam component 147", 41:08, inch): W24X55 main beam, W16X31 secondary (built-up equivalents BI598.2-9.9-178-12.8 / BI403.4-7-140.3-11.2, NOT catalog sections), tops flush; Welded to top flange (147): Picture gap 1" (25.4); no stiffeners; Plates t 1/2" (12.7) A572-GR50; Bolts 7/8" (M22), A325N, tolerance 1/16", 4 rows at 3" (76.2), edge 1 1/2" (38.1); the detail drawing (another upload of the same video, GuJKYGDLnMw thumbnail): 4 at 3" typ., 1 1/2" min. Values read by Gemini 3 Flash preview (pass 1, static) without frames.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '12:12', where: 'status bar (Gemini pass-1 read, read_v1_KYdjYuRgjAs.json)', text: 'Component 147 created' }],
      expect: [],
      symbol: 'green (12:12 .. 28:39)',
      noWarning: 'No warning read',
    },
    members: [MAIN('BI598.2-9.9-178-12.8'), SEC('BI403.4-7-140.3-11.2')],
    conns: [['T147', [0, 1], { gap: 25.4, t: 12.7, bolt: 22, tol: 1.5875, rows: 4, pitch: 76.2, e: 38.1 }]],
  },
];
