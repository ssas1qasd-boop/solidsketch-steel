# Handoff (session of 2026-11-28, third → next session)

**CHECK FIRST:** `reference/solidsketch_v69.html` (20,495,043 bytes, the owner's DEV copy, git-ignored, never committed: the owner sends it as
a file when it is missing), the Android SDK / NDK (`/opt/android-sdk`: platform 35, build-tools 35.0.0, NDK 30.0.16248370, CMake 4.1.2),
`local.properties` (`sdk.dir=/opt/android-sdk`) and `/home/user/m2local/robolectric-deps` (android-all-instrumented-14-robolectric-10818077-i7.jar
and 15-robolectric-12650502-i7.jar from Google's mirror of Maven Central `maven-central.storage-download.googleapis.com/maven2`, since Maven
Central answers 429). A local, uncommitted `~/.gradle/init.d/mirror.gradle` puts that mirror first; `mkdir -p core-view/build` before the first
`-PhostJni` build. Python: `pip install manifold3d numpy` for rule B.

Read first: `CLAUDE.md` (the acceptance / pace rule), `docs/steel/PARITY.md` (Group 1 steps 6–7, "Video reading", "Skewed beams",
"Rule B: the component's own configured gap", the T101 / T29 sections), this file.

## Where things are
- **Branch:** `claude/steel-handoff-continuation-vn4lw5`, last commit before this handoff `9b63393` (T32 owner frames read). Pushed, clean.
- **main:** fast-forwarded to `bf9caf8` (T29 ✓); this handoff is merged on top (see the merge commit).
- **PRs:** #1 (T144 / T142 / T101) and #2 (T29) show as merged (main fast-forwarded to their heads). Open a new draft PR for T32's first
  code push.

## Done today (owner-status list in docs/steel/R13-REPORT.md)
| Component | Status | Evidence |
|---|---|---|
| T144 | ✓ | full suite + CI 46156745902 on 34beaa0; delivered (0.29.0-parity-g1) |
| T142 | ✓ | same; v1 beams on the column web; rule B 0 with the configured-gap rule |
| T101 | ✓ | same; one video + Tekla's help page; tolerance blank (owner frames); stand-in profiles marked "not from the video" |
| T29 | ✓ | full suite + CI 46159768559 on 185abe6; delivered (0.30.0-parity-t29); new: Picture blank = plate from the bolts, Default = centred, column stiffeners, beam horizontal stiffeners |
| T32 | in progress | see below |

Also today: rule checks (edge distance only in plates with the bolt's own hole, by booleans; bolt shank through a plate with no hole = red;
36 golden status changes listed in PARITY.md); `tools/video/frameskim.py` (Apify, HD, USD 4 stop, ledger); `tools/video/vlib.py` quota_kind
(per-minute vs per-day 429, 503 busy); c09_cases.js `--video`.

## T32 Welded tee (32): status
- **v69 is wrong here:** it has T32 as "Simple end plate (32)" (EP family). Tekla's 32 is a **Welded tee**: a tee cut from an I-profile
  (default the secondary's profile), its flange welded to the main part, its stem bolted to the secondary web. Tabs: Picture (1 / 2 tee edge
  distances from the secondary's top / bottom, 3 gap default 10), Parts (tee profile, Pos_No, material, name, finish), Parameters (tee left /
  right side), General, Primary bolts, Secondary bolts, Design, Analysis (`tests/steel/videos/T32/help_32_2025.txt`).
- **Videos:** v1 `YQsLNA3kXNM` (Tritio Darma, mm; UB406*140*39 main, UB178*102*19 secondary), v2 `Jel5ROnXVHs` (Gani sk, inch; W16X40 /
  W12X40, tee WT4X9). Reads partial (every Gemini quota used up); HD frames and **the owner's 8 frames are read**
  (`tests/steel/videos/T32/VIDEO_1.txt`, `VIDEO_2.txt`, owner_frames/):
  - v1 Secondary bolts: M16, tolerance 5, vertical Middle, 2 rows at 50, 2 columns at 50; final status bar keeps "...is too small" (yellow).
  - v2 Secondary bolts: 3/4", tolerance 1/16, vertical Top 4", 3 rows at 2 1/2", edges 1 1/2", horizontal edge 2", 2 columns at 2 1/2"; the
    tee flange welded (no primary bolts in the final 3D).
  - Not settled: Picture and Primary bolts final values, v1 tee profile (UB178*102*19 or H-200X100X5.5X8), v2's PL1/4 plate.
- **Fix pending (not started):** move T32 to a welded-tee generator (base: the ST family's `tee` option, `web/v70_tekla_parity.js` ~line 295,
  app `Fam.kt` shear tab; the tee's flange width / thickness and stem thickness from the tee profile), Tekla's dialog, rename to "Welded tee
  (32)", only for components saved after v70; cases std / odd / sloped / beam web / skew + v1 / v2; rule B; full suite; CI; deliver; ✓.
- Then T24, T34, T115, T27s, T65, T97, T111, T112, T119, T48, T50; CP: T14, T2, T27; SD: T1002, T1020, T1026, Tcap (PARITY.md order).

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
- **Gemini (free tier, one key):** all three used up on 2026-11-28 (3.6 / 3.7, 3.8, 3-flash-preview: true per-day quota IDs). Reset 08:00 UTC
  (10:00 Cairo). Order: 3.6 group → 3.8 group → 3-flash-preview; static reads for values; agentic only for timestamps / screening.
- **Apify (cycle 2026-11-28 → 2026-12-27):** USD 3.85 of 5.00 used (six HD runs at 0.632 for T29 and T32, one standard at 0.00): at the USD 4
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
- CI: `tools/ci/emulator_run.sh` REC_CLASSES on the branch = T29V1 / T29V2; set it to the component being delivered.
