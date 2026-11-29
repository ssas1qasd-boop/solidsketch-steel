// Shear plate simple (146): the two-video check (Group 1, docs/steel/PARITY.md "T146 · two-video check"). T146 is already fixed in R13
// (C12 / C14 / C17): the generator is NOT changed here; these are the two videos' cases as goldens (video-faithful), built by it.
'use strict';
const member = (set, extra) => ({ set, extra });
module.exports = [
  {
    name: 't146_v1',
    description: 'Video 1 (LYAoWG4MWF4, Mohamed Magdi, Tekla 2026, mm): a secondary beam into a main beam\'s web (profiles never named: IPE450 main / IPE300 secondary stand in, NOT from the video); Plates (05:00): tab plate 12 x 150 x 150 (the 150 length is the generator\'s default for these bolts: gap 15 + 40 + 55 + 40), plate washer 10 x 30 x 40 (NOT built: plate washers are not in the generator); 2 x 2 bolts (05:00 3D): the 150 high tab = 40 + 70 + 40, so the default edge 40 / spacing 70 vertically, and 55 across so both columns keep 40 to the tab ends (the video\'s symbol is green) (bolt values read without frames: the Bolts tab was not framed); Notch 20 / 20, 50 / 50 (09:00) as the generator\'s cope.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '03:00', where: 'status bar (frame sd_LYAoWG4MWF4_3-00.png)', text: 'Information: polygon depth value put as zero' }],
      expect: [],
      symbol: 'green (03:00 / 12:30, frames)',
      noWarning: 'Tekla shows only the information line, no warning',
    },
    members: [member('BEAM', { prof: 'IPE450', p1: [0, -3000, 4000], p2: [0, 3000, 4000] }), member('BEAM', { prof: 'IPE300', p1: [0, 0, 4000], p2: [6000, 0, 4000] })],
    conns: [['T146', [0, 1], { t: 12, rows: 2, pitch: 70, e: 40, cols: 2, pitchH: 55 }]],
  },
  {
    name: 't146_v2',
    description: 'Video 2 (MrhM4X9opLo, FACE EDUCATION, inch): a beam into a column flange (profiles not readable: HEA300 column / IPE450 beam stand in, NOT from the video); Plates (05:00): tab plate 1/2" (12.7) A572-GR.50, gap 1/16" (1.5875); Bolts (19:00): 3/4" (M20) A325N, tolerance 1/16", Top 3 1/2" (88.9), 4 rows at 3" (76.2), edge 1 1/2" (38.1), 3 columns at 3" (76.2), horizontal edge 1 1/2" (38.1).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '19:00', where: 'status bar (frame sd_MrhM4X9opLo_19-00.png)', text: 'Outdated component was updated to match the current component definition.' }],
      expect: [],
      symbol: 'not readable',
      noWarning: 'No warning readable in the frames',
    },
    members: [member('COLUMN', { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7500] }), member('BEAM', { prof: 'IPE450', p1: [0, 0, 7000], p2: [6000, 0, 7000] })],
    conns: [['T146', [0, 1], { t: 12.7, gap: 1.5875, bolt: 20, tol: 1.5875, refV: 'Top', posV: 88.9, rows: 4, pitch: 76.2, e: 38.1, cols: 3, pitchH: 76.2, eh: 38.1 }]],
  },
];
