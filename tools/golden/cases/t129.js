// Beam with stiffener (129) (Group 1, docs/steel/PARITY.md "T129 · Beam with stiffener (129)"): Tekla's full depth shear tab on a main
// beam's web (web/v70/t129.js, app FamT129): standard / deep secondary / stiffener / 2 columns cases (rule B gated), then the video cases.
'use strict';
const member = (set, extra) => ({ set, extra });
const MAIN = (prof) => member('BEAM', { prof, p1: [0, -3000, 7000], p2: [0, 3000, 7000] });
const SEC = (prof) => member('BEAM', { prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] });
module.exports = [
  { name: 't129_std_ipe500_ipe300', description: 'IPE500 main beam, IPE300 secondary into its web, tops flush, Beam with stiffener (129) with the defaults: full depth tab between the main flanges, out past the flange edge, the secondary 10 beyond it.',
    members: [MAIN('IPE500'), SEC('IPE300')], conns: [['T129', [0, 1], {}]] },
  { name: 't129_deep_ipe450_ipe400', description: 'IPE450 main beam, IPE400 secondary (nearly as deep): 3 rows at 75, tab plate 12.',
    members: [MAIN('IPE450'), SEC('IPE400')], conns: [['T129', [0, 1], { rows: 3, pitch: 75, t: 12 }]] },
  { name: 't129_stiff_ipe600_ipe330', description: 'IPE600 main beam, IPE330 secondary, a 10 mm beam stiffener on the main web\'s other side, 2 columns at 60.',
    members: [MAIN('IPE600'), SEC('IPE330')], conns: [['T129', [0, 1], { stt: 10, cols: 2, pitchH: 60 }]] },
  { name: 't129_top_hea400_ipe270', description: 'HEA400 main beam, IPE270 secondary, Top 60, 2 rows at 70, gap 15, corner distance 20.',
    members: [MAIN('HEA400'), SEC('IPE270')], conns: [['T129', [0, 1], { refV: 'Top', posV: 60, rows: 2, pitch: 70, g1: 15, d3: 20 }]] },
  { name: 't129_skew30_ipe500_ipe300', description: 'IPE500 main beam, IPE300 secondary skewed 30 deg in plan: the full depth tab clipped on the main web face.',
    members: [MAIN('IPE500'), member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [5196.2, 3000, 7000] })], conns: [['T129', [0, 1], {}]] },
  {
    name: 't129_v1',
    description: 'Video 1 (KdLpbvZPCx8, Gani sk, "Tekla Structures Tutorial 30 | Beam with Stiffener 129", inch): W16X40 main beam, W10X33 secondary into its web, tops flush (built-up equivalents BI406.4-7.75-177.8-12.83 / BI247.1-7.37-202.2-11.05, NOT catalog sections); Beam with stiffener (129): Picture cut 1" (25.4); Plates tab t 1/2" (12.7), chamfers 1/2" (12.7); Bolts 3/4" (M20), tolerance 1/16", 3 rows at 2 1/2" (63.5), 1 column, Top 3" (76.2) (the thumbnail, a frame of the finished joint: 3 bolts in one column; edge 1 1/4" (31.75), the usual edge for 3/4" bolts, NOT read); Stiffeners: web stiffener 1/4" (6.35). Values read by Gemini (3.6 Flash / 3 Flash preview, static) without frames, the bolt layout from the thumbnail.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '02:06', where: 'status bar (Gemini read, read_v1_KdLpbvZPCx8.json)', text: 'Information polygon depth value put as zero' }],
      expect: [],
      symbol: 'green (02:05 / 09:23)',
      noWarning: 'Tekla shows only the information line, no warning',
    },
    members: [MAIN('BI406.4-7.75-177.8-12.83'), SEC('BI247.1-7.37-202.2-11.05')],
    conns: [['T129', [0, 1], { g1: 25.4, t: 12.7, tc: 12.7, bolt: 20, tol: 1.5875, rows: 3, pitch: 63.5, e: 31.75, cols: 1, refV: 'Top', posV: 76.2, stt: 6.35 }]],
  },
  {
    name: 't129_v2',
    description: 'Video 2 (5D3UFfJ1fLA, Tritio Darma, "Tekla Structures 2021 - Component Beam With Stiffeners (129)", mm): UB406*140*39 main beam, UB254*102*28 secondary into its web, tops flush (built-up equivalents BI398-6.4-141.8-8.6 / BI260.4-6.3-102.2-10, NOT catalog sections); Beam with stiffener (129): Picture gap 50, corner offset 30; Plates t 10; Stiffeners t 10; Bolts M12, tolerance 3, Top, 2 x 2 at 50. Values read by Gemini (3 Flash preview, static) WITHOUT frames (the thumbnail shows no joint); the Picture offsets uncertain.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '01:10', where: 'status bar (Gemini read, read_v2_5D3UFfJ1fLA.json)', text: '... is too small - Pick main part' }],
      expect: [],
      symbol: 'yellow (01:10 / 01:18: before the values were set); final not read',
      noWarning: 'Tekla shows a "... is too small" line at 01:10 (before the values were set)',
    },
    members: [MAIN('BI398-6.4-141.8-8.6'), SEC('BI260.4-6.3-102.2-10')],
    conns: [['T129', [0, 1], { g1: 50, d3: 30, t: 10, stt: 10, bolt: 12, tol: 3, refV: 'Top', posV: 50, rows: 2, pitch: 50, cols: 2, pitchH: 50 }]],
  },
];
