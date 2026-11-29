// Column - 2 beams (14) (Group 1, docs/steel/PARITY.md "T14 · Column - 2 beams (14)"): v69's single cap plate replaced by Tekla's joint
// (web/v70/t14.js, app FamT14): the two beams' end plates back to back over the column centre (Bolts 1-2), a cap plate under each beam
// (2 plates, on the beam's slope; the column chamfered twice) or one horizontal cap plate (1 plate), bolted to the beams' bottom flanges
// (Bolts 3 / Bolts 4). Standard / odd profile / ridge / one plate / unequal slopes cases with the defaults (rule B gated); the video case
// from tests/steel/videos/T14/VIDEO_1.txt (one video: Tekla 2021's other "14" is the beam-beam Joining plates, a different component).
'use strict';
const member = (set, extra) => ({ set, extra });
const COLTOP = 7000;
// beams hang below their axis (BEAM / RAFTER: depth Behind). Each beam's axis starts over the column centre at the height that puts its
// cap plate's underside on the column top at the highest point of the column's footprint (so the column is only ever cut down to it).
// deg > 0: the beam rises away from the column; side +1 / -1: along +X / -X.
const beam = (prof, h, deg, side, t3, halfCol, L) => { const a = deg * Math.PI / 180, c = Math.cos(a), tn = Math.tan(a);
  const z0 = COLTOP + (h + t3) / c - Math.max(0, halfCol * tn); return member(deg ? 'RAFTER' : 'BEAM', { prof, p1: [0, 0, z0], p2: [side * L * c, 0, z0 + L * Math.sin(a)] }); };
const COL = (prof, o) => member('COLUMN', Object.assign({ prof, p1: [0, 0, 0], p2: [0, 0, COLTOP] }, o || {}));
module.exports = [
  { name: 't14_std_hea300_ipe300', description: 'HEA300 column, two flat IPE300 beams resting on its top, Column - 2 beams (14) with the defaults: end plates 10, cap plates 15 (2 plates) over the column, Bolts 1-2 2 x 2, Bolts 3 / 4 2 x 2.',
    members: [COL('HEA300'), beam('IPE300', 300, 0, 1, 15, 145, 6000), beam('IPE300', 300, 0, -1, 15, 145, 6000)], conns: [['T14', [0, 1, 2], {}]] },
  { name: 't14_odd_heb240_ipe360_ipe330', description: 'HEB240 column, IPE360 and IPE330 flat beams (different depths), end plates 15 / 12, cap plates 20, 3 bolt rows at 80, cap plates 10 beyond the column edges.',
    members: [COL('HEB240'), beam('IPE360', 360, 0, 1, 20, 125, 6000), beam('IPE330', 330, 0, -1, 20, 125, 6000)],
    conns: [['T14', [0, 1, 2], { t1: 15, t2: 12, t3: 20, t4: 20, rows: 3, pitch: 80, co3: 10, co4: 10 }]] },
  { name: 't14_ridge_hea300_ipe300_10deg', description: 'HEA300 column under a ridge: two IPE300 rafters falling 10 deg away from it, Column - 2 beams (14), 2 plates (each on its rafter\'s slope, the column chamfered twice).',
    members: [COL('HEA300'), beam('IPE300', 300, -10, 1, 15, 145, 6000), beam('IPE300', 300, -10, -1, 15, 145, 6000)], conns: [['T14', [0, 1, 2], {}]] },
  { name: 't14_oneplate_hea300_ipe300', description: 'HEA300 column, two flat IPE300 beams, Plate 3 + 4 = 1 plate (one horizontal cap plate, the column fitted square), 20 thick.',
    members: [COL('HEA300'), beam('IPE300', 300, 0, 1, 20, 145, 6000), beam('IPE300', 300, 0, -1, 20, 145, 6000)], conns: [['T14', [0, 1, 2], { cpt: '1 plate', t3: 20 }]] },
  { name: 't14_unequal_hea300_ipe300_5_12deg', description: 'HEA300 column, IPE300 rafters falling 5 and 12 deg: each cap plate on its rafter\'s slope; the bolt rows measured from the lower beam top.',
    members: [COL('HEA300'), beam('IPE300', 300, -5, 1, 15, 145, 6000), beam('IPE300', 300, -12, -1, 15, 145, 6000)], conns: [['T14', [0, 1, 2], { rows: 2, pitch: 100 }]] },
];
