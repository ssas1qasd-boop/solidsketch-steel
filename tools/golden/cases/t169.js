// Central gusset (169) (Bracing, docs/steel/PARITY.md "T169 · Central gusset (169)"): new components ('t169: 1', web/v70/t169.js, app
// FamT169): one gusset where the braces meet the main part, the main part and the braces lapped on it and bolted. As in the video: two
// diagonals crossing, the main part the continuous one, braces 1 and 2 the halves of the other (both halves run the same way, so their flat
// backs face the same side as the main part's). Standard / odd profile / skewed cases (rule B gated); help-page-only cases; the video case.
'use strict';
const BR = (prof, p1, p2) => ({ set: 'BRACING', extra: { prof, p1, p2 } });
// main diagonal a -> b, the other diagonal c -> d split at the crossing x (both halves c -> x, x -> d)
const cross = (prof, a, b, c, d, x, prof2) => [BR(prof, a, b), BR(prof2 || prof, c, x), BR(prof2 || prof, x, d)];
module.exports = [
  { name: 't169_std_l100', description: 'Two L100*100*10 diagonals crossing in a 6000 x 4000 bay (x-z plane), the second in two halves; Central gusset (169) with the defaults: gusset 16 x 450 x 450, corners cut 100, M20, 2 bolts at 70 on each of the 4 arms (edge 40), the brace ends 20 clear.',
    members: cross('L100*100*10', [0, 0, 0], [6000, 0, 4000], [0, 0, 4000], [6000, 0, 0], [3000, 0, 2000]), conns: [['T169', [0, 1, 2], {}]] },
  { name: 't169_odd_l120_l90', description: 'An L120*120*12 main diagonal with L90*90*9 halves (their backs level with the main part\'s back: moved by 15 off the plane), gusset 12 x 500 x 400, 3 bolts at 60, M16.',
    members: [BR('L120*120*12', [0, 0, 0], [6000, 0, 4000]), { set: 'BRACING', extra: { prof: 'L90*90*9', p1: [0, 0, 4000], p2: [3000, 0, 2000], pOff: -15 } }, { set: 'BRACING', extra: { prof: 'L90*90*9', p1: [3000, 0, 2000], p2: [6000, 0, 0], pOff: -15 } }],
    conns: [['T169', [0, 1, 2], { bolt: 16, gt169: 12, gw169: 500, gh169: 400, n169: 3, sp169: '60' }]] },
  { name: 't169_skewed_steep', description: 'L80*80*8 diagonals crossing in a 3000 x 6000 bay (steep, the arms 63 deg from level), 2 bolts at 60, M16, gusset 10 x 400 x 500.',
    members: cross('L80*80*8', [0, 0, 0], [3000, 0, 6000], [0, 0, 6000], [3000, 0, 0], [1500, 0, 3000]), conns: [['T169', [0, 1, 2], { bolt: 16, sp169: '60', gt169: 10, gw169: 400, gh169: 500 }]] },
  // help page only, not in the video
  { name: 't169_help_welded_one_brace', helpOnly: true, description: 'Help page only, not in the video: Connection type Welded (the gusset welded to the main part, no main part bolts) and one brace only (1 of the 1 to 4 braces).',
    members: [BR('L100*100*10', [0, 0, 0], [6000, 0, 4000]), BR('L100*100*10', [0, 0, 4000], [3000, 0, 2000])], conns: [['T169', [0, 1], { ct169: 'welded' }]] },
  { name: 't169_help_bolts_per_part', helpOnly: true, description: 'Help page only, not in the video: the main part with 1 bolt each side, brace 2 with 3 bolts at 60, gap 40, corner cut 50.',
    members: cross('L100*100*10', [0, 0, 0], [6000, 0, 4000], [0, 0, 4000], [6000, 0, 0], [3000, 0, 2000]), conns: [['T169', [0, 1, 2], { nm169: 1, n2169: 3, sp2169: '60', gap169: 40, gc169: 50, gw169: 550, gh169: 550 }]] },
  {
    name: 't169_v1', videoFaithful: true,
    description: 'Video 1 (Mm-1xoz3NHY, TeklaBD, "Connection- Central Gusset (169) Tekla structure sotware"): two green diagonals crossing, the second in two halves (L100*100*10 stand-in, the size is not legible at 640 x 360); Gusset tab (2:40): gusset 16 x 450 x 450 with cut corners, seal plate 12 (not built, open braces), Connection type Bolted; 2 bolts on each of the 4 arms (M20 at 70, edge 40 assumed: the Brace bolts tabs are not shown).',
    videoStatus: { tekla: [], expect: [], symbol: 'green' },
    members: cross('L100*100*10', [0, 0, 0], [6000, 0, 4000], [0, 0, 4000], [6000, 0, 0], [3000, 0, 2000]),
    conns: [['T169', [0, 1, 2], { bolt: 20, gt169: 16, gw169: 450, gh169: 450, ct169: 'bolted', n169: 2, sp169: '70', le169: 40 }]],
  },
];
