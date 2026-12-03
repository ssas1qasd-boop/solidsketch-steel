// Shear plate (103) (Group 2, docs/steel/PARITY.md "T103"): one video (HOsDhP9gHtg), no help page reachable ("one video, no help page",
// owner 2026-12-03, as T34). The v70 FAM.ST chain 'v70 T103': plate between the secondary's flanges less the Picture clearances, bolts at
// their own vertical position, first bolt from the main part's centre line. Standard / odd profile / sloped / skewed cases (rule B gated),
// then video 1, built with the video's own values (tests/steel/videos/T103/VIDEO_1.txt).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = (prof) => member('COLUMN', { prof, p1: [0, 0, 0], p2: [0, 0, 7500] });
// the beam frames into the column flange along y (the COLUMN set's web faces x, its flanges face y)
const BEAM = (prof, o) => member('BEAM', Object.assign({ prof, p1: [0, 0, 7000], p2: [0, 6000, 7000] }, o || {}));
module.exports = [
  { name: 't103_std_hea300_ipe300', description: 'HEA300 column flange, IPE300 beam, Shear plate (103) with clearances 20 / 20 to the beam flanges, 3 rows at 70, first bolt 200 from the column centre line.',
    members: [COL('HEA300'), BEAM('IPE300')], conns: [['T103', [0, 1], { ct: 20, cb: 20, rows: 3, pitch: 70, bxc: 200 }]] },
  { name: 't103_odd_heb240_hea200', description: 'HEB240 column flange, HEA200 beam (wide, shallow: 190 deep), clearances 15 / 25, 2 rows at 60, defaults otherwise (bxc blank: v69 horizontal position). Channels are left out: the generic ST tab (v69) centres on the web line, not on a channel web.',
    members: [COL('HEB240'), BEAM('HEA200')], conns: [['T103', [0, 1], { ct: 15, cb: 25, rows: 2, pitch: 60 }]] },
  { name: 't103_sloped_hea300_ipe270_10deg', description: 'HEA300 column flange, IPE270 rafter at 10 deg, clearances 20 / 20, 3 rows at 60, first bolt 190 from the centre line.',
    members: [COL('HEA300'), member('RAFTER', { prof: 'IPE270', p1: [0, 0, 7000], p2: [0, 6000, 8058] })], conns: [['T103', [0, 1], { ct: 20, cb: 20, rows: 3, pitch: 60, bxc: 190 }]] },
  { name: 't103_skew_hea300_ipe300_10deg', description: 'HEA300 column flange, IPE300 beam skewed 10 deg in plan, clearances 20 / 20, 3 rows at 70, 2 columns at 60.',
    members: [COL('HEA300'), BEAM('IPE300', { p2: [1041.9, 5908.8, 7000] })], conns: [['T103', [0, 1], { ct: 20, cb: 20, rows: 3, pitch: 70, cols: 2, pitchH: 60 }]] },
  {
    name: 't103_v1',
    description: 'Video 1 (HOsDhP9gHtg, mm, values read from Apify HD frames 12:55-14:07 and a Gemini read): H-250X250X9X14 column flange and beam (built-up BI250-9-250-14, NOT catalog sections); Picture: gap 10, clearances 20 to the beam top and bottom flanges, the plate on the other side (side -1, 05:38); Parts: plate 12; Bolts (14:07): M20 8.8XOX, tolerance 2.00, site, Middle 0.00, 3 rows at 60, first bolt 170.50 from the column centre line, then 2 at 60, edge 40.00. Tekla warns "Bolt edge distance of the bolt with id ... is too small" without naming the part; our rule check (plates only, 1.5 d = 30) measures 31 / 40 / 45.5 in the plate and stays green: a recorded difference (HANDOFF.md, decisions taken without the owner).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '14:07', where: 'status bar (frame HOsDhP9gHtg_0-14-07.jpg)', text: 'Bolt edge distance of the bolt with id eafc845f-... is too small' }],
      expect: [],
      symbol: 'not readable',
      noWarning: 'Tekla warns about one bolt (part not named); our plate-only check gives no warning (31 / 40 / 45.5 >= 30): recorded difference',
    },
    members: [COL('BI250-9-250-14'), member('BEAM', { prof: 'BI250-9-250-14', p1: [0, 0, 7000], p2: [6000, 0, 7000] })],
    conns: [['T103', [0, 1], { gap: 10, t: 12, side: -1, bolt: 20, tol: 2, rows: 3, pitch: 60, cols: 2, pitchH: 60, refV: 'Middle', posV: 0, ct: 20, cb: 20, bxc: 170.5, eh: 40 }]],
  },
];
