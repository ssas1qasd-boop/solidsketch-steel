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
    members: [MAIN('HEA400'), SEC('IPE270')], conns: [['T129', [0, 1], { refV: 'Top', posV: 60, rows: 2, pitch: 70, gap: 15, d3: 20 }]] },
];
