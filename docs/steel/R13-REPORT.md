# R13 rebuilt with v69's applications: comparison with Frame_28x53m_R13.ss

<!-- owner-status -->
## Owner status, Group 1 (running list; this section survives every regeneration)

Rule (owner 2026-11-28): a component gets ✓ when its goldens (0.1 mm), rule B, the full suite and CI pass and its emulator recording +
parity PNG match both reference videos (or the one video and Tekla's help page). One phone test for the whole group at the end of
Group 1; a problem found then reopens that component. The connection rows C01–C20 / X01–X02 are in R12-REPORT.md's owner-status table.

| Component | What | Status | Evidence |
|---|---|---|---|
| T144 | End plate (144), two-video test | ✓ | full suite 2026-11-28 (34beaa0), CI 46156745902 green (T144V1 / T144V2 recordings), t144_v1.png / t144_v2.png; t144_v1 green, t144_v2 yellow as the videos |
| T142 | Two sided end plate (142), two-video test | ✓ | full suite (34beaa0), CI 46156745902 (T142V1 / T142V2), t142_v1.png / t142_v2.png; v1 beams on the column web, rule B 0 with the configured gap; v2 profiles are stand-ins |
| T101 | End plate (101): one video + Tekla's help page | ✓ | full suite (34beaa0), CI 46156745902 (T101V1), t101_v1.png with the owner's 02:45 frame; profiles are stand-ins (never shown in the video) |
| T29 | End plate (29), two-video test | ✓ | full suite (185abe6), CI 46159768559 (T29V1 / T29V2), t29_v1.png / t29_v2.png; v2 = the presenter's drawing; v1 rule B 6 = the presenter's own bolt rows; profiles are stand-ins |
| T32 | Welded tee (32), two-video test (v69 had it as an end plate: new generator) | ✓ | full suite (28f2c7a; only the parked C06 items), CI 46208334018 on ea1340d (T32V1 / T32V2), t32_v1.png / t32_v2.png; rule B 0 on both emulator models; v1 2 x 2 M16, v2 3 x 2 M20 (3/4") on a WT4X9 tee; profiles are BI equivalents of the UB / W / WT sections |
| T34 | Two side end plate (34), one video, no help page (component renamed in Tekla 2023+: 34 = Shear plate, our T34s) | ✓ | full suite (de14dc5; only the parked C06 items, 0 golden files changed), CI 46219940960 on c5bc8a6 (T34V1), t34_v1.png; rule B 0 on every case and on the emulator model; Tekla's one bolt group through both end plates and the web (video 4:30), v69 had two; v1 2 x 2 M16 (5/8" A325N) at 65 / 50 on HEB200 / IPE270 stand-ins |
| T119 | Stub connection (119), two-video test (v69 had an end plate with a stub plate: new generator) | ✓ | full suite (55d7bd9; only the parked C06 items), CI 46247400264 on 4530a4a (T119V1 / T119V2 ran to the end), t119_v1.png / t119_v2.png; rule B 0 on every case and both emulator models; v1 W16X50 web, tapered stub plates, end plates 18" x 8", 3 x 2 M16; v2 ISMB flange, chamfers 10 x 10, 2 x 2 M20, bolts 2 3 deleted; profiles are BI equivalents; v2's upper haunch not built |
| T50 | Double plate (50), two-video test (v69 had an end plate with a front plate on one secondary: new generator, column top + 2 rafters) | ✓ | full suite (host rc 0 on 58e8a1d; only the parked C06 items), CI 46251981774 on 58e8a1d (T50V1 / T50V2 ran to the end, t50_v1.ss / t50_v2.ss saved), t50_v1.png / t50_v2.png; rule B 0 on every case and both emulator models; v1 end plates 20 / column end plates 20, flange M16 2 rows at 120, web M16 4 x 2 at 90 / 120; v2 end plates 20 / column end plate 15, spacing 150; profiles stand-ins (never named); stiffeners and ear plates not built |
| T14 | Column - 2 beams (14), two-video test (v69 had one cap plate: new generator; Tekla's other 14 = Joining plates, a different component) | ✓ | full suite on aa5ee61 (only the parked C06 items, 0 golden files changed), CI 46257366473 on aa5ee61 (T14V1 / T14V2 ran to the end, t14_v1.ss / t14_v2.ss saved), t14_v1.png / t14_v2.png; rule B 0 on every gated case and the v2 emulator model; v1 (Gani sk, inch) end plates 5/16, cap plates 9/16 on 17 deg slopes, Bolts 1-2 4 x 2 M20, Bolts 3 / 4 2 x 2 (only the video's own 1/16" end plate bottoms into the cap plates); v2 (DECODE BD) the standard settings; profiles W16 equivalents / stand-ins; slope of v1 read without frames |
| T2 | Seating cap plate (2), two-video test (v69 had one cap plate: new generator) | ✓ | full suite on 98c5074 (only the parked C06 items, 0 golden files changed), CI 46261116957 on 98c5074 (T2V1 / T2V2 ran to the end, t2_v1.ss / t2_v2.ss saved), t2_v1.png / t2_v2.png; rule B 0 on every case and both emulator models; v1 (Focus Tekla & Revit) the presenter's PDF: cap plates 594 x 419 (upper 10), 2 x 2 M20 at 319 x 494, no end plate (blank; the beam runs on); v2 (DECODE BD) the standard settings on a rafter running on; profiles UC / UB equivalents and stand-ins; 494 / 319 direction read without frames |
| T27 | Bolted cap plate (27): one video + Tekla's help page (v69 had a cap plate with stiffeners on one beam: new generator) | ✓ | full suite on 9737fc6 (only the parked C06 items, 0 golden files changed), CI 46263949134 on 9737fc6 (T27V1 ran to the end, t27_v1.ss saved), t27_v1.png; rule B 0 on every case and the emulator model; v1 (Gani sk, inch) base plate 1/2" x 8" x 1'-5", 2 across at 4", 4 along at 3" 6" 3" (M20), edge tolerance 1"; profiles stand-ins (not readable); stiffeners not built |
| T1002 | End plate detail (1002): one video + Tekla's help page (v69's plate 10 beyond the member, outside its end: fixed) | ✓ | full suite on 87aa50e (only the parked C06 items, 0 golden files changed), CI 46266310270 (workflow_dispatch) on 87aa50e (T1002V1 ran to the end, t1002_v1.ss saved), t1002_v1.png; rule B 0 on every case and the emulator model; v1 (Tritio Darma) UC254*254*73 column 5000 -> 4988 with the 12 end plate 254.6 x 234.1 (standard settings); profile a built-up equivalent |
| Tcap | Cap plate detail: one video + Tekla's help page (v69's plate 15 beyond, at least 15 thick: fixed) | ✓ | full suite on 0e73a87 (only the parked C06 items, 0 golden files changed), CI 46269297713 on 0e73a87 (TcapV1 ran to the end, tcap_v1.ss saved), tcap_v1.png; rule B 0 on every case and the emulator model; v1 (Structural Arena) cap plate 8, 430 x 170 (15 typ.) on an ISMB400-sized column (built-up equivalent) |
| T146 | Shear plate simple (146), two-video check of the R13 fix (C12 / C14 / C17; generator unchanged, every R13 golden and match unchanged) | ✓ | full suite on c59f28c (only the parked C06 items, 0 golden files changed), CI 46277999140 on 5623171 (T146V1 / T146V2 ran to the end, t146_v1.ss / t146_v2.ss saved), t146_v1.png / t146_v2.png; rule B 0 on both cases and both emulator models; app bolts = web goldens; v1 (Mohamed Magdi) tab 12 x 150 x 150, 2 x 2 bolts (Bolts tab not framed: spacings read without frames); v2 (FACE EDUCATION, inch) tab 1/2", 4 x 3 at 3", Top 3 1/2"; profiles stand-ins; plate washers (v1) not built |
| T35 | Shear Pl Simple (35), two-video test (v69's generic tab wrong on a skew: fixed; T35 is not in R13) | ✓ | full suite on 1186496 code (only the parked C06 items; goldens changed: S9 t35_skewed only, by the fix), CI 46281578812 on 1186496 (T35V1 / T35V2 ran to the end, t35_v1.ss / t35_v2.ss saved), t35_v1.png / t35_v2.png; rule B 0 on every case and both emulator models; app = web (0.1 mm); v1 (Tritio Darma) plate 10, 1 x M12 on a column flange; v2 (Keyack, inch) 45 deg skew, 4 x M20 at 3", 4" from the web along the secondary, tab on the web face, secondary cut / coped parallel; profiles stand-ins; web extension plates and slots not built |
| T32t | Welded tee (32) from the Shear tabs catalog, two-video test (v69's ST tab + tee flange plate: now T32's welded tee; T32t is not in R13) | ✓ | full suite on 62a17a0 code (only the parked C06 items; goldens: S9 T32t cases -> the welded tee, other S9 cases only body ids -4), CI 46286267685 on 62a17a0 (T32tV1 / T32tV2 ran to the end, t32t_v1.ss / t32t_v2.ss saved), t32t_v1.png / t32t_v2.png; rule B 0; app = web; every T32t golden equals its T32 twin; owner question open: the tee's assembly (main part in Tekla) |
| T141 | Clip angle (141), two-video test (v69: two equal angles only; sloped angles into the column: fixed; T141 is not in R13) | ✓ | full suite on 27bbef3 code (only the parked C06 items; goldens: S9 T141 sloped / skewed by the face frame, new t141 cases), CI 46383968754 on a6814c7 (T141V1 / T141V2 ran to the end, t141_v1.ss / t141_v2.ss saved), t141_v1.png / t141_v2.png; rule B 0 on every case and both emulator models; app = web (0.0 mm); v1 (The How's of Tekla) two L100*75*8 switched, 4 rows at 70, primary edge 45; v2 (Gani sk, inch) two L3X3X1/2, 3/4" bolts, Top 4", 3 at 3", 3 1/2" across; values read without frames (Gemini 3.6 Flash static); profiles stand-ins |
| T143 | Two sided clip angle (143): one video + Tekla's help page (v69: the shared primary bolts had no holes in the second side's angles: fixed; T143 is not in R13) | ✓ | full suite on c78a162 code (only the parked C06 items; goldens: S9 T143 cases by the holes / face frame, new t143 cases), CI 46387558060 on ab70bfc (T143V1 ran to the end, t143_v1.ss saved), t143_v1.png; rule B 0 on every case and the emulator model; app = web (0.0 mm); v1 (Mpgzpn4P0GE, inch) four L4X4X3/8 on a W16X40 girder (built-up equivalent), 4 at 3" both sides, edges 1 3/8", Top 3" |
| T129 | Beam with stiffener (129), two-video test (v69's short ST tab: Tekla's full depth shear tab built from the help pictures; T129 is not in R13) | ✓ | full suite on f8e57ac (only the parked C06 items; goldens: S9 t129_skewed + new t129 cases), CI 46404778437 on f8e57ac (T129V1 / T129V2 ran to the end, t129_v1.ss / t129_v2.ss saved), t129_v1.png / t129_v2.png; rule B 0 on every case and both emulator models; app = web (0.0 mm); v1 (Gani sk, inch) W16X40 / W10X33, tab 1/2", 3 at 2 1/2" Top 3", stiffener 1/4"; v2 (Tritio Darma) UB406 / UB254, tab 10, 2 x 2 M12 at 50, stiffener 10; values read without frames; v2's Picture offsets uncertain |
| T184 | Full depth (184): one video + Tekla's help page (v69's ST tab with an always-on stiffener: Tekla's full depth tab, secondary coped; T184 is not in R13) | ✓ | full suite on 372d3f7 (only the parked C06 items; goldens: S9 beam-web T184 cases, the column case keeps v69; new t184 cases), CI 46409939328 on 372d3f7 (T184V1 ran to the end, t184_v1.ss saved), t184_v1.png; rule B 0 on every case and the emulator model; app = web (0.0 mm); v1 (cOJ7ymAG2q0) W150X18 girder (built-up), the C150X12 channel as an IPE160 stand-in skewed 30 deg, Picture 13 / 12.9 / 15.9, tab 10, 2 at 60 Top 25; values read without frames |
| T187 | Column with stiffeners S (187): one video + Tekla's help page (Tekla's 186 with the shaped tab; T187 is not in R13, T186 unchanged) | ✓ | full suite on 1aa84aa code (only the parked C06 items; R13 rebuild unchanged; goldens: S9 T187 cases + new t187 cases), CI 46413791537 on 91fcdb3 (T187V1 ran to the end, t187_v1.ss saved), t187_v1.png; rule B 0 on every case and the emulator model; app = web (0.0 mm); v1 (GEAR Channel) tab 10 notch 20, four stiffeners 10 x 95 x 95, 3 x 2 M20; HEB300 / IPE330 stand-ins; values read without frames |
| T147 | Welded to top flange (147): one video + Tekla's help page (v69's ST tab stopped r + 1 under the flange: now up to the flange, chamfered past the root radius; T147 is not in R13) | ✓ | full suite on 4f91b1a code (only the parked items; R13 rebuild unchanged; goldens: S9 T147 cases + new t147 cases), CI 46417730658 on 4f91b1a (T147V1 ran to the end, t147_v1.ss saved), t147_v1.png; rule B 0 on every case and the emulator model; app = web (0.0 mm); v1 (KYdjYuRgjAs) tab 1/2", 4 x 7/8" at 3", gap 1"; W24X55 / W16X31 built-up equivalents; values read without frames |
| T186 | Column with stiffeners (186), two-video check of the R13 fix (C20): one video + Tekla's help page (generator kept; a stiffener t 0, Tekla's "not created", threw: now skipped) | ✓ | full suite on 5275679 code (only the parked items; R13 rebuild unchanged: 839 / 3701 + 6 NEAR; goldens: video_status t186_v1 + the new t186_v1 case), CI 46421596607 on 5275679 (T186V1 ran to the end, t186_v1.ss saved), t186_v1.png; rule B 0 on the case and the emulator model; app = web (0.0 mm); v1 (lYG_CPzBR40, KTS) Stiffeners_NS_only: near side 3/8", Top NS b 4"; W12X53 / W18X35 built-up equivalents; values read without frames |
| T103 | Shear plate (103): one video, no help page (Tekla's conn_103_help is Squeezed tube; v69 built it as the generic ST tab: now the plate between the beam flanges less the clearances, rows kept, first bolt from the column centre line, face-parallel end on sloped / skewed beams; T103 is not in R13) | ✓ | full suite on 8be4667 code (only the parked items; R13 rebuild unchanged: 839 / 3701 + 6 NEAR; goldens: S9 T103 cases + new t103 cases), CI 47012607129 on 33e84a5 (T103V1 to the end, model saved), docs/steel/parity/t103_v1.png; app = web on 5 cases; reopened 2026-12-03: the video frames into the column web (beam flanges cut fc past the column flange tips), CI 47026143228 on 8418ab4, t103_v1.png redone, ✓ again |
| T71 | U.S. Base plate connection (71), two-video test (v69: a column-foot base plate; Tekla's 71 is a column standing on a beam: the plate on the beam flange, bolts through it, beam web stiffeners, column stiffeners 3 / 6; T71 is not in R13) | ✓ | full suite on 2f1f819 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0 apart from the new t71 cases), CI 47034878330 on 2f1f819 (T71V1 / T71V2 to the end, models saved, rule B 0 on both), docs/steel/parity/t71_v1.png, t71_v2.png; app = web on 6 cases |
| T1014 | Stiffened base plate (1014), two-video test (v69: base plate with v69's flange / web / box stiffeners; Tekla's Stiffeners tab: web stiffeners, chair plates, flange plates 4 pcs, and the Bolts grid; only with the new type s14, so R13 is untouched) | ✓ | full suite on 1773b75 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed: only the new t1014 cases and their video_status rows), CI 47048771907 on 1773b75 (T1014V1 / T1014V2 to the end, models saved, rule B 0 on both), docs/steel/parity/t1014_v1.png, t1014_v2.png; app = web on 7 cases |
| T1042 | Base plate (1042), two-video test of the R13 C01 fix (+ Tekla's Bolts tab grid on 1042 / 1004, only when set: R13 untouched) | ✓ | full suite on e5ea264 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; golden files changed: 0), CI 47061722386 on e5ea264 (T1042V1 / T1042V2 to the end, models saved, rule B 0 on both), docs/steel/parity/t1042_v1.png, t1042_v2.png; app = web on 5 new cases; video 2 grid read at 1080p (250 x 160, W8X18) |
| T1047 | U.S. Base plate (1047), two-video test (v69: generic base plate with 4 anchor bolts; Tekla: anchor rods as parts on the Bolts tab grid, levelling nut and washer, grout with slopes, stiffeners 3 6 7 8; only for T1047, so R13 is untouched) | ✓ | full suite on 48ce53f (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; golden files changed: only video_status T1047 rows; comp/s8_bp: only the 3 T1047 cases, others body ids only), CI 47080977463 on 48ce53f (T1047V1 / T1047V2 to the end, models saved, rule B 0 on both), docs/steel/parity/t1047_v1.png, t1047_v2.png; app = web on 6 cases |
| T1047 help | U.S. Base plate (1047): **help page only, not in the videos** (detail_1047_help): stiffeners 1 2 4 5, stiffener chamfers / weld gaps / offsets, shear key, levelling plate, shim plates (holes, finger slots), slotted / oversized rod holes, corner chamfers, grout hole | (✓ rests on the video cases) | 9 golden cases `t1047_help_*`, rule B 0 each, app = web; R13 and the ✓ goldens unchanged (every key blank = nothing changes) |
| T30 | Seating (30), one video + help page (v69: crossing plate + 4 bolts; Tekla: the bolt grid through both flanges, stiffeners in the beams, gap plates; 8 help-page-only options; only T30, so R13 is untouched) | ✓ | full suite on b53f336 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; golden files changed: only video_status t30_v1), CI 47114402682 on b53f336 (T30V1 to the end, model saved, rule B 0), docs/steel/parity/t30_v1.png; app = web on 12 cases |
| T30 help | Seating (30): **help page only, not in the video** (conn_30_help): gap plate (square / round), gap over 50 (vertical plate + internal stiffeners), prim stiffeners with Picture 1, chamfer convex / concave / none, bolt group references | (✓ rests on the video case) | 8 golden cases `t30_help_*`, rule B 0 each, app = web |
| T37 | Seating cap (37), one video + help page (v69: cap plate + 2 x 2 bolts; Tekla: the cap on the column head bolted through the beam flange, the sec end plate down the column flange, stiffeners in the beam web; 8 help-page-only options; only T37, so R13 is untouched) | ✓ | full suite on 2adfaa0 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; golden files changed: 0), CI 47120045707 on 2adfaa0 (T37V1 to the end, model saved, rule B 0), docs/steel/parity/t37_v1.png; app = web on 12 cases |
| T37 help | Seating cap (37): **help page only, not in the video** (conn_37_help): washer plates, no sec end plate, plate size, rounding, stiffener offset, chamfer convex / concave / none, bolt group references | (✓ rests on the video case) | 8 golden cases `t37_help_*`, rule B 0 each, app = web |
| T41 | Cranked beam (41), two videos (v69: the WF mitre, no plates or bolts; Tekla: end plates on the knee plane bolted together, plated haunches on both members, stiffeners at the haunch tips or the inner corner; only new T41s, so R13 is untouched) | ✓ | 8 cases, rule B 0, app = web; emulator CI 47157703857, parity PNG t41_v1.png |
| T41 dialog | Cranked beam (41): **dialog only, not in the videos**: stiffeners at the haunch tips, haunch from a profile, bolt row spacing list / gauge / plate width / extensions | (✓ rests on the video cases) | 3 golden cases `t41_help_*`, rule B 0 each, app = web |
| T51 | Fit haunch (51): **BLOCKED** (no video names it; T106 video 1's catalog shows its icon only) | BLOCKED | tests/steel/videos/T51/vsearch.json |
| T102 | Eaves haunch (102), two videos (v69: the v34 knee with fixed defaults; Tekla: T40's joint with 102's dialog: end plate 100 above / 100 under, haunch from a profile, plates or the rafter, compression stiffener, cap plate where the column ends, bolt groups on the rafter and the haunch; only new T102s, so R13 is untouched) | ✓ | goldens, rule B 0, app = web, full suite, emulator CI 47166056872, parity PNG t102_v1 (PR #35) |
| T102 dialog | Eaves haunch (102): **dialog only, not in the videos**: top / beam stiffeners, haunch profile, bolt groups (rows / spacings / distances / gauge) | (✓ rests on the video cases) | 3 golden cases `t102_help_*`, rule B 0 each, app = web |
| T106 | Apex haunch (106), two videos (v69: the classic apex with fixed defaults; Tekla: C03's R12 apex with 106's dialog: end plate 90 above / 20 under, haunch from plates or a profile, bolt rows from the plate top by count / spacing, gauge; only new T106s, so R12 / R13 untouched) | ✓ | full suite on b8dbf12 (R13 unchanged: 839 / 3701 + 6 NEAR, 64,014.62 kg), CI 47169751618 (T106V1 to the end, t106_v1.ss saved), t106_v1.png; rule B 0 on every case and the emulator model |
| T106 dialog | Apex haunch (106): **dialog only, not in the videos**: haunch square to the rafter (v69 rule), end plate stiffeners, rows as a list with a typed plate height | (✓ rests on the video cases) | 3 golden cases `t106_help_*`, rule B 0 each, app = web |
| T134 | Bolted moment connection (134), one video + the help page (v69: the MF generic moment plate; Tekla: shear tab, flange plates over deck fills bolted to the beam flanges and welded to the column, Top / Bottom NS / FS stiffeners; only new T134s, so R12 / R13 untouched) | ✓ | full suite (R13 unchanged: 839 / 3701 + 6 NEAR, 64,014.62 kg), CI 47178017954 (T134V1 to the end, t134_v1.ss saved), t134_v1.png; rule B 0 on every case and the emulator model |
| T134 dialog | Bolted moment connection (134): **dialog only, not in the videos**: no stiffeners with a lower deck fill, shear bolts from the Top in two columns, typed stiffener sizes with the gap shape | (✓ rests on the video case) | 3 golden cases `t134_help_*`, rule B 0 each, app = web |
| T6 | Tube splice (6), one video + the help page (v69: two end plates bolted together; Tekla: end plates, connection plates through them into the tube slots, splice plates bolted across the joint; only new T6s, so R12 / R13 untouched) | ✓ | full suite on 46b1bcf (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0 apart from the t6 cases), CI 47191259198 on 5c41dfa (T6V1 to the end, model saved, rule B 0), docs/steel/parity/t6_v1.png; app = web on 7 cases |
| T6 dialog | Tube splice (6): **dialog only, not in the videos**: the round cut at the slot end, the end plate not cut, round / larger square end plates | (✓ rests on the video case) | 3 golden cases `t6_help_*`, rule B 0 each, app = web |
| T26 | Muffe (26): **BLOCKED** (no video names it: vsearch on Muffe / Tekla muffe / 套筒 found only an MEP pipe-sleeve hit, no steel splice) | BLOCKED | tests/steel/videos/T26/vsearch.json |
| T45 | Box girder splice (45): **BLOCKED** (no video names it: vsearch English / Chinese queries, no hit showing the component) | BLOCKED | tests/steel/videos/T45/vsearch.json |
| T53 | Diagonal splice (53): **BLOCKED** (no video names it: vsearch "53 splice" / "diagonal splice", no hit showing the component) | BLOCKED | tests/steel/videos/T53/vsearch.json |
| T132 | Column splice (132): **BLOCKED** (no video shows it: the only hit, 8ZxAScSxS5U "How to create Column Splice connection", applies Column splice (42) in its frames (rejected/, 4:00 - 8:00); second vsearch with "(132)", "division plate", Chinese: none) | BLOCKED | tests/steel/videos/T132/vsearch.json |
| T135 | Beam to beam stub connection (135): **BLOCKED** (no video names it: two vsearch rounds, "(135)", "beam to beam stub", "stub splice": no hit) | BLOCKED | tests/steel/videos/T135/vsearch.json |
| T133 | Stub (133): **BLOCKED** (no video applies it: the hits are Stub connection (119) videos; p_SAHyvisWU framed (rejected/): its dialog at 6:00 is "Stub connection (119)") | BLOCKED | tests/steel/videos/T133/vsearch.json |
| T175 | L splice (175): **BLOCKED** (no video names it: two vsearch rounds, "(175)", "L splice", "angle splice") | BLOCKED | tests/steel/videos/T175/vsearch.json |
| T1054 | Dividing part (1054): **BLOCKED** (no video names it: vsearch "dividing part", "(1054)") | BLOCKED | tests/steel/videos/T1054/vsearch.json |
| T14j | Joining plates (14), one video + the help page (v69: two end plates by fixed rules; Tekla: end plates by edge distances, one bolt group, fitting plates, stiffeners; only new T14js, R12 / R13 untouched) | ✓ | full suite on a519684 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47208120707 on a519684 (T14JV1 to the end, model saved, rule B 0), docs/steel/parity/t14j_v1.png; app = web on 7 cases |
| T14j help | Joining plates (14): **help page only, not in the videos**: fitting plates 1-3, extended end plates with stiffeners, parts of different depths | (✓ rests on the video case) | 3 golden cases `t14j_help_*`, rule B 0 each, app = web |
| T33t | Tab plate (33), one video + the help page (v69: the 'tab' plate; Tekla: the plate welded to the main web, bolted to the secondary web, Right / Middle / Left, bolts from the main part's end) | ✓ | full suite on a519684 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47208120707 on a519684 (T33TV1 to the end, model saved, rule B 0), docs/steel/parity/t33t_v1.png; app = web on 7 cases |
| T33t help | Tab plate (33): **help page only, not in the videos**: Middle (plates on both sides), Left with the Picture distances, parts of different depths | (✓ rests on the video case) | 3 golden cases `t33t_help_*`, rule B 0 each, app = web |
| T42 | Column splice (42), one video + the help page (v69: cover plates; Tekla: web and flange plates bolted to both parts, shims, lifting hole) | ✓ | full suite on a519684 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47208120707 on a519684 (T42V1 to the end, model saved, rule B 0), docs/steel/parity/t42_v1.png; app = web on 7 cases |
| T42 help | Column splice (42): **help page only, not in the videos**: shim plates for different depths, lifting hole and right-side web plate, Picture lengths with a typed shim | (✓ rests on the video case) | 3 golden cases `t42_help_*`, rule B 0 each, app = web |
| T77 | Splice connection (77), one video + the help page (v69: the SP splice; Tekla: external / internal flange plates, web plates, spacers, web and flange bolts along each part) | ✓ | full suite on a519684 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47208120707 on a519684 (T77V1 to the end, model saved, rule B 0), docs/steel/parity/t77_v1.png; app = web on 7 cases |
| T77 help | Splice connection (77): **help page only, not in the videos**: offset fit with a welded / bolted web, welded flanges with the lifting hole, spacers for different parts | (✓ rests on the video case) | 3 golden cases `t77_help_*`, rule B 0 each, app = web |
| T124 | Round joining plates (124), one video + the help page (v69: two round end plates on a fixed bolt circle; Tekla: base plates with the pipes through them, tube stiffeners, a bolt between every two stiffeners; only new T124s, R12 / R13 untouched) | ✓ | full suite on 0d01762 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47219487880 on 0d01762 (T124V1 to the end, model saved, rule B 0), docs/steel/parity/t124_v1.png; app = web on 7 cases |
| T124 help | Round joining plates (124): **help page only, not in the videos**: square plates without holes and a weld gap, plates on the bisector of a kinked line, plates square to the secondary part with different pipes and no stiffeners 2 | (✓ rests on the video case) | 3 golden cases `t124_help_*`, rule B 0 each, app = web |
| T125 | Moose splice (125), one video + the help page (v69: flange and web cover plates; Tekla: coped moose plates on the lower column, tab plates on the upper column, two pairs per flange, lifting holes; only new T125s, R12 / R13 untouched) | ✓ | full suite on 0d01762 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47219487880 on 0d01762 (T125V1 to the end, model saved, rule B 0), docs/steel/parity/t125_v1.png; app = web on 7 cases |
| T125 help | Moose splice (125): **help page only, not in the videos**: weld access holes Both / Standard, Top / Quarter circle with a tab-to-moose clearance, Bottom / Drilled with the column web lifting hole, plate heights and the horizontal bolt group location | (✓ rests on the video case) | 3 golden cases `t125_help_*`, rule B 0 each, app = web |
| T126 | Turnbuckle connection (126), one video + the help page (v69: generic plates; Tekla: a turnbuckle sleeve between the rods, the rods cut back, thread zones; only new T126s, R12 / R13 untouched) | ✓ | full suite on 0d01762 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47219487880 on 0d01762 (T126V1 to the end, model saved, rule B 0), docs/steel/parity/t126_v1.png; app = web on 6 cases |
| T126 help | Turnbuckle connection (126): **help page only, not in the videos**: threads not cut with the thread 1 mm smaller; threads not cut, size unchanged, LH - RH, single parts, a closed sleeve | (✓ rests on the video case) | 2 golden cases `t126_help_*`, rule B 0 each, app = web |
| T137 | Column site weld splice (137), one video + the help page (v69: generic plates; Tekla: gussets split at the joint on two faces, splice plates both sides bolted, diaphragms, backing / support plates; only new T137s, R12 / R13 untouched) | ✓ | full suite on 0d01762 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47219487880 on 0d01762 (T137V1 to the end, model saved, rule B 0), docs/steel/parity/t137_v1.png; app = web on 7 cases |
| T137 help | Column site weld splice (137): **help page only, not in the videos**: inner diaphragms (holes, line / convex / concave chamfers, clearance, Below / Up), the clearance between the columns, the backing and support plates with corner radii, the gusset arc chamfer, splice plate size, Loose parts | (✓ rests on the video case) | 3 golden cases `t137_help_*`, rule B 0 each, app = web |
| T152 | 2L Splice (152), one video + the help page (v69: generic plates; Tekla: angle pairs on both beam ends bolted through the webs and to each other across the gap, flange plates; only new T152s, R12 / R13 untouched) | ✓ | full suite on 0d01762 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47219487880 on 0d01762 (T152V1 to the end, model saved, rule B 0), docs/steel/parity/t152_v1.png; app = web on 7 cases |
| T152 help | 2L Splice (152): **help page only, not in the videos**: top / bottom flange plates with overlaps, angles on the near or far side only, primary bolts of their own (size, tolerance, number, spacing, position), the bolt group from the angle top, longest leg parallel to the web | (✓ rests on the video case) | 3 golden cases `t152_help_*`, rule B 0 each, app = web |
| T176 | Parallel L profiles (176), one video + the help page (v69: generic plates; Tekla: the two angles fitted to an overlap and bolted through both legs, bolts only; only new T176s between angles, R12 / R13 untouched) | ✓ | full suite on 0d01762 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; goldens changed 0), CI 47219487880 on 0d01762 (T176V1 to the end, model saved, rule B 0), docs/steel/parity/t176_v1.png; app = web on 7 cases |
| T176 help | Parallel L profiles (176): **help page only, not in the videos**: Picture horizontal / vertical chamfers, Delete by bolt number, staggering, an entered overlap, the lower group's own values, turned angles | (✓ rests on the video case) | 3 golden cases `t176_help_*`, rule B 0 each, app = web |
| T11 | Bolted gusset (11), one video + the help page (v69: generic gusset; Tekla: the gusset welded to the face, the brace cut clear and lapped with its flat back, bolted through both; only new T11s with open-section braces, R12 / R13 untouched) | ✓ | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web; emulator CI 47233218537 green, parity PNG docs/steel/parity/t11_v1.png |
| T11 help | Bolted gusset (11): **help page only, not in the videos**: a second brace on the same gusset (Brace bolts 2), staggering and Delete, the Top position with an offset, the brace distance, gusset thickness and edge distances | (✓ rests on the video case) | 3 golden cases `t11_help_*`, rule B 0 each, app = web |
| T5 | Simple bolt connection (5): **BLOCKED** (no video names it: vsearch 0 named of 48 hits) | BLOCKED | tests/steel/videos/T5/vsearch.json |
| T10 | Welded gusset (10): **BLOCKED** (no video names it: vsearch 0 named of 47 hits) | BLOCKED | tests/steel/videos/T10/vsearch.json |
| T12d | Diag brace connection (12): **BLOCKED** (no video names it: vsearch 0 named of 46 hits) | BLOCKED | tests/steel/videos/T12d/vsearch.json |
| T19 | Bracing cross (19): **BLOCKED** (no video names it: vsearch 0 named of 48 hits) | BLOCKED | tests/steel/videos/T19/vsearch.json |
| T105 | Portal bracing (105), one video + the help page (v69: tube slotted onto the gusset; Tekla: tees on the hollow brace ends bolted to a gusset welded to the face; only new T105s with hollow braces, R12 / R13 untouched) | ✓ | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web; emulator CI 47233218537 green, parity PNG docs/steel/parity/t105_v1.png |
| T105 help | Portal bracing (105): **help page only, not in the videos**: a second brace (Bolts 2), entered tee length / depth, tee thicknesses and flange overhang, the gusset edge and clearance, staggering | (✓ rests on the video case) | 3 golden cases `t105_help_*`, rule B 0 each, app = web |
| T169 | Central gusset (169), one video + the help page (v69: a generic face gusset; Tekla: one gusset where the diagonals cross, the main diagonal and both halves lapped on it and bolted; only new T169s, R12 / R13 untouched) | ✓ | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web; emulator CI 47233218537 green, parity PNG docs/steel/parity/t169_v1.png |
| T169 help | Central gusset (169): **help page only, not in the videos**: Connection type Welded with one brace, main part bolts and Brace bolts 2 entered apart | (✓ rests on the video case) | 2 golden cases `t169_help_*`, rule B 0 each, app = web |
| T57 | Corner bolted gusset (57), one video + the help page (v69: a generic corner gusset; Tekla: one gusset in the corner welded, the brace cut clear of both parts, lapped and bolted; Tekla's pick order; only new T57s, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web; full suite / emulator to follow |
| T57 help | Corner bolted gusset (57): **help page only, not in the videos**: welded to the main part / both, the gaps to the parts, brace distances, staggering, bolt position Top with offset, gusset edge / face extents | (✓ rests on the video case) | 3 golden cases `t57_help_*`, rule B 0 each, app = web |
| T1c | Cold rolled overlap (1), two videos (read by Gemini without frames) + Tekla's help page (v69: v69's purlin cleat + 4 bolts through both webs; Tekla: the overlap set by the component, a plate cleat welded to the rafter on the front of the purlin webs, 2 x 2 bolts through the cleat and the webs, overlap bolts; only new T1cs, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B: only the purlin / purlin clash Tekla's help documents (known geometry, PENDING the owner's OK), app = web, video status green; recording on the emulator; the parity PNG waits for a frame |
| T1c help | Cold rolled overlap (1): **help page only, not in the videos**: one purlin (gable end), overlap not created / no overlap bolts, 3 x 2 bolts and cleat sizes | (✓ rests on the video case) | 3 golden cases `t1c_help_*`, rule B as above (one purlin: 0), app = web |
| TS56 | Vertical bracing (S56), one video (Czech UI, read by Gemini without frames), no help page reachable (v69: two diagonals through each other; Tekla: the bay between the picked corners, X or one diagonal, offset from the frame plane, joints at the ends; only new TS56s, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web, video status green; recording on the emulator; the parity PNG waits for a frame |
| TS56 help | Vertical bracing (S56): **dialog only, not in the videos** (no help page): a single diagonal, the corners from picked points, translation reversed, the clear gap | (✓ rests on the video case) | 2 golden cases `ts56_help_*`, rule B 0 each, app = web |
| T13c | Tensioner brace and compression bar (13), one video (read by Gemini without frames) + Tekla's help page (v69: T13b's cross; Tekla: T13b plus a compression bar at the top of each cross; only new T13cs, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web, video status green; recording on the emulator; the parity PNG waits for a frame |
| T13c help | Tensioner brace and compression bar (13): **help page only, not in the videos** (modtool_13_help 2025): two crosses with a bar at the top of each, up to three bars (also at the bottom of the lowest cross), bar profile and rise | (✓ rests on the video case) | 2 golden cases `t13c_help_two_crosses`, `t13c_help_three_bars` (+ the bar profile / rise in t13c_odd), rule B 0, app = web (T13c 9/9) |
| T13b | Tensioner brace (13), one video (read by Gemini without frames) + the help page (v69: one D20 cross, rods through each other, T1w; Tekla: one or two crosses, diagonals beside each other, L70*70*7 default, joints at the ends; only new T13bs, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web, video status green; recording on the emulator; the parity PNG waits for a frame |
| T13b help | Tensioner brace (13): **help page only, not in the videos**: two crosses with levels 2 / 3, splitting (first / both), translation reversed, bracing offset, creation of joints No | (✓ rests on the video case) | 3 golden cases `t13b_help_*`, rule B 0 each, app = web |
| T7t | Tensioner (7), one video + the help page (v69: a pinned fork straddling the gusset; Tekla: a forked plate welded to the rod, lapped on a gusset welded to the main part, bolted; only new T7ts with a round bar, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web; full suite / emulator to follow |
| T7t help | Tensioner (7): **help page only, not in the videos**: forked plate Part 2, plate thickness / width, gusset side 2, gusset thickness and bolt edges, face distance, rod end distance and weld length, weld size | (✓ rests on the video case) | 2 golden cases `t7t_help_*`, rule B 0 each, app = web |
| T60w | Wraparound gusset cross (60), one video + the help page (v69: a generic corner gusset; Tekla: the gusset held to both corner parts by upper / lower bolted clip angles, the open brace lapped on it and bolted; only new T60ws, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web; full suite / emulator to follow |
| T60w help | Wraparound gusset cross (60): **help page only, not in the videos**: upper or lower clip angles only, the gaps, brace distances, gusset edge, Gusset conn 2 bolts, gauges | (✓ rests on the video case) | 2 golden cases `t60w_help_*`, rule B 0 each, app = web |
| T59 | Hollow brace wraparound gusset (59), one video + the family help page (v69: a corner tube gusset; Tekla: the gusset held to both corner parts by bolted clip angle pairs, the hollow brace slotted on it and welded; only new T59s, R12 / R13 untouched) | in progress | 4 golden cases (std / odd / skewed / v1), rule B 0, app = web; full suite / emulator to follow |
| T59 help | Hollow brace wraparound gusset (59): **help page only, not in the videos**: the gaps, brace distances, slot length and weld, gusset edge, Gusset conn 2 bolts, gauges | (✓ rests on the video case) | 2 golden cases `t59_help_*`, rule B 0 each, app = web |
| T56 | Corner tube gusset (56): **BLOCKED** (no video names it: vsearch 0 named of 36 hits) | BLOCKED | tests/steel/videos/T56/vsearch.json |
| T58 | Wraparound gusset (58): **BLOCKED** (no video names it: vsearch 0 named of 37 hits) | BLOCKED | tests/steel/videos/T58/vsearch.json |
| T63 | Corner wrapped gusset (63): **BLOCKED** (no video names it: vsearch 0 named of 32 hits) | BLOCKED | tests/steel/videos/T63/vsearch.json |
| T165 | Heavy brace (165): **BLOCKED** (no video names it: vsearch 0 named of 30 hits) | BLOCKED | tests/steel/videos/T165/vsearch.json |
| T18 | Tensioner central gusset (18): **BLOCKED** (no video names it: vsearch 0 named of 36 hits) | BLOCKED | tests/steel/videos/T18/vsearch.json |
| T1w | Windbracing (1): **BLOCKED** (no video names it: vsearch 0 named of 45 hits) | BLOCKED | tests/steel/videos/T1w/vsearch.json |
| T16 | Windbracing 2 (16): **BLOCKED** (no video names it: vsearch 0 named of 55 hits) | BLOCKED | tests/steel/videos/T16/vsearch.json |
| T110 | Windbrace connection (110): **BLOCKED** (no video names it: vsearch 0 named of 32 hits) | BLOCKED | tests/steel/videos/T110/vsearch.json |
| T22 | Tube crossing (22): **BLOCKED** (no video names it: vsearch 0 named of 44 hits) | BLOCKED | tests/steel/videos/T22/vsearch.json |
| T52 | Traction bar (52): **BLOCKED** (no video names it: vsearch 0 named of 23 hits) | BLOCKED | tests/steel/videos/T52/vsearch.json |
| T61 | Wrapped cross (61): **BLOCKED** (no video names it: vsearch 0 named of 45 hits) | BLOCKED | tests/steel/videos/T61/vsearch.json |
| T62 | Gusseted cross (62): **BLOCKED** (no video names it: vsearch 0 named of 34 hits) | BLOCKED | tests/steel/videos/T62/vsearch.json |
| T67 | Std bracing connection (67): **BLOCKED** (no video names it: vsearch 0 named of 49 hits) | BLOCKED | tests/steel/videos/T67/vsearch.json |
| T140 | Bent gusset (140): **BLOCKED** (no video names it: vsearch 0 named of 38 hits) | BLOCKED | tests/steel/videos/T140/vsearch.json |
| T196 | Bolted gusset (196): **BLOCKED** (no video names it: vsearch 1 named of 43 hits; the one hit is the KTS Bolted gusset (11) video) | BLOCKED | tests/steel/videos/T196/vsearch.json |
| T130 | Moment connection (130): **BLOCKED** (no video names it: vsearch 14 named hits; frames of HMGdFGEr_I8 (title cut off), oxE8X925l9A (US 1-sided flange MC macro), lH9ObJAzCLk (hand-modelled AISC exercise)) | BLOCKED | tests/steel/videos/T130/vsearch.json |
| T181 | Moment connection (181): **BLOCKED** (no video names it: vsearch 9 generic "moment connection" hits (134, macros, custom components, design tools), none 181; the lead HMGdFGEr_I8 shows 181 in the catalog search but opens Clip angle (141) at 12:00) | BLOCKED | tests/steel/videos/T181/vsearch.json |
| T40 | Haunch (40), two videos (v69: the v34 knee with fixed defaults; Tekla: end plate with extensions, the haunch cut from the haunch profile (L2 / H2), column stiffeners at the rafter top flange and the haunch flange, beam stiffener, bolt groups from the plate ends, the column cut with a cap only where it ends; only new T40s, so R13 is untouched) | ✓ | 9 cases, rule B 0, app = web; emulator CI 47148372084, parity PNG t40_v1.png |
| T40 dialog | Haunch (40): **dialog only, not in the videos**: diagonal stiffener, no cap plate, bolt groups (rows / spacings / distances / gauge), end plate width without the top extension | (✓ rests on the video cases) | 4 golden cases `t40_help_*`, rule B 0 each, app = web |
| T60 | Seat type 5 (60), one video, help page 404 (v69: seat angle on a column face, kept for that case; Tekla: the seat angle on the main beam's top flange under the secondary web, the secondary cut back, bolts down through the seat and the flange; 6 dialog-only options; only new T60s on a main beam, so R13 is untouched) | ✓ | full suite on 215eaf0 (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; only T60's own goldens changed), CI 47134441466 on 215eaf0 (T60V1 to the end, model saved, rule B 0), docs/steel/parity/t60_v1.png; app = web on 10 cases |
| T60 dialog | Seat type 5 (60): **dialog only, not in the video** (help page 404): secondary end gap, cut length, no bolts (seat length, Z offset), eliminate bolts, edge tolerance, bolt group offset | (✓ rests on the video case) | 6 golden cases `t60_help_*`, rule B 0 each, app = web |
| T39 | Seating (39), one video + help page (v69: cap plate; Tekla: the end plate on the column head bolted through one or two beams' flanges, stiffeners in the column flange planes; 10 help-page-only options; v69's Lp plate (R12 / R13 MBC2001) kept, so R13 is untouched) | ✓ | full suite on 761fa8e (only the parked items; R13 unchanged 839 / 3701 + 6 NEAR; only T39's own goldens changed), CI 47128480067 on 761fa8e (T39V1 to the end, model saved, rule B 0), docs/steel/parity/t39_v1.png; app = web on 13 cases |
| T39 help | Seating (39): **help page only, not in the video** (conn_39_help): two beams (gap, square end cuts, one group each), washer plates, plate edges, rounding, stiffener gap / offset, chamfer convex / concave / none, bolt group references | (✓ rests on the video case) | 10 golden cases `t39_help_*`, rule B 0 each, app = web |
| T1068 | Tapered column base plate (1068), two-video test (v69: generic plate sized from the larger end depth, on the member line; Tekla: the plate under the bottom section, the Bolts tab grid, anchor rods as parts, grout with slope, web stiffeners; only T1068, so R13 is untouched) | ✓ | full suite on 4437b30 (R13 unchanged: 839 / 3701 + 6 NEAR, 64,014.62 kg), CI 47109423531 (T1068V1 / T1068V2 to the end, t1068_v1.ss / t1068_v2.ss saved), t1068_v1.png / t1068_v2.png; rule B 0 on every case and both emulator models; video 1 plate 40 x 325 x 540, 3 x 2 M36 rods; video 2 plate 16 x 185, 2 x 2 M20; no help page (404) |
<!-- /owner-status -->

Generated by `tools/golden/r10_compare.py` (do not edit by hand). Pipeline: `python3 tools/golden/r10_inputs.py` (inputs) → `node tools/golden/r10_rebuild.js` (replay in web v69 headless, and R13 opened in v69) → `python3 tools/golden/r10_compare.py`. Raw data: `tests/steel/golden/r10/rebuild_inputs.json`, `rebuild_v69.json`, `r10_parts_v69.json`, `compare_v69.json`. This is the v69 side of the S10 acceptance; the app replays the same `rebuild_inputs.json` through its ports: **the app's rebuild equals v69's body by body** (`R11RebuildTest`, -PhostJni: 6,327 bodies and 1,272 connections, 0 differences in kind, name, volume, box, part fields, owners, bolt groups, connection settings and welds), so every number below holds for the app too.

Web build = v69 + the chapter **v70 · Tekla parity** (`web/v70_tekla_parity.js`, docs/steel/PARITY.md; the harness adds it to the reference copy, `SS_ORACLE=v69` runs plain v69); "v69" below means that web build. v70 so far: C04 purlin cleat, Cleat location Back (Tekla, the default for new cleats; R11 fix 1): 528 / 528 parts and 1,056 / 1,056 bolts (`R11C04Test`, app vs R11, 0.1 mm).

## Headline

| | R13 | v69 rebuild |
|---|---|---|
| Bodies | 6,242 | 5,752 |
| … kind `bolts` | 1,294 | 1,206 |
| … kind `conn` | 0 | 3,707 |
| … kind `member` | 1,540 | 839 |
| … kind `plate` | 3,408 | 0 |
| Connections | 1,700 (TKBOLT / TKCUT) | 1,370 (components) |
| Bolts | 4,596 in 1,294 groups | 4,604 in 1,206 groups |
| Weight (v66 Tekla weights, bolts excluded) | 64,020.32 kg | 64,014.62 kg (-5.70) |
| … builtup members | 37,892.73 kg | 37,889.44 kg |
| … given members | 16,359.82 kg | 16,361.92 kg |
| … detail parts (R13) / component parts (v69) | 9,767.77 kg | 9,763.26 kg |

Members: 839 placed (201 built-up equivalents, 638 R13 members as given): 839 MATCHED.
- built-up equivalents: 201 matched of 201 (inputs equal R13 for all 201)
  - 3 of them matched against R13's part less the part's own clash with another R13 part (R13's rule B: EB4007 18,176 mm³, EB4007 18,176 mm³, EB4007 18,176 mm³): the component cuts the member at the main part's face (docs/steel/PARITY.md "C12 / C20 on R13")
- R13 members as given: 638 matched of 638 (inputs equal R13 for all 638)

R13 detail parts (plates that are not built-up webs / flanges, and the members v69 components make): 3707: 3701 MATCHED, 6 NEAR.
Bolts on the same line (same diameter, R13 bolt within 0.1 mm of a v69 bolt axis): 4,548 of 4,596 R13 bolts (4,188 of them also with the same length and grade); whole groups: 1282 of 1294. Per diameter: M12 1,148, M16 2,824, M20 576.

Status words: MATCHED = equal within the tolerances (0.1 mm points and boxes, volume within 2 % for plates); INPUT EQUAL, SOLID DIFFERS = the member's inputs equal R13 but its solid does not (built-ups: one BI solid against three Tekla plates with their end cuts; given members: v69's component cuts against R13's TKCUT cuts); NEAR = box within 5 mm; ROUGH = box within 50 mm; MISSING = no v69 part within 50 mm; AS BOLT = an R13 anchor rod member that v69 makes as a bolt of a bolt group.

## How R13 was rebuilt in v69 (the inputs)

- Grid: `x 0 13195 13195 13195 13195`, `y 0 5570 5570 5570 5570 5570`, `z 0 7500 1500` (R13's own, Tekla syntax).
- **Portal frame application: not used.** v69's portal frame (v33, with v42 girts / gables and v43 crane) makes one span at x = 0 (two columns, two rafters per frame) and replaces the parts of an earlier run, so it cannot make R13's four spans on five column lines, its built-up BI220 / BI320 columns, the ridge monitor or the mezzanine. Option needed: number of spans (or a list of spans), an x origin, and built-up / different column sections per line. Everything is placed member by member, as in the owner's video (Column / Beam tools on the grid).
- Members: 201 built-up equivalents (each R13 web with its two flanges → one `BI<H>-<tw>-<b>-<tf>` member on the section centre line, ends from the three plates) and 638 R13 members as given (purlins, bracing, struts, sag rods, stair stringers, stanchions, hand rails, railings). Not placed because v69 components make them: Anchor Bolt ROD16 (16), Anchor Bolt ROD20 (192), BRACKET L60*6 (46), Cleat Angle L140*60*6 (264), NUT PD40*10 (192), WASHER PD40*10 (192).
- Components: 1370 in one `connectMany` step: T1004 4, T1042 48, T144 108, T146 88, T186 24, Tcl 264, Tcolcap 30, Teh 48, Tsag 280, Tsep 8, Ttg 352, Ttgx 52, apex 36, stairtreads 2, weldonly 26. v69 built 1370 connections, 280 with a red symbol, 280 replay errors.
- Which parts each component joins comes from R13: the detail plate it would make (base plate, end plate, shear plate, tongue, cleat …) and the TKBOLT bolt groups that join that plate to the other assembly; settings (plate thickness and size, bolt diameter, rows / gauge / pitches / edge distance, anchors, grout, cast plate) come from that plate and its bolts where v69 has the option.
- Webs left as plates (no two flanges found): 96 (96 are the eave and apex haunch webs, which have one flange; the apex haunch is made by the v54 apex).

## R04 checklist, row by row

Columns: the components added for the row; the parts and bolts v69 made with them; R13's detail parts of that row and how many of them v69 reproduced. Row 6 (node gussets) is made by the Ttg connections of row 5 (node = 1).

| # | Connection | v69 components | v69 parts / bolts made | R13 detail parts | matched | near / rough | missing | verdict |
|---|---|---|---|---|---|---|---|---|
| 1 | Base plate 1042: columns (frame BI220 / BI320, gable, mezzanine) | 48 | 720 / 0 | 720 | 720 | 0 / 0 | 0 | reproduced |
| 2 | End plate 144: eave (column -> rafter) | 96 | 144 / 384 | 144 | 144 | 0 / 0 | 0 | reproduced |
| 3 | Apex haunch 106 (left rafter -> right rafter) | 24 | 192 / 192 | 192 | 192 | 0 / 0 | 0 | reproduced |
| 4 | Purlin cleat (rafter -> purlin 1 -> purlin 2) | 264 | 528 / 1056 | 528 | 528 | 0 / 0 | 0 | reproduced |
| 5 | Tube gusset 20: tongue (main -> brace) | 352 | 1298 / 1408 | 1294 | 1294 | 0 / 0 | 0 | reproduced |
| 6 | Node gusset (several braces on one gusset) | (row 5) | 0 / 0 | 250 | 244 | 6 / 0 | 0 | partly |
| 7 | Tube crossing (continuous -> half 1 -> half 2) | 52 | 364 / 416 | 118 | 118 | 0 / 0 | 0 | reproduced |
| 8 | Sag rod (purlin -> rod) | 280 | 0 / 0 | 0 (+140 members as given, 140 matched) | 0 | 0 / 0 | 0 | placed as given |
| 9 | 144: monitor post on rafter | 24 | 72 / 192 | 72 | 72 | 0 / 0 | 0 | reproduced |
| 10 | 144: monitor rafter to post | 24 | 24 / 144 | 24 | 24 | 0 / 0 | 0 | reproduced |
| 11 | Joining plates 14: monitor apex | 12 | 24 / 48 | 24 | 24 | 0 / 0 | 0 | reproduced |
| 12 | Shear plate 146: column -> beam | 4 | 4 / 16 | 4 | 4 | 0 / 0 | 0 | reproduced |
| 13 | 144: mezzanine girder to column | 8 | 24 / 64 | 16 | 16 | 0 / 0 | 0 | reproduced |
| 14 | 146: joist to girder | 68 | 68 / 272 | 68 | 68 | 0 / 0 | 0 | reproduced |
| 15 | Cap 39: mezzanine column -> girder | 0 | 0 / 0 | 8 | 8 | 0 / 0 | 0 | reproduced |
| 16 | Base plate 1004: stair landing post | 4 | 24 / 0 | 24 | 24 | 0 / 0 | 0 | reproduced |
| 17 | 146 hanger: gable column top | 16 | 16 / 64 | 16 | 16 | 0 / 0 | 0 | reproduced |
| 18 | Stairs: grating treads | 10 | 79 / 148 | 83 (+12 members as given, 12 matched) | 83 | 0 / 0 | 0 | reproduced |
| 19 | Railing welds | 26 | 0 / 0 | 0 (+38 members as given, 38 matched) | 0 | 0 / 0 | 0 | placed as given |
| 20 | Column with stiffeners 186: mezzanine column web -> beam | 24 | 92 / 176 | 92 | 92 | 0 / 0 | 0 | reproduced |

## Members, group by group

| Group | count | status | box diff (max, mm) | volume v69 / R13 | kg R13 → v69 |
|---|---|---|---|---|---|
| builtup C COLUMN BI220-8-150-10 | 15 | 15 MATCHED | 0.0 | 1.000–1.000 | 3,934.5 → 3,934.4 |
| builtup C COLUMN BI320-8-150-10 | 15 | 15 MATCHED | 0.0 | 1.000–1.001 | 4,625.8 → 4,625.8 |
| builtup EB BEAM BI320-8-120-10 | 5 | 5 MATCHED | 0.0 | 1.000–1.001 | 1,435.7 → 1,435.9 |
| builtup EB BEAM BI324-8-250-12 | 10 | 10 MATCHED | 0.0 | 1.000–1.000 | 3,573.9 → 3,574.7 |
| builtup EGC COLUMN BI220-6-200-10 | 16 | 16 MATCHED | 0.0 | 1.000–1.000 | 5,090.2 → 5,090.4 |
| builtup MB BEAM BI220-8-140-10 | 34 | 34 MATCHED | 0.0 | 0.999–0.999 | 6,448.8 → 6,444.4 |
| builtup MBC COLUMN BI320-8-150-10 | 2 | 2 MATCHED | 0.0 | 1.000–1.000 | 289.4 → 289.4 |
| builtup PC COLUMN BI150-6-120-8 | 24 | 24 MATCHED | 0.0 | 1.000–1.000 | 391.2 → 391.0 |
| builtup PR RAFTER BI150-6-120-8 | 24 | 24 MATCHED | 0.0 | 1.000–1.000 | 448.8 → 448.8 |
| builtup R RAFTER BI220-8-150-10 | 48 | 48 MATCHED | 0.0 | 1.000–1.000 | 11,405.0 → 11,405.0 |
| builtup STB BEAM BI212-6-150-6 | 4 | 4 MATCHED | 0.0 | 1.000–1.010 | 76.8 → 77.3 |
| builtup STR COLUMN BI162-6-150-6 | 4 | 4 MATCHED | 0.0 | 1.000–1.000 | 172.4 → 172.4 |
| given 10 RAILING PD50*5 | 2 | 2 MATCHED | 0.0 | 1.020–1.020 | 6.1 → 6.1 |
| given 8 RAILING PD50*5 | 2 | 2 MATCHED | 0.0 | 1.020–1.020 | 37.8 → 37.8 |
| given 9 RAILING PD50*5 | 2 | 2 MATCHED | 0.0 | 1.020–1.020 | 42.1 → 42.1 |
| given HR Hand Rail CHS48*3 | 6 | 6 MATCHED | 0.0 | 1.040–1.040 | 50.6 → 50.6 |
| given HZ HZ Bracing SHS100*3 | 96 | 96 MATCHED | 0.0 | 1.000–1.001 | 3,202.5 → 3,203.8 |
| given PU Purlin CC200-2-20-60 | 220 | 220 MATCHED | 0.0 | 1.000–1.000 | 6,837.2 → 6,837.2 |
| given SR Stanchion CHS48*3 | 22 | 22 MATCHED | 0.0 | 1.040–1.041 | 70.0 → 70.0 |
| given SR STRINGER UPN240 | 12 | 12 MATCHED | 0.0 | 1.014–1.014 | 578.3 → 578.3 |
| given ST Strut SHS100*3 | 72 | 72 MATCHED | 0.0 | 1.000–1.000 | 3,317.5 → 3,317.5 |
| given STB Stanchion CHS48*3 | 4 | 4 MATCHED | 0.0 | 1.041–1.041 | 12.7 → 12.7 |
| given TR Tie Rod THREAD100MM ROD12 | 140 | 140 MATCHED | 0.0 | 1.104–1.104 | 191.8 → 191.8 |
| given VL VL Bracing SHS100*3 | 60 | 60 MATCHED | 0.0 | 1.000–1.001 | 2,013.3 → 2,014.1 |

Field differences on members (count of members): none (every placed member has R13's inputs: profile, points, rotation, plane / depth, offsets, class, name).

## Part groups not reproduced (or not exactly), with the reason and the option needed

"Same-size part at" = for the parts not matched, how many have a v69 component part of the same size (box extents within 3 mm) within about a metre, and the median centre distance: a small distance means the right plate in a slightly different place.

| Row | Group (R13 name, profile) | R13 count | status | same-size part at | kg R13 → v69 | Why | Option needed |
|---|---|---|---|---|---|---|---|
| 6 | node gusset / 11 Gusset Plate PL12*223.1 | 2 | 2 NEAR | 2 at 0.1 mm | 15.4 → 15.4 | C06: the gable / end-frame nodes (gussets that are their own assembly, marks 11 / 12 / 13): the braces are not in the gusset's plane (the vertical brace is skewed 4 to 60 mm out of it); Tekla 20's outline and the gusset centred on the braces put them within 0.2 to 4.3 mm, not 0.1 | open (C06): the plate position of a brace skewed out of the gusset plane |
| 6 | node gusset / 13 Gusset Plate PL12*349.6 | 4 | 4 NEAR | 4 at 0.1 mm | 49.8 → 49.8 | as above | as above |

## v69 parts with no R13 counterpart

.

## Bolts per size

| Size | R13 | v69 |
|---|---|---|
| M12 4.6 L30 | 1056 | 1056 |
| M12 8.8 L35 | 92 | 92 |
| M16 8.8 L12 | 0 | 8 |
| M16 8.8 L40 | 104 | 80 |
| M16 8.8 L45 | 816 | 672 |
| M16 8.8 L50 | 1952 | 1928 |
| M16 8.8 L54 | 0 | 144 |
| M16 8.8 L56 | 0 | 48 |
| M20 8.8 L60 | 384 | 384 |
| M20 8.8 L70 | 192 | 0 |
| M20 8.8 L80 | 0 | 192 |
| **M12 total** | 1148 | 1148 |
| **M16 total** | 2872 | 2880 |
| **M20 total** | 576 | 576 |

R13's anchor rods (ROD20 192, ROD16 16) are members, not bolts; v69 makes them as anchor bolt groups (M20 L677 4.6, M16 L284 4.6).

## Parts per type (name × profile)

Names differ between Tekla and v69 (e.g. `Base Plate × FLT20*200` against `BASE PLATE × PL20`), so the two lists are given side by side; the matching above pairs them by geometry.

| R13 | count | v69 | count |
|---|---|---|---|
| Anchor Bolt × ROD16 | 16 | ANCHOR ROD × ROD16 | 16 |
| Anchor Bolt × ROD20 | 192 | ANCHOR ROD × ROD20 | 192 |
| BRACKET × L60*6 | 46 | APEX HAUNCH FLANGE × PL10 | 48 |
| Base Plate × FLT20*200 | 32 | APEX HAUNCH WEB × PL8 | 48 |
| Base Plate × PL16*170 | 4 | APEX STIFFENER × FLT10*60 | 48 |
| Base Plate × PL20*240 | 16 | BASE PLATE × PL16 | 4 |
| Bot FS × FLT10*70 | 15 | BASE PLATE × PL20 | 48 |
| Bot FS × FLT10*90 | 2 | BEAM × BI212-6-150-6 | 4 |
| Bot Ns × FLT10*70 | 15 | BEAM × BI220-8-140-10 | 34 |
| Bot Ns × FLT10*90 | 2 | BEAM × BI320-8-120-10 | 5 |
| Bot Stiff. × FLT10*50 | 8 | BEAM × BI324-8-250-12 | 10 |
| Bottom flange × FLT10*120 | 5 | BRACKET × L60*6 | 46 |
| Bottom flange × FLT10*140 | 34 | Bottom flange × PL10 | 48 |
| Bottom flange × FLT10*150 | 176 | CAST PLATE × PL4 | 48 |
| Bottom flange × FLT10*200 | 16 | CLEAT STIFFENER × PL6 | 264 |
| Bottom flange × FLT12*250 | 10 | CLEAT × L140*60*6 | 264 |
| Bottom flange × FLT6*150 | 8 | COLUMN × BI150-6-120-8 | 24 |
| Bottom flange × FLT8*120 | 48 | COLUMN × BI162-6-150-6 | 4 |
| CASTPLATE × PL4*200 | 32 | COLUMN × BI220-6-200-10 | 16 |
| CASTPLATE × PL4*240 | 16 | COLUMN × BI220-8-150-10 | 15 |
| Cap Plate × FLT8*150 | 30 | COLUMN × BI320-8-150-10 | 17 |
| Cleat Angle × L140*60*6 | 264 | COUNTER PLATE × FLT12*150 | 2 |
| Connection Plate × FLT12*140 | 456 | CROSSING GUSSET × PL12 | 52 |
| D × FLT10*120 | 1 | Cap Plate × FLT8*150 | 30 |
| ENDPLATE × FLT10*150 | 4 | END CAP × FLT5*100 | 906 |
| End Plate  × PL16*120 | 8 | END PLATE × FLT12*260 | 24 |
| End Plate × FLT20*400 | 48 | END PLATE × FLT20*400 | 48 |
| End plate Post × PL12*160 | 24 | END PLATE × PL10 | 4 |
| GROUT × FLT30*300 | 16 | END PLATE × PL12 | 48 |
| GROUT × PL30*230 | 4 | END PLATE × PL16 | 8 |
| GROUT × PL30*260 | 32 | END PLATE × PL20 | 48 |
| Gusset Plate × FLT12*140 | 82 | FIN PLATE × PL12 | 82 |
| Gusset Plate × FLT12*220 | 1 | GROUT × PL30 | 52 |
| Gusset Plate × FLT12*400 | 4 | GUSSET PLATE × PL12 | 166 |
| Gusset Plate × FLT5*100 | 838 | HAUNCH_PLATE × PL10 | 16 |
| Gusset Plate × FLT5*45 | 2 | HAUNCH_PLATE × PL8 | 48 |
| Gusset Plate × PL12*210.3 | 5 | HZ Bracing × SHS100*3 | 96 |
| Gusset Plate × PL12*210.4 | 5 | Hand Rail × CHS48*3 | 6 |
| Gusset Plate × PL12*211.6 | 8 | NUT × PD40*10 | 192 |
| Gusset Plate × PL12*212.7 | 10 | Purlin × CC200-2-20-60 | 220 |
| Gusset Plate × PL12*213 | 24 | RAFTER × BI150-6-120-8 | 24 |
| Gusset Plate × PL12*213.4 | 32 | RAFTER × BI220-8-150-10 | 48 |
| Gusset Plate × PL12*214.1 | 20 | RAILING × PD50*5 | 6 |
| Gusset Plate × PL12*219.6 | 1 | SHEAR TAB × PL10 | 112 |
| Gusset Plate × PL12*222.6 | 8 | STAIR PLATE × FLT12*150 | 8 |
| Gusset Plate × PL12*222.9 | 10 | STIFFENER × PL10 | 68 |
| Gusset Plate × PL12*223.1 | 2 | STRINGER × UPN240 | 12 |
| Gusset Plate × PL12*230.7 | 4 | Stanchion × CHS48*3 | 26 |
| Gusset Plate × PL12*234.3 | 1 | Strut × SHS100*3 | 72 |
| Gusset Plate × PL12*279.7 | 13 | TONGUE PLATE × FLT12*140 | 456 |
| Gusset Plate × PL12*280.4 | 11 | TREAD × PL10*335.7 | 23 |
| Gusset Plate × PL12*283.8 | 3 | Tie Rod THREAD100MM × ROD12 | 140 |
| Gusset Plate × PL12*318.2 | 5 | VL Bracing × SHS100*3 | 60 |
| Gusset Plate × PL12*328.8 | 5 | WASHER × PD40*10 | 192 |
| Gusset Plate × PL12*330.1 | 16 | Web × PL8 | 48 |
| Gusset Plate × PL12*330.5 | 12 |  |  |
| Gusset Plate × PL12*331.1 | 5 |  |  |
| Gusset Plate × PL12*332.5 | 4 |  |  |
| Gusset Plate × PL12*333.9 | 5 |  |  |
| Gusset Plate × PL12*349.6 | 4 |  |  |
| Gusset Plate × PL5*32.2 | 2 |  |  |
| Gusset Plate × PL5*32.6 | 4 |  |  |
| Gusset Plate × PL5*44.1 | 48 |  |  |
| Gusset Plate × PL5*55.8 | 4 |  |  |
| Gusset Plate × PL5*56.3 | 2 |  |  |
| Gusset Plate × PL5*91.1 | 4 |  |  |
| Gusset Plate × PL5*92.5 | 2 |  |  |
| HAUNCH_PLATE × FLT8*60 | 24 |  |  |
| HAUNCH_PLATE × PL8*56.7 | 24 |  |  |
| HZ Bracing × SHS100*3 | 96 |  |  |
| Hand Rail × CHS48*3 | 6 |  |  |
| NUT × PD40*10 | 192 |  |  |
| PLATE × FLT10*120 | 15 |  |  |
| PLATE × FLT12*120 | 24 |  |  |
| PLATE × FLT20*150 | 48 |  |  |
| PLATE × PL12*155 | 24 |  |  |
| Purlin × CC200-2-20-60 | 220 |  |  |
| RAILING × PD50*5 | 6 |  |  |
| STRINGER × UPN240 | 12 |  |  |
| Shear Plate × FLT10*100 | 4 |  |  |
| Shear Plate × FLT10*130 | 72 |  |  |
| Shear Plate × FLT10*150 | 20 |  |  |
| Stair Plate × FLT12*150 | 10 |  |  |
| Stanchion × CHS48*3 | 26 |  |  |
| Stiff. × FLT10*60 | 48 |  |  |
| Stiff. × PL6*44 | 264 |  |  |
| Strut × SHS100*3 | 72 |  |  |
| THREAD × PL10*335.7 | 23 |  |  |
| Tie Rod THREAD100MM × ROD12 | 140 |  |  |
| Top FS × FLT10*70 | 15 |  |  |
| Top FS × FLT10*90 | 2 |  |  |
| Top NS × FLT10*70 | 15 |  |  |
| Top NS × FLT10*90 | 2 |  |  |
| Top Stiff. × FLT10*50 | 8 |  |  |
| Top flange × FLT10*120 | 5 |  |  |
| Top flange × FLT10*140 | 34 |  |  |
| Top flange × FLT10*150 | 80 |  |  |
| Top flange × FLT10*200 | 16 |  |  |
| Top flange × FLT12*250 | 10 |  |  |
| Top flange × FLT6*150 | 8 |  |  |
| Top flange × FLT8*120 | 48 |  |  |
| VL Bracing × SHS100*3 | 60 |  |  |
| WASHER × PD40*10 | 192 |  |  |
| Web × FLT6*150 | 4 |  |  |
| Web × FLT6*200 | 20 |  |  |
| Web × FLT8*130 | 48 |  |  |
| Web × FLT8*200 | 97 |  |  |
| Web × FLT8*300 | 32 |  |  |
| Web × FLT8*80 | 48 |  |  |
| Web × PL6*134 | 48 |  |  |

## Not verified / unsure

- The built-up equivalents are derived (section centre line, square ends at the outermost plate extent on each plate's centre line); Tekla's own member reference line and end cuts are not in R13, so they are compared as solids, not as Tekla inputs.
- R13 data oddities kept as they are: the 16 gable-column webs sit 28.05 mm off the flange centre line, one stair-post flange 12 mm off the web, grout plates up to 130 mm off the base plate centre, and 3 mezzanine girder assemblies have flanges but no web.
- Component settings are taken from R13 where v69 has an option; positions along members (cleats, tongue plates, shear tabs) follow v69's rules, so many detail parts land NEAR or ROUGH rather than MATCHED.
- The app side is not part of this report: it replays `rebuild_inputs.json` through the ported applications later.
