// Clip angle (141) (Group 1, docs/steel/PARITY.md "T141 · Clip angle (141)"): v69's CA family angles with Tekla's Parts / Bolts options
// (web/v70/t141.js, app FamT141): Profile NS / FS (unequal angles), clip angle position, orientation per side, primary bolts edge distance,
// bolt spacing across the angles, vertical position. Standard / beam web / unequal switched / near side only / sloped cases (rule B gated),
// then the two video cases (tests/steel/videos/T141/VIDEO_1.txt, VIDEO_2.txt).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = member('COLUMN', { prof: 'HEA300', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] });
const beam = (prof, o) => member('BEAM', Object.assign({ prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] }, o || {}));
module.exports = [
  { name: 't141_std_hea300_ipe360', description: 'HEA300 column (flange to the beam), IPE360 beam, Clip angle (141) with the defaults: two L90*90*10 (v69 blank profile), as v69.',
    members: [COL, beam('IPE360')], conns: [['T141', [0, 1], {}]] },
  { name: 't141_beam_web_ipe500_ipe300_l100x75', description: 'IPE500 main beam, IPE300 floor beam into its web (coped), two L100*75*8, 3 rows at 70.',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), beam('IPE300')], conns: [['T141', [0, 1], { pNS: 'L100*75*8', rows: 3, pitch: 70 }]] },
  { name: 't141_switched_hea300_ipe400', description: 'HEA300 column, IPE400 beam, two L120*80*10 switched (the longer leg on the column), primary bolts edge distance 40, 4 rows at 70.',
    members: [COL, beam('IPE400')], conns: [['T141', [0, 1], { pNS: 'L120*80*10', oNS: 'sw', oFS: 'sw', e2: 40, rows: 4, pitch: 70 }]] },
  { name: 't141_nearside_hea300_ipe330', description: 'HEA300 column, IPE330 beam, near side clip angle only (L100*100*10), Top 70 vertical position, 3 rows at 70.',
    members: [COL, beam('IPE330')], conns: [['T141', [0, 1], { pNS: 'L100*100*10', cpos: 'ns', refV: 'Top', posV: 70, rows: 3, pitch: 70 }]] },
  { name: 't141_sloped_hea300_ipe360_8deg', description: 'HEA300 column, IPE360 rafter at 8 deg, two L100*80*8, bolt spacing across 100.',
    members: [COL, member('RAFTER', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 7843] })], conns: [['T141', [0, 1], { pNS: 'L100*80*8', gm: 100 }]] },
  {
    name: 't141_v1',
    description: 'Video 1 (OqDUxVPyBg0, The How\'s of Tekla Structures, "How to Change Clip Angle Orientation on System Component 141?", mm): a beam into a column (profiles never named: HEA300 / IPE400 stand in, NOT from the video); Clip angle (141): Parts Profile NS / FS L100*80*8 -> L100*70*8 -> (typed L70*100*8 to swap the legs) -> L100*75*8 with the Clip angle orientation option (04:14), here Switched on both sides; Bolts: 4 rows at 70 (00:48), primary bolts edge distance 40 -> 45 (04:45: the warning gone, symbol green). Values read by Gemini 3.6 Flash (static) without frames.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '04:53', where: 'status bar (gemini-3.6-flash static read, read_v1_OqDUxVPyBg0.json)', text: 'Polygon depth value put as zero' }],
      expect: [],
      symbol: 'green (04:53, after the edge distance 45; yellow before: "Bolt edge distance ... is too small")',
      noWarning: 'Tekla shows only the information line once the edge distance is 45',
    },
    members: [COL, beam('IPE400')],
    conns: [['T141', [0, 1], { pNS: 'L100*75*8', pFS: 'L100*75*8', oNS: 'sw', oFS: 'sw', rows: 4, pitch: 70, e2: 45 }]],
  },
  {
    name: 't141_v2',
    description: 'Video 2 (zrVMzn37N9M, Gani sk, Tekla 21 (old version), inch): a W beam into a W column flange (profiles not readable: HEA300 / IPE450 stand in, NOT from the video); Clip angle (141): Parts Profile NS / FS L3X3X1/2 (L76.2*76.2*12.7), bolt spacing across the angles 3" -> 3 1/2" (88.9); Bolts 3/4" (M20), tolerance 1/16", vertical Top 4" (101.6), 3 rows at 3" (76.2). Values read by Gemini 3.6 Flash (static) without frames.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '07:43', where: 'status bar (gemini-3.6-flash static read, read_v2_zrVMzn37N9M.json)', text: 'Bolt edge distance of the bolt with id 7627 is too small' }],
      expect: [],
      symbol: 'green (07:35 / 08:31)',
      noWarning: 'Tekla shows an edge distance warning line at 07:43 (the symbol stays green)',
    },
    members: [COL, beam('IPE450')],
    conns: [['T141', [0, 1], { pNS: 'L76.2*76.2*12.7', pFS: 'L76.2*76.2*12.7', gm: 88.9, bolt: 20, tol: 1.5875, refV: 'Top', posV: 101.6, rows: 3, pitch: 76.2 }]],
  },
];
