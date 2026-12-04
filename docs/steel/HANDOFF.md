# Handoff (session of 2026-11-28 / 29, third → next session)


## STATE AT STOP (owner stop, 2026-12-04 ~02:55 UTC): read this first
- **Branch:** `ccr-49d9758b-sr8al3` (worktree `/home/user/t6wt`, branch t6-local, pushed with `git push origin t6-local:ccr-49d9758b-sr8al3`).
  PR #41 (draft) is **not merged**: emulator run 47253733353 on b4555cb was still running at the stop, and the full suite was stopped
  part way through on 04b601e (build_v70 / data / s5_s6 / cases ok). Last full suite with a result: 9f38637 (TS56): only the parked
  failures (t20g_r13_gable_vl_lead in ruleB_cases, the Ttg bolts in ruleB_r13_app), golden files changed 0, R13 ok.
- **Last commits on the branch:** a28d2b5 (T13c Create bars up to three, help notes), 04b601e (T1c), b4555cb (dialog profile fields
  as text, S7Catalog T1c picks, recordings list), then this HANDOFF commit.
- **✓ (52):** T144 T142 T101 T29 T32 T34 T119 T50 T14 T2 T27 T1002 Tcap T146 T35 T32t T141 T143 T129 T184 T187 T147 T186 T103 T71
  T1014 T1042 T1047 T30 T37 T41 T102 T106 T134 T6 T14j T33t T42 T77 T124 T125 T126 T137 T152 T176 T11 T105 T169 T40 T60 T39 T1068.
