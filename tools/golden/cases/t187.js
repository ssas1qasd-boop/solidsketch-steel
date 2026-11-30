// Column with stiffeners S (187) (Group 1, docs/steel/PARITY.md "T187"): Tekla's 186 (v70 C20 stiffeners) with the shaped shear tab
// (web/v70/t187.js, app Fam.st v186 path). Standard / given stiffeners / notch 25 cases (rule B gated), then the video case
// (tests/steel/videos/T187/VIDEO_1.txt; one video + Tekla's help page).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = (prof) => member('COLUMN', { prof, p1: [0, 0, 0], p2: [0, 0, 7500] });
const beam = (prof) => member('BEAM', { prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] });
const ST = (t, b, h) => ({ stt1: t, stb1: b, sth1: h, stt2: t, stb2: b, sth2: h, stt3: t, stb3: b, sth3: h, stt4: t, stb4: b, sth4: h });
module.exports = [
  { name: 't187_std_hea300_ipe360', description: 'HEA300 column, IPE360 beam into its web, Column with stiffeners S (187) with the defaults: the shaped tab, stiffeners created automatically (four).',
    members: [COL('HEA300'), beam('IPE360')], conns: [['T187', [0, 1], {}]] },
  { name: 't187_stiff_heb300_ipe300', description: 'HEB300 column, IPE300 beam, stiffeners created (both), four 10 x 95 x 95, 3 rows at 70.',
    members: [COL('HEB300'), beam('IPE300')], conns: [['T187', [0, 1], Object.assign({ scr: 'both', rows: 3, pitch: 70 }, ST(10, 95, 95))] ] },
  { name: 't187_notch25_hea400_ipe400', description: 'HEA400 column, IPE400 beam, corner notch 25, 2 columns at 60.',
    members: [COL('HEA400'), beam('IPE400')], conns: [['T187', [0, 1], { sn: 25, cols: 2, pitchH: 60 }]] },
  {
    name: 't187_v1',
    description: 'Video 1 (Ve2g3MATVwE, GEAR Channel, "Use Column with stiffeners S -187 in Tekla Structures", 7:00, mm): a beam into a column web (profiles inferred as HEB300 / IPE300, not sure: HEB300 / IPE330 stand in, NOT from the video: an IPE300\'s clear web is 1.4 mm short of the video\'s 3 rows at 80 with edges 40); Column with stiffeners S (187): Picture gap 10; Plates tab t 10, notches 20 x 20; Stiffeners Top / Bottom NS / FS t 10, b 95, h 95 (created); Bolts M20, tolerance 2, 3 rows at 80, 2 columns at 60, edges 40 / 40, the first row 50 from the top. Values read by Gemini 3 Flash preview (static) WITHOUT frames.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '04:30', where: 'Gemini read (read_v1_Ve2g3MATVwE.json): no status bar text read', text: '' }],
      expect: [],
      symbol: 'not read',
      noWarning: 'No warning read',
    },
    members: [COL('HEB300'), beam('IPE330')],
    conns: [['T187', [0, 1], Object.assign({ scr: 'both', gap: 10, t: 10, sn: 20, bolt: 20, tol: 2, rows: 3, pitch: 80, cols: 2, pitchH: 60, e: 40, eh: 40, refV: 'Top', posV: 50 }, ST(10, 95, 95))]],
  },
];
