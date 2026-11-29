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
];