- **In progress:**
  - T57, T59, T60w, T7t: goldens, rule B, app = web done; recordings passed (emulator run 47247616303, artifacts screen-recording /
    screenshots); left: parity PNGs (frames exist from Apify), docs ✓, deliveries.
  - T13b, T13c, TS56: goldens, rule B 0, app = web, video status done (T13c now also "Create bars: up to three", help page only).
    T13bV1 / T13cV1 recordings failed in run 47247616303 because the dialog's profile field was typed `num` (the app dropped "D30");
    fixed in b4555cb (text fields, also T1047's key profile); run 47253733353 re-records T13b / T13c / TS56 / T1c. No frames yet for
    parity PNGs (Gemini reads only).
  - T1c Cold rolled overlap (1): built (web/v70/t1c.js, FamT1c.kt), 7 cases, app = web (7/7, negative test fails 7), old v69 goldens
    q-only. Rule B: only the purlin / purlin clash Tekla's help documents, in ruleB_known.txt as **PENDING the owner's OK** (see
    "T1c purlin clash" below). Recording T1cV1 in run 47253733353; no frames.
- **BLOCKED (no video names them):** Group 1's 41 (list below); Bracing: T5, T10, T12d, T19, T22, T52, T61, T62, T67, T140, T196, T56,
  T58, T63, T165, T18, T1w, T16, T110, TS3, TS46-TS49, TS55; Purlins and cold rolled: T2c, T15, T61p, T70, T113.
- **Not built yet (options recorded per component in PARITY.md):** T1c: extending purlins shorter than the overlap, finishing the pick
  after one purlin (v69's `minParts` is declared on Tcl but used nowhere: wire it in the web Done button and SteelMode.catDone for Tcl /
  T1c), the cleat bolted to the rafter, angle cleats, stiffeners, vertical orientation, the stays, overlap flange bolts, gable-end holes,
  slotted holes. T13b / T13c: the crossing joint (Seating (30)), connected crosses, the help's joint defaults (End plate (144) on the bar),
  level 1 empty = no top bracing, calculation of levels. TS56: K and V types, the Bolts tab. T7t: tensioner, extra tensioners, end plate.
- **Frame tools:** Bright Data **suspended** (customer_suspended; do not retry until the owner says so); Apify at **USD 3.99 of 4.00**
  this month (capped); Scrape.do: `SCRAPEDO_API_KEY` is not set in this container; Gemini (`tools/video/gemini_video.py`, takes a prompt
  FILE, model gemini-3-flash-preview) works on the free tier but hits a per-minute 429 when two reads run at once: run them one at a
  time. `tools/video/frames_request.json` still holds the T13b request: reset it to the T176 line before any merge.
- **Exact next step:** (1) check emulator run 47253733353 (T13b / T13c / TS56 / T1c recordings); (2) run `bash tools/ci/full_suite.sh`
  on the branch head (expect only the parked failures; T1c's 5 known-geometry lines pass only while they stay in ruleB_known.txt);
  (3) owner: OK or no on the T1c purlin clash entries; (4) next component in catalog order: **Tsag** (Sag rod at purlin): Gemini read of
  QCIsWHVD5pQ is saved (tests/steel/videos/Tsag/: Windbracing (1) between two purlins, D12 rod, 14 holes, nut + washer each side, 75 past
  the webs); read EwcqFB-ZaDQ and qIAd57jUaQk one at a time, then build; then Tcl (candidates eWkkCVSSxV4, OzuPbfIglTc in
  tests/steel/videos/Tcl/vsearch.json), T80b, T50p (aduU8CEmRW4), T93 (Q_qGxyao8kc), Tpc (OzuPbfIglTc); then Stiffeners and gussets.

**CHECK FIRST:** `reference/solidsketch_v69.html` (20,495,043 bytes, the owner's DEV copy, git-ignored, never committed: the owner sends it as
a file when it is missing), the Android SDK / NDK (`/opt/android-sdk`: platform 35, build-tools 35.0.0, NDK 30.0.16248370, CMake 4.1.2),
`local.properties` (`sdk.dir=/opt/android-sdk`) and `/home/user/m2local/robolectric-deps` (android-all-instrumented-14-robolectric-10818077-i7.jar
and 15-robolectric-12650502-i7.jar from Google's mirror of Maven Central `maven-central.storage-download.googleapis.com/maven2`, since Maven
Central answers 429). A local, uncommitted `~/.gradle/init.d/mirror.gradle` puts that mirror first; `mkdir -p core-view/build` before the first
`-PhostJni` build. Python: `pip install manifold3d numpy` for rule B.

Read first: `CLAUDE.md` (the acceptance / pace rule), `docs/steel/PARITY.md` (Group 1 steps 6–7, "Video reading", "Skewed beams",
"Rule B: the component's own configured gap", the T101 / T29 sections), this file.

## Owner decisions 2026-12-03 (and the standing rule from now on)
- **Never stop to wait for decisions (owner 2026-12-03):** when one is needed, take the most reasonable choice, write it here
  ("Decisions taken without the owner" below), and keep going.
- **Group 2 = Base plates, Bent plates, Seated connections**, in catalog order, the same two-video method. T103 (Shear plate (103)) is
  built first, from its one video, like T34: marked "one video, no help page". For 1042 / 1004 (C01 / C16): start from the existing fix
  and keep every R13 match (as T146 / T186).
- **Groups 3 and 4 (proposal, owner: "don't wait for me"):** Group 3 = Haunch and moment, Splices, Bracing (the remaining joint
  families, frame-critical, in catalog order). Group 4 = Purlins and cold rolled, Stiffeners and gussets, Tube connections, Welded /
  fitting / notch, Other, Joists, Stanchions and posts, Generators (details, secondary members and generators, in catalog order).
- **T32 / T32t:** the tee goes in the assembly of the part it is welded to, the main part, as Tekla does. Weld side checked: both T32
  videos weld the tee flange to the main part (video 2: no primary bolts in the final 3D; video 1: fillet weld 6, the flange welded); the
  v70 generator only welds it there (its primary bolts are listed, not used). Changed in `web/v70/t32.js` (stOwner) and `StRegen.owner`;
  only the 14 T32 / T32t goldens change (the TEE's asm / amark, weights per assembly, drawings); geometry and NC unchanged.
- **BLOCKED Group 1 components (no video; owner decides later), 41 after T103 left the list:**
  - End plates (10): T24, T115, T27s, T65, T97, T111, T112, T48, T1020, T1026.
  - Shear tabs (23): T34s, T118, T36, T149, T38t, T81, T185, T185s, T39f, T17, T38, T40s, T43w, T64, T80, T182, T41s, T131, T47, T189,
    T43, T46, T188 (the only video found is a 186 one).
  - Clip angles (8): T3 (no video names Angle cleat (3)), T31, T82, T116, T25, T33, T117, T44.
- **Frames: Bright Data Browser API** is the main frame source (`tools/video/bdframe.js`; several frames per session, 720p, ads
  blocked; free 1 GB a month, renews on the 1st; ledger in docs/steel/parity/TIMES.md "Bright Data ledger"); Apify / Scrape.do /
  ScrapingAnt are the backups. Skill folders (`.agents/`, `.claude/skills/`, `skills-lock.json`) are not committed.

### Decisions taken without the owner
- **Bracing BLOCKED (no video names them), 2026-12-03:** T5 Simple bolt connection, T10 Welded gusset, T12d Diag brace connection, T19
  Bracing cross (vsearch 0 named hits each; tests/steel/videos/<code>/vsearch.json). Ttgx / Ttg are covered by R12 C05 / C06.
- **Bracing BLOCKED (more), 2026-12-04:** T22 Tube crossing, T52 Traction bar, T61 Wrapped cross, T62 Gusseted cross, T67 Std bracing
  connection, T140 Bent gusset, T196 Bolted gusset (196) (vsearch: no video names them; T196's one hit is the KTS 11 video). T20 Tube
  gusset is covered by R12 C05 / C06.
- **Bright Data suspended, 2026-12-03 23:43 (owner, please check the account):** frames.yml failed with "403 Auth Failed (customer_suspended)"
  (743.3 of 1024 MB used, so not the monthly cap). Frames now come from Apify Frameskim (account 2, USD 1.26 of 4.00 after T105; 640 x 360
  only, so dialog values are read with care). frames.yml stays as it is; nothing is retried on Bright Data until the owner says so.
- **TS56, 2026-12-04:** new TS56s (`ts56: 1`): the two taps are the bay's opposite corners (Tekla picks four corner points; the app's pick
  is two parts with their taps); X diagonals beside each other; v69's joints (Tube gusset (20) on round bars / tubes, Bolted gusset (11)
  otherwise). TS55 (Windbracing) has no video: BLOCKED (the only candidate shows S56).
- **Dialog profile fields, 2026-12-04 (fixed):** the T13b / T13c / TS56 profile fields and T1047's key profile were typed as numbers, so
  the app dropped a profile name typed in the dialog (emulator run 47247616303: T13bV1 / T13cV1 built L70 crosses instead of D30 / D50 and
  timed out). They are text fields now (web and app); goldens unchanged (the cases pass q directly).
- **T1c purlin clash, 2026-12-04 (decision for the owner; best choice applied):** Cold rolled overlap (1) puts both purlins in the same
  place over the overlap (Tekla's help: "These settings cause purlins to clash"). Rule B flags that one PURLIN / PURLIN overlap in each
  two-purlin case. Best choice: list it as known Tekla geometry (tools/ci/ruleB_known.txt, 5 cases, marked PENDING the owner's OK, since
  integration rule 7 needs the owner's OK for entries). If you say no, I will remove the entries and shift the second purlin out of the
  first purlin's flanges in the cases (no longer Tekla's arrangement).
- **T1c, 2026-12-04:** built from two videos (no frames) and the help page (PARITY.md "T1c"). Picks: the rafter and two purlins (three
  taps); finishing after one purlin is not built. Overlap bolts: web bolts (help default: flange bolts; not built).
- **T13c help page, 2026-12-04:** read (modtool_13_help 2025). Built "up to three compression bars" (`cb13c`). Best choice kept, not the
  help defaults: the bar and diagonal joints stay Tensioner (7) / Bolted gusset (11) by profile (help: End plate (144) on the bar, Seating
  (30) at the crossing; 144 needs an I or plate-ended bar, the video uses D50 with 2 bolts). The 2018 compression bar page answered 403.
- **T13c, 2026-12-04:** new T13cs (`t13c: 1`) = T13b + a compression bar at the top level of each cross (its profile empty = the diagonals',
  a rise above the top level), joined like the diagonals. No help page reachable: the options beyond the video are the dialog's own.
- **Emulator runs and pushes, 2026-12-04:** a push to the branch starts "Emulator UI tests" and cancels the run in progress (concurrency per
  branch); doc-only or tool-only commits use `[skip ci]` while a recording run is wanted.
- **T13b, 2026-12-04:** new T13bs (`t13b: 1`): the default profile L70*70*7 and levels 200 (the video, read without frames); Tensioner (7) at
  round bar ends (the video: a plate on the rod end, 2 bolts), Bolted gusset (11) at other ends (v69's Windbracing (1) fails rule B on its
  own). Levels are measured along each main part from its lower end. Old T13bs keep v69's cross (`t13b: 0`).
- **Frame tools, 2026-12-04 01:40 UTC:** none left this cycle: Apify capped (USD 3.99 of 4.00), Bright Data suspended (retried once by
  mistake, run 47242191743), `SCRAPEDO_API_KEY` not set in this container (owner: please add it to the environment again if Scrape.do should
  be used). Gemini: gemini-flash-latest's daily quota used up (429); gemini-3-flash-preview (free tier) still answers, so video reads go on
  with it, marked "read without frames"; parity PNGs wait for frames.
- **Video search, 2026-12-04:** no video names TS3, TS46, TS47, TS48, TS49 (BLOCKED), nor T2c, T15, T61p, T70, T113 (BLOCKED, Group 4).
  Checked: aO1bhghbPRg shows S56 (used for TS56), g4-OcdRI6rI is not S56 (TS55 BLOCKED). Candidates to check: T1c (CbOBUXL_4EI,
  froi0jRFbCM, ...), T50p (aduU8CEmRW4), T93 (Q_qGxyao8kc), Tpc (OzuPbfIglTc). Tekla's help page for 13 with compression bar: every URL
  tried answered 404 and help.trimble.com answers a headless browser with a bot check (not worked around): T13c is built from its video.
- **T7t, 2026-12-04:** only new T7ts with a round bar (D / RD / ROD); the rod slotted onto the forked plate; face distance 70 and rod end
  distance 110 as defaults; stand-ins D20 / M16. s10_hw's T7t option cases keep v69 (`t7t: 0`). Apify cap reached for this cycle (USD
  3.99 of 4.00): the next frames go through Scrape.do / Bright Data per PARITY.md.
- **Recording cameras, 2026-12-04:** emulator run 47238232202 (ccc550c): T57V1 / T59V1 stopped at the picks (the column 1.5 m off-centre,
  out of the portrait view: about +-1.1 m across at 6 m). The pick cameras of T57 / T59 / T60w / T7t are re-centred so every tap lies in view.
- **T60w, 2026-12-04:** only new T60ws with an open brace; Tekla's pick order; the gusset lapped on the brace back; the brace distances from
  the clip angle legs; stand-ins IPE220 (C8X11.5: v69's stFaceToward takes a channel web as centred, a shared-helper fix would move other
  goldens) and L150*150*15 (WT6X15: no tees in the catalog); the brace set off the web plane so the gusset lies on it (Tekla's work plane).
  S7StatusTest now takes the pick order from video_status.json (`ix`); S7CatalogTest expects the corner prompts for T57 / T59 / T60w.
- **T59, 2026-12-04:** only new T59s with a hollow brace; Tekla's pick order; the brace distances measured from the clip angle legs; the
  video's 3 extra bolts near the brace end not built; metric stand-ins (L100*100*10, M12 at 64 / 38).
- **T57, 2026-12-04:** only new T57s; Tekla's pick order (main part, brace, secondary corner part; old T57s keep v69's order); one
  brace; welded to the secondary part by default (Gusset tab default); the video's base plate as an HEB200 floor beam stand-in.
- **T11 in TS56 (Vertical bracing), 2026-12-04 (shared code, checked):** TS56 places T11s, so new TS56s get Tekla's Bolted gusset
  (gen/s9_gen.json TS56_std / odd / skew changed; nothing else moved; R13 / R12 untouched, golden files of the ✓ components unchanged).
  TS56_std / odd: rule B 0. TS56_skew: v69 already failed it (8 grip findings); it now has 12 grip findings ("air 6.6"), because TS56 turns its
  PL80*10 braces ~10 deg about their axis in a skewed bay, so only a corner sits on the gusset. The hole now reaches through a turned
  section (t11.js / FamT11 lapFace ct; aligned sections unchanged). The brace turn is TS56's own fix, done when TS56 comes up in the list.
- **T56, T58, T63, T165, T18, T1w, T16, T110 BLOCKED (no video names them), 2026-12-04;** T57, T59, T60w, T7t (+ T13b / T13c) have videos.
- **T169, 2026-12-04:** only new T169s; pick order changed to 'mss' (main = the continuous diagonal, braces = the halves, as the video);
  the gusset centred on brace 1's meeting point with the main axis; seal plates not built; sizes not legible (L100*100*10, M20 at 70).
- **T105, 2026-12-04:** only new T105s with hollow braces; the tee as two plates named TEE, the web on the brace axis, the gusset beside it
  (left / right); sizes not legible at 640 x 360 (CHS139.7x5, HEA300, plates 10).
- **T11, 2026-12-03:** only new T11s with open-section braces get Tekla's Bolted gusset; hollow braces keep v69's gusset (slots / seal
  plates not built). The gusset is the hull of the brace laps and the welded face edge (the help's corner angle / edge length not built).
  The brace laps with its flat back (the longest solid contact: a channel's web, not its flange tips). Brace 2 laps the same side of the
  gusset. The video's sizes are not legible: UPN160 brace, HEA300 column turned so the flange faces the brace.
- **T103, 2026-12-03:** the Bolts tab's 170.50 is read as the first bolt's distance from the main part's (column's) centre line
  (`bxc`), the only reading that fits the dialog picture and Tekla's edge warning (beam end at 125 + 10 = 135, bolt 35.5 from it).
- **T103, 2026-12-03:** Tekla's edge warning at 14:07 names no part; our check (plates only, 1.5 d = 30) finds 31 / 40 / 45.5 and stays
  green. Kept as a recorded difference (`t103_v1` expect []), the shared rule check is not changed (it would move other goldens).
- **T103, 2026-12-03:** the rows asked for are kept when they do not fit the beam (Tekla warns), only for `t103 = 1`; a sloped / skewed
  secondary ends parallel to the main part's face (v69's square cut ran 2.7 mm into the flange). The odd case uses HEA200, not a channel
  (the generic ST tab centres on the web line).
- **T103 reopened, 2026-12-03:** the Bright Data 720p frames (5:38, 14:07) show the beam framing into the column WEB (a plate about 240
  long; the beam's flanges cut back past the column flanges). t103_v1 now frames into the web. The beam's flanges are cut `fc` past the
  column flange tips. `fc` is a new Picture-tab field, blank = 20 as read at 5:38. The cut applies only when the beam is wider than the
  clear distance between the column flanges, and only for t103. Redelivered on PR #22 (CI 47026143228 on 8418ab4, ✓ again).
- **Screening, 2026-12-03:** the vsearch name match missed titles like "U S Base Plate ... 71" / "us base plate connection 71". A recheck
  that also accepts the number in the title found 3 more T71 videos (SbHbYS1mvSA Gani sk 8:01, cYHyaCgEJMM Engr Maidul 4:03,
  BA_VK2r2DYU 0:40), 4 more for T1047 (eOZMB8AkXTo, tRQ5uJkbml8, jtlGmmOcQaU, BV15y4y1v7rz) and 1 more for T1014 / T1068 (tapered column
  tutorials). The BLOCKED list holds: its 2 new hits were false (a tutorial numbered 73, a keyboard video). T71 now uses the two-video
  method: video 1 419IdVvVBvw (column W8X18 standing on a W16X40 beam, base plate on the beam's top flange, 4 bolts through the flange,
  a beam web stiffener under the column) and video 2 SbHbYS1mvSA.
- **T1004 / T1042 search, 2026-12-03:** T1004 has no video naming it alone; IlLstJMSCuo ("CH2_2 Connections Base Plate (1042 & 1040 &
  1004)", 7:59) covers it, so T1004 = that video + Tekla's help page + its R13 fix (C16), keeping every R13 match. T1042 has 11 videos
  (sOIIUmpj7Mo, GoFTbjVzPaQ, QjhWpxUg_SM, RMFjsiyTaaU, hhzkujCOIeQ, 8BgjAvr90dc, 9sLw26gPGgY, IlLstJMSCuo, mF6ESX_rJ-A, BV1s3Nt6TEd6, ...).
- **T1004 BLOCKED (video), 2026-12-03:** the Gemini read of IlLstJMSCuo (read_v1_IlLstJMSCuo.json) shows Base plate (1004) only in the
  catalog pane at 0:18; the narrator applies 1042. No video applies 1004, so it joins the BLOCKED list for video parity; its R13 fix (C16,
  goldens t1004_r12_str9001) stays and keeps every R13 match. Next in the order: T1014.
- **T1042, 2026-12-03 (decisions made here):** (1) the Bolts tab grid goes into the shared 1042 / 1004 path (C01 / C16) only when `bnx` is set,
  so R13 and its goldens keep their geometry; the four C01 dumps gain the new blank defaults (bnx, bpx, bny, bpy, bex, bey). (2) Video 2's grid
  values READ in one 1080p Bright Data frame (9:58): 2 at 250 x 2 at 160 (the 720p measurement 400 x 250 is superseded); the plan view
  then scales the column to 207 x 133, so the column is W8X18 (built-up BI206.8-5.84-133.4-8.38), not the HEB300 Gemini read (with HEB300
  the read rods would sit inside the flanges); plate 320 x 220 measured (edge fields blank). (3) Video 1's PIPE8STD base is not built (round
  columns keep v69's plate). (4) The Tekla-order grout stays undrilled: drilling it for anchor bolts would change the R13 grout; recorded,
  not fixed (anchor BOLTS + Tekla grout is red in rule B; rods are fine). (5) ROD1 (1") -> 24.
- **T60, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) One video, no help page (404): the geometry is read from the
  frames and the Picture tab: the seat on the main beam's top flange, the vertical leg down past the flange tip, the secondary's web on the
  seat, its lower part cut back. (2) The secondary's height over the main is not legible: top 200 above here. (3) Parts t / b / h: h = the
  horizontal leg (5"), b = the vertical leg (3 15/16"), blank = 100 / 100 / 10. (4) Bolt edges measured from the heel (the vertical leg face)
  along, from the seat ends across; the group centred on the secondary web. (5) v69's seat on a column face stays (T60 there and every
  existing T60): only a horizontal main beam with the secondary over its flange takes the new path. (6) The Picture seat Z offset with bolts
  leaves air on the shank (rule B): no golden for it; the no-bolt offset has one. (7) Weld size uses the seat thickness rounded down, as the
  rule check does (4.8 -> 2.8 mm).
- **T39, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) One video only: Gemini's free quota was spent and two of the four
  videos give Bright Data no player; the frames were picked evenly (1:30 ... 7:30) and then around the dialog (2:15 ... 5:30). (2) The beam's
  profile is not legible: UB406*178*60 (BI406-7.9-178-12.8) stands in. (3) Bolt spacing along the beam blank = 70 (the frames show 3 evenly
  spaced bolts inside the stiffeners); the gauge blank = the flange less 2 x max(35, 1.5 d). (4) Plate edges blank = flush with the column
  head (the help page's "10 inward" default is not visible in the frames). (5) Two beams: one bolt group under each beam, centred on its half
  of the plate; the gap blank = 10. (6) New keys te / st so that v69's tp 20 / ts 10 (the Lp path, R12 / R13's MBC2001 and the t39_lp*
  goldens) stay; v69's stiff 1 + ts still gives stiffeners on the new path (t39_stiff now shows two pairs in the column flange planes).
- **T37, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) The beam: W10X30 from Gemini pass 1 (the frames do not show its
  profile: uncertain; BI266-7.6-148-13 here). (2) The sec end plate's bolts: the frames show one line of 4 edge-on; built as 2 lines at the
  cap's gauge (a single line would sit on the column web). (3) Stiffeners: the help page says "in the column flange planes"; the video shows
  one pair, over the column's inner flange (the outer flange plane is the sec end plate's), so one pair is built there. (4) A given cap length
  or the rounding keeps the cap's outer edge against the sec end plate and moves the inner edge. (5) Washer plates (no size in the help
  page): 3 d along the beam, across 3 d limited to the gap between the bolt and the beam's web + root radius (at least 2 d). (6) The video
  case shows a yellow symbol here (the 1" edge under the lowest end-plate row is less than the checker's 1.5 d) where Tekla is green: the
  checker's rule, not the geometry; recorded, not changed (shared code). (7) The cases use the COLUMN set with rot Top (the web along the
  beam, as in the video); the set's default Front turns the web across the beam, and then the end plate bolts would meet the flange tips.
