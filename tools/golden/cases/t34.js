// Two side end plate (34) (Group 1, docs/steel/PARITY.md "T34 · Two side end plate (34)"): one video (837yJ6xiNrQ), no help page (Tekla
// 2023+ reuses 34 for the shear plate). One bolt group from end plate 1 through the main part's web to end plate 2 (video 1's final 3D).
// Standard / odd profile / sloped / beam web / skewed cases with the defaults (v69's End plate values; rule B gated), then video 1, built
// with the video's own values (tests/steel/videos/T34/VIDEO_1.txt).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = member('COLUMN', { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7500] });
// the beams frame into the column web along x (as T142's cases: the COLUMN set's web faces x)
const beam = (prof, s, o) => member('BEAM', Object.assign({ prof, p1: [0, 0, 7000], p2: [s * 6000, 0, 7000] }, o || {}));
module.exports = [
  { name: 't34_std_hea300_ipe300', description: 'HEA300 column, two IPE300 beams into its web (both sides, level +7000), Two side end plate (34) with the defaults (v69 End plate values): one bolt group through both end plates and the web.',
    members: [COL, beam('IPE300', 1), beam('IPE300', -1)], conns: [['T34', [0, 1, 2], {}]] },
  { name: 't34_odd_heb300_ipe240_ipe270', description: 'HEB300 column, IPE240 and IPE270 into its web (picking order kept: Tekla 34 has no sort option), 2 x 2 bolts at 70.',
    members: [member('COLUMN', { prof: 'HEB300', p1: [0, 0, 0], p2: [0, 0, 7500] }), beam('IPE240', 1), beam('IPE270', -1)], conns: [['T34', [0, 1, 2], { rows: 2 }]] },
  { name: 't34_sloped_hea300_ipe270_10deg', description: 'HEA300 column, two IPE270 rafters at 10 deg into its web (both up), Two side end plate (34), 3 rows at 70.',
    members: [COL, member('RAFTER', { prof: 'IPE270', p1: [0, 0, 7000], p2: [6000, 0, 8058] }), member('RAFTER', { prof: 'IPE270', p1: [0, 0, 7000], p2: [-6000, 0, 8058] })], conns: [['T34', [0, 1, 2], { rows: 3 }]] },
  { name: 't34_beam_web_ipe500_ipe300', description: 'IPE500 main beam, two IPE300 floor beams into its web from both sides (coped), Two side end plate (34) with the defaults.',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), beam('IPE300', 1), beam('IPE300', -1)], conns: [['T34', [0, 1, 2], {}]] },
  { name: 't34_skew_hea300_ipe270_10deg', description: 'HEA300 column, two IPE270 beams skewed 10 deg in plan into its web (opposite sides), Two side end plate (34), 3 rows at 70, horizontal 80.',
    members: [COL, member('BEAM', { prof: 'IPE270', p1: [0, 0, 7000], p2: [5908.8, 1041.9, 7000] }), member('BEAM', { prof: 'IPE270', p1: [0, 0, 7000], p2: [-5908.8, -1041.9, 7000] })],
    conns: [['T34', [0, 1, 2], { rows: 3, gauge: 80 }]] },
  {
    name: 't34_v1',
    description: 'Video 1 (837yJ6xiNrQ, Builder\'s Code MM, Tekla 2020, values read from frames): column web with a main beam on each side (the video never names its profiles: HEB200 / IPE270 stand in for its UC / UB sizes, NOT from the video); Picture: uppermost bolt 50 below each beam top, end plate top 45 above that bolt (40 at 2:20, 45 at 3:45), bottom / gaps blank (v69); Bolts: 5/8" A325N (M16 8.8 here: A325N is not in the bolt catalog), bolt group 1 = 2 rows at 65, horizontal spacing 50, group 2 blank; Parts not shown (v69 t 10).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '4:30', where: 'final 3D (frame sd_837yJ6xiNrQ_4-30.png)', text: 'no warning on the status bar ("1 objects and 0 handles selected")' }],
      expect: [],
      symbol: 'green cone lines on the connection (frame 4:30); colour of the symbol itself not readable',
      noWarning: 'Tekla shows no warning after the component is made (frame 4:30)',
    },
    members: [member('COLUMN', { prof: 'HEB200', p1: [0, 0, 0], p2: [0, 0, 7500] }), beam('IPE270', 1), beam('IPE270', -1)],
    conns: [['T34', [0, 1, 2], { posV: 50, etop: 45, etop2: 45, bolt: 16, rows: 2, pitch: 65, gauge: 50 }]],
  },
];
