// Welded tee (32) (Group 1, docs/steel/PARITY.md "T32 · Welded tee (32)"): v69's "Simple end plate (32)" replaced by Tekla's welded tee
// (web/v70/t32.js, app FamT32): a tee cut from an I-profile, flange welded to the main part, stem bolted to the secondary web.
// Standard / odd profile / sloped / beam web / skewed cases with the defaults (rule B gated), then the two video examples
// (tests/steel/videos/T32/VIDEO_1.txt, VIDEO_2.txt). Profiles not in the catalog (UB, W, WT) are built-up I equivalents with the real
// dimensions and no root radius (NOT the catalog section).
'use strict';
const member = (set, extra) => ({ set, extra });
const COL = member('COLUMN', { prof: 'HEA300', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] });
const beam = (prof, o) => member('BEAM', Object.assign({ prof, p1: [0, 0, 7000], p2: [6000, 0, 7000] }, o || {}));
module.exports = [
  { name: 't32_std_hea300_ipe360', description: 'HEA300 column, IPE360 beam on its flange, Welded tee (32) with the defaults (tee = the IPE360 cut in half; gap 10; 2 bolts at 100 centred; 1 column 50 from the face).',
    members: [COL, beam('IPE360')], conns: [['T32', [0, 1], {}]] },
  { name: 't32_odd_heb200_ipe270_hea200tee', description: 'HEB200 column, IPE270 beam on its flange, tee from HEA200, on the right side, 3 rows at 70, 2 columns at 60, Middle.',
    members: [member('COLUMN', { prof: 'HEB200', rot: 'Top', p1: [0, 0, 0], p2: [0, 0, 7500] }), beam('IPE270')], conns: [['T32', [0, 1], { tprof: 'HEA200', tside: 'right', rows: 3, pitch: 70, cols: 2, gauge: 60, refV: 'Middle', posV: '' }]] },
  { name: 't32_sloped_hea300_ipe360_10deg', description: 'HEA300 column, IPE360 rafter at 10 deg on its flange, 3 rows at 80, Middle.',
    members: [COL, member('RAFTER', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 8058] })], conns: [['T32', [0, 1], { rows: 3, pitch: 80, refV: 'Middle', posV: '' }]] },
  { name: 't32_beam_web_ipe500_ipe300', description: 'IPE500 main beam, IPE300 floor beam into its web (coped), Welded tee (32) with the defaults: the tee clear of the main beam\'s flanges.',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), beam('IPE300')], conns: [['T32', [0, 1], {}]] },
  { name: 't32_skew_hea300_ipe300_10deg', description: 'HEA300 column, IPE300 beam skewed 10 deg in plan into its flange: the tee flange on the column face, the beam end cut to the skew; 2 x 2 bolts.',
    members: [COL, member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [5908.8, 1041.9, 7000] })], conns: [['T32', [0, 1], { cols: 2, gauge: 60, refV: 'Middle', posV: '' }]] },
  {
    name: 't32_v1',
    description: 'Video 1 (YQsLNA3kXNM, Tritio Darma, mm): UB406*140*39 main beam, UB178*102*19 secondary into its web, tops flush (built-up equivalents BI398-6.4-141.8-8.6 / BI177.8-4.8-101.2-7.9, NOT the catalog sections). Picture blank (values tried and cleared), gap default 10; tee profile = the secondary (final Parts not settled: UB178*102*19 or H-200X100X5.5X8); Secondary bolts (owner frames 05:30 / 06:00): M16, tolerance 5, Site, vertical Middle, 2 rows at 50, 2 columns at 50, the other boxes blank (defaults).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '06:20', where: 'status bar (owner frame YQsL_0620_final_3d.png)', text: '"...is too small" (an edge distance warning, id only)' }],
      expect: [],   // Tekla names the bolt only by its id; our check is reported, not matched
      symbol: 'yellow while the edge-distance message is shown (01:24, 04:10 reads); green at 02:45',
      noWarning: 'Tekla keeps an edge-distance message on the status bar at the end; which bolt and plate is not readable.',
    },
    members: [member('BEAM', { prof: 'BI398-6.4-141.8-8.6', p1: [0, -3000, 6000], p2: [0, 3000, 6000] }), member('BEAM', { prof: 'BI177.8-4.8-101.2-7.9', p1: [0, 0, 6000], p2: [5000, 0, 6000] })],
    conns: [['T32', [0, 1], { gap: 10, ext: '', extb: '', tprof: '', tside: 'left', bolt: 16, grade: '8.8', tol: 5, sw: 'Site', refV: 'Middle', posV: '', rows: 2, pitch: 50, pitches: '', cols: 2, gauge: 50, blrule: 'tekla' }]],
  },
  {
    name: 't32_v2',
    description: 'Video 2 (Jel5ROnXVHs, Gani sk, inch): W16X40 main beam, W12X40 secondary into its web, tops flush (built-up equivalents BI406.4-7.7-177.8-12.8 / BI302.3-7.5-203.5-13.1, NOT the catalog sections); tee WT4X9 (half of a W8X18: BI207-5.8-133.4-8.4); Secondary bolts (owner frame ~03:20): 3/4" (M20 here), tolerance 1/16" (1.6), Site, vertical Top 4" (101.6), 3 rows at 2 1/2" (63.5), edge 1 1/2" (38.1), horizontal: 2" (50.8) from the tee flange, 2 columns at 2 1/2" (63.5); flange welded (no primary bolts in the final 3D). Picture / Parameters / Primary bolts final values not settled.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '04:50 / 05:12', where: 'owner frames Jel5_0450_3d_selected.png / Jel5_final_3d.png', text: '(no warning on the status bar)' }],
      expect: [],
      level: 1,
      symbol: 'green (01:41 read; the final frames show the selected tee)',
    },
    members: [member('BEAM', { prof: 'BI406.4-7.7-177.8-12.8', p1: [0, -3000, 6000], p2: [0, 3000, 6000] }), member('BEAM', { prof: 'BI302.3-7.5-203.5-13.1', p1: [0, 0, 6000], p2: [5000, 0, 6000] })],
    conns: [['T32', [0, 1], { gap: 10, ext: '', extb: '', tprof: 'BI207-5.8-133.4-8.4', tside: 'left', bolt: 20, grade: '8.8', tol: 1.6, sw: 'Site', refV: 'Top', posV: 101.6, rows: 3, pitch: 63.5, pitches: '', e: 38.1, cols: 2, gauge: 63.5, hx: 50.8, blrule: 'tekla' }]],
  },
];