- **T30, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) Which beam is which in the video: the Picture tab draws part 1
  (main) under part 2 and the frames show the stiffener in the upper beam (Parts: Sec stiffeners 10), so the main part is the LOWER beam;
  the profiles W250X49 (main) / S310X60.7 come from the Gemini pass 2 properties-pane read (not legible in the frames). (2) Bolt groups: the
  horizontal group (Left / Middle / Right) runs along the main part, the vertical (Top / Middle / Below) along the secondary: the only way
  the video's 70 / 130 fit both flanges (130 across the 133 S310 flange would miss it). (3) Picture 1 ("distance of the secondary stiffener
  from the secondary beam edge"): read as two pairs that far in from the other part's flange edges; blank = one pair at the crossing.
  (4) Over-50 gap: the help page's "vertical plate with stiffeners" built as a vertical plate under the upper beam's web on a connection
  plate bolted to the lower beam, internal stiffeners each side at the crossing (no picture of it in the video). (5) New T30s default to the
  video's 'standard' values (sec stiffeners 10, tolerance 1.5, chamfers 32, bolts 2 at 70 x 2 at 130).
- **T1068, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) T1068 runs on the v70 1042 / 1004 path with the tapered
  column replaced by its bottom section (BI of the bottom depth, centred there); only T1068 changes (R13 has none). (2) Bolts tab
  "horizontal" = along the column depth, "vertical" = across (video 2: 42.5 + 100 + 42.5 = the plate b 185; 120 + 100 + 120 = 340 = the
  column + 10 each side). (3) Neither video shows the column size: PHI520-900-8-300-16 (video 1) and PHI320-600-6-165-10 (video 2), one flange
  straight ('Behind'), sized so the plate = the column + 10 each side. (4) Web stiffeners: a pair 140 apart along the depth, both sides of the
  web, out to the flange tips (video 1 5:30 / 5:46). (5) The rods are straight (no hook in either video); video 2's rods take the 1042
  defaults (500, 50 above) since its Anchor rods tab is never opened; grout 50 with slope likewise. (6) Slotted holes with no slot size are
  round. (7) M36 / M20 from the bolt list. (8) Help page 404: no help-page-only cases.
