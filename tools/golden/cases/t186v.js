// Column with stiffeners (186): the two-video check (Group 1, docs/steel/PARITY.md "T186 · two-video check"). T186 is already fixed in R13
// (C20): the generator is NOT changed here; this is the video's case as a golden (video-faithful), built by it (one video + Tekla's help
// page conn_186_help).
'use strict';
const member = (set, extra) => ({ set, extra });
module.exports = [
  {
    name: 't186_v1',
    description: 'Video 1 (lYG_CPzBR40, Keyack Technology Solutions, "Column with Stiffeners (186) in Tekla Structures", 20:04, inch): a W18X35 beam into a W12X53 column web (built-up equivalents BI449.6-7.6-152.4-10.8 / BI306.3-8.8-253.9-14.6, NOT catalog sections); the saved Stiffeners_NS_only settings (01:15-02:57): Stiffeners are created, Top FS / Bottom FS t 0 (near side only), stiffeners 3/8" (9.525), Top NS b 4" (101.6, 18:11); Bolts (06:09) Default size, tolerance 1/16", slot 0 (round holes). Values read by Gemini 3 Flash preview (static) without frames; the thumbnail is a frame of the dialog (Stiffeners tab) and the joint.',
    videoFaithful: true,
    videoStatus: {
      tekla: [{ t: '00:43', where: 'status bar (Gemini read, read_v1_lYG_CPzBR40.json)', text: 'Information: polygon depth value put as zero' }],
      expect: [],
      symbol: 'green (00:42 .. 05:00; yellow only on the AutoConnection run at 07:38)',
      noWarning: 'Tekla shows only the information line',
    },
    members: [member('COLUMN', { prof: 'BI306.3-8.8-253.9-14.6', p1: [0, 0, 0], p2: [0, 0, 7500] }), member('BEAM', { prof: 'BI449.6-7.6-152.4-10.8', p1: [0, 0, 7000], p2: [6000, 0, 7000] })],
    conns: [['T186', [0, 1], { scr: 'both', stt1: 9.525, stb1: 101.6, stt2: 9.525, stt3: 0, stt4: 0, tol: 1.5875 }]],
  },
];
