// Double plate (50) (Group 1, docs/steel/PARITY.md "T50 · Double plate (50)"): v69's end plate with a front plate on one secondary replaced
// by Tekla's column-top joint (web/v70/t50.js, app FamT50): lower / upper column end plates with web bolts, the two rafters' end plates back
// to back with flange bolts. Standard / odd profile / flat / unequal slopes / column turned cases with the defaults (rule B gated); the video
// cases from tests/steel/videos/T50/VIDEO_1.txt and VIDEO_2.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
// rafters hang below their axis (BEAM / RAFTER: depth Behind): the axis at the ridge is set so the rafter's bottom clears the upper
// column end plate (column top + 2 x the column end plate thickness) by 200 at the end plate's outer face (x = tb): as both videos, the
// end plates reach down below the rafters to the column end plates (Tekla's stiffeners, Picture 3 height 200, fill that space; not built)
const rafters = (prof, h, deg1, deg2, colTop, tc, tb, L) => { const r = d => d * Math.PI / 180, z0 = d => colTop + 2 * tc + 200 + h / Math.cos(r(d)) - tb * Math.tan(r(d));
  const zr = Math.max(z0(deg1), z0(deg2)); return [member('RAFTER', { prof: prof[0], p1: [0, 0, zr], p2: [L, 0, zr + L * Math.tan(r(deg1))] }), member('RAFTER', { prof: prof[1], p1: [0, 0, zr], p2: [-L, 0, zr + L * Math.tan(r(deg2))] })]; };
const COL = (prof, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, 7000] }, o || {}));
module.exports = [
  { name: 't50_std_hea300_ipe300_10deg', description: 'HEA300 column, two IPE300 rafters at 10 deg meeting on its top, Double plate (50) with the defaults (end plates and column end plates 10, flange bolts auto rows, 2 across; web bolts 2 x 2 in the column\'s quadrants).',
    members: [COL('HEA300'), ...rafters(['IPE300', 'IPE300'], 300, 10, 10, 7000, 10, 10, 6000)], conns: [['T50', [0, 1, 2], {}]] },
  { name: 't50_odd_heb240_ipe360_ipe330_5deg', description: 'HEB240 column, IPE360 and IPE330 rafters at 5 deg (different depths), end plates 15, column end plates 15, 3 rows at 80.',
    members: [COL('HEB240'), ...rafters(['IPE360', 'IPE330'], 360, 5, 5, 7000, 15, 15, 6000)], conns: [['T50', [0, 1, 2], { tb: 15, tc: 15, rows: 3, pitch: 80 }]] },
  { name: 't50_flat_hea300_ipe300', description: 'HEA300 column, two flat IPE300 beams on its top, Double plate (50) with the defaults.',
    members: [COL('HEA300'), ...rafters(['IPE300', 'IPE300'], 300, 0, 0, 7000, 10, 10, 6000)], conns: [['T50', [0, 1, 2], {}]] },
  { name: 't50_unequal_hea300_ipe300_8_12deg', description: 'HEA300 column, IPE300 rafters at 8 and 12 deg: the end plates\' tops follow each rafter, the bolts below the lower one.',
    members: [COL('HEA300'), ...rafters(['IPE300', 'IPE300'], 300, 8, 12, 7000, 10, 10, 6000)], conns: [['T50', [0, 1, 2], { rows: 2, pitch: 100 }]] },
  { name: 't50_colturned_hea300_ipe300_10deg', description: 'HEA300 column turned 90 deg (its web along the rafters), two IPE300 rafters at 10 deg: the web bolts swap their default spacings.',
    members: [COL('HEA300', { rAng: 90 }), ...rafters(['IPE300', 'IPE300'], 300, 10, 10, 7000, 10, 10, 6000)], conns: [['T50', [0, 1, 2], {}]] },
  {
    name: 't50_v1',
    description: 'Video 1 (J3GIZNzDbNE, Mohamed Magdi, Tekla 2020, mm): an end gable column with two rafters on its top (profiles never named: HEA300 / IPE300 at 10 deg stand in, NOT from the video); Parts beam end plates 20, column end plates 20 (stiffeners 12 and ear plates not built); Flange Blt M16, tolerance 2, top edge 40, 2 rows at 120, 120 across, edges 50, plate width 220; Web Bolts M16, 4 at 90 along the rafters, 2 at 120 across (read in steps 06:58-07:21).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '01:15', where: 'status bar (Scrape.do frame sd_J3GIZNzDbNE_1-15.png, before the values are typed)', text: 'Bolt edge distance of the bolt with id ... is too small' }],
      expect: [],
      symbol: 'green (09:40, frame sd_J3GIZNzDbNE_9-40.png)',
      noWarning: 'The edge-distance message is on the status bar before the presenter types the values; the finished joint (09:40) shows no warning',
    },
    members: [COL('HEA300'), ...rafters(['IPE300', 'IPE300'], 300, 10, 10, 7000, 20, 20, 6000)],
    conns: [['T50', [0, 1, 2], { tb: 20, tc: 20, pw: 220, bolt: 16, tol: 2, e: 40, rows: 2, pitch: 120, pitches: '', gauge: 120, side: 50, wbolt: 16, wnx: 4, wsx: 90, wny: 2, wsy: 120 }]],
  },
  {
    name: 't50_v2',
    description: 'Video 2 (l_J6fReQnSI, Tritio Darma, Tekla educational, mm): a column with two sloped rafters on its top (profiles never named: HEA300 / IPE300 at 15 deg stand in, NOT from the video); Parts beam end plates 20, column end plate 15; Flange Blt spacing 150 (the count tried 2-4 and left blank), default bolt; Web Bolts tried and left blank (defaults).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '05:40', where: 'status bar (gemini read_v2.json)', text: '1 objects and 0 handles selected' }],
      expect: [],
      symbol: 'green (05:40; frame sd_l_J6fReQnSI_8-40.png)',
      noWarning: 'No warning in the video',
    },
    members: [COL('HEA300'), ...rafters(['IPE300', 'IPE300'], 300, 15, 15, 7000, 15, 20, 6000)],
    conns: [['T50', [0, 1, 2], { tb: 20, tc: 15, pitch: 150, pitches: '' }]],
  },
];
