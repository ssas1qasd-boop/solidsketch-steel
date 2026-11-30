// Two sided clip angle (143) (Group 1, docs/steel/PARITY.md "T143"): the T141 options for two secondary parts (web/v70/t141.js "T143",
// app FamT141): Profile NS / FS and 2 NS / 2 FS, position, orientation, bolt spacing across, primary edge distance, vertical position;
// the primary bolts shared through the main part's web. Standard / beam web unequal / column web sloped / 2 NS different cases (rule B
// gated), then the video case (tests/steel/videos/T143/VIDEO_1.txt; one video + Tekla's help page).
'use strict';
const member = (set, extra) => ({ set, extra });
const W16 = 'BI406.4-7.75-177.8-12.83';   // W16X40 as a built-up equivalent (no root radius; NOT the catalog section)
module.exports = [
  { name: 't143_std_hea300_ipe360', description: 'HEA300 column (web to the beams), two IPE360 beams from both sides, Two sided clip angle (143) with the defaults (four L90*90*10, as v69).',
    members: [member('COLUMN', { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7500] }), member('BEAM', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 7000] }), member('BEAM', { prof: 'IPE360', p1: [0, 0, 7000], p2: [-6000, 0, 7000] })],
    conns: [['T143', [0, 1, 2], {}]] },
  { name: 't143_beam_web_ipe500_ipe300_l100x75', description: 'IPE500 girder, two IPE300 floor beams into its web from both sides (coped), four L100*75*8, 3 rows at 70.',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [6000, 0, 7000] }), member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [-6000, 0, 7000] })],
    conns: [['T143', [0, 1, 2], { pNS: 'L100*75*8', rows: 3, pitch: 70 }]] },
  { name: 't143_two_profiles_ipe500_ipe360_ipe300', description: 'IPE500 girder, IPE360 and IPE300 beams from both sides, L100*100*10 on the first, Profile 2 NS / FS L90*90*8 on the second, 3 rows at 70, Middle.',
    members: [member('BEAM', { prof: 'IPE500', p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), member('BEAM', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 7000] }), member('BEAM', { prof: 'IPE300', p1: [0, 0, 7000], p2: [-6000, 0, 7000] })],
    conns: [['T143', [0, 1, 2], { pNS: 'L100*100*10', pNS2: 'L90*90*8', rows: 3, pitch: 70, refV: 'Middle' }]] },
  { name: 't143_sloped_hea300_ipe360_6deg', description: 'HEA300 column (web), two IPE360 rafters at 6 deg from both sides, four L100*80*8 flat on the column web, bolt spacing across 100.',
    members: [member('COLUMN', { prof: 'HEA300', p1: [0, 0, 0], p2: [0, 0, 7500] }), member('RAFTER', { prof: 'IPE360', p1: [0, 0, 7000], p2: [6000, 0, 7631] }), member('RAFTER', { prof: 'IPE360', p1: [0, 0, 7000], p2: [-6000, 0, 7631] })],
    conns: [['T143', [0, 1, 2], { pNS: 'L100*80*8', gm: 100 }]] },
  {
    name: 't143_v1',
    description: 'Video 1 (Mpgzpn4P0GE, "Tekla Bolt Pattern Suggest for Two Sides Clip Angle Beam to Beam Connection (143)", 1:01, inch): W16X40 girder, two W16X40 beams into its web from both sides, tops flush (W16X40 as the built-up equivalent BI406.4-7.75-177.8-12.83); Two sided clip angle (143): Parts Profile NS / FS / 2 NS / 2 FS L4X4X3/8 (L101.6*101.6*9.525); Bolts: primary side 4 rows at 3" (76.2), secondary side 4 rows at 3" (Gemini read), and from the video thumbnail (the Bolts tab of 143, frames/Mpgzpn4P0GE_maxres.jpg): 4 at 3*3" both sides, edge distances 1 3/8" (34.925), 3" from the top (Top 76.2); one video + Tekla\'s help page (the other candidate v60v5c8beZs models the joint by hand).',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '00:43', where: 'Gemini 3.6 Flash static read (read_v2_Mpgzpn4P0GE.json): no status bar text read', text: '' }],
      expect: [],
      symbol: 'green (thumbnail: the 143 symbol on the girder)',
      noWarning: 'No warning read in the clip',
    },
    members: [member('BEAM', { prof: W16, p1: [0, -3000, 7000], p2: [0, 3000, 7000] }), member('BEAM', { prof: W16, p1: [0, 0, 7000], p2: [6000, 0, 7000] }), member('BEAM', { prof: W16, p1: [0, 0, 7000], p2: [-6000, 0, 7000] })],
    conns: [['T143', [0, 1, 2], { pNS: 'L101.6*101.6*9.525', pFS: 'L101.6*101.6*9.525', pNS2: 'L101.6*101.6*9.525', pFS2: 'L101.6*101.6*9.525', rows: 4, pitch: 76.2, e: 34.925, refV: 'Top', posV: 76.2 }]],
  },
];
