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
  {
    name: 't14_v1',
    description: 'Video 1 (4M8R0fyfyAY, Gani sk, Tutorial 51, inch): W16X50 column, two W16X40 beams resting on its top (built-up equivalents BI413-9.7-179.6-16 / BI406.4-7.7-177.8-12.8 with the W16 dimensions, NOT catalog sections); both beams falling 17 deg away from the column (an apex: Gemini read of the 00:45 elevation, +16 ft at the column to +10 ft at the next grid; read without frames); the column\'s web along the beams (not readable: chosen so the video\'s Bolts 3 / 4 fit the cap plates); Picture (06:00): plates 1 / 2 t 5/16" (7.94), plates 3 / 4 t 9/16" (14.29), Plate 3 + 4 = 2 plates, end plate tops 0, bottoms 1/16" (1.59) below the beam bottoms, cap plates 1/8" (3.18) inside the column edges and 1/16" (1.59) from the column centre; Bolts 1-2: 3/4" (M20), tolerance 1/16", 4 rows at 3" (76.2) from 2" (50.8) below the top, 2 across at 3 1/2" (88.9); Bolts 3 / 4: 2 columns across at 4" (101.6), 2 bolts along at 3 1/2" (88.9) from 2" (50.8) inside the outer end.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '01:28', where: 'status bar (gemini-3-flash-preview static read, read_v1.json)', text: 'Maximum number of secondary items picked. To finish, press the middle mouse button.' }],
      expect: [],
      symbol: 'green (01:32 and 11:47; gemini-3-flash-preview)',
      noWarning: 'Tekla shows only the pick prompts and selection counts on the status bar, no warning',
    },
    members: [member('COLUMN', { prof: 'BI413-9.7-179.6-16', p1: [0, 0, 0], p2: [0, 0, COLTOP], rAng: 90 }), beam('BI406.4-7.7-177.8-12.8', 406.4, -17, 1, 14.2875, 206.5, 6000), beam('BI406.4-7.7-177.8-12.8', 406.4, -17, -1, 14.2875, 206.5, 6000)],
    conns: [['T14', [0, 1, 2], { t1: 7.9375, t2: 7.9375, t3: 14.2875, t4: 14.2875, cpt: '2 plates', et1: 0, et2: 0, eb1: 1.5875, eb2: 1.5875, co3: -3.175, co4: -3.175, ci3: 1.5875, ci4: 1.5875,
      bolt: 20, tol: 1.5875, rows: 4, pitch: 76.2, pitches: '', e: 50.8, cols: 2, gauge: 88.9, b3n: 2, b3p: 88.9, b3e: 50.8, b3c: 2, b3g: 101.6, b4n: 2, b4p: 88.9, b4e: 50.8, b4c: 2, b4g: 101.6 }]],
  },
  {
    name: 't14_v2',
    description: 'Video 2 (osCPGIaVb_Y, DECODE BD, "Modeling End Bay with Seating Cap Connection", Tekla v21.1): Column - 2 beam (14) picked from the catalog\'s Recent list (10:20) at the apex over an interior column, with its standard settings (no dialog shown); frame 10:40 (Apify HD 640 x 360, elevation): two end plates back to back between the rafters, bolts through them in the rafters\' upper half, thin cap plates on the column top, 2 bolts along each rafter on each side. Profiles never named (HEA300 column / IPE400 rafters falling 5 deg stand in, NOT from the video; slope estimated from the frame).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '10:40', where: 'frame osCPGIaVb_Y_0-10-40.jpg (status bar not readable at 640 x 360)', text: '' }],
      expect: [],
      symbol: 'not readable (10:40: the component\'s yellow selection lines)',
      noWarning: 'No warning readable in the frames',
    },
    members: [COL('HEA300'), beam('IPE400', 400, -5, 1, 15, 145, 6000), beam('IPE400', 400, -5, -1, 15, 145, 6000)],
    conns: [['T14', [0, 1, 2], {}]],
  },
];
