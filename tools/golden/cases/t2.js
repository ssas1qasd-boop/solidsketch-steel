// Seating cap plate (2) (Group 1, docs/steel/PARITY.md "T2 · Seating cap plate (2)"): v69's single cap plate replaced by Tekla's joint
// (web/v70/t2.js, app FamT2): a lower cap plate on the column head and an upper cap plate under the beam, bolted together, and an end plate
// on the beam end. Standard / odd profile / sloped / no end plate / rising cases with the defaults (rule B gated); the video cases from
// tests/steel/videos/T2/VIDEO_*.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
const COLTOP = 7000;
// the beam hangs below its axis (BEAM / RAFTER: depth Behind); it starts 50 beyond the column's far edge (the component cuts it) and its
// lower cap plate's underside meets the column top at the highest point of the footprint. deg > 0: rising away from the column.
const beam = (prof, h, deg, tt, halfCol, L) => { const a = deg * Math.PI / 180, c = Math.cos(a), tn = Math.tan(a), x0 = -halfCol - 50;
  const zc = COLTOP + (h + tt) / c - Math.max(0, halfCol * tn) - Math.max(0, -halfCol * tn) * 0;   // axis height over the column centre
  return member(deg ? 'RAFTER' : 'BEAM', { prof, p1: [x0, 0, zc + x0 * tn], p2: [L, 0, zc + L * tn] }); };
const COL = (prof, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, COLTOP] }, o || {}));
module.exports = [
  { name: 't2_std_hea300_ipe300', description: 'HEA300 column, IPE300 beam ending on its head, Seating cap plate (2) with the defaults: lower cap plate 20, upper 15, end plate 10 at 10 beyond the column edge, 2 x 2 bolts.',
    members: [COL('HEA300'), beam('IPE300', 300, 0, 35, 145, 6000)], conns: [['T2', [0, 1], {}]] },
  { name: 't2_odd_heb240_ipe360', description: 'HEB240 column, IPE360 beam, cap plates 25 / 20, end plate 12 flush with the column edge, cap plates 10 beyond the column, 3 x 2 bolts at 60.',
    members: [COL('HEB240'), beam('IPE360', 360, 0, 45, 125, 6000)], conns: [['T2', [0, 1], { tl: 25, tu: 20, te: 12, d2: 0, p3: 10, rows: 3, pitch: 60 }]] },
  { name: 't2_sloped_hea300_ipe300_10deg', description: 'HEA300 column, IPE300 rafter falling 10 deg away from it: both cap plates on the rafter\'s slope (the column cut under them), the end plate vertical.',
    members: [COL('HEA300'), beam('IPE300', 300, -10, 35, 145, 6000)], conns: [['T2', [0, 1], {}]] },
  { name: 't2_noend_hea300_ipe300', description: 'HEA300 column, IPE300 beam, no end plate (thickness blank): the beam ends 20 inside the column\'s far edge.',
    members: [COL('HEA300'), beam('IPE300', 300, 0, 35, 145, 6000)], conns: [['T2', [0, 1], { te: '', d1: 20 }]] },
  { name: 't2_rising_hea240_ipe270_5deg', description: 'HEA240 column, IPE270 rafter rising 5 deg away from it, cap plates 15 / 12, 2 x 2 bolts at 180 across (outside the rafter flange, as Tekla\'s seating cap).',
    members: [COL('HEA240'), beam('IPE270', 270, 5, 27, 115, 6000)], conns: [['T2', [0, 1], { tl: 15, tu: 12, gauge: 180 }]] },
  {
    name: 't2_v2',
    description: 'Video 2 (osCPGIaVb_Y, DECODE BD, "Modeling End Bay with Seating Cap Connection", Tekla v21.1): Seating cap plate (2) picked from the catalog\'s Recent list (09:10, 10:10) on the end bay column, the rafter running on over the column head, with its standard settings (no dialog shown); frame 09:10 (Apify HD 640 x 360, elevation): the rafter on the column head, bolts at the head, green symbol. Profiles never named (HEA300 column / IPE400 rafter rising 5 deg stand in, NOT from the video). The rafter runs on: no end plate, no cut.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '09:10', where: 'frame osCPGIaVb_Y_0-09-10.jpg (status bar not readable at 640 x 360)', text: '' }],
      expect: [],
      symbol: 'green (09:10, frame osCPGIaVb_Y_0-09-10.jpg)',
      noWarning: 'No warning readable in the frames',
    },
    members: [COL('HEA300'), member('RAFTER', { prof: 'IPE400', p1: [-3000, 0, 7436.6 - 3000 * 0.087489 - 145 * 0.087489], p2: [6000, 0, 7436.6 + 6000 * 0.087489 - 145 * 0.087489] })],
    conns: [['T2', [0, 1], {}]],
  },
  {
    name: 't2_v1',
    description: 'Video 1 (JIeF2Tmq_r4, Focus Tekla & Revit, Tekla 2020, mm): UC356x406x287 column, UB356x127x33 beam on its head (built-up equivalents BI393.6-22.6-399-36.5 / BI349-6-125.4-8.5, NOT catalog sections), the beam running on over the column (EL +5.500 TOS, frames 04:40-06:00); Seating cap plate (2) from the presenter\'s PDF detail (frames 05:00-05:30: 10 mm cap plate 594 x 419, bolts 494 x 319, edges 50): Parts upper cap plate t 10 (lower and end plate thickness blank: the default lower plate, no end plate), both plates 594 x 419 (the dialog\'s b / h left blank: the PDF size); Bolts default size (M20), 2 x 2: 494 across, 319 along, edges 50 (frame 06:10). The 494 / 319 directions are not readable (494 across the beam chosen: outside its flange).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '07:30', where: 'status bar (gemini-3.6-flash static read, read_v1.json)', text: 'Selected component attribute does not match the current component properties.' }],
      expect: [],
      symbol: 'green (06:00; yellow while selected at 05:53)',
      noWarning: 'Tekla shows only the attribute-match information line, no warning',
    },
    members: [COL('BI393.6-22.6-399-36.5'), member('BEAM', { prof: 'BI349-6-125.4-8.5', p1: [-3000, 0, 7000 + 349 + 30], p2: [3000, 0, 7000 + 349 + 30] })],
    conns: [['T2', [0, 1], { tu: 10, te: '', bl: 594, hl: 419, bu: 594, hu: 419, bolt: 20, tol: 2, rows: 2, pitch: 319, cols: 2, gauge: 494, e: 50 }]],
  },
];
