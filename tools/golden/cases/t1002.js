// End plate detail (1002) (Group 1, docs/steel/PARITY.md "T1002 · End plate detail (1002)"): v69's end plate 10 beyond the member, outside
// its end, replaced by Tekla's 1002 (web/v70/t1002.js, app FamT1002): the plate inside the member's outline (10 from the upper / lower edges,
// 0 from the sides, 3 all round for tubes), 1.5 x the web thickness to a plate size, the member shortened by the plate. No picked point here:
// the plate goes on the member's second end (the members are drawn towards it). Standard / column base / SHS / CHS / given size cases; the
// video case from tests/steel/videos/T1002/VIDEO_1.txt.
'use strict';
const member = (set, extra) => ({ set, extra });
module.exports = [
  { name: 't1002_std_ipe300', description: 'IPE300 beam, End plate detail (1002) with the defaults on its end: 280 x 150, t 10 (1.5 x 7.1 = 10.65 taken down to 10), the beam 10 shorter.',
    members: [member('BEAM', { prof: 'IPE300', p1: [0, 0, 4000], p2: [6000, 0, 4000] })], conns: [['T1002', [0], {}]] },
  { name: 't1002_colbase_hea300', description: 'HEA300 column drawn top to bottom, the end plate on its base: 270 x 300, t 12 (1.5 x 8.5).',
    members: [member('COLUMN', { prof: 'HEA300', p1: [0, 0, 6000], p2: [0, 0, 0] })], conns: [['T1002', [0], {}]] },
  { name: 't1002_shs200', description: 'SHS200x200x10 column, the end plate 3 inside on every side: 194 x 194, t 15.',
    members: [member('COLUMN', { prof: 'SHS200x200x10', p1: [0, 0, 6000], p2: [0, 0, 0] })], conns: [['T1002', [0], {}]] },
  { name: 't1002_chs273', description: 'CHS273x10 column, a round end plate 3 inside the tube (diameter 267), t 15.',
    members: [member('COLUMN', { prof: 'CHS273x10', p1: [0, 0, 6000], p2: [0, 0, 0] })], conns: [['T1002', [0], {}]] },
  { name: 't1002_size_heb240', description: 'HEB240 column, given end plate 25 x 200 x 220 (thickness, width, height) and distances ignored.',
    members: [member('COLUMN', { prof: 'HEB240', p1: [0, 0, 6000], p2: [0, 0, 0] })], conns: [['T1002', [0], { ept: 25, epb: 200, eph: 220 }]] },
  {
    name: 't1002_v1',
    description: 'Video 1 (YHynbqogKD4, Tritio Darma, Tekla 2021, mm): a UC254*254*73 column 5000 long (built-up equivalent BI254.1-8.6-254.6-14.2, NOT the catalog section), End plate detail (1002) from the catalog on its base with the standard settings (Picture and Parts blank, frames 01:00 / 02:30); the drawing (04:00) shows the column 4988 long with the 12 end plate.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '04:00', where: 'status bar (frame sd_YHynbqogKD4_4-00.png, the drawing)', text: '(Drawi)ngs created successfully.' }],
      expect: [],
      symbol: 'green (02:30, frame sd_YHynbqogKD4_2-30.png)',
      noWarning: 'No warning readable in the frames',
    },
    members: [member('COLUMN', { prof: 'BI254.1-8.6-254.6-14.2', p1: [0, 0, 5000], p2: [0, 0, 0] })], conns: [['T1002', [0], {}]],
  },
];