- **T1047, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) T1047 reuses the v70 1042 / 1004 path; the new levelling
  nut and washer (`alev`) and stiffeners (`spos`) run only for T1047, so R13 / C01 / C16 / T1042 / T1014 / T71 stay byte-identical (checked
  before the merge, owner request). (2) New components get Tekla's defaults (rods, levelling nut, grout 1 1/2" with slope, 12" grid); the
  three v69 comp goldens of T1047 change with them. (3) The grout is cut round the levelling nut and washer (rule B: otherwise they overlap).
  (4) Video 2's column size is not shown: IPE300; its hooks point across the column (as the 9:16 3D; along X they cross the next rods).
  (5) ROD3/4 -> M20, D25 -> M24 (the bolt list). (6) Help-page options (owner rule: build them, "help page only, not in the videos"):
  stiffener numbering 1 +X flange +Y tip, 2 -X +Y, 4 -X -Y, 5 +X -Y (from video 2's 5:05 picture); offsets move a stiffener along its
  thickness; corner chamfers 1 +X+Y, 2 -X+Y, 3 -X-Y, 4 +X-Y; the shear key is an I outline without root radii (or a b x h box); the shim plates
  stack down from the base plate and the grout stops at their outline (the levelling nut is not moved: the shim cases turn it off); the
  levelling plate sits on the foundation at the grout bottom; slots are cut in the base plate only. Mounting grooves, separate finger plates,
  bolt group rotation, plate offsets, extra plates: not built (recorded in PARITY).
- **T1014, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) the Tekla stiffeners run only when the new Stiffeners tab type
  `s14` is set; blank keeps v69's 1014 so the 6 s8_bp goldens and R13 are unchanged (a new 1014 from the catalog still opens with v69's
  stiffener choice until s14 is picked). (2) The chair plate's outer face sits at the web stiffener's end (frames 8:40-11:40); with the
  video's 1" bolts at 10.5" the shank clears it by 1.3 mm (rule B 0). (3) In the 4-pcs layout (video 1) the web plates close the H between
  the flange tips (frame 4:36), since bolts sit on the web line there. (4) 1" bolts -> M24 (no 1" size in the catalog). (5) Anchor rods
  as parts are not added to 1014 (they belong to 1042 / 1004's C01 / C16 chain; adding them would change shared code and those goldens).
- **T71, 2026-12-03:** the beam stiffeners sit under the column flanges' centre lines (the frames show them at the column flanges, not
  exactly where). Stiffeners 3 / 6 are read as the pair on the column web line outside the flanges (6:31 frame); 1, 2, 4, 5, 7, 8 are not
  built (no video shows them). The beam stiffener chamfer is at least the beam's root radius + 0.5 (rule B; Tekla's own default unknown).
  Default plate: 25 thick, column + 2 x 75 long (v69's BP ext), beam flange wide; 2 x 2 bolts at 40 from the ends. The catalog's pick
  prompts for T71 become 'main part', 'secondary part' (Tekla's), which changes T71's row in tk_ui.json; one-pick T71s keep v69's plate.

## Where things are
- **Branch:** `claude/steel-handoff-continuation-vn4lw5`: T32 code `28f2c7a`, CI commit `ea1340d`, T32 ✓ + this handoff on top (see the
  merge commit on main). Pushed, clean.
- **main:** merged normally from the branch after T32 ✓ (merge commit named in the session's last message).
- **PRs:** #1 (T144 / T142 / T101) and #2 (T29) merged; #3 (T32) draft, its head merged into main with this handoff. Open a new draft PR for
  the next component's first code push.
- **CI note:** a push that only touches `docs/**` or `*.md` does not start the emulator workflow (paths-ignore); start it with
  workflow_dispatch (T32's CI run 46208334018 was started that way).

## Session 2026-11-29 (fifth): T119 ✓, T50 ✓, T48 BLOCKED (branch ccr-49d9758b-sr8al3, PRs #5 / #6)
- **T119 ✓** (PR #5, merge bf0e844) and **T50 ✓** (PR #6; CI 46251981774 on 58e8a1d, 0.34.0-parity-t50): new generators (`web/v70/t119.js`,
  `web/v70/t50.js`, `FamT119.kt`, `FamT50.kt`). T50 keeps the catalog's standard pick prompts (`CONN.T142.parts`), as S7CatalogTest requires.
- **EP done** except BLOCKED (no video): T24, T115, T27s, T65, T97, T111, T112, T48.
- **T14 ✓** (PR #7): Column - 2 beams (14) new generator (`web/v70/t14.js`, `FamT14.kt`); Tekla's other 14 = Joining plates (beam-beam).
- **T2 ✓** (PR #8): Seating cap plate (2) new generator (`web/v70/t2.js`, `FamT2.kt`).
- **T27 ✓** (PR #9): Bolted cap plate (27) new generator (`web/v70/t27.js`, `FamT27.kt`); one video + help page. **CP family done** (T14, T2, T27).
- **T1002 ✓** (PR #10): End plate detail (1002) (`web/v70/t1002.js`, `FamT1002.kt`); one video + help page. **T1020 BLOCKED** (no video).
- **Tcap ✓** (PR #11): Cap plate detail (`web/v70/tcap.js`, `FamTcap.kt`); one video + help page. **T1026 BLOCKED** (no video). End plates group (EP, CP, SD) done except the BLOCKED ones.
- **T146 ✓** (PR #12): Shear plate simple (146) two-video check of the R13 fix; generator unchanged, 0 golden files changed. Recordings search the catalog by number ("Shear plate simple" also finds 35).
- **T35 ✓** (PR #13): Shear Pl Simple (35): Tekla's skewed tab in the v70 FAM.ST chain (`t35 = 1`; web/v70/t35.js, app Fam.st), new Bolts field bx.
- **Shear tabs screening (2026-11-29 16:50):** BLOCKED (no video): T34s, T118, T36, T149, T38t, T81, T185, T185s, T39f, T17, T38, T40s, T43w, T64, T80, T182, T41s, T131, T47, T189, T43, T46. Frames pending: T103 (1 video, no help page), T147, T184, T187 (1 each), T129 (2). T186 = C20 (R13: two-video check only).
- **T32t ✓** (PR #14): the same Tekla component as T32: built by T32's generator (web/v70/t32t.js), T32's videos. Owner question open: the tee's assembly (Tekla: main part; v70: secondary).
- **Clip angles screening (2026-11-29 17:35):** BLOCKED (no video): T31, T82, T116, T25, T33, T117, T44. Candidates: T141 (OqDUxVPyBg0, zrVMzn37N9M, OAkirC4K1Uk), T143 (v60v5c8beZs, Mpgzpn4P0GE); T3 generic only.
- **Frames exhausted until 08:00 UTC 2026-11-30:** Scrape.do 19 credits (YouTube answers its browser with no frames / ROTATION_FAILED; stopped for the month), Apify stopped (account 2 USD 3.83), Gemini Flash quotas reset 08:00 UTC. Thumbnails (i.ytimg.com, free) saved in tests/steel/videos/<code>/frames.
- **T141 ✓** (PR #15): Clip angle (141): Tekla's profiles NS / FS, position, orientation, bolt spacing across, primary edge, vertical position; angles flat on the face (web/v70/t141.js, app FamT141).
- **T143 ✓** (PR #16): built by the T141 generator (+ Profile 2 NS / FS); shared primary bolt holes in the second side's angles.
- **T129 ✓** (PR #17): Beam with stiffener (129): Tekla's full depth shear tab (web/v70/t129.js, app FamT129).
- **T184 ✓** (PR #18): Full depth (184): the T129 generator's 184 mode.
- **T187 ✓** (PR #19): Column with stiffeners S (187) = Tekla's 186 with the shaped tab.
- **T147 ✓** (PR #20): Welded to top flange (147): the ST tab up to the main top flange, chamfered (c147).
- **T186 ✓** (PR #20): two-video check of the R13 C20 fix (one video + help); a stiffener t 0 is now not created (it threw).
- **T71 ✓** (PR #23, Group 2 Base plates first): U.S. Base plate connection (71), two videos; column on a beam (new generator `web/v70/t71.js`, `FamT71.kt`). Next: T1004, then T1014, T1042, T1047, T1068, T151, T190, T30, T37, T39, T60.
- **T1042** (Group 2 Base plates): Base plate (1042) two-video test; the Bolts tab grid on 1042 / 1004, rods deleted by number (C01 / C16 kept). Next: T1047, T1068, T151, T190, T30, T37, T39, T60.
- **Bent plates BLOCKED (2026-12-03):** T151 and T190 (both "Bent plate"): the only hit naming either is a 1:18 Bilibili clip "Tekla
  Grasshopper bent plate 1" (BV1Pp4y187Xj, the Grasshopper link's bent plate, not the 151 / 190 component); a wider search (4 more queries,
  YouTube / Bilibili / tekla.com / Vimeo) found nothing more. Both join the BLOCKED list. Next: the Seated connections T30, T37, T39, T60.
- **T51 BLOCKED** (2026-12-03): Fit haunch (51): no video names it (vsearch 3 queries; T106 video 1's catalog shows the icon only).
- **T106** (Group 3): Apex haunch (106), two videos (DowBas-ihFs, 73cfMsdikeY), no help page read (`web/v70/t106.js`, `FamT106.kt`): 106's
  dialog mapped onto C03's R12 apex. Decisions made here (owner may change): (1) only new T106s (`t106: 1`); explicit ph / rowsAt keep R12;
  (2) default top 90 so the first row sits 20 above the rafter as R12; (3) haunch default 900 / 250 (v69's apex), although R12 and video 2
  use 2000; (4) "5 | 100" = count | spacing; (5) blank haunch parts = plates web 8 / flange 10; (6) profiles not legible: IPE450 (v1), IPE500 (v2).
- **T130 BLOCKED** (2026-12-03): Moment connection (130): no video names it. vsearch 14 named / 99 hits; frames checked: HMGdFGEr_I8 (Shear & Moment Part 4, the dialog title cut off: a 134 / 181 lead), oxE8X925l9A (US "1 Sided Beam to Column Flg MC" macro), lH9ObJAzCLk (hand-modelled AISC drawing exercise). Moved to the end of the HA list; next T134.
- **T106 ✓** (PR #36, 2026-12-03): Apex haunch (106), two videos; emulator CI 47169751618 green (rerun after the corrupt system image), t106_v1.png. Next: T134, then the Splices (T6 first).
- **T134 ✓** (PR #37, 2026-12-03): Bolted moment connection (134), one video + help page; emulator CI 47178017954 green, t134_v1.png. Next: the Splices (T6, T14j built in a worktree).
- **T6 ✓** (PR #38, 2026-12-03): Tube splice (6), one video + help page; emulator CI 47191259198 green (third run, after the End plates dialog fix), t6_v1.png. Next: T14j / T33t / T42 / T77 in one PR, then T124.
- **T6, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T6s (`t6: 1`). (2) Connection plate cut (rectangular) and
  end plate cut on by default: Tekla's help lists "does not create a cut" / "not cut" as the AutoDefaults defaults, which would leave the plate
  inside the tube walls and the end plate. (3) Splice / connection plates 10, end plate 20 (v69). (4) Bolt defaults 2 x 2 M20 (50 from the
  joint, 70 along, 100 across, 40 edges). (5) Plates as wide as the bolts across plus their edges, at least the tube. (6) Tube not legible:
  SHS400x400x12.5. (7) One video + the help page. Not built: end plate chamfers, staggering, slotted holes, the Analysis tab.
- **T14j / T33t / T42 / T77, 2026-12-03 (decisions made here, owner rule "never stop"):** only new components (`t14j` / `t33t` / `t42` /
  `t77: 1`), v69's builds kept for saved ones. Profiles not in the catalog replaced: T14j HEA320 (not legible), T33t IPE240 (ISMB250), T42
  IPE360 (H-300x150 too tight for the 280 web plate), T77 IPE360 (ISMB300). T33t plate 12 / main side 100 from the target drawing. T42 web
  plate read as 15 x 280 (typed swapped). T77 web bolt position 100 as an offset from the web centre line; the 75 gauge's edge warning on the
  internal plates kept. Each: one video + the help page.
- **T124, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T124s (`t124: 1`). (2) Defaults not legible in Tekla: bolt
  circle = part + 4 bolt diameters, plate = circle + 4 bolt diameters, stiffener width to the plate edge, height twice the width, chamfers 10,
  4 stiffeners. (3) A part at an angle to the plates stops on the plate (no elliptic hole); its stiffeners follow its outline + 0.3 mm.
  (4) "Parallel with the symbol" built as perpendicular to the main part. (5) Pipe not legible: CHS168.3x8. (6) Ring plates not built.
- **T125, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T125s (`t125: 1`). (2) The moose plate is the inner
  plate of each pair, the tab plate outside it (the dialog picture does not say). (3) Defaults are the video's values (Tekla's own not
  shown). (4) Tab plate height blank = the bolt span + 2 vertical edges, from the bolt origin less the edge. (5) The column is not legible:
  IPE400. (6) Rule B treats Picture 1 (the tab / moose clearance) as the configured gap the bolts cross (geom_checks, T125 only).
- **T126, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T126s (`t126: 1`). (2) Thread cut depth 2 mm under the
  rod ("1 mm smaller" when not cut). (3) The opening runs through the sleeve. (4) The sleeve is threaded on the thread zone, else 1 mm clear.
  (5) The rod is not legible: D20. (6) Thread type and assembly / single parts stored only.
- **T137, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T137s (`t137: 1`). (2) Defaults gusset 12 x 100, splice
  plates 6 (the video's "standard"), clearance 10, 3 M20 at 70, edge 40. (3) Gussets in line with the side walls (the dialog icon). (4)
  Diaphragms / backing / support plates only when their thickness is set. (5) Keys end in 7 so the shared label table is unchanged. (6) Rule B:
  a T137 diaphragm may sit at its configured clearance. (7) Bright Data's first T137 run hung (no frames, no ledger row, so its MB are
  not known); the retry used 3 timestamps.
- **T152, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T152s (`t152: 1`). (2) Picture 2 = the angle edge
  distance from the beam top / bottom (blank flange + root radius + 5). (3) The bolts across the gap on the secondary rows. (4) No angle
  welds; the help's welds are the flange plates. (5) Beam not legible: IPE500. (6) Rule B: the distance between the angles is a configured gap.
- **Bright Data frames, 2026-12-03:** two 5-timestamp runs in a row (T137, T152) hung before the first frame; both 3-timestamp retries worked
  in under a minute. Frames requests from here on use 3 timestamps.
- **Frames on merge, 2026-12-03:** a merge commit to main that changes `tools/video/frames_request.json` fires the frames job's push trigger
  (merge commits carry no [skip ci]): the PR #39 merge re-ran the T176 request (9.7 MB, ledger row marked). Before each merge from here on,
  `frames_request.json` on the branch is set back to main's content, so the merge does not change it.
- **T132, T135 BLOCKED (no video), 2026-12-03:** T132's only hit (8ZxAScSxS5U) applies Column splice (42) in its frames; T135 has no hit
  after two search rounds. Both on the BLOCKED list (R13-REPORT) with T26 / T45 / T53.
- **T133, T175, T1054 BLOCKED (no video), 2026-12-03:** T133's hits are Stub connection (119) videos (p_SAHyvisWU framed: the 119 dialog);
  T175 and T1054 have no hit. Splices left with a video: T137, T152, T176.
- **T176, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T176s (`t176: 1`) and only between two angles (Tekla's
  use); other profiles keep v69's plates, so S9's UPN case is unchanged. (2) The fitting only cuts the parts to the overlap; a part ending
  short of it is not lengthened (recorded as not built). (3) The upper bolt group = the main angle's vertical leg (its section's eh leg),
  rows from its toe, columns from the secondary end. (4) Staggering 1 / 2 as v69's bolt groups, 3 / 4 not staggered (as v69). (5) Angle
  not legible in the video: L200*200*16. Splices are done after this; Bracing next.
- **T134, 2026-12-03 (decisions made here, owner rule "never stop"):** (1) only new T134s (`t134: 1`); v69's MF plate kept for old ones.
  (2) Flange plates fillet-welded (size a, default 6) on both faces, not CJP (a 12.7 CJP flagged the weld check on the 1/2" tab). (3) Stiffener
  gap 2 to the column flanges, as R12's Tekla 186. (4) Deck fill width blank = the flange plate width (the video typed 6 1/2").
  (5) Beam into a column web: only the far side stiffeners (the near ones would sit in the flange plates). (6) The video's profiles are not
  legible: IPE400 into HEB300, imperial values converted, 3/4" bolts as M20. (7) One video + Tekla's help page (XhFD6rrTP5k is Structure3D).
  Not built: doubler plate, loose fills, chamfers, staggering, slotted holes, the Analysis tab.
- **T26 / T45 / T53 BLOCKED** (2026-12-03): Muffe (26), Box girder splice (45), Diagonal splice (53): vsearch (YouTube, bilibili, Tekla) finds no video that opens them (T26: one MEP pipe-sleeve hit). Moved to the end of the Splices; the next splices are T33t, T42, T77 (built in the worktree).
- **Picture-less dialog tabs (2026-12-03):** a tab without `pic` renders no `dims` (the same in v69 and the app), so the T6 End plates fields and the T14j / T42 / T77 dims on such tabs moved into `groups`. Found by the T6 recording (no node tk_epx).
- **One PR for T14j + T33t + T42 + T77 (2026-12-03):** built in the worktree in turn, delivered through one full suite and one emulator run (REC_CLASSES with the four recording tests); each component still gets its own files, PNG and report row.
- **T181 BLOCKED** (2026-12-03): Moment connection (181): no video names it. vsearch 9 generic "moment connection" hits (Jp5LKPvpeoM = 134, oxE8X925l9A macro, custom components, CET design tools), none 181; HMGdFGEr_I8 lists "Moment connection (181)" in its catalog search (15:00) but the dialog it opens (12:00) is Clip angle (141). Moved to the end of the HA list; next the Splices (T6 first) after T106 / T134.
- **T102 ✓** (PR #35, 2026-12-03) (Group 3): Eaves haunch (102), two videos (wBX6BCwW9bo, yIbbC1_Eiuc), no help page read (`web/v70/t102.js` on T40's generator,
  `FamT40.applies102`). Decisions made here (owner may change): (1) the same generator as T40 (the same joint), only new T102s (`t102: 1`).
  (2) Comp stiffener = the stiffener in the column at the haunch flange (15); top stiffener 0 (the videos show none). (3) The plated haunch
  (Vert / Horiz haunch pl) added to t40.js; T40's defaults leave it off, so T40's goldens do not move. (4) "5 | 175" = 5 rows at 175 (the
  count / spacing boxes). (5) Morris / rib stiffeners not built (Tekla's own warning in video 1 says they lie outside the beam flanges at 0).
  Next: T106, T130, T134, T181.
- **T41 ✓** (PR #34, Group 3): Cranked beam (41), two videos (jD-f8uQjg5c, peuBZNhdPec), no help page read (`web/v70/t41.js`,
  `FamT41.kt`). Decisions made here (owner may change): (1) only new T41s (`t41: 1`) on two I members whose webs lie in the knee's plane;
  others keep v69's mitre. (2) The knee plane is v69's bisector; Plate t on the main part (first pick), Sec plate t on the secondary.
  (3) Parts b is the plate length along the knee and h its width (video 2: 2'-0" x 8"; a 2'-0" width would be wider than both members),
  centred on the knee; blank: the corners / haunch tips + 10 (the Picture's -50 boxes not decoded). (4) Haunch 1 is on the secondary,
  haunch 2 on the main part (video 1 Parameters); Haunch prof 2 not built (the first profile is used for both). (5) Bolt rows blank: 4
  spread evenly between the flanges' inner faces less 40; a spacing list centres the group (Middle); 3/4" read as M20. (6) A stiffener
  without a haunch on its side sits at the knee's inner corner (video 2's 3D). (7) v69's own T41 goldens (s9_wf_op_tu) change: T41's own
  cases; later cases there only by body ids. Next: T51 (no video: BLOCKED check), T102, T106, T130, T134, T181.
- **T40 ✓** (PR #33, Group 3 Haunch and moment first): Haunch (40), two videos (NIm2RdvRTJ0, -c3tamBHRT4), no help page read
  (`web/v70/t40.js`, `FamT40.kt`). Decisions made here (owner may change): (1) only new T40s (`t40: 1`) on a vertical I column whose flange
  faces the rafter (within 2.6 deg in plan); a rafter skewed in plan or onto the column web keeps v69's knee. (2) H2 is plumb under the rafter
  at the end plate's face and includes the haunch flange; L2 is horizontal from the end plate's face (Tekla's L1-L4 references not legible).
  (3) The column is cut with a cap plate only where its top is within half the rafter depth of the rafter top at the column face (video 2);
  where it runs on (video 1) it is kept whole and no cap is made, whatever the Cap plate t says. (4) Stiffener chamfers are at least the
  column's root radius (the videos' 5 / 5 would overlap the fillets: rule B); the diagonal and beam stiffeners are sniped the same way.
  (5) The Add. stiffener sits at the rafter top flange, or just under the cap plate when the column ends there. (6) Bolt group blanks: upper
  rows from the plate top at top extension + rafter flange + 50, lower rows from the plate bottom at bottom extension + haunch flange + 50,
  2 rows each at 90, gauge 100 (the videos leave them blank; Tekla's design defaults not readable). (7) v69's own T40 goldens (s9 / s10)
  change where their members fit the gate: they are T40's own cases. Emulator CI run 47148372084 green, parity PNG t40_v1.png. Next: T41 Cranked beam, T51, T102, T106, T130, T134, T181.
- **T60 ✓** (PR #32, Group 2 Seated connections): Seat type 5 (60), one video (ydbu5ZglvpE), help page 404; the seat angle on the main beam's top flange under the secondary web, the secondary cut back, bolts through the seat and the flange (`web/v70/t60.js`, `FamT60.kt`); 6 dialog-only options. **Group 2 done** (BLOCKED: T1004 video, T151 / T190). Next: Group 3 (Haunch and moment, Splices, Bracing), starting with T40 Haunch (two videos found: NIm2RdvRTJ0, -c3tamBHRT4).
- **T39 ✓** (PR #31, Group 2 Seated connections): Seating (39), one video + conn_39_help; the end plate on the column head bolted through one or two beams' flanges, stiffeners in the column flange planes, washer plates (`web/v70/t39.js`, `FamT39.kt`); 10 help-page-only options; v69's Lp cap (R12 / R13 MBC2001) kept. Next: T60 (help page 404; video ydbu5ZglvpE).
- **T37 ✓** (PR #30, Group 2 Seated connections): Seating cap (37), one video + conn_37_help; the cap on the column head bolted through the beam flange, the sec end plate down the column flange, stiffeners (`web/v70/t37.js`, `FamT37.kt`); 8 help-page-only options. Next: T39 (Gemini's free daily quota is spent until about 08:00 UTC tomorrow: frames by Bright Data only), T60.
- **T30 ✓** (PR #29, Group 2 Seated connections): Seating (30), one video + conn_30_help; the bolt grid through both flanges, stiffeners in the beams, gap plates (`web/v70/t30.js`, `FamT30.kt`); 8 help-page-only options. Next: T37, T39, T60.
- **T1068 ✓** (PR #28, Group 2 Base plates): Tapered column base plate (1068), two videos, no help page (404); the plate under the bottom section on the 1042 / 1004 path, web stiffeners (`web/v70/t1068.js`, `FamBP.gen68`). Next: T30 (one video + conn_30_help), T37, T39, T60.
- **T1047 help-page options** (PR #27): 9 options built from detail_1047_help ("help page only, not in the videos"), 9 goldens, rule B 0, app = web; R13 unchanged. T1068 help page: detail_1068_help is 404 (9 URLs tried): its extra options come from v69 and the two videos. Next: T1068, T151, T190, T30, T37, T39, T60.
- **T1047 ✓** (Group 2 Base plates): U.S. Base plate (1047), two videos; levelling nut, stiffeners 3 6 7 8 on the 1042 / 1004 path (`web/v70/t1047.js`, `FamBP.stiff47`). Next: T1068, T151, T190, T30, T37, T39, T60.
- **T1042 ✓** (Group 2 Base plates): Base plate (1042), two videos; Tekla's Bolts tab grid on 1042 / 1004 (only when `bnx` is set: R13 untouched), rods deleted by index; video 2 read at 1080p. Next: T1047, T1068, T151, T190, T30, T37, T39, T60.
- **T1014 ✓** (PR #24, Group 2 Base plates): Stiffened base plate (1014), two videos; web stiffeners / chair plates / flange plates 4 pcs, the bolt grid (`web/v70/t1014.js`, `FamBP.bp1014`). Next: T1042, T1047, T1068, T151, T190, T30, T37, T39, T60.
- **T103 ✓** (PR #21, Group 2 first): Shear plate (103): one video, no help page; plate between the beam flanges less the clearances, first bolt from the column centre line. Next: Group 2 Base plates in catalog order.
- **Group 2 screening (2026-12-03 02:20, vsearch: YouTube + Bilibili + tekla.com, no Scrape.do key here):** with a video naming the
  component: T71 (1), T1014 (5), T1047 (3), T1068 (1), T151 (1), T190 (1), T30 (3), T37 (1), T39 (6), T60 (1); T1004 / T1042 from their R13
  fixes (C16 / C01). BLOCKED (no video naming it): T55, T1016, T1031, T1044, T1052, T1053, T1066, T7, T8, T12, T28, T36n, T72, T73, T74,
  T75, T100, T104, T170, T1013, T1040, T1048, T1049 (23). Order of work: T71, T1004, T1014, T1042, T1047, T1068, T151, T190, T30, T37, T39, T60.
- **T103: owner decision** (one video HOsDhP9gHtg, read; no help page: conn_103_help is Squeezed tube). **Shear tabs and Clip angles: every component with a video is done.** T188 BLOCKED (no 188 video), T3 BLOCKED (no video names Angle cleat (3)); Clip angles left: BLOCKED (T31, T82, T116, T25, T33, T117, T44).
- **(was) T143 next:** one video (Mpgzpn4P0GE: W16X40, 4 x L4X4X3/8, 4 at 3" both sides) + help conn_143_help; v60v5c8beZs models the joint by hand (not 143). Plan: route T143 through the T141 generator (second secondary, shared primary bolts).
- **Earlier plan (from 08:00 UTC):** Gemini static reads (time-range clipped) of T141 (OqDUxVPyBg0 whole 5:14, zrVMzn37N9M), T143, T129 (KdLpbvZPCx8, 5D3UFfJ1fLA), then T147 / T184 / T187 / T103; thumbnails as the parity frames where no frame can be taken.
- **Budgets:** Scrape.do 83 credits left this month (2 frame calls max); Apify stopped (account 2 at 3.83); Gemini Flash quotas reset 08:00 UTC.
- **Budgets (end of 2026-11-29):** Apify account 2 USD 3.83 of 4.00 (stopped for the month); Scrape.do ~290 credits; Gemini: every Flash model's daily quota used up (resets 08:00 UTC). (candidates in tests/steel/videos/<code>/vsearch.json), then SD
  (T1002, T1020, T1026, Tcap), Shear tabs (T146: two-video check only, no rebuild), Clip angles.
- **Frames:** Scrape.do ~440 credits left; Apify account 2 USD 1.26 of 4.00 (account 1 stopped at 3.85).

## Session 2026-11-29 (fourth): T34 ✓, T24 / T115 BLOCKED (branch ccr-49d9758b-sr8al3, draft PR #4)
- **T34 ✓** (one video, no help page: 34 renamed in Tekla 2023+): one bolt group through both end plates and the web, by T142's generator
  (`web/v70/t34.js`, `FamT34.kt`); full suite (de14dc5) as main; CI 46219940960 green on c5bc8a6; 0.32.0-parity-t34; delivered.
- **T24, T115 BLOCKED** (no video), moved to the end of EP. **T112:** Tekla 2025's 112 is "Concrete beam-beam" (handle as T34).
- **Next:** T27s (no video found yet by find.py; YouTube Data API quota out until 08:00 UTC), then T65, T97, T111, T112, T119, T48, T50,
  T24, T115; then CP / SD. REC_CLASSES = T34V1RecordingTest.
- **Frames:** Scrape.do `tools/video/sdframe.py` (700 credits left); Apify account 2 USD 0.63 of 4.00; Gemini: all models used up today.
- **Delivery to main (owner 2026-11-29):** every component through a PR, marked ready and merged with a normal merge commit (no squash /
  rebase); never push directly to main. PR #4 (T34 etc.) merged that way.
- **CI:** Robolectric now uses Google's Maven mirror when -PlocalM2 is not set (Maven Central rate-limited the runner).
- **Fresh container setup** (this session): Android SDK via cmdline-tools (dl.google.com), `local.properties`, Robolectric jars to
  /home/user/m2local, `~/.gradle/init.d/mirror.gradle`, `pip install manifold3d numpy`, `npm install` in tools/golden.

## Done today (owner-status list in docs/steel/R13-REPORT.md)
| Component | Status | Evidence |
|---|---|---|
| T144 | ✓ | full suite + CI 46156745902 on 34beaa0; delivered (0.29.0-parity-g1) |
| T142 | ✓ | same; v1 beams on the column web; rule B 0 with the configured-gap rule |
| T101 | ✓ | same; one video + Tekla's help page; tolerance blank (owner frames); stand-in profiles marked "not from the video" |
| T29 | ✓ | full suite + CI 46159768559 on 185abe6; delivered (0.30.0-parity-t29); new: Picture blank = plate from the bolts, Default = centred, column stiffeners, beam horizontal stiffeners |
| T32 | ✓ | full suite on 28f2c7a (only the parked C06 items) + CI 46208334018 on ea1340d; delivered (0.31.0-parity-t32); new generator: Welded tee |

Also today: rule checks (edge distance only in plates with the bolt's own hole, by booleans; bolt shank through a plate with no hole = red;
36 golden status changes listed in PARITY.md); `tools/video/frameskim.py` (Apify, HD, USD 4 stop, ledger); `tools/video/vlib.py` quota_kind
(per-minute vs per-day 429, 503 busy); c09_cases.js `--video`.

## T32 Welded tee (32): done (2026-11-29)
- v69 had T32 as "Simple end plate (32)"; now Tekla's **Welded tee**: web `web/v70/t32.js`, app `FamT32.kt` (dispatch at the start of
  `Fam.ep`), only for components saved after v70 (`t32: 1`). Tekla's tabs, rename "Welded tee (32)". Details: PARITY.md "T32 · Welded tee".
- Cases std / odd / sloped / beam web / skew (rule B 0) + `t32_v1` / `t32_v2` (rule B 0, green). Skewed beam: flange on the face, stem along
  the beam web. S9 `t32_hea` is red (3 rows at 100 do not fit an HEA260's clear depth: honest result for that end-plate input).
- `S7CatalogTest`: v70 renames T32 (catalog search "end plate" no longer lists it). `reopen144(tab, part)` in the recording base takes the
  part name ("TEE"). Recordings T32V1 (tee right side, Modify) / T32V2 (vertical Middle, Modify).
- Not settled from the videos: Picture / Primary bolts final values, v1's tee profile (the secondary's own used), v2's PL1/4 plate.
- **Next:** T24, then T34, T115, T27s, T65, T97, T111, T112, T119, T48, T50; CP: T14, T2, T27; SD: T1002, T1020, T1026, Tcap (PARITY.md
  order). Set `tools/ci/emulator_run.sh` REC_CLASSES to the next component's recording tests.

## Owner decisions today (2026-11-28)
1. **Pace and ✓ (CLAUDE.md, PARITY.md Group 1 steps 6–7):** never stop or wait between components; deliver each component as files (APK, v70
   HTML, recording, parity PNG, report) and move on; ✓ when goldens (0.1 mm), rule B, full suite and CI pass and recording + PNG match both
   videos (or one video + Tekla's help page); one phone test for the whole group at the end of Group 1; a problem reported later reopens that
   component (fix, redeliver, continue). Ask only for decisions that cannot be made here (shared code that alters other goldens or R13).
2. **Skewed beams:** end plate on the main part's face, beam end cut to the skew, only for beams skewed IN PLAN (`ep70Face` / `Fam.epFace`);
   non-skewed goldens and R13 unchanged (checked); sloped stringers keep v69.
3. **Rule B configured gap:** the component's own gap (End plate family; T142 gap + gap2) is subtracted from the air along its bolts;
   golden `t101_gap5_hea300_ipe360`.
4. **Stand-in profiles** where a video never shows them: allowed, marked "not from the video".
5. **Bolt-through-plate clash = red** (web + app, golden cases clash_t25_heights / clash_none_t25); the red v69-geometry cases stay red.
6. **Frames:** Apify Frameskim on the original account for every component (only needed timestamps, HD for dialog values, maxTotalChargeUsd,
   ledger in `docs/steel/parity/TIMES.md`); at USD 4.00 of 5.00 a month stop and ask the owner for phone screenshots.

## Quotas and resets
- **Owner (2026-11-29):** new API keys come with the next session; check the env keys there (never print them) before any video read.
- **Gemini (free tier, one key):** all three used up on 2026-11-28 (3.6 / 3.7, 3.8, 3-flash-preview: true per-day quota IDs). Reset 08:00 UTC
  (10:00 Cairo). Order: 3.6 group → 3.8 group → 3-flash-preview; static reads for values; agentic only for timestamps / screening.
- **Apify (owner 2026-11-29: use the NEW token = account 2, own USD 4.00 budget):** running total, cycle 2026-11-28 → 2026-12-27:
  **USD 0.63 of 4.00** (T34 HD run). Account 1 ended at USD 3.85 (history ledger in TIMES.md). Usage checked before every run, cap below
  4.00; at 4.00 tell the owner in one line and continue with Scrape.do / HasData or "read without frames".
- **Scrape.do (owner 2026-11-29):** works (`tools/video/sdframe.py`, 25 credits a call, 3 frames a call); 725 of 1,000 credits left.
  HasData: 504 on its one test.
  stop: **no more Apify runs this cycle**; frames come from the owner's phone screenshots.
- **Screenshot API (Geekflare):** works, but YouTube's embed page shows "Error 153" (no Referer possible); not usable for frames.
- **YouTube Data API:** works.

## Open items (unchanged unless noted)
- Parked (C06): t20g_r13_gable_vl_lead rule B 2; R13_app 4 Ttg bolts with 2.3 mm air (conn 810 / 820); the 6 C06 gussets at 0.126 mm;
  hand rail depth bias. Full suite fails only on these.
- T29 v1: the end plate b 180 read from a blurred frame ("100" possible); v1 / T144 v1 profiles are stand-ins.
- Shared items: T142 default gap 0 / 0 (Tekla's 142 help gives none); T101 / T29 / EP skew now on the face; bolt standards 6914 / 7990 /
  A325N / T.S.B / H.T.B not in the catalogs (8.8 used); UC / UB sections not in the catalog (built-up BI equivalents used for T29 v2).
- `tools/ci/ruleB_known.txt` stays empty; `tools/ci/ruleB_r13_baseline.txt` 68 lines (owner's OK needed for new lines).
- CLAUDE.md owner decisions still open: applicationId / license variants; Tekla `.db1` import.
- CI: `tools/ci/emulator_run.sh` REC_CLASSES on the branch = T32V1 / T32V2; set it to the component being delivered.
