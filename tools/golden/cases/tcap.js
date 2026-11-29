// Cap plate detail (Group 1, docs/steel/PARITY.md "Tcap · Cap plate detail"): v69's cap plate 15 beyond the member on every side replaced by
// Tekla's (web/v70/tcap.js, app FamTcap): the profile height / width plus 2 x the vertical / horizontal edge distance (10 / 0), 1.5 x the
// web thickness, a round plate on pipes. No picked point: the plate goes on the member's second end (the columns are drawn upwards).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = prof => member('COLUMN', { prof, p1: [0, 0, 0], p2: [0, 0, 6000] });
module.exports = [
  { name: 'tcap_std_hea300', description: 'HEA300 column, Cap plate detail with the defaults: 310 x 300 (290 + 2 x 10, 300 + 2 x 0), t 12.75 (1.5 x 8.5).', members: [COL('HEA300')], conns: [['Tcap', [0], {}]] },
  { name: 'tcap_beam_ipe300', description: 'IPE300 beam end, Cap plate detail, t 15 given.', members: [member('BEAM', { prof: 'IPE300', p1: [0, 0, 4000], p2: [6000, 0, 4000] })], conns: [['Tcap', [0], { cpt: 15 }]] },
  { name: 'tcap_chs273', description: 'CHS273x10 column, a round cap plate (the default on pipes), edge distance 10 (diameter 293), t 15.', members: [COL('CHS273x10')], conns: [['Tcap', [0], { ec: 10 }]] },
  { name: 'tcap_size_heb240', description: 'HEB240 column, given cap plate 20 x 300 x 280 (thickness, width, height) moved 20 by the vertical offset.', members: [COL('HEB240')], conns: [['Tcap', [0], { cpt: 20, cpb: 300, cph: 280, ov: 20 }]] },
  {
    name: 'tcap_v1',
    description: 'Video 1 (PCsGOmzmrhU, Structural Arena, Tekla 2025, mm): an I column 400 deep x 140 wide (ISMB400 equivalent BI400-8.9-140-16, NOT the catalog section; the presenter\'s PDF: 430 x 170 cap plate, 15 typ. beyond the section) with Cap plate detail on its top: Parts t 8 (frames 06:30 / 11:00), edge distances 15 / 15 (frame 04:30 shows 15.00 in one box; the PDF 15 typ. on both axes).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '03:00', where: 'status bar (frame sd_PCsGOmzmrhU_3-00.png)', text: 'The object properties were modified.' }],
      expect: [],
      symbol: 'not readable',
      noWarning: 'No warning readable in the frames',
    },
    members: [COL('BI400-8.9-140-16')], conns: [['Tcap', [0], { cpt: 8, ev: 15, eh: 15 }]],
  },
];
