# Tekla parity: web v70 chapter and app, against Tekla (R13)

Each section covers one connection where v69 differs from Tekla (shown by `tests/steel/models/Frame_28x53m_R10.ss` and Tekla's help). It gives the rule, the proof, the change and the tests. The web change is the chapter **v70 · Tekla parity** (`web/v70_tekla_parity.js`). It goes into the reference copy just before the `v28 · BIM layers` chapter: `python3 tools/web/build_v70.py` writes `reference/solidsketch_v70.html`, and the golden harness (`tools/golden/lib/v69.js`) adds the same text in memory, so every golden made from now on comes from v69 + v70 (`SS_ORACLE=v69` runs plain v69). The app port follows the same steps in the same order. Models saved before v70 keep their v69 result unless the new option is set.

## Reference model: R13 (owner, 2026-11-28)
`tests/steel/models/Frame_28x53m_R13.ss` is the reference for everything: golden tests (`tests/steel/golden/r13/`), `docs/steel/R13-REPORT.md` (the rebuild against R13), rule B and the weight target. It is built by `tools/golden/r12_build.py R13` from Tekla's IFC export of the fixed model (Package_2 `out.ifc` = `tests/steel/tekla/Frame_28x53m_tekla_v3.ifc`). `docs/steel/R13.md` says how; `docs/steel/R13-PACKAGE.md` compares it with R12 and checks it against Package_2's lists. R10, R11 and R12 stay unchanged, for history (their tools run with `SS_MODEL=R12` etc.).

**Weight target:** Tekla's Part List total, **64,023.4 kg** (Package_2 `SingleList.xsr`). Tekla's per-part weights (`st.tkW`) sum to 64,017.49 kg (the same 5.9 kg rounding gap as R12).

**What R13 changed (owner, 2026-11-28):** the 3 mezzanine girders at C/D/E 5-6 have their web FLT8*300 (mark 4518, EB4007, 103.89 kg each), 6 new bolt groups 8 x M16 L45 into the column shear plates (now drilled), 6 new welds; the bottom flanges joined EB4007. The C20 stiffeners and C12 shear plates were already in Tekla. Nothing else changed.

## Open (owner decisions, 2026-11-27 / 28)
- **C06:** the gable / end-frame nodes re-done on R13 (agent TUBES, section C06 "Gable / end-frame nodes"): 11 of the 17 gussets and every plate, end plate and bolt there now match at 0.1 mm; open: the main part edge of the 6 strut-led gussets (0.126 mm), and 8 lead plates' bolts with 1.8-2.3 mm air (Tekla's own geometry, rule B).
- **C07:** the 18 PL5 end plates at the upper ends of VL6011-VL6014 match (they were the gable nodes' turned plates, see C06 "Gable / end-frame nodes"; not IFC rounding).
- **C12 / C20 / C14 on R13:** agent R13 (branch r13-conn).
- **Row 18 counter plates, SGR9001 / SR9001–SR9004 assembly weights:** agent C18 (branch c18).
- **Row 19 stanchions (C19):** agent C19 (branch agent/c19): 26 / 26 at 0.1 mm; the 26 hand rail / stanchion overlaps (R13's own) wait for the owner's OK on the baseline.
- **Data quirk (R12 and R13):** one monitor rafter end plate (R12 body 1985, PLATE FLT12*120, assembly mark '14', class 99) is not in a PR assembly, so its 144 is not rebuilt and PR7001 / one PC7001 keep a square end (box 36.8 mm, +0.4 kg).
- **GA drawings (S12):** Package_2 has 16 GA sheets, the web build's fixed list makes 13. Accepted for now (owner 2026-11-28); the 3 extra sheets are open for S12.
- **Assembly weights per mark:** 1001, SGR9001 and SR9001–SR9004 differ from Package_2's assembly list (the same differences as R12 vs Package_1): the known C01 / C18 / C19 gaps.
- **Rule B on the app's R13 rebuild (68 findings after merging agent/tubes; itemised baseline above):** railing / stanchion overlaps 26 and stanchion / stringer 22 (rows 18 / 19: the members placed as Tekla has them; R13 itself has the same railing overlaps); 20 bolts at the 18 gable / end-frame tube nodes with 2.3–3.3 mm air between the turned plates on the bolt line (C06: the plates match R13 within 0.1 mm, so the gap is Tekla's; R13's own check flags 16 bolts there, grip 26.7 vs stack 24.0). The golden case `t20g_r13_gable_vl_lead` (R13 node 3419) has 2 bolts with 2.3 mm air (rule B fails); R13's own bolts there have 1.8 mm (grip 25.8 vs stack 24, within its own +-2 mm), so the case is 0.5 mm more open than Tekla. Not on `ruleB_known.txt` (no owner OK; the proof did not hold): open.
- **Rule B on R13 itself (Tekla's model), new since R12:** each new EB4007 web runs 3.94 mm into the column web of C2021 / C2024 (3 overlaps, 18,176 mm³ each), and the 3 new bolt groups' grip is 18 against 8 mm of material on the bolt line (+3 grip failures). Both are in Tekla's model as exported; shown in `docs/steel/parity/r13/` (emulator images).

## Integration rule for parallel agents (owner, 2026-11-28)
1. **Own worktree, own branch, own section.** Each agent works only in its own worktree and branch (`agent/<code>`). It writes its v70 fix in its own section of `web/v70_tekla_parity.js`, headed `// == <code> ==`, or in a separate file `web/v70/<code>.js`. `tools/web/build_v70.py` and the golden harness (`tools/golden/lib/v69.js`) append `web/v70/*.js` after the chapter, in name order. An agent never edits another agent's section. Shared code changes (core, catalog, rule checks) go to the main session first.
2. **Report to the main session, not the owner.** When an agent finishes, it reports to the main session: branch, commit, what changed, and which goldens it added. All goldens must be green on its branch.
3. **The main session merges one branch at a time.** After EACH merge it runs the FULL test suite: all component goldens, the two-video goldens, R13 (weights, assemblies, drawings), and rule B. Anything broken is fixed before the next merge. Merge conflicts are resolved by keeping both fixes, never by dropping one.
4. **One combined delivery, from one commit on main,** all sent as files:
   - ONE APK (apk-phone, unzipped);
   - ONE `solidsketch_v70.html`;
   - each connection's files (.ss × 2, recordings × 2, PNG × 2, VIDEO.txt × 2) in one zip, `parity_<date>.zip`, with one folder per connection;
   - ONE report, `docs/steel/parity/DELIVERY_<date>.md`: a table with one row per connection (status, loops, rule B, goldens), plus the R13 totals before → after.
5. **When to deliver:** when at least 2 connections are ready, or once a day, whichever comes first. No separate APKs from individual agents.

6. **main is merge-only (owner, 2026-11-28).** No rebase, reset --hard or force push on main, by the main session or any agent. Agents rebase only their own branches. If a git command stops halfway, it is aborted and the owner is told.
7. **`tools/ci/ruleB_known.txt` needs the owner's OK (owner, 2026-11-28).** No new entry without it. Each proposed entry is shown to the owner with the case, the count and the proof that R13 has the same finding, and waits.

**Parked for later (owner, 2026-11-28; not worked on now):**
- **"Gable nodes"**, one task after Group 1, for one root cause or two:
  - the 6 C06 gussets at 0.126 mm (the 0.1 mm tolerance is NOT widened);
  - the gable-node bolts with 0.5 mm more air than Tekla (case `t20g_r13_gable_vl_lead`: 2.3 vs R13's 1.8 mm; the R13 rebuild: 20 bolts at 2.3–3.3 vs R13's 1.8 / 2.7 mm).
- **Hand rail depth (follow-up, with the gable-nodes task, after Group 1; owner 2026-11-28):** our 26 Hand Rail CHS48*3 / Stanchion CHS48*3 overlaps are always 0.007–0.099 mm deeper than R13's own; the last stanchion on each stringer (565.5/1650.5, y 11803.9 and 16366.8) is closest to the limit (+0.096–0.099). Check our CHS hand rail mesh (facet count / orientation) against Tekla's mesh, and the last-stanchion end. **Report the cause before changing anything.**
- EB4007 (a known Tekla error, fixed later in Tekla with an R14).
- The phone checks.

**The R13 rebuild's rule-B baseline (owner, 2026-11-28)** is an itemised list, not a count: `tools/ci/ruleB_r13_baseline.txt`.
- **Format:** one line per finding, with category, check, parts, place (x y z, matched within 2 mm), value and evidence.
- **Checked by** `tools/ci/ruleB_baseline_check.py`, in `full_suite.sh`.
- **Failures:** any finding not on the list fails, even if the total goes down. A line whose finding has disappeared also fails, so it gets removed (the list only shrinks).
- **New lines** only with the owner's OK. An overlap goes on it only when R13 has the same overlap at the same place.
- **Proposal sent 2026-11-28** (`tools/ci/ruleB_r13_baseline.proposed.txt`): 26 railing / stanchion (R13 has all 26 at the same place) and 20 gable-node bolts (parked).
- **Not proposed:** the 22 stanchion / stringer overlaps. R13 has none, so they are ours and stay failures. The list stays empty until the owner's OK.
- **Approved 2026-11-28:** 26 railing / stanchion and 16 gable-node bolts (R13 has each). The 22 stanchion / stringer overlaps are gone with row 19 (agent/c19).
- **Approved 2026-11-28 after row 19:** 26 Hand Rail CHS48*3 / Stanchion CHS48*3. R13's own rule B has each one (same parts, 0.00 mm away, depth within 0.1 mm). Each line ends in `| r13_depth D` (R13's own depth); the check fails if our depth drifts more than 0.1 mm from D.
- **Still failures (not on the list):** 4 gable-node bolts with 2.3 mm air (parked: gable nodes).

## Group 1 Tekla parity: the two-video method (owner standing rule, 2026-11-28)
**Scope:** Group 1 is End plates (23), Shear tabs (32) and Clip angles (10): 65 components (`tk_catalog.json`).
- **Order (owner, 2026-11-28), family by family; a family is finished before the next starts:**
  1. **End plates:** T144 (done 2026-11-28), then EP: T142, T101, T29, T32, T34, T119, T50, then the BLOCKED ones (no video, 2026-11-29): T24, T115, T27s, T65, T97, T111, T112, T48; then CP: T14 (✓ 2026-11-29), T2 (✓ 2026-11-29), T27 (✓ 2026-11-29); then SD: T1002 (✓ 2026-11-29), Tcap (✓ 2026-11-29), then BLOCKED: T1020, T1026.
  2. **Shear tabs:** T146 first, then T35, T34s, T103, T118; T36, T147, T149, T38t; T81, T184, T185, T185s, T39f; T17, T32t, T38, T40s, T43w, T64, T80; then column / tube: T182, T186, T187, T188, T41s, T129, T131, T47, T189; then T43 (MF), T46 (TU).
  3. **Clip angles:** T141 first, then T143, T3, T31, T82, T116, T25, T33, T117, T44.
  - A **BLOCKED** component (cause written in TIMES.md "blocked by") moves to the end of its family's list.
  - T144, T146 and T14 already match R13, but still go through the two-video test. (T14, 2026-11-29: neither R12 nor R13 holds a T14 component, so a T14 change can alter no R13 match.)
  - **Already fixed in R13 (owner, 2026-11-29): T146 (Shear plate simple) = C12 / C14 / C17, T186 (Column with stiffeners) = C20.** When
    the list reaches them, do NOT rebuild: start from the existing fix, keep every R13 golden and R13 match unchanged, and only add the
    two-video check (videos, VIDEO_*.txt, the video cases as goldens, recordings, parity PNGs). If a video needs a change that would alter
    an R13 match, STOP and ask the owner before changing anything.
- **One component at a time, by one agent** going down the list. Groups 2–4 come later, the same way.
- **Combined delivery:** at least 2 accepted components, or once a day (integration rule 5).

**Video-faithful cases (owner, 2026-11-28).** A video example is built with the video's own values, even where they break a rule (T144 video 1: bolt rows through the moved stiffeners; video 2: the lowest bolt row on the plate's lower edge).
- Such a case is a golden only. It carries `videoFaithful: true` in its `tools/golden/cases/*.js` entry. The rule-B gate (`tools/golden/c09_cases.js`) skips it. It is NEVER put on `tools/ci/ruleB_known.txt` (that list is for R13 only).
- Instead it carries `videoStatus`: what Tekla shows in the video (status bar text and time, the symbol's colour if readable) and `expect`: the warnings our rule checks must give (check, plate, bolt row) and `level` (2 = yellow, 3 = red, 1 = green) when the video shows the colour. If Tekla shows no warning for a clash in the video, that is written in `noWarning`.
- `tools/golden/video_status.js` (suite step `video_status`) checks web v70 against `expect` / `level` and writes `tests/steel/golden/s7/video_status.json`; `S7StatusTest.videoStatusEqualsWeb` checks the app gives the same status and messages word for word.
- T144: video 2 gives "Bolt edge distance ... too small" on the lowest bolt row (bolts 7, 8, END PLATE), yellow, as Tekla at 19:38. Video 1: Tekla's status bar shows "Bolt edge distance ... too small" at 24:50 (frame f_1490); ours flags bolts 1, 2, 9, 10 in the STIFFENER (0 mm, the bolt centre lies on the stiffener face). Tekla's symbol colour in video 1 is not confirmed (the selected cone is drawn green). Tekla shows no separate warning for the stiffener / bolt clash.
- **Rule check fixed on the way (main session):** the bolt edge distance check skipped a plate face as the bolt's own hole when the face's cut segment had its midpoint near the bolt, which depended on the triangulation (web 25 mm vs app 2 mm on video 1). Now a segment is the bolt's own hole only when both its ends lie on the hole (`web/v70/rulecheck.js`, `TkCheck.kt`). The 8 status goldens are unchanged. One component golden changed (`comp/s9_ep_ca_be.json`): in the odd-profile cases of T25, T33 and T117 (IPE300 and IPE270 on either side of an IPE500), bolt 1 crosses the far-side clip angle where it has no hole of its own; the nearest hole there belongs to the other bolt group (centre 15 mm away, radius 10.6, so its edge is 4.4 mm from bolt 1). The midpoint test took part of that hole for bolt 1's own and reported 13 mm; the new test reports 10 mm. The warning is the same; the true clear distance (4.4 mm) is still not what the check measures, because any hole near the bolt line counts as its own. Not changed further here (rule checks, main session; open).

For EACH component:
1. **Two reference videos.**
   - Find 2 different Tekla videos for the component number: different channels or different examples. Search the Tekla support site first, then the YouTube Data API.
   - Analyse each video with Gemini in two passes, at high resolution on the dialog frames. Use Apify only as a fallback.
   - Write `VIDEO_1.txt` and `VIDEO_2.txt`: URL, timestamps, the profiles and their positions, EVERY dialog value tab by tab, and the result (plates and their sizes, bolt size, count and positions, holes, cuts, welds, dimensions).
   - If fewer than 2 usable videos exist, use the example on the Tekla help page as the second reference and say so in the report. Never invent values.
2. **Settings check (video 1).** Compare the app's dialog with the video's dialog, tab by tab: options, defaults, labels, units. Fix every difference in BOTH `web/v70_tekla_parity.js` (`reference/solidsketch_v70.html`) and the app.
3. **Rebuild video 1's example in the app.** Use the same profiles, angles, offsets and dialog values, and compare the result with the video part by part.
   - Rule B: contact ≤ 1 mm; no floating part; an overlap 0.01 mm deep or more fails; every bolt goes through a hole; grip = plate stack ± 2 mm.
   - If anything differs, fix it and rebuild; repeat until it matches.
   - If it still differs after 5 loops, stop and report the cause to the owner.
4. **Video 2.** Repeat steps 2–3 on the second video; fixing video 2 must not break video 1. Both examples become golden regression tests, alongside the existing std / odd / skew goldens and the R13 golden. All goldens stay green.
5. **Final check on the emulator** (GitHub Actions CI): build each example through the real dialog, and orbit front / end / top / 3D.
6. **Deliver and move on (owner decision 2026-11-28).** Send each component's delivery as files in the chat: the APK (apk-phone artifact,
   unzipped) and `solidsketch_v70.html` from the same commit (the HTML never inside the APK), the `<code>_v1` / `_v2` recordings and `.ss`
   models, `<code>_v1.png` / `_v2.png` (video frame | app, the same view, labelled, with dimensions), `VIDEO_1.txt` / `VIDEO_2.txt` and a short
   report (settings differences found and fixed, loops, rule-B results, golden status, before -> after, TIMES.md rows, Apify cost). Push to
   main **through a pull request, merged with a normal merge commit** (owner 2026-11-29: mark it ready, `merge` method, no squash or
   rebase; never push directly to main). **Never stop or wait for the owner's reply between components:** go straight to the next one in the order above.
7. **Acceptance (owner decision 2026-11-28).** A component gets **✓** (in `docs/steel/R13-REPORT.md` -> owner-status, the running list) when ALL
   pass: its goldens at 0.1 mm, rule B (0 on every gated case; video-faithful cases reported), the full suite (`tools/ci/full_suite.sh`), CI
   (unit tests + its recording tests), and its emulator recording and parity PNGs match both reference videos (or the one video and Tekla's
   help page, said in its report). If the owner later reports a problem in a separate message: reopen that component, fix it, redeliver,
   then continue where the work was. Ask the owner only for decisions that cannot be made here (e.g. a change to shared code that alters
   other goldens or R13 matches).

**Time tracking (owner, 2026-11-28).**
1. **One row per component** in `docs/steel/parity/TIMES.md`: code, family, agent, start (UTC), end (UTC), hours, wait hours, videos found (0/1/2), loops, blocked by. "Blocked by" is what cost the most time (no video, engine change, CI queue, rule B...).
2. **Only real work counts:** from picking the videos to the component's ✓ (step 7). Waiting (session paused, usage limits, CI queue) goes in "wait hours", not in "hours".
3. **Every combined delivery report** carries the TIMES.md rows of the components it delivers.
4. **Forecast, after the first 5 accepted components:** the delivery report adds average hours per component (first-of-family vs. rest-of-family), components left, agents running, and the estimated finish date for Group 1. It is updated in every delivery after that.

**How this runs with the integration rule:** one agent goes down the order above, one component at a time, each in its own branch `agent/g1-<code>`. It reports to the main session (integration rule step 2). The main session merges it, runs `tools/ci/full_suite.sh`, runs CI on main, and sends that component's delivery (step 6) from the merge commit. Then the next component's agent starts.

## Video reading (free tier only) (owner standing rule, 2026-11-28)
Applies to every video read for Tekla parity (Group 1 two-video method, step 1, and every later group). Tools: `tools/video/` (`reread.py` reads, `screen.py` screens, `vlib.py` holds the model order).
- **Free tier only.** One Gemini key (`GEMINI_API_KEY`), one project. Never add extra keys, accounts or projects to raise the quota, and never use Apify through a new account.
- **Model order (owner, amended 2026-11-28 after the agentic test, `tests/steel/videos/T142/AGENTIC_TEST.txt`).** Final dialog values come ONLY from static reads with time-range clipping (GenerateContent, `video_metadata` start / end offset, high resolution), on the full Flash models in this order: 3.6 Flash group, 3.8 Flash group, 3-flash-preview; when a model's daily quota ends, continue on the next. Names that Google serves under another model share that model's quota (seen: 3.5 Flash → 3.6 Flash; 3.7 Flash and flash-latest → 3.8 Flash).
- **Agentic video understanding** (Interactions API, `"processing": "agentic"`; no offsets, the time range goes into the prompt) is used ONLY to find timestamps and to screen videos, never for final values: in the test its values differed from the static reads (it used 45 % fewer tokens).
- **Flash-Lite** (even agentic) is for screening only (which component a video uses, where its dialog is open), never for final dialog values.
- **Record in `VIDEO_*.txt` which model (as served, the response's model version) read what**, value by value or piece by piece, with the mode (agentic / static).
- **Before any Gemini call,** pick the videos with the YouTube Data API (`YOUTUBE_API_KEY`) and the Tekla User Assistance page of the component. Call Gemini only on the time range of the component, never on a whole video for values.
- **Exact frames:** give the owner a short list of timestamps (at most ~10) per component. His phone screenshots count as frames.
- **Frames through Apify Frameskim (owner standing rule, 2026-11-28; every component from T29 on):** use `tools/video/frameskim.py` (actor
  `emttn/frameskim`, the ORIGINAL Apify account, `APIFY_TOKEN`; never print it):
  - only the timestamps the component needs (dialog tabs, Modify, status bar, symbol, the final 3D view); never whole videos;
  - every run sets `maxTotalChargeUsd` (the tool's `--cap`, by default the expected cost + 0.02);
  - quality: `standard` (USD 0.06) returns YouTube's storyboard (320 x 180), NOT readable for dialog values (2026-11-28, -rjRW7J65oA);
    dialog values need `--hd` (USD 0.60 per run, charged even if YouTube blocks the download, + 0.004 per frame), so put all of one
    video's timestamps into ONE run (start / end / every chosen to hit them);
  - every run's cost goes to `docs/steel/parity/TIMES.md` "Apify Frameskim ledger" (per component, with the month's running total; the tool
    writes it) and the component's TIMES.md row;
  - **budget:** when the month's usage would pass USD 4.00 of the 5.00 plan, the tool refuses: stop using Apify and ask the owner for phone
    screenshots instead (the cycle restarts on the plan's monthly date, 2026-11-28 -> 2026-12-27).
  - **Spend rule (owner, 2026-11-29; replaces "ask for phone screenshots"):** before EVERY run the tool checks the month's spend (the larger of
    Apify's `users/me/limits` figure and the ledger's month total) and caps `maxTotalChargeUsd` at USD 4.00 minus that spend, so no run can
    cross 4.00. When the spend reaches 4.00 (or the room left is less than the run's least charge: HD 0.60 + 0.004 a frame), the tool
    stops with "APIFY STOP": tell the owner in ONE line and **do not stop the work**: continue with the frame tools that work (Scrape.do
    `sdframe.py`; HasData when it answers), or Gemini reads marked "read without frames". The running Apify total is kept in TIMES.md
    (ledger, month-total column) and in HANDOFF.md ("Quotas and resets").
  - 2026-11-29: the ledger's sum also counted the Scrape.do ledger's rows (USD 278.79 reported); fixed (only the Apify section is summed).
    This session's `APIFY_TOKEN` reports USD 0.00 for the cycle (free plan, USD 5 cap) while the ledger holds USD 3.85 from the earlier
    runs; the ledger total counts, so Apify stays stopped this cycle (0.15 left, an HD run needs 0.62).
  - **Owner 2026-11-29: use the new token** (account 2): its own USD 4.00 budget and its own ledger section in TIMES.md ("Apify Frameskim
    ledger (account 2)", with the running total line the tool updates); account 1's ledger stays as history (USD 3.85).
- **Gemini errors (`tools/video/vlib.py`, `quota_kind`, fixed 2026-11-28):** a 429 is a per-DAY quota only when a violated quotaId is per day
  (or the retry delay is over 10 minutes); any other 429 is the per-minute limit: wait the RetryInfo delay and retry the same model. 500 /
  503 ("high demand") = busy: retry later (60 / 120 / 180 s), never counted as a quota. The old test ("PerDay" anywhere in the error)
  marked a per-minute limit as daily and skipped gemini-3.6-flash on 2026-11-28 while it still had requests.
- **Quota used up mid-component:** work on code, goldens and CI until the daily reset at 10:00 Cairo time (08:00 UTC), then continue the reads.
- **(Until 2026-11-29) Never use proxies, cookies or download workarounds for YouTube** (no yt-dlp tricks, no logged-in sessions, no third-party downloaders). Only the YouTube Data API, Gemini's own YouTube input and YouTube's public still images (`i.ytimg.com`).
- **Scrape.do works for frames (owner, 2026-11-29): use it** for every frame the components need (`tools/video/sdframe.py`). Known limits:
  some videos fail with 502 ROTATION_FAILED (not charged; the tool retries 3 times; calls longer than about 20 s of browser time always
  fail, so the tool sends at most 3 timestamps per call); monetized videos play a pre-roll ad first (the tool skips it); some calls
  return no frame (status 200, charged): retry those timestamps in a later call. Videos it never gets: frames from Gemini reads
  ("read without frames") or the owner.
- **Frames through Scrape.do (owner, 2026-11-29; replaces the line above for frames and Apify while its credits last):** the owner asked
  for a test of the two new keys (a YouTube frame at a timestamp: JS render + residential proxy, seek, pause, screenshot), once each:
  `SCRAPEDO_API_KEY` **works**; `HASDATA_API_KEY` answered **504 Gateway Time-out** (one call, not retried). Use `tools/video/sdframe.py`:
  - `python3 tools/video/sdframe.py --comp <code> --video <id> --t 1:24 2:05 ...` renders the watch page (render + super = residential,
    US), asks the player for hd1080, and for each timestamp seeks, pauses and draws the `<video>` on a canvas: true 1920 x 1080 frames,
    no YouTube UI, no captions, several timestamps in ONE call (tested 2 per call on T32 YQsLNA3kXNM 2:30 / 3:40; keep it to about 10);
    `--shot` = the page screenshot instead (one timestamp per call);
  - cost: 25 credits per call of the 1,000 a month (free plan); the tool reads the remaining credits, refuses below 25 and writes every
    call to `docs/steel/parity/TIMES.md` "Scrape.do ledger"; when the credits run out, ask the owner for phone screenshots;
  - only the timestamps the component needs (found first from the YouTube Data API, chapters / description / captions, the Tekla help
    page, or a Gemini timestamp read); dialog values are read from these frames (by Gemini static reads on the frames, or by Claude
    reading the frame directly when Gemini's daily quota is used up, said per value in `VIDEO_*.txt`).
- **Gemini quota used up before 08:00 UTC (owner, 2026-11-29):** do not wait. Find the timestamps from the YouTube Data API (chapters,
  description, captions) and the Tekla help page, take frames with `sdframe.py`, and read the dialog values from the frames yourself
  (marked "read from frame by Claude" in `VIDEO_*.txt`). Values with no frame at all are marked **"read without frames"** and confirmed
  later. Use Gemini again after the reset.
- **Screenshot API (owner, 2026-11-28):** a screenshot of the YouTube EMBED page (`https://www.youtube.com/embed/<id>?start=<s>`) through the screenshot API key in the environment is allowed: it is not a download. Test the key with one call first; never print it.
- **Bright Data Browser API: the main frame source (owner, 2026-12-03).** `tools/video/bdframe.js` drives Bright Data's remote browser
  (zone `cli_browser`) on GitHub Actions (`.github/workflows/frames.yml`, secret `BRIGHTDATA_API_KEY`, never printed; the proxy here blocks
  the secrets API, so it only runs on the runner). Request: edit `tools/video/frames_request.json` (`comp`, `video`, `t` list, `q` =
  `hd720` when the dialog text must be readable) and push, or dispatch the workflow; the artifact "frames" holds the PNGs, `log.txt` and
  the ledger row, then copy the frames to `tests/steel/videos/<comp>/frames/bd_<id>_<mm-ss>.png`.
  - several timestamps per session; ads and other heavy requests blocked; empty frames (0x0) rejected. If YouTube navigates mid-session
    ("Execution context was destroyed") the tool falls back to one fresh page per timestamp (worked for T103 14:00 / 14:07).
  - cost: about 3.9-14.5 MB per frame at 720p (USD 8.4/GB list price, about USD 0.03-0.12 per frame); a failed run still costs 8 MB.
    Free allowance 1 GB a month: stop at it. Every run gets a row in `docs/steel/parity/TIMES.md` "Bright Data ledger" (MB, cost,
    month total).
  - backups, in this order: Apify, Scrape.do (`sdframe.py`), ScrapingAnt.

## CI while working (owner, 2026-11-29)
While a CI run is going, poll its status every 3–5 minutes (`gh run view <id>` / `gh run list`, or the GitHub MCP actions tools) and
continue with it as soon as it finishes; meanwhile work on the next task that does not depend on it (the next component's videos,
goldens, the report). Never sit idle waiting for CI.

## T24 · Two sided end plate (24): BLOCKED, no video (main session, 2026-11-29)
- Tekla's help `conn_24_help` read (`tests/steel/videos/T24/help_24_2025.txt`: Picture 1-6 = gap / edge distances per secondary, Parts =
  end plate, seat, L seat, shim plates).
- **No video found:** 20 YouTube Data API queries (English, Russian, Chinese, Vietnamese; `youtube_search.json`), `find.py`, 4 candidates
  screened (`screen.json`): 837yJ6xiNrQ uses **34** (01:12-02:35, kept for T34), _Au1wpEDNzw and YCIyLguxW8c use **142**, J2OINltOa4I's
  description says 142. Moved to the end of the EP list (Group 1 rule: BLOCKED). Retry later with new searches, or the owner's video.

## T34 · Two side end plate (34): the catalog decides which component (owner, 2026-11-29)
- **Catalog:** `tk_catalog.json` and v69's TK list: **T34 = "Two side end plate"** (End plates, EP, picks main + secondary + secondary,
  `two: 1`); a separate **T34s = "Shear plate (34)"** (Shear tabs, ST). T34 therefore follows the two-sided end plate.
- **Rename:** Tekla's current help `conn_34_help` (2023, 2025) is "Shear plate (34)": Tekla reused the number 34 for the shear plate (our
  T34s); the 2017-2022 help pages answer 404. The two-sided end plate "Two Side Endplate (34)" is seen in Tekla 2020 (video 1: dialog title,
  catalog entry). So T34 uses **Tekla 2020 videos**; the 2023 / 2025 help page is for the renamed component and is used for T34s, not T34.
  The delivery report notes the rename.
- **Video 1:** 837yJ6xiNrQ (Builder's Code MM, Tekla 2020, mm): `tests/steel/videos/T34/VIDEO_1.txt` (values read from Scrape.do frames).
  Dialog: Picture (column 1 between beams 2 and 3; per side outer / inner top fields, bottom, gap, offset), Parts, Parameters, General,
  Bolts (two groups, group 2 blank = group 1), Copes 2, Copes 3, Design, Analysis.
- **Status: one video, no help page (component renamed in Tekla 2023+)** (owner 2026-11-29: go ahead with video 1 alone, v69's T34 for
  what the video does not show, T142 as the cross-check, ✓ under the normal rules).
- **What Tekla does (video 1, final 3D at 4:30, frame `sd_837yJ6xiNrQ_4-30.png`):** the near end plate carries the nuts with the thread
  standing out: **one bolt group from end plate 1 through the main part's web to end plate 2** (as Tekla's 142). v69 made two bolt
  groups at the same holes (each end plate + web, the second one overlapping the first).
- **Change (web `web/v70/t34.js`, app `FamT34.kt`):** for components saved after v70 (`t34: 1`, `bgrp: 'one'`) the T34 dialog is turned
  into T142's inputs and built by T142's generator (`gen142` / `FamT142.gen`, exposed as `V70_GEN142`); older models keep v69. T142's
  generator gained three optional inputs that T142 never sets (its goldens unchanged): `eb` (the lower edge distance), `e2` / `eb2`
  (end plate 2's edges from the bolts).
- **Dialog (Tekla 2020's tabs, frames 1:13-2:34):** Picture, Parts, Parameters, General, Bolts, Copes 2, Copes 3, Design, Analysis; renamed
  "Two Side Endplate (34)" (Tekla's title; the catalog name "Two side end plate" kept, so catalog searches are unchanged).
  - Picture (dimension lines read from frame 1:31), per side: outer top field = the uppermost bolt from the secondary's top (`posV`, Top;
    video 50 / 50); inner top field = the end plate's upper edge from that bolt (`etop` / `etop2`; video 40 at 2:20, 45 at 3:45); bottom
    field = the lower edge from the lowest bolt (`ebot` / `ebot2`); gap fields (`gap` / `gap2`); the field under the main part = the bolt
    group's horizontal offset (`posH`). Blank = v69 (plate edges 10 inside the secondary, `ext` / `extb` -10; edge distance 35).
  - Bolts: bolt group 1 = rows / spacing / horizontal spacing / edge (video: 2 at 65, horizontal 50, 5/8" A325N -> M16 8.8: A325N is not in
    the bolt catalog); bolt group 2 (blank in the video) and the second side's outer field are listed, not used (one group).
  - Parts / Parameters / Copes / Design / Analysis: not opened in the video; v69's values (end plate t 10, gap 2, horizontal spacing 90,
    edge 30, rows auto at 70).
- **Cases** (`tools/golden/cases/t34.js`): std (HEA300 / 2 x IPE300 on the web), odd (HEB300 / IPE240 + IPE270), sloped (IPE270 rafters at
  10 deg), beam web (IPE500 / 2 x IPE300, coped), skew (IPE270 at 10 deg in plan): rule B 0 each; `t34_v1` (video-faithful; HEB200 /
  IPE270 stand in for the video's unnamed UC / UB profiles, NOT from the video): rule B 0, green with no warning (as Tekla at 4:30).
  App = web (`S7T144Test`).
- **Rule B:** T34's one bolt group crosses both configured gaps, so `geom_checks.py` subtracts gap + gap2 for T34 as for T142 (owner
  decision 2026-11-28 "Rule B configured gap"); before that the skew case showed 6 x "air 4.0" (2 + 2 mm of configured gap).
- **S9 component golden** (`comp/s9_ep_ca_be.json`): t34_standard / odd_profile / sloped / beam_web now have one bolt group (7 -> 6
  bodies); every later case differs only in its body ids (the shared id counter), checked.
- **Recording** `T34V1RecordingTest` (parity option: the end plates' top edge 40, the video's first value, Modify).

## T115 · Two sided end plate (115): BLOCKED, no video yet (main session, 2026-11-29)
- Tekla's help `conn_115_help` read (`tests/steel/videos/T115/help_115_2025.txt`): end plates welded to the two secondaries, bolted to the
  main part; Picture 1 gap (2), 2 end plate edge distance to the secondary flange (50); "Move plates 2 in y-direction"; Notch tab.
- Searched: 5 YouTube Data API queries (then the API's daily quota ran out, HTTP 429), `find.py` (YouTube's public results page, 2
  queries). Candidates: KO1SwJk82q8 (Construsoft Polska, "Wstawka spawana (115)" = a welded insert, another component in the Polish
  environment); YCIyLguxW8c lists 115 in the catalog at 01:44 but uses 142. Moved to the end of the EP list; search again after the Data
  API reset (08:00 UTC).

## T112 · note: another renamed number (2026-11-29)
- The catalog's T112 is "Two-sided end plate with compensating flange plates" (EP); Tekla's 2025 help `conn_112_help` is "Concrete beam-beam
  (112)". Handle as T34 (the catalog decides; older-version videos; the help page belongs to the renamed component).

## Video search without the YouTube Data API (owner, 2026-11-29)
- Owner: don't wait for the Data API quota; search by the component's Tekla name (old and new names, other languages) on YouTube,
  Google video search, tekla.com / Tekla's own videos, Vimeo and Bilibili; at most ~30 Scrape.do credits per component; a video found =
  do that component, none = BLOCKED, move on.
- Tool `tools/video/vsearch.py --comp <code> --num <n> --names ... --queries ...` -> `tests/steel/videos/<code>/vsearch.json`:
  YouTube's public results page (direct, free, parses every video), Bilibili's search API (direct, with the site's cookie), Vimeo and
  tekla.com search (direct, Scrape.do 1 credit when refused); Google video search through Scrape.do's residential proxy (10 credits a
  query) parsed nothing on T27s (30 credits), so it is off by default (`--sources` to add it). Trimble's video library
  (videos.trimble.com) search returns the same featured webinars for any query, even rendered (5 credits).
- **Result 2026-11-29:** no video for T27s (Stiffened end plate), T65 (Partial stiff end plate), T97 (HQ End plate), T111 (End plate with
  compensating flange plates), T24, T115 (Two sided end plate): all BLOCKED, at the end of the EP list. Hits that name a similar
  component (T27s: an API plugin "Stiffened End Plate"; T24: the 34 / 142 videos already screened) are not that component.
  Scrape.do: 89 credits for the six (611 of 1,000 left). Videos found by keyless search: T119 (3), T50 (3).

## T119 · Stub connection (119): two videos (main session, 2026-11-29)
- **References:** video 1 `mSadxBSb5kM` (Gani sk, inch), video 2 `zm2QFxS07Xs` (Engr Maidul, Tekla 2021, mm); `tests/steel/videos/T119/`
  VIDEO_1.txt / VIDEO_2.txt (Gemini static reads, Apify HD frames for video 1); Tekla's help `conn_119_help`. Not usable: UxjL9vIRb58
  (a PEB extension's "PEB Splice"); p_SAHyvisWU (Structural Arena) uses 119 too but was not needed.
- **v69 was wrong:** an End plate with one "STUB PLATE" in front (EP family, stub: 1). Tekla's 119 is a welded STUB: top / bottom / middle
  plates on the main part, end plate 1 on the stub, end plate 2 on the beam, one bolt group through both end plates, column stiffeners
  ("Full" = End plate 144's C13 stiffeners). New generator: web `web/v70/t119.js`, app `FamT119.kt` (dispatch in `Fam.ep`; `Fam.stiffeners`
  made internal), only for components saved after v70 (`t119: 1`).
- **Dialog** (Tekla 2025 help + the videos): Picture 1 distance to the first end plate (100), 2 between the end plates (0), 4 top / bottom
  plate offset from the main part web (blank: 0 on a column; into a beam web past the flange tips + 10), 5 stub size from the main part
  centre line, 6 top / bottom plate width, 7 (ours) the straight length before end plate 1 on a web (88.9, measured in video 1); Parts top /
  bottom / middle plate t, end plate 1 / 2 t, b, h (own keys pb1 / ph1 / pb2 / ph2: web/v70/t144.js resizes END PLATE parts on epb / eph);
  Parameters stiffener creation (Full / Full both sides / none), line chamfers (top / bottom and middle plates); Top/bottom plate (listed);
  Bolts (Top / Middle / Below, rows, spacing, edges upper / lower, 2 or 4 across, spacing, edge, bolts to be deleted).
- **Geometry:** the stub plates take the beam's flanges / web by default; end plates b / h blank = the larger of the beam and the bolt group
  + its edge distances (video 1: 18" x 8" on a 16" W16X50); on a column web the top / bottom plates fill the clear width between the flanges
  (inside the root radius) and taper to their width (video 1, frame 9:59); into a beam web the top / bottom plates start past the flange tips
  and the middle plate stays clear of the flanges there; the beam ends on end plate 2's back face. Not built: haunches (video 2 types an
  upper haunch t 12; no frame of its shape), the front stiffener angle (Top/bottom plate tab), arc chamfers.
- **Cases** (`tools/golden/cases/t119.js`): std / odd / sloped / beam web / skew (rule B 0 each; a first version overlapped the main beam's
  flange in the beam-web case: fixed with Picture 4) and `t119_v1` / `t119_v2` (rule B 0). Video status: v2 green as the video; v1 yellow on
  our weld-size check (a 6 on a 6.35 plate), Tekla green (it has no such check): reported. App = web (`S7T144Test`).
- **S9 component goldens:** the four t119 cases of `s9_ep_ca_be` are now stubs (green); every other case unchanged except body ids.
- **Recording tests** `T119V1RecordingTest` (parity option: stub 2', the presenter's try at 03:45, Modify), `T119V2RecordingTest` (parity
  option: bolts 2 3 deleted, 12:37, Modify). The first CI run (46245675124) reported green although both recordings failed: the dialog's
  tab strip scrolls and the Bolts tab was off-screen (fixed: no Top/bottom plate tab, and the recording helper `tab()` scrolls the tab into
  view). **CI's recording step does not fail the job:** always check each recording's own result (screenshots + saved .ss).
- **✓ 2026-11-29:** full suite on 55d7bd9 (only the parked C06 items), CI 46247400264 green with both recordings to the end, parity
  images t119_v1.png / t119_v2.png (rule B 0 on both emulator models).

## T48 · Spacer plate (48): BLOCKED, no video (2026-11-29): Data API 5 queries + vsearch.py 4 (EN, ZH, RU); the one hit, o8RGX6I_DM8, uses
   Batten plates (S85) (gemini-3-flash-preview screen). T50: videos J3GIZNzDbNE (Mohamed Magdi) and l_J6fReQnSI (Tritio Darma) use 50.

## T50 · Double plate (50): two videos (main session, 2026-11-29)
- **Videos:** 1 `J3GIZNzDbNE` (Mohamed Magdi, Tekla 2020, mm), 2 `l_J6fReQnSI` (Tritio Darma, educational, mm); VIDEO_1.txt / VIDEO_2.txt
  (Gemini static reads, Scrape.do frames); help `conn_50_help`.
- **v69 was wrong:** T50 picked main + ONE secondary (EP family, `double: 1`: an end plate with a front plate). Tekla's 50 joins a COLUMN
  TOP and TWO rafters: lower / upper column end plates ("Web Bolts" vertical through both, in the column's open quadrants by default), the
  rafters' end plates back to back over the column centre, reaching down to the upper column end plate ("Flange Blt" horizontal through
  both). New generator: web `web/v70/t50.js`, app `FamT50.kt`, only for components saved after v70 (`t50: 1`, three parts; the catalog's pick
  list becomes main + 2 secondaries). The one-secondary path keeps v69 exactly (the new defaults leave v69's gauge 90 and grip rule; the
  S9 t50 goldens are unchanged).
- **Dialog** (the videos' tabs): Picture 2 / 4 / 5 / 6, Parts (beam end plates t / width, column end plates t / width / length), Parameters
  and stiffeners / ear plates listed as not built, Flange Blt (top edge, rows, spacing, across, edge; a blank count fits as many rows as the
  plate takes at the spacing), Web Bolts (size, counts and spacings along / across; blank = clear of the column's flanges / web).
- **Not built:** stiffeners (Picture 1 / 3, Parts t, chamfers) and ear plates: no frame shows their shape (video 1 removes its ear plate).
- **Cases** (`tools/golden/cases/t50.js`): std / odd (two rafter depths) / flat / unequal slopes / column turned, and `t50_v1` / `t50_v2`:
  rule B 0 each (a first version clashed the web bolts with a rafter 1 mm above the plates: the cases now leave Tekla's 200 below the
  rafters, as both videos; a blank flange count first ran past the plate: fixed). Video status green for both. App = web (`S7T144Test`).
- **Recording tests** `T50V1RecordingTest` (parity option: flange bolts 3 rows, Modify), `T50V2RecordingTest` (flange spacing 75, the
  presenter's first value, Modify).
- **Status: ✓** (2026-11-29): CI 46251981774 on 58e8a1d green, both recordings to the end, parity PNGs t50_v1 / t50_v2; delivered
  through PR #6 (merge commit).

## T14 · Column - 2 beams (14): one video + Tekla's help page (main session, 2026-11-29)
- **Name clash:** Tekla has two components numbered 14. The catalog's T14 = "Column - 2 beams (14)" (Tekla 2025 `conn_14_help_steel`;
  "Column - 2 beam (14)" in Tekla 2021's catalog). Tekla 2021's other "Joining plates (14)" joins two beams (or two columns) end to end with
  plates: a different component (the CP candidates QHVImAx8X1k, e6IewHNZopI, u4dHC-IQ6MY all show it; frame sd_QHVImAx8X1k_2-20.png; Tekla
  4M8R0fyfyAY 01:20 shows both in one search). `conn_14_help` (no `_steel`) is now the concrete Corbel connection (14).
- **Videos:** 1 `4M8R0fyfyAY` (Gani sk, "Tutorial 51 | How to Create Apex Connection", inch; the dialog with values), VIDEO_1.txt;
  2 `osCPGIaVb_Y` (DECODE BD, Tekla v21.1: the 14 from the Recent list at an apex with its standard settings, 10:20-10:40; found while
  checking T2's candidates; Apify HD frames 08:40-10:50), VIDEO_2.txt. The name searches (EN / DE / ES / RU / PT / ZH; 30 Scrape.do credits)
  had not found it: its title names only the seating cap.
- **v69 was wrong:** v69's CP family put one cap plate on the column top and bolted the beams' bottom flanges to it. Tekla's 14: plates 1 / 2
  = the beams' end plates back to back over the column centre (Bolts 1-2, horizontal through both); plates 3 / 4 = cap plates between the
  column and each beam (Bolts 3 / Bolts 4, through the cap plate and that beam's bottom flange); "Plate 3 + 4": 2 plates (each on its
  beam's slope, the column chamfered twice) or 1 plate (horizontal, the column fitted square). New generator: web `web/v70/t14.js`, app
  `FamT14.kt`; the plates are outlines in the beams' vertical plane extruded across (the app has no intersect: the same construction both
  sides). Only for components saved after v70 (`t14: 1`, three parts); the one-beam case keeps v69.
- **Picture distances** (the dialog's boxes, help numbers): top / bottom of each end plate beyond the beam's top / bottom edge (1), the gap
  between the end plates (2), each cap plate's outer edge beyond the column edge (3, negative = inside), its inner edge from the column
  centre (4). Folded plate / Plate perp to column / Gap size (Max) are not built.
- **Defaults:** end plates 10, cap plates 15, 2 plates, distances 0; Bolts 1-2 2 rows at 70 from 50 below the beam top, 2 across; Bolts 3 /
  4 2 x 2 at 70 from 40 inside the outer end; spacing across blank = the narrower width less 2 x max(35, 1.5 d) (rule-check green).
- **Goldens:** `tools/golden/cases/t14.js` std / odd (two depths) / ridge (10 deg) / one plate / unequal slopes (5 and 12 deg): rule B 0,
  app = web (`S7T144Test`). The S8 t14_standard / t14_odd_profile / t14_skewed comp goldens change from v69's cap plate to Tekla's 14
  (green); every other S8 case only shifts its body ids.

- **Status: ✓** (2026-11-29): CI 46257366473 on aa5ee61 green, both recordings to the end, parity PNGs t14_v1 / t14_v2; delivered
  through PR #7 (merge commit).

## T2 · Seating cap plate (2): two videos (main session, 2026-11-29)
- **Videos:** 1 `JIeF2Tmq_r4` (Focus Tekla & Revit, Tekla 2020: the dialog with the presenter's PDF detail; Apify HD frames 04:10-06:10),
  2 `osCPGIaVb_Y` (DECODE BD, v21.1: the standard settings on the end bay column, 09:10); VIDEO_1.txt / VIDEO_2.txt; help `conn_2_help`.
- **v69 was wrong:** one cap plate on the column top with the beam's bottom flange bolted to it. Tekla's 2: a lower cap plate welded to
  the column head and an upper cap plate welded to the beam, bolted together, plus an end plate at the beam end. New generator: web
  `web/v70/t2.js`, app `FamT2.kt` (outlines in the beam's vertical plane, as T14); both cap plates parallel to the beam's bottom (the column
  cut under them); the end plate's outer face at Picture 2 from the column's far edge (-10), from the upper cap plate's underside
  (+ Parameters 2) to the beam top (- Parameters 1); none when its thickness is blank (the beam end then at Picture 1); a beam running on
  over the column (near end more than 1.5 column depths beyond the far edge) gets neither end plate nor cut. Given plate lengths centre the
  plates on the column. Only for components saved after v70 (`t2: 1`, a vertical main part).
- **Defaults:** lower 20, upper 15, end plate 10, Picture 2 -10, Parameters 0; bolts 2 x 2, spacing along blank = the upper plate's length
  less 2 x the edge distance (40), across blank = the plates' width less 2 x max(35, 1.5 d): outside the beam flange, as Tekla's seat.
- **Goldens** (`tools/golden/cases/t2.js`): std / odd / sloped (10 deg) / no end plate / rising (5 deg) + t2_v1 / t2_v2: rule B 0, app = web.
  The S8 t2 comp goldens (standard / odd / skewed / sloped / gx_gy_ext: a beam running on over the column head) change from v69's plate to
  Tekla's 2 (green); v69's keys gx / gy / ext / tp no longer apply there.

- **Status: ✓** (2026-11-29): CI 46261116957 on 98c5074 green, both recordings to the end, parity PNGs t2_v1 / t2_v2; delivered
  through PR #8 (merge commit).

## T27 · Bolted cap plate (27): one video + Tekla's help page (main session, 2026-11-29)
- **Video:** `sgBzqi2n2Yg` (Gani sk, Tutorial 47, inch; Apify HD frames 04:00-06:10, values read from the frames: the Gemini quota was used
  up); VIDEO_1.txt; help `conn_27_help_bolted_cap_plate`. A second use in osCPGIaVb_Y (DECODE BD) could not be read (storyboard frames
  only; Apify at USD 3.83 of 4.00).
- **v69 was wrong:** a cap plate with stiffeners on ONE beam (picks column, beam). Tekla's 27 ("a column or a beam to a maximum of 10
  beams using a base plate"): one base plate on the column top under the beams (two meeting end to end in the video; picks beam, column,
  beam), a bolt grid (across / along the beams, Middle / Middle) through the plate and the beams' bottom flanges; a bolt with no flange over
  it within the edge tolerance is deleted. New generator: web `web/v70/t27.js`, app `FamT27.kt`; the catalog's pick list becomes main + 2
  secondaries (the column found among the three parts, so the video's order works). Not built: stiffeners (W profiles), corner cuts,
  condensation holes. Only for components saved after v70 (`t27: 1`, three parts, one vertical); the two-part S8 cases keep v69.
- **Defaults:** base plate 20 over the column (Picture 4 / 3 offsets 0), bolts 2 across (blank = the narrowest flange less 2 x max(35, 1.5 d)),
  4 along (blank = even over the plate less 2 x 40), edge tolerance 25.
- **Goldens** (`tools/golden/cases/t27.js`): std / odd / main part a beam / given size + t27_v1: rule B 0, app = web; S8 unchanged.

- **Status: ✓** (2026-11-29): CI 46263949134 on 9737fc6 green, the recording to the end, parity PNG t27_v1; delivered through PR #9
  (merge commit). CP family done.

## T1002 · End plate detail (1002): one video + Tekla's help page (main session, 2026-11-29)
- **Video:** `YHynbqogKD4` (Tritio Darma, Tekla 2021; Scrape.do frames 01:00 / 02:30 / 04:00, values from the frames: the Gemini quota was
  used up); VIDEO_1.txt; help `detail_1002_help`. No second video (vsearch: none naming 1002). The candidate PCsGOmzmrhU ("Cap plate
  detail") is a Tcap video (moved to tests/steel/videos/Tcap).
- **v69 was wrong:** the end plate 10 beyond the member on every side, 15 thick, added outside the member's end. Tekla's 1002 (help): distances
  from the upper / lower / left / right edges, positive = inside, defaults 10 / 10 / 0 / 0 (3 all round for tubes); thickness blank = 1.5 x
  the web thickness; the video's drawing shows the member shortened by the plate (5000 -> 4988 with t 12). New: web `web/v70/t1002.js`, app
  `FamT1002.kt` (from FamSD): the plate inside the outline, a round plate in a round tube, the member cut by the plate thickness; the
  thickness rule takes the plate list down (12.9 -> 12, as the video; the help says "rounded up"). Only for components saved after v70
  (`t1002: 1`).
- **Goldens** (`tools/golden/cases/t1002.js`): std / column base / SHS / CHS / given size + t1002_v1: rule B 0, app = web. The S9 t1002
  comp goldens (6 cases) change from v69's plate (green); v69's key `t` no longer applies there (the thickness is `ept`).

- **Status: ✓** (2026-11-29): CI 46266310270 on 87aa50e green, the recording to the end, parity PNG t1002_v1; delivered through PR #10
  (merge commit).

## T146 · Shear plate simple (146): the two-video check of the R13 fix (main session, 2026-11-29)
- **Owner rule (2026-11-29):** T146 is fixed in R13 (C12 / C14 / C17): no rebuild, every R13 golden and match unchanged, only the two-video
  check. Done that way: the generator is NOT changed; the full suite shows 0 golden files changed.
- **Videos:** 1 `LYAoWG4MWF4` (Mohamed Magdi, mm: tab 12 x 150 x 150, 2 x 2 bolts; Bolts tab not framed: spacings read without frames),
  2 `MrhM4X9opLo` (FACE EDUCATION, inch: tab 1/2", gap 1/16", 4 rows x 3 columns at 3", Top 3 1/2", edges 1 1/2"); VIDEO_1 / VIDEO_2.txt.
- **Cases** (`tools/golden/cases/t146v.js`, video-faithful): t146_v1 / t146_v2: rule B 0, rule check green, app = web.
- **Catalog name clash (recordings):** "Shear plate simple" is also component 35 (our T35, next on the list); the catalog search by that
  name opens 35, whose dialog has no `tb` / `refV`. The recordings search by number ("146"). No app gap: 146's dialog has all its fields.
- **Not built (seen in video 1):** plate washers (10 x 30 x 40): an additive option for later (R13 has none, so it cannot alter an R13 match).
- **Status: ✓ (2026-11-29 15:42)** PR #12: CI 46277999140 (T146V1 / T146V2 to the end, models saved), docs/steel/parity/t146_v1.png / t146_v2.png; app = web on both video cases; 0 golden files changed.

## T103 · Shear plate (103) (main session, 2026-12-03; Group 2, first)
- **Video:** 1 `HOsDhP9gHtg` (mm: H-250X250X9X14 column flange / beam, gap 10, clearances 20 / 20, plate 12 on the near side, M20
  tolerance 2, Middle 0, 3 rows at 60, first bolt 170.50 from the column centre line, 2 at 60, edge 40; Apify HD frames 12:55-14:07 and a
  Gemini read). **One video, no help page** (owner 2026-12-03): Tekla's `conn_103_help` is "Squeezed tube (103)"; the Shear plate reuses
  the number (Tekla 2023+), as T34. VIDEO_1.txt.
- **v69:** the generic ST tab (height from the bolts and their edge distances, rows cut to fit the beam, first bolt gap + edge from the
  face, the beam cut square to its own axis). Tekla's 103, the v70 FAM.ST chain (`v70 T103`, app `Fam.st`), only `t103 = 1`:
  the plate between the secondary's flanges less the Picture clearances `ct` / `cb` (blank = v69); the rows asked for are kept (Tekla
  warns instead); the bolts where the vertical position puts them; `bxc` = first bolt from the main part's centre line (Bolts tab; blank =
  v69); a sloped or skewed secondary: the plate ends on the main part's face (its true normal) and the secondary is cut parallel to it at
  the gap. `web/v70/t103.js` (defaults, TKD.T103 = 146's tabs + the clearances and `bxc`).
- **Cases** (`tools/golden/cases/t103.js`): standard HEA300 / IPE300, odd HEB240 / HEA200, sloped 10°, skewed 10° (rule B 0 each; the
  sloped and skewed cases overlapped the flange by 2.7 mm before the face-parallel end, as v69 does); t103_v1 (video-faithful, rule B 0).
  Channels are not cased: the generic ST tab centres on the web line (v69), not on a channel's web.
- **Rule check difference:** Tekla shows "Bolt edge distance of the bolt with id ... is too small" at 14:07 without naming the part; our
  check (plates only, 1.5 d) measures 31 / 40 / 45.5 and stays green (`expect: []`, recorded in HANDOFF.md).
- **Status: ✓ (2026-12-03 01:55)** PR #21: CI 47012607129 on 33e84a5 (T103V1 to the end, model saved), docs/steel/parity/t103_v1.png; app = web (5 cases); R13 unchanged.
- **Reopened (2026-12-03, Bright Data 720p frames 5:38 / 14:07):** the 3D at 14:07 shows a plate about 240 long, which fits only a plate from
  the column WEB face (4.5 to 270.5), and 5:38 shows the beam's flanges cut back past the column flanges. So the video's beam frames into
  the column web, not the flange. t103_v1 now runs the beam along x into the web. The H250 beam (250 wide) does not fit between the
  column flanges (222 apart), so in the v70 chain (t103 only, web connections only, only when the beam is wider than the clear distance)
  the secondary's flanges are cut `fc` (Picture tab; blank = 20, as the 20.00 at 5:38) past the main part's flange tips, and the web stays
  at the gap. Rule B on t103_v1: 0 (was 1 OVERLAP before the cut). The other T103 goldens only gain the `fc` field.
- **Status after the reopen: ✓ (2026-12-03 03:35)** CI 47026143228 on 8418ab4 (T103V1 to the end, model saved, rule B 0 on it),
  docs/steel/parity/t103_v1.png redone (Bright Data 14:07 frame); full suite: baseline only; R13 unchanged (839 / 3701 + 6 NEAR).

## T1042 · Base plate (1042): the two-video test (main session, 2026-12-03; Group 2, Base plates)
- **Videos:** 1 `sOIIUmpj7Mo` (Gani sk, inch: W16X40, plate 1/2", ROD1 with nut and washer, Bolts lengthwise 3 at 5" edge 5", widthwise 2 at
  5" edges 2"), 2 `mF6ESX_rJ-A` (BIM360.CONSTRUCCIONES, mm, Spanish UI: W8X18 (Gemini read HEB300; the 1080p plan shows 207 x 133), plate 25, 4 rods
  ANCLAJE_M12 at the corners, grid READ in the 1080p frame 9:58: 2 at 250 x 2 at 160, plate 320 x 220). Bright Data
  720p frames + Gemini pass 1. VIDEO_1.txt, VIDEO_2.txt.
- **R13 (C01 / C16) fix kept:** the anchor rods, nuts, washers, grout and cast plate are unchanged. New (both videos use it): Tekla's Bolts
  tab grid, a "Bolt grid" tab on 1042 and 1004 (`bnx` at `bpx` lengthwise x `bny` at `bpy` widthwise, spacing lists; the plate = the grid +
  2 x edge `bex` / `bey`), and for rods (parts, not a bolt group) the Bolts tab's "Bolts to delete". Only when `bnx` is set: every R13 base,
  the C01 / C16 goldens and their geometry are unchanged (their dumps only gain the new blank defaults). Web `bpGrid70`, app `FamBP.grid70`.
- **Cases** (`tools/golden/cases/t1042.js`): HEA300 2 x 3 rods, HEB240 4 x 2 anchor bolts, IPE360 turned 30 deg 3 x 3 less rod 5, t1042_v1,
  t1042_v2; rule B 0 each.
- **Not built (recorded):** round columns (video 1's PIPE8STD) keep v69's round plate; the Tekla-order grout is not drilled for anchor
  BOLTS (rods are fine): a case with bolts and grout is red in rule B, so the bolts case uses a cast plate only (HANDOFF).
- **Status: ✓ (2026-12-03 08:30)** CI 47061722386 on e5ea264 (T1042V1 / T1042V2 to the end, models saved, rule B 0 on both),
  docs/steel/parity/t1042_v1.png, t1042_v2.png (video 2 against the 1080p frame 9:58); app = web (5 new cases); full suite: baseline only;
  R13 unchanged.
- **Status:** see the owner-status row in R13-REPORT.md.


## T6 · Tube splice (6): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `_nhfBUY5IPw` (Structural Arena, "How to Create a Tube Splice in Tekla Structures", 15:26, Tekla 2025, mm): two tubes end to
  end, the target drawing (sections A / B-B: connection plates 150 into each tube, 10 apart; splice plates 10 over / under, per side 2 along
  at 100 from 60 off the joint with 55 end edges, 4 across at 100 with 55 edges; 16 M20), the Tube splice (6) Bolts tab and the finished 3D
  (14:40). Bright Data 720p frames, 5 + 3 (VIDEO_1.txt). The second candidate yPVzHB_yl94 (Telugu) not framed; help page help_6_2025.txt. No Gemini.
- **Built** (`web/v70/t6.js`, app `FamT6.kt` via FamSP): v69 built T6 as two end plates bolted to each other (kept for T6s saved before v70).
  v70: each tube ends in an end plate (square from the tube + 15 / 15, or round + 15; round on a round tube), a connection plate runs through
  it (the end plate cut, or the plate stopping on it) into a slot in the tube (cut depth 150; rectangular or with a round end), the two
  connection plates 20 apart at the joint, splice plates 10 over / under, 10 clear of the end plates, bolted through both connection plates
  (Bolts tab: first bolt from the joint, count / spacing along, end edge; count / spacing across, side edge). The plates are as wide as the
  bolts across plus their edges, at least the tube. New components get `t6: 1`.
- **Cases:** t6_std_shs200, t6_odd_chs219_column, t6_sloped_rhs250x150_10deg, t6_v1; dialog only, not in the videos: t6_help_round_cut,
  t6_help_end_plate_not_cut, t6_help_end_plate_round_sizes. Rule B 0 on all, app = web (S7T144Test), video status green.
- **Goldens changed:** `comp/s9_sp_pu.json` t6_standard / odd_profile / skewed / n6 (T6's own cases); other cases there by body ids only.
- **Decisions (owner may change, HANDOFF):** (1) only new T6s; (2) connection plate cut and end plate cut on by default (Tekla's help lists
  "no cut" as the AutoDefaults default, which would leave the plate inside the tube walls); (3) plate thicknesses 10 (splice / connection),
  end plate 20 as v69; (4) bolt defaults 2 x 2 M20 (50 from the joint, 70 along, 100 across, 40 edges); (5) tube size not legible:
  SHS400x400x12.5; (6) one video + the help page.
- **Not built (recorded):** end plate chamfers, bolt staggering, slotted holes, the Analysis tab.
- **Emulator:** run 1 (46b1bcf) failed to tap the End plates shape, run 2 (edaf6c5) found no field `epx`: a tab without a picture draws no dims, so
  the End plates fields moved into a group (5c41dfa). Run 3 47191259198 on 5c41dfa: T6V1RecordingTest to the end (rc 0), parity: round end plates.
- **Status:** ✓ (PR #38): full suite on 46b1bcf, CI 47191259198, docs/steel/parity/t6_v1.png.

## T26 / T45 / T53 · Muffe (26), Box girder splice (45), Diagonal splice (53): BLOCKED (main session, 2026-12-03; Splices)
- **Videos:** none. vsearch (tests/steel/videos/T26|T45|T53/vsearch.json) over YouTube, bilibili and Tekla's site with the English, German
  and Chinese names finds no video that opens these components (T26: one MEP pipe-sleeve hit). No frames spent.
- **Status:** BLOCKED; v69's builds stay. Picked up again if the owner sends a video.

## T14j · Joining plates (14): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `QHVImAx8X1k` (Tritio Darma, "Tekla Structure 2021 - Component Joining Plates (14)", 14:54, mm): two beams end to end;
  Picture the secondary end plate upper edge -50; Bolts M12, 3 at 50 vertical with edge 50, 2 at 150 across; the end plate drawing 8 thick,
  200 x 220, 6 holes 60 / 50 / 50 / 60 by 25 / 150 / 25. Bright Data 720p frames, 5 (VIDEO_1.txt). Other candidates not framed; help page
  help_14_2025.txt. No Gemini.
- **Built** (`web/v70/t14j.js`, app `FamT14j.kt` via FamSP): v69's two end plates (section + 10, rows spread between the flanges) kept for
  T14js saved before v70. v70: two end plates sized by the Picture edges (above / below / sides; blank: the section), one bolt group through
  both (Bolts tab: rows / spacing / edges vertically, columns / spacing horizontally, from Top / Middle / Below), fitting plates 1-3 between
  the end plates, stiffeners (size, edge inclination) on both beams. New components get `t14j: 1`.
- **Cases:** t14j_std_ipe400, t14j_odd_heb300_column, t14j_sloped_ipe360_10deg, t14j_v1; help page only, not in the videos:
  t14j_help_fitting_plates, t14j_help_stiffeners_extended, t14j_help_different_depths. Rule B 0 on all, app = web (S7T144Test).
- **Decisions (owner may change, HANDOFF):** (1) only new T14js; (2) profile not legible: HEA320; (3) one video + the help page.
- **Not built (recorded):** ear plates, finger shim plates, place plates centred, staggering of bolts.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on a519684 (only the parked items), emulator run 47208120707 green, parity PNG beside the video frame; delivered with T33t / T42 / T77 (PR #39).

## T33t · Tab plate (33): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `l-pXMyTGMOc` (MJQ Machinery, "Tekla2021/How to create Tab plate(33) connection", 8:32, mm): two ISMB250 beams end to end;
  the target drawing PL12*120, 4 holes D18; Bolts M16 tolerance 2, vertical Middle, edges 25 / 25, 2 at 70; horizontal 45 from the main
  part end, edge 35, 2 at 60; the model 145 / 60 / 35 along. Bright Data 720p frames, 5 + 5 (VIDEO_1.txt). No Gemini.
- **Built** (`web/v70/t33t.js`, app `FamT33t.kt` via FamSP): v69's 'tab' plate kept for old T33ts. v70: one plate welded to the main part
  web and bolted to the secondary web, on the Right / Left / Middle (plates on both sides), clear of the thicker web; its height from the
  Picture extensions, else the bolt edges, else the flange + root + 5; Bolts tab from the main part's end (horizontal position, edge, columns
  / spacing; vertical reference Top / Middle / Below, rows / spacing / edges). New components get `t33t: 1`.
- **Cases:** t33t_std_ipe300, t33t_odd_heb300_column, t33t_sloped_ipe360_10deg, t33t_v1 (IPE240: plate 240 x 120 as the drawing);
  help page only, not in the videos: t33t_help_middle_both_sides, t33t_help_left_picture, t33t_help_different_depths. Rule B 0 on all,
  app = web.
- **Decisions (owner may change, HANDOFF):** (1) only new T33ts; (2) ISMB250 not in the catalog: IPE240; (3) plate 12 and main side 100
  from the drawing (Picture / Parts not framed); (4) one video + the help page.
- **Not built (recorded):** ear bolts, ear plate creation, gap size, galvanizing holes, staggering of bolts.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on a519684 (only the parked items), emulator run 47208120707 green, parity PNG beside the video frame; delivered with T14j / T42 / T77 (PR #39).

## T42 · Column splice (42): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `ew1yPX1F9M4` (Tritio Darma, "TUTORIAL TEKLA STRUCTURE - COMPONENT COLUMN SPLICE (42)", 13:54, mm): two H-300x150 columns
  split at the joint; gap 20, web plates 300 on each part; flange plates 15 x 150 x 800; web plates 15 x 280 (typed into t / b swapped);
  Web bolts M20 tolerance 5, 2 at 150 across, 2 at 100 (main) / 3 at 100 (secondary); Flange bolts M20, 2 at 80 across, 2 at 300 along.
  Bright Data 720p frames, 5 + 5 (VIDEO_1.txt). No Gemini.
- **Built** (`web/v70/t42.js`, app `FamT42.kt` via FamSP): v69's 'cover' plates kept for old T42s. v70: web plates on both sides (or Right /
  Left), flange plates on the outer faces, each bolted to both parts (Web / Flange bolts: across, and along each part from the joint; blank
  secondary values follow the main part), shim plates where the depths differ (Picture shim thickness, blank: the difference), the lifting
  hole through the web plates. New components get `t42: 1`.
- **Cases:** t42_std_heb300_column, t42_odd_ipe360_beam, t42_sloped_ipe400_10deg, t42_v1 (IPE360); help page only, not in the videos:
  t42_help_shims_different_depths, t42_help_lifting_hole_right, t42_help_picture_lengths_shim. Rule B 0 on all, app = web.
- **Decisions (owner may change, HANDOFF):** (1) only new T42s; (2) web plate t / b read as 15 x 280 (typed swapped in the video);
  (3) H-300x150 not in the catalog and too tight for the 280 plate: IPE360; (4) one video + the help page.
- **Not built (recorded):** staggering of bolts, workshop bolts, loose parts / splice plate assemblies.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on a519684 (only the parked items), emulator run 47208120707 green, parity PNG beside the video frame; delivered with T14j / T33t / T77 (PR #39).

## T77 · Splice connection (77): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `QSZ4cPNItjM` (MJQ Machinery, "Tekla2021/How to create 77 splice connection", 10:30, mm): two ISMB300 beams end to end;
  external / internal flange plates 10 top and bottom, web plates both sides; Web bolts M20 tolerance 2, 3 at 85 with edge 50, 50 / 3 at 85 /
  50 along each part; Flange bolts M20, gauge 75, edge 45, 1 per side, 50 / 3 at 85 / 50 along. Bright Data 720p frames, 5 + 5
  (VIDEO_1.txt). No Gemini.
- **Built** (`web/v70/t77.js`, app `FamT77.kt` via FamSP): v69's build kept for old T77s. v70: external and internal flange plates top and
  bottom (thickness 0 = none; one continuous internal plate when the inner faces align), web plates on both / front / back sides, flange and
  web spacers where the parts differ, web and flange bolts along each part from the joint, gap types (centre / offset fit S / M), bolted or
  welded flanges and web, the lifting hole on the S or M side. New components get `t77: 1`.
- **Cases:** t77_std_ipe400, t77_odd_heb300_column, t77_sloped_ipe360_10deg, t77_v1 (IPE360); help page only, not in the videos:
  t77_help_offset_fit_welded_web, t77_help_welded_flanges_lifting_hole, t77_help_spacers_different_parts. Rule B 0 on all, app = web.
- **Decisions (owner may change, HANDOFF):** (1) only new T77s; (2) ISMB300 not in the catalog: IPE360; (3) the web bolts' vertical position
  100 is built as an offset from the web centre line (the model at 9:00 shows the group centred); (4) the video's 75 gauge leaves the internal
  plates' bolts 14 mm from the inner edge on IPE360 (an edge warning; 19.75 on ISMB300): kept as typed; (5) one video + the help page.
- **Not built (recorded):** deck plates, web connection as profiles, staggering of bolts, bolt offset / bolting direction.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on a519684 (only the parked items), emulator run 47208120707 green, parity PNG beside the video frame; delivered with T14j / T33t / T42 (PR #39).

## T124 · Round joining plates (124): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `n7EGX8RSNlo` (Tritio Darma, "Tekla Structures 2021 - Component Round Joining Plates (124)", 9:40, mm): two pipes end to end;
  Parts base plate 10, tube stiffeners 1 / 2 thickness 5 / 10; Parameters 3 stiffeners, chamfers 10 / 10 / 10, weld gap 0; Bolts M20
  tolerance 5, bolt circle 300, inner diameters 180 / 180, bolt angle 0. Bright Data 720p frames, 5 + 5 (VIDEO_1.txt). The second
  candidate LNC56wbLEUk not framed; help page help_124_2025.txt. No Gemini.
- **Built** (`web/v70/t124.js`, app `FamT124.kt` via FamSP): v69's round 'endplates' kept for old T124s. v70: a base plate on each part end,
  back to back at the joint (round or square; square to the main part, the secondary part or the bisector; "parallel with the symbol" as
  the main part), each part through its plate's hole (blank: the part + the bolt tolerance; 0: no hole, the part stops on the plate), tube
  stiffeners around each part (Parts width / height, blank: to the plate edge / twice that; chamfers at the tip, the plate edge and the
  part / plate corner), one bolt between every two stiffeners on the bolt circle (blank: the part + 4 bolt diameters; plate: the circle + 4
  bolt diameters), the weld gap. A part at an angle to the plates stops on the plate's back face and its stiffeners follow its outline (a
  bisection on the distance to its own axis, + 0.3 mm). Holes and stiffeners are centred where each part's own axis crosses the joint plane.
  New components get `t124: 1`.
- **Cases:** t124_std_chs219, t124_odd_chs273_column, t124_sloped_chs168_10deg, t124_v1 (CHS168.3x8); help page only, not in the videos:
  t124_help_square_no_hole_gap, t124_help_bisect_kinked, t124_help_secondary_direction_sizes. Rule B 0 on all, app = web (S7T144Test),
  video status green.
- **Goldens changed:** `comp/s9_sp_pu.json` t124_standard / odd_profile / skewed (T124's own cases); other cases unchanged.
- **Decisions (owner may change, HANDOFF):** (1) only new T124s; (2) default sizes (bolt circle, plate, stiffener width / height) as above,
  Tekla's not legible; (3) stiffeners 2 follow stiffeners 1 when blank; (4) the pipe not legible: CHS168.3x8; (5) one video + the help page.
- **Not built (recorded):** ring plates (2025 help; not in the 2021 dialog of the video), plate type, overlap, additional components, the
  Analysis tab.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on 0d01762 (only the parked items), emulator run 47219487880 green, parity PNG beside the video frame; delivered with the Splices batch (PR #40).

## T125 · Moose splice (125): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `Y8xp-cYg0AI` (Gani sk, "Tekla 2021 Tutorial 20 | Connection with Example", 6:46, mm): a column splice; Picture clearance
  between the plates 80; the assembly drawing: PL10*180 moose and tab plates, 2 BOLTM16*45 at 70 (edges 30, 40 from the plate edge), the
  moose plate 250 below the bolt origin, the cope at the column side, the bolt origin 64 above the joint, a D30 lifting hole 100 above the
  moose plate bottom; Rat holes None. Bright Data 720p frames, 5 (VIDEO_1.txt). The second candidate rpVpAbmW9Dw names the component only
  in its tags: not framed; help page help_125_2025.txt. No Gemini.
- **Built** (`web/v70/t125.js`, app `FamT125.kt` via FamSP): v69's 'cover' plates kept for old T125s. v70: on each flange face two plate
  pairs either side of the web plane (Picture 2 between them), each a moose plate welded to the lower column (coped at the column side from
  the cope edge below the bolt origin up, its outer strip twice the horizontal edge wide carrying the bolts) and a tab plate welded to the
  upper column beside it (Picture 1 between them), bolted through both (the grip is the plates; the clearance is a configured gap in rule
  B); the moose plate lifting hole (bolt + tolerance, blank: the bolt tolerance) on the bolt column; the column web lifting hole below the
  joint; weld access holes in the webs at the column ends against each flange (None / Both / Top / Bottom; Standard: diameter + height;
  Drilled: centre, radius, height; Quarter circle: radius); Parameters: the bolt origin above the joint, the bolt column from the flange
  face. New components get `t125: 1`.
- **Cases:** t125_std_hea400_column, t125_odd_heb300_rotated, t125_sloped_ipe400_5deg, t125_v1 (IPE400); help page only, not in the
  videos: t125_help_ratholes_both_standard, t125_help_ratholes_top_quarter (with the tab / moose clearance 3),
  t125_help_bottom_drilled_web_lifting (with the column web lifting hole, plate heights and the horizontal bolt group location). Rule B 0 on
  all, app = web (S7T144Test), video status green.
- **Shared code:** `tools/golden/geom_checks.py`: T125's Picture 1 clearance (`cl1`) is the configured gap the bolts cross (as EP_GAP's
  gap); only T125 cases read it.
- **Goldens changed:** `comp/s9_sp_pu.json` t125_standard / odd_profile / skewed (T125's own cases); other cases unchanged (body ids only).
- **Decisions (owner may change, HANDOFF):** (1) only new T125s; (2) moose plates on the inner side of each pair, tab plates outside; (3)
  defaults from the video (Tekla's not shown): 10 x 180 plates, 80, edges 40 / 30, 2 at 70, cope 100, length 250, origin 64, lifting hole
  at 100; (4) tab plate height blank = the bolts + the edges; (5) the column not legible: IPE400; (6) the drilled weld access hole as a
  half-slot to the column end + the drilled circle.
- **Not built (recorded):** slotted holes, the Analysis tab, the cope's corner chamfer seen on the drawing.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on 0d01762 (only the parked items), emulator run 47219487880 green, parity PNG beside the video frame; delivered with the Splices batch (PR #40).

## T126 · Turnbuckle connection (126): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `3CgJ6LdlP0w` (HANNA TV1, "TEKLA TURNBUCKLE", 8:17, mm): a diagonal bracing rod with a turnbuckle; Picture: length 300,
  opening 120, outer diameter 50, opening width 30, thread cut 100, 100 between the thread cuts. Bright Data 720p frames, 5 (VIDEO_1.txt).
  The second candidate fvSyHF7izN8 does not name the component: not framed; help page help_126_2025.txt. No Gemini.
- **Built** (`web/v70/t126.js`, app `FamT126.kt` via FamSP): v69's generic plates kept for old T126s. v70: a turnbuckle sleeve centred
  between the rod ends (help defaults: length 50, opening length - 20, outer diameter the rod + 2 x the Parts thickness (blank 10), opening
  width the rod - 1), open across its middle (opening length x width, through), the rods cut back to the distance between the thread cuts
  (blank half the length), their thread zones (blank 100) cut 2 mm under the rod (threads cut) or 1 mm ("not cut" + "1 mm smaller"), the
  sleeve threaded on those zones where they run through its ends (else bored for the rod + 1 mm). Profile `TB<D>*<L>`. Thread type and
  assembly / single parts are stored only. New components get `t126: 1`.
- **Cases:** t126_std_d20, t126_odd_d24_vertical, t126_sloped_d16_diagonal, t126_v1 (D20); help page only, not in the videos:
  t126_help_no_thread_cut_smaller, t126_help_no_cut_lhrh_single. Rule B 0 on all, app = web (S7T144Test), video status green.
- **Goldens changed:** `comp/s9_sp_pu.json` t126_standard / odd_profile / skewed (T126's own cases); other cases unchanged.
- **Decisions (owner may change, HANDOFF):** (1) only new T126s; (2) the thread cut is 2 mm under the rod (Tekla's depth not shown);
  (3) the opening runs through the sleeve (the open-frame turnbuckle of the 3D view); (4) the sleeve threaded on the thread zone (contact),
  else 1 mm clear; (5) the rod not legible: D20.
- **Not built (recorded):** the turnbuckle as a custom component (Parts "Create as"); RH / LH as rod attributes (stored on the component).
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on 0d01762 (only the parked items), emulator run 47219487880 green, parity PNG beside the video frame; delivered with the Splices batch (PR #40).

## T137 · Column site weld splice (137): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `AKEsGHn1eR0` (MJQ Machinery, "How To Create RHS Column With Splice(137) Connection", 7:15, mm, Tekla 2021): RHS250*150*8
  columns 0 - 3000 - 6000, rotation Front; Gussets tab gusset plate 12, splice plates 6; the finished splice, two gussets on each face, a
  splice plate either side of each, 3 bolts each side of the gap. Bright Data 720p frames 3:00 4:30 6:50 (VIDEO_1.txt; the first run with 5
  timestamps hung at the 20 min job limit, no frames, no MB logged). The only video naming 137; help page help_137_2025.txt. No Gemini.
- **Built** (`web/v70/t137.js`, app `FamT137.kt` via FamSP): v69's generic plates kept for old T137s. v70: on two opposite faces (Splice
  orientation: the faces across the profile height or width) two gussets per face in line with the side walls (Splice plate distance, blank
  the face width - the wall), each split at the gap (Picture 1 the gap midpoint above the lower column top, 2 the clearance, 3 the width)
  into an upper gusset (upper column) and a lower gusset (lower column); splice plates either side of each gusset across the gap (width
  blank = the gusset width, height blank = both bolt groups + edges + the gap), bolted through (Bolts: edge, number, spacing on each side of
  the gap); gusset Arc chamfer on the far outer corner; Diaphragm tab: upper / lower inner diaphragms (location, Middle / Below / Up,
  clearance, corner holes + edge, centre hole, line / convex / concave chamfers; no chamfer: corners on the hollow's inner radius); Columns
  tab: clearance between the columns (each column cut back half), the upper backing plate (a ring inside the hollow across the joint) and
  the lower support plate (a ring under it), clearances, corner radii (blank: the hollow's inner corner). Keys end in 7 (`gt7`, `so7`, ...) so
  the shared label table stays as it is for the other components. New components get `t137: 1`.
- **Cases:** t137_std_rhs250, t137_odd_rhs300_width_faces, t137_sloped_rhs200_raking, t137_v1; help page only, not in the videos:
  t137_help_diaphragms_line_holes, t137_help_backing_support_gap, t137_help_arc_chamfer_concave. Rule B 0 on all, app = web (S7T144Test;
  a deliberate 1 mm bolt shift failed all 7, so the cases are compared), video status green.
- **Rule B (shared, T137 only):** a T137 diaphragm counts as touching within the configured diaphragm clearance (welded across it).
- **Goldens changed:** `comp/s9_sp_pu.json` t137_standard / odd_profile / skewed (T137's own cases); t135_odd_profile only its body / assembly
  ids moved (geometry equal); other cases unchanged.
- **Decisions (owner may change, HANDOFF):** (1) only new T137s; (2) defaults: gusset 12 x 100, splice plates 6 (the video's "standard"),
  clearance 10, 3 M20 at 70 with edges 40; (3) the gussets in line with the side walls; (4) diaphragms, backing and support plates are made
  only when their thickness is set (Tekla's defaults not shown); (5) the video's bolt size and spacing are not legible: the defaults.
- **Not built (recorded):** Loose parts (stored only), slotted holes, the Analysis tab.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on 0d01762 (only the parked items), emulator run 47219487880 green, parity PNG beside the video frame; delivered with the Splices batch (PR #40).

## T152 · 2L Splice (152): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `jAMouaT2uWk` (Tritio Darma, "Component 2L Splice (152) dan 2L Splice (63)", 13:42, mm, Tekla 2021): Picture 50 between the
  angles, edge distance 100; Parts primary side L L100X100X13; Bolts M16 tolerance 5 both groups, primary spacing 60, workshop; 5 rows in the
  picture. Bright Data 720p frames 3:00 4:30 6:00 (VIDEO_1.txt; the first 5-timestamp run hung before any frame). Help help_152_2025.txt.
- **Built** (`web/v70/t152.js`, app `FamT152.kt` via FamSP): v69's generic plates kept for old T152s. v70: at each beam end an angle pair
  (far and near / near / far side), the web legs bolted through the web (primary bolts on the main part: own size, tolerance, number,
  spacing, edge, horizontal position; secondary bolts on the secondary part), the outstanding legs facing each other across the gap
  (Picture 1) and bolted through both on the secondary rows, at the edge distance from the toe of the shorter outstanding leg; the angles
  end the edge distance (Picture 2, blank flange + root radius + 5) from the beam edges; the beams cut back square to the leg backs; main /
  secondary angle longest leg perpendicular or parallel to the web (unequal angles); top / bottom flange plates (thickness entered) over the
  flanges with the four overlaps, welded. Keys end in 52. New components get `t152: 1`.
- **Cases:** t152_std_ipe400, t152_odd_heb300_unequal, t152_sloped_ipe300_8deg, t152_v1 (IPE500); help page only, not in the videos:
  t152_help_flange_plates, t152_help_near_side_primary_bolts, t152_help_far_side_top_rows. Rule B 0 on all, app = web (S7T144Test), video
  status green.
- **Rule B (shared, T152 only):** the distance between the angles is a configured gap for the bolts across it (as T125's clearance).
- **Goldens changed:** `comp/s9_sp_pu.json` t152_standard / odd_profile / skewed / cols3 (T152's own cases); other cases unchanged.
- **Decisions (owner may change, HANDOFF):** (1) only new T152s; (2) Picture 2 read as the edge distance from the beam top / bottom (the
  video's 100 on a 500 beam leaves 300 for 5 rows at 60); (3) the bolts across the gap on the secondary rows; (4) no angle welds (the help's
  "welded" read as the flange plates); (5) the beam size is not legible: IPE500.
- **Not built (recorded):** bevel / connection fittings and the angle orientation to the symbol (stored), slotted holes, the Analysis tab.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on 0d01762 (only the parked items), emulator run 47219487880 green, parity PNG beside the video frame; delivered with the Splices batch (PR #40).

## T176 · Parallel L profiles (176): one video + Tekla's help page (main session, 2026-12-03; Splices)
- **Videos:** `Yi8AR6gH-3A` (Gani sk, "Tekla Structures Tutorial 54 | How to Create Parallel L profiles Connection", 12:26, inch): two angles
  end to end, the second moved up by the thickness (the help's note); Bolts 1/2", tolerance 1/16", the upper group 2 rows at 3" (edge 2"),
  2 columns at 3" (edges 2" / 2"), so a 7" overlap; the lower group's edge 1 15/16". Bright Data 720p frames 4:00 7:00 10:00 (VIDEO_1.txt).
  Help help_176_2025.txt ("Objects created: Bolts"; two bolt groups, the upper and the lower part of the L).
- **Built** (`web/v70/t176.js`, app `FamT176.kt` via FamSP): v69's generic plates kept for old T176s and for other profiles. v70, between two
  angles: the parts fitted to the overlap (Picture 1; blank = the upper bolts' edge distances plus their spacings along the profile) by
  cutting the main angle ov / 2 past the joint and the secondary ov / 2 before it; two bolt groups (upper: the legs whose thickness runs along
  the main angle's section side, i.e. its vertical leg; lower: the other legs), each with the edge distance from the main angle's leg toe,
  the number / spacing across the leg, the edge distances / number / spacing along the profile (columns from the secondary end) and Delete
  (bolt numbers left to right, top to bottom); the lower group's blank fields as the upper group; staggering types 1 / 2 as v69's bolt groups
  (3 / 4 not staggered, as v69); the leg toes chamfered at both part ends (Picture: horizontal / vertical chamfer). The bolt head on the main
  angle's side, the grip through both legs; holes in both angles. Keys end in 76. New components get `t176: 1`.
- **Cases:** t176_std_l100, t176_odd_l150x100_unequal, t176_sloped_l120_10deg, t176_v1 (L200*200*16 stand-in); help page only, not in the
  videos: t176_help_chamfers, t176_help_delete_staggered, t176_help_overlap_turned (the angles turned, overlap entered, the lower group's own
  values). Rule B 0 on all, app = web (S7T144Test; a 1 mm bolt shift fails all 7), video status green.
- **Goldens changed:** `comp/s9_sp_pu.json` t176_standard / t176_skewed (T176's own angle cases); t176_odd_profile (UPN) keeps v69's plates.
- **Decisions (owner may change, HANDOFF):** (1) only new T176s, and only between two angles (the help's use); (2) the fitting only cuts: a
  part that ends short of the overlap is not lengthened; (3) "upper part of the L" read as the main angle's vertical leg (its section's eh
  leg); (4) rows measured from the main angle's toe, columns from the secondary end; (5) the angle size is not legible: L200*200*16.
- **Not built (recorded):** lengthening a part to the overlap, slotted holes (round holes are cut), the Analysis tab.
- **Status:** ✓ (2026-12-03): goldens 0.1 mm, rule B 0 on every case, app = web, full suite on 0d01762 (only the parked items), emulator run 47219487880 green, parity PNG beside the video frame; delivered with the Splices batch (PR #40).

## T11 · Bolted gusset (11): one video + Tekla's help page (main session, 2026-12-03; Bracing)
- **Videos:** `ypfHxv6esaE` (GEAR Channel, "Use to Bolted gusset -11 in Tekla Structures", 6:44): a channel brace onto a column flange, the
  gusset welded to the flange; Brace bolts 1: M20 7990, tolerance 2.00, Middle 0.00, 2 across at 50, 3 along at 100, edges 45 / 45.
  Bright Data 720p frames 3:00 4:30 (VIDEO_1.txt; two earlier runs hung, bdframe.js now has a watchdog). Help help_bolted_gusset_2025.txt
  (det_bracing_bolted_gusset: 1 to 10 braces, the gusset welded or bolted to the main part, the braces bolted to the gusset). Other videos
  found (KTS Dtpt2FbxrfE, TCBIN parts 1-3, ...) are not read yet; the ✓ rests on video 1 and the help page.
- **Built** (`web/v70/t11.js`, app `FamT11.kt`, hooked at the top of FamGU.gen): v69's generic gusset kept for old T11s and hollow braces.
  v70, open-section braces: the gusset in the plane of the brace and the main part's face normal (v69 stFaceToward), welded to that face;
  each brace cut back so its corner clears the face by the Picture distance; the brace's flat back (the section side with the longest solid
  contact: an angle's leg, a channel's web) lapped on the gusset; Brace bolts: across (number, spacing, Middle / Top / Bottom with the edge
  distance, offset) x along (number, spacing, the edge distance to the brace end), staggering types 1 / 2 as v69's bolt groups, Delete by
  bolt number; the head on the brace side, the grip through the brace wall and the gusset; holes in both. The gusset is the hull of the
  lap zones (edge distance beyond the brace) and the welded edge on the face (Picture: beyond the brace on the face). Brace 2 (third pick)
  on the same gusset with Brace bolts 2 (blank = brace 1's values). Keys end in 11. New components get `t11: 1`.
- **Cases:** t11_std_l100, t11_odd_upn160_beam (from below onto an IPE400), t11_skewed_l80 (skewed in plan, level gusset), t11_v1 (UPN160
  on HEA300 stand-ins); help page only, not in the videos: t11_help_two_braces, t11_help_staggered_delete, t11_help_position_gusset (Top
  position with offset, the brace distance, gusset thickness and edge distances). Rule B 0 on all, app = web (S7T144Test; a 1 mm shift of
  the brace end fails all 7), video status green.
- **Goldens changed:** `comp/s9_gu.json` t11_standard / t11_odd_profile / t11_skewed / t11_nb3_side / t11_ibrace / t11_web (T11's own
  open-section cases); t11_beam_rhs (hollow brace) keeps v69's gusset.
- **Decisions (owner may change, HANDOFF):** (1) only new T11s and only open-section braces (the help's braces are bolted laps; hollow braces
  need slots / seal plates, not built); (2) the gusset's mid-plane on brace 1's flat back, brace 2 laps the same side; (3) the gusset outline
  is the hull of the laps and the face edge (Tekla's default triangle-like shape; its corner-angle / edge-length inputs not built); (4) the
  cases' column turned (rotation Top) so its flange faces the brace, as in the video; (5) the profile sizes are not legible: UPN160 / HEA300.
- **Not built (recorded):** clip angles / connection plates and the gap to the main part, gusset bolts, seal plates and slotted hollow
  braces, notches, stiffeners, gusset chamfers / corner angle, more than two braces (Brace bolts 3), the Analysis tab.
- **Status: ✓ (2026-12-04)** CI 47233218537 on 27bd5ff green (T11V1 to the end, the model saved), docs/steel/parity/t11_v1.png (rule B 0 on the emulator model); app = web on the video case (0.1 mm); delivered (APK + v70 HTML from 27bd5ff, recording, PNG, .ss).

## T105 · Portal bracing (105): one video + Tekla's help page (main session, 2026-12-04; Bracing)
- **Videos:** `_WuIr0fDUX4` (GEAR Channel, "Use to Portal bracing-105 in Tekla Structures", 5:32): CHS braces onto a column, tees on the tube
  ends bolted 2 x 2 to the gusset; Bolts 1: M20, tolerance 2.00, across 2 at 60 (edges 40), along 2 at 100 (edge 40). Apify Frameskim
  frames 2:30 4:00 (640 x 360; Bright Data's account answered "customer_suspended", HANDOFF). Help help_portal_bracing_2025.txt (up to 3
  hollow braces, a gusset plate and tees; the braces in one plane). 11 more named videos in vsearch.json, not read.
- **Built** (`web/v70/t105.js`, app `FamT105.kt`, hooked at the top of FamGU.gen): v69's tube gusset kept for old T105s and open braces. v70,
  hollow braces: the gusset welded to the face in the braces' plane (as T11); each brace cut square behind the tee flange (a plate across
  the end, beyond the brace by an input, welded round it); the tee web (two plates, the help's default with no tee profile) in the gusset
  plane on the brace axis, lapped on the gusset (tee position left / right) and bolted through both: across (centred, edge distance,
  number, spacing) x along (edge distance from the web end, number, spacing), staggering; tee length / depth (blank = from the bolts); the
  web end clear of the main part by an input; the gusset kept short of the tee flange (Picture 1). Brace 2 with Bolts 2. Keys end in 105.
- **Cases:** t105_std_chs114, t105_odd_rhs150_beam (from below onto an IPE400, the tee on the right), t105_skewed_shs100 (skewed in plan),
  t105_v1 (CHS139.7x5 on HEA300 stand-ins); help page only, not in the videos: t105_help_two_braces, t105_help_tee_dims (entered tee length
  / depth, thicknesses, flange overhang, gusset edge, clearance), t105_help_staggered. Rule B 0 on all, app = web (S7T144Test; a 1 mm shift
  of the tee fails all 7), video status green.
- **Goldens changed:** `comp/s9_gu.json` t105_standard / t105_odd_profile / t105_skewed (T105's own hollow cases); the later cases in that
  file only by body ids (T105 makes more parts; checked: nothing else differs).
- **Decisions (owner may change, HANDOFF):** (1) only new T105s and only hollow braces (the help's use); (2) the tee as two plates named TEE
  (the help's default); (3) the tee web centred on the brace axis, the gusset beside it; (4) the sizes are not legible at 640 x 360.
- **Not built (recorded):** a tee profile (T or a cut I), minimum cut angle, bolt group alignment, gusset positions other than by distances,
  gusset chamfers, the third brace (Bolts 3), slotted holes, the Analysis tab.
- **Status: ✓ (2026-12-04)** CI 47233218537 on 27bd5ff green (T105V1 to the end, the model saved), docs/steel/parity/t105_v1.png (rule B 0 on the emulator model); app = web on the video case (0.1 mm); delivered (APK + v70 HTML from 27bd5ff, recording, PNG, .ss).

## T169 · Central gusset (169): one video + Tekla's help page (main session, 2026-12-04; Bracing)
- **Videos:** `Mm-1xoz3NHY` (TeklaBD, "Connection- Central Gusset (169) Tekla structure sotware"): two green diagonals crossing, the
  second in two halves; Gusset tab: gusset 16 x 450 x 450 with cut corners, seal plate 12; Connection type Bolted; 2 bolts on each of the
  4 arms. Apify Frameskim frames 1:30 (pick order: the continuous diagonal, then the halves) and 2:40 (640 x 360). Help help_169_2025.txt
  ("connects 1 to 4 braces to a beam or column using a gusset plate, which is bolted or welded to the beam or column"). Other named videos
  in vsearch.json, not read.
- **Built** (`web/v70/t169.js`, app `FamT169.kt`, hooked at the top of FamGU.gen): v69's generic face gusset kept for old T169s. v70: one
  gusset (thickness, width, height, corner cut) centred where brace 1 meets the main part's axis, in the braces' plane, edges level /
  plumb; the main part lapped on it (its flat back) and bolted on both sides at the brace bolts' distances, or welded (Connection type
  Welded); each brace cut back clear of the main part (distance between the braces and the main part) and lapped on the gusset, bolted
  along (number, spacing, edge distance from the brace end). Pick order 'mss' (main part, brace 1, brace 2) as the video. Keys end in 169.
- **Cases:** t169_std_l100, t169_odd_l120_l90 (L120 main, L90 braces), t169_skewed_steep, t169_v1 (L100*100*10 stand-ins); help page
  only, not in the videos: t169_help_welded_one_brace (Connection type Welded, one brace), t169_help_bolts_per_part (main part bolts and
  Brace bolts 2 entered apart). Rule B 0 on all, app = web (S7T144Test; a 1 mm shift of the gusset fails all 6), video status green.
- **Goldens changed:** `comp/s9_gu.json` t169_standard / t169_odd_profile / t169_skewed (T169's own cases); the later cases only by body
  ids (checked: nothing else differs). The catalog pick order of T169 'ms' -> 'mss' (tk_catalog / tk_ui).
- **Decisions (owner may change, HANDOFF):** (1) only new T169s; (2) the gusset centred on brace 1's meeting point with the main axis;
  (3) seal plates not built (open braces in the video case); (4) sizes not legible at 640 x 360 (L100*100*10 stand-ins, M20 at 70, edge 40).
- **Not built (recorded):** seal plates and slotted hollow braces, brace notches, the gusset on a flange / moved in z / y, braces 3 and 4,
  the Analysis tab.
- **Status: ✓ (2026-12-04)** CI 47233218537 on 27bd5ff green (T169V1 to the end, the model saved), docs/steel/parity/t169_v1.png (rule B 0 on the emulator model); app = web on the video case (0.1 mm); delivered (APK + v70 HTML from 27bd5ff, recording, PNG, .ss).

## T57 · Corner bolted gusset (57): one video + Tekla's help page (main session, 2026-12-04; Bracing)
- **Videos:** `r9Gx0rVV23Q` ("Tekla Angle Bracing - Corner Bolted Gusset connection", 0:59 short; the catalog shows "Corner bolted gusset
  (57)"): an angle brace into the corner of a column and its base plate; Picture tab 10.00 for the brace distances and the gusset edge, the
  gaps blank; no stiffeners; 2 bolts along the leg. Apify HD frames 0:04-0:52 every 8 s (640 x 338). Help help_57_2025.txt
  (det_bracing_corner_bolted_gusset). The only named video (vsearch.json).
- **Built** (`web/v70/t57.js`, app `FamT57.kt`, hooked at the top of FamGU.gen): v69's generic corner gusset kept for old T57s (and their
  pick order main 1 / main 2 / brace). v70: Tekla's pick order (main part, brace, secondary part of the corner; the catalog prompts change);
  one gusset in the corner plane (the plane of both corner faces' normals), its edges on both faces with the gaps (Picture 1 / 5), welded to
  the secondary part (default) / the main part / both; the brace cut clear of both parts (Picture 4 / 2) and lapped with its flat back,
  bolted through both (across: number, spacing, Middle / Top / Bottom, edge, offset; along: number, spacing, edge to the brace end;
  staggering 1 / 2); the gusset around the lap (edge distance beyond the brace) and along each face, clipped to the faces. Keys end in 57.
- **Cases:** t57_std_l80 (column + beam on it), t57_odd_upn120_base (UPN120, column foot + floor beam, welded to both), t57_skewed_rafter
  (sloped rafter), t57_v1; help page only, not in the videos: t57_help_weld_main_gap (welded to the main part, 15 clear of the secondary
  part, brace distances 30 / 40), t57_help_staggered, t57_help_position_gusset (Top, offset, thickness, edge / face extents, gap to the main
  part). Rule B 0 on all, app = web (S7T144Test; a 1 mm shift of the gusset fails all 7), video status green.
- **Goldens changed:** `comp/s9_gu.json` t57_standard / t57_odd_profile / t57_skewed (now built in Tekla's pick order); nothing else.
  Catalog: T57's pick prompts (tk_ui).
- **Decisions (owner may change, HANDOFF):** (1) only new T57s; (2) one brace (the app's three picks); (3) welded to the secondary part by
  default (the Gusset tab default; the help intro says "the first selected part": both options are there); (4) sizes not legible.
- **Not built (recorded):** clip angles (Angle bolts tab), stiffeners, notches, round cuts, chamfers, corner angle / edge length, weight
  optimisation, braces 2-10, seal plates for hollow braces, slotted holes, the Analysis tab.
- **Status:** in progress (goldens, rule B, app = web done; full suite, emulator recording and parity PNG to follow).

## T1c · Cold rolled overlap (1): two videos + Tekla's help page (main session, 2026-12-04; Purlins and cold rolled, PU)
- **Videos:** `CbOBUXL_4EI` (Z20020 purlins, overlap 600 each side, bolts 50 from the centre) and `froi0jRFbCM` (a 6" x 1/4" plate cleat
  welded to the rafter flange, 2 x 2 1/2" bolts through the purlin web, the first 1 1/2" above the rafter, 3" apart, optional L2X2X1/4
  stays), both **read without frames** (Gemini, gemini-3-flash-preview; tests/steel/videos/T1c/). Help: conn_cold_rolled_overlap_1_help
  2025 (help_1_2025.txt): picks the rafter, one or two purlins, middle button; the purlins modelled to the rafter, Tekla sets the overlap;
  defaults: the cleat welded to the rafter, on the front of the purlin, overlap bolts created, overlap created; "These settings cause
  purlins to clash".
- **Built** (`web/v70/t1c.js` wrapping FAM.PU, app `FamT1c.kt` from FamPU): new T1cs (`t1c: 1`) with cold-formed C / Z purlins. Picks: the
  rafter, the first purlin, the second purlin (CONN.T1c.parts). A plate cleat (thickness 6, height 150, width (n - 1) x spacing + 2 x edge)
  welded to the rafter's top face (weld a, both sides), its centre on the rafter centre line, against the web pair on the front (the side
  without the bottom flange; Back option); bolts through the cleat and the web(s): rows (2, 75 apart, the first 40 above the rafter) x
  columns (2, 100 apart: video 1's 50 from the centre), M12 (CONN default, video 2's 1/2"). Two purlins: each trimmed to the overlap
  length (600) past the cleat centre (Overlap creation: automatic / not created), overlap web bolts (the same rows) 40 from both purlin
  ends through both webs (on / off). Old T1cs keep v69's (`t1c: 0`).
- **Cases:** t1c_std_z200, t1c_odd_c250 (overlap 900, M16, rows 100, cleat 200 x 8), t1c_skewed (purlins 9.5 degrees skew in plan), t1c_v1
  (video values); help page only, not in the videos: t1c_help_one_purlin (gable end), t1c_help_overlap_not_created (no trimming, no
  overlap bolts), t1c_help_bolts_3x2. Rule B: 0 except the purlin / purlin clash in the overlap (both purlins in the same position, as
  Tekla's help says), listed in tools/ci/ruleB_known.txt as known geometry **pending the owner's OK** (HANDOFF "T1c purlin clash"); the
  cleat, bolts and holes are clean (the one-purlin case 0). App = web (S7T144Test, 7 cases; a 1 mm move of the bolts in the app fails all 7).
- **Goldens changed:** comp/s9_sp_pu.json T1c cases and app/s10_hw.json say `t1c: 0` (v69's overlap, geometry unchanged).
- **Recording:** T1cV1RecordingTest (the video case through the dialog; the parity option: overlap 900, Modify).
- **Not built (recorded):** extending purlins shorter than the overlap (the component only trims), finishing the pick after one purlin
  (middle button), the cleat bolted to the rafter and its bolts, angle cleats, stiffeners, vertical orientation, the stays (video 2 shows
  them as optional), overlap flange bolts, holes in the gable end, slotted holes.
- **Status:** in progress: goldens, rule B (pending the owner's OK on the clash), app = web, video status done; the parity PNG needs a frame.

## TS56 · Vertical bracing (S56): one video, no help page reachable (main session, 2026-12-04; Bracing, GEN)
- **Video:** `aO1bhghbPRg` (Lucián Lesňák, "Tekla structures - wind bracing easy", 2:21, Czech UI), found while searching TS55 and identified
  by Gemini as Vertical bracing (S56); **read without frames** (VIDEO_1.txt): two parts and the bay's corners picked; Parts tab: diagonals
  ROD50; Parameters tab: bracing type X (X / single / K / V offered), offset 40, connection component 20 at the diagonal ends.
- **Built** (`web/v70/ts56.js` wrapping stGenRun, app `GenRun.kt` TS56 branch): v69's xbrace kept for old TS56s (`ts56: 0`). v70 (`ts56: 1`):
  the corners from the two picked points (opposite corners; the other two are their projections on the other part; no points: 300 from the
  first part's ends), X (the diagonals beside each other with a clear gap, translation first Forwards / Backwards) or a single diagonal, the
  offset from the frame plane, Tube gusset (20) at round bar / tube ends, Bolted gusset (11) otherwise (v69's choice of joint).
- **Cases:** ts56_std_pl80 (no points: v69's profile and corners), ts56_odd_heb240_d24 (D24, offset 40, T20), ts56_skewed_cols (L70, corner
  distance 400), ts56_v1 (D50, offset 40, T20; video status green); dialog only, not in the video (no help page): ts56_help_single_points
  (one diagonal from the picked points), ts56_help_bf_gap (X from the picked points, translation reversed, gap 20). Rule B 0 on all, no two
  bodies intersect, app = web (S9GenTest, gen/ts56.json; a 1 mm offset in the app fails all 6).
- **Goldens changed:** gen/s9_gen.json TS56_* now say `ts56: 0` (v69's bracing, bodies unchanged).
- **Recording:** TS56V1RecordingTest (the taps on the columns are the corners; the parity option, a single diagonal, on bay 2).
- **To check with frames:** Gemini describes component 20 as a gusset plus a plate on the rod end with one M20; SolidSketch's Tube gusset
  (20) welds a round bar to the gusset (no bolt).
- **Not built (recorded):** the K and V types, the Bolts tab (the joints' own bolts are used), picking four corner points (two taps).
- **Status:** in progress: goldens, rule B, app = web, video status done; the parity PNG needs a video frame.

## T13c · Tensioner brace and compression bar (13): one video + Tekla's help page (main session, 2026-12-04; Bracing, GEN)
- **Video:** `NQmfdzY8RMU` (Tritio Darma, 17:09), **read without frames** (one Gemini read, gemini-3-flash-preview; VIDEO_1.txt): the diagonals
  pass beside each other, a gusset welded to each column with the diagonal and the compression bar bolted to it (2 bolts each), the final
  model one cross of D50 with a D50 compression bar at the top level. Tekla's help page: 404 on every URL tried, and help.trimble.com answers
  a headless browser with a bot check (not worked around).
- **Built** (`web/v70/t13b.js`, app `GenRun.kt`, the T13b path): new T13cs (`t13c: 1`) are T13b (every option and default) plus a compression
  bar at the top level of each cross, between the main part axes (+ the bracing offset), with its own profile (empty = the windbracing
  profile) and a rise above the top level, joined to both main parts as the diagonals are (Tensioner (7) on a round bar, Bolted gusset (11)
  otherwise). Old T13cs keep v69's cross (`t13c: 0`).
- **Cases:** t13c_std_l70 (defaults: L70 diagonals and bar, Bolted gusset (11)), t13c_odd_heb240_d24 (D24 diagonals, a D30 bar 300 above the
  top level, levels 400 / 500), t13c_skewed_cols (D20, a sloped bar), t13c_v1 (D50, 2 bolts, levels 300; video status: all 6 Tensioner (7)
  green); dialog only, not in the video (no help page): t13c_help_two_crosses (a bar at the top of each cross). Rule B 0 on all (and no two
  bodies intersect), app = web (S9GenTest, gen/t13c.json; a 1 mm move of the bar in the app fails all 5).
- **Goldens changed:** gen/s9_gen.json T13c_std / _odd / _skew now say `t13c: 0, prof: ''` (v69's cross, bodies unchanged).
- **Recording:** T13cV1RecordingTest (bay 1: the video case through the dialog; the parity option, the bar 300 above the top level, on bay 2).
- **Not built (recorded):** as T13b; a horizontal angle bar with Bolted gusset (11) misses its bolt holes for small angles (L60: v70 T11's
  gauges on a horizontal leg), so the cases use L70 / round bars.
- **Help page (read later, 2026-12-04):** modtool_13_help 2025 (tests/steel/videos/T13c/help_13_2025.txt, via support.tekla.com, which
  redirects to help.trimble.com). Added from it: **Create bars, up to three** (`cb13c: 'all'`: also a bar at the bottom of the lowest cross,
  the rise taken downwards); case t13c_help_three_bars (two crosses, three bars): rule B 0, no two bodies intersect, app = web (T13c 9/9;
  a 1 mm move of the bottom bar in the app fails it). Kept against the help page (HANDOFF): the joints (help defaults: Bolted gusset (11)
  for the bracing, Seating (30) at the crossing, End plate (144) for the bar; ours: Tensioner (7) on round bars, Bolted gusset (11)
  otherwise, the video's choice, End plate (144) does not fit a rod or angle bar); level 1 empty = no top bracing (ours: level 1 is a
  distance and needs a value).
- **Status:** in progress: goldens, rule B, app = web, video status done; the parity PNG needs a video frame.

## T13b · Tensioner brace (13): one video + Tekla's help page (main session, 2026-12-04; Bracing, GEN)
- **Video:** `IvpRSlrMMfU` (Tritio Darma, "Tekla Structures 2021 - Component Tensioner Brace (13)", 13:21), **read without frames**: two
  Gemini reads (gemini-3-flash-preview, free tier; gemini-flash-latest's daily quota was used up) in tests/steel/videos/T13b/. No frame tool
  is left this cycle: Apify capped (USD 3.99 of 4.00), Bright Data suspended (frames.yml run 47242191743 retried once by mistake: "Account is
  suspended"), `SCRAPEDO_API_KEY` not set in this container. Both reads: the default profile L70*70*7, levels 200, RD20 / RD30 rods later,
  a gusset welded to the column and a plate on the rod end with 2 bolts. Help: Tensioner brace (13) 2025 (help_13_2025.txt): "creates one or
  two bracing crosses between two columns or beams [...] connections between columns or beams and the bracing crosses"; picks: the first
  main part, the second main part.
- **Built** (`web/v70/t13b.js` wrapping stGenRun, app `GenRun.kt` T13b branch): v69's rodcross (one cross of two rods in the plane of the
  column axes, 300 from the column ends, the rods through each other, T1w at every end) kept for old T13bs (`t13b: 0`) and for T13c / TS3.
  v70 (`t13b: 1`): one or two crosses (Picture tab: levels 1-4, measured along each main part from its lower end, level 4 from the upper
  end; level 2 empty = halfway, level 3 empty = level 2), the bracing offset perpendicular to the bracing; Parts tab: the profile (default
  L70*70*7), the translation (first Forwards / second Backwards or reversed: each diagonal (d + gap) / 2 off the plane, so they pass beside
  each other with the clear gap = distance between windbracings), the splitting of the diagonals at their crossing (none / first / second /
  both); Joints tab: creation of joints (yes / no); Tensioner (7) (`web/v70/t7t.js`) at round bar ends (bolts per joint), Bolted gusset
  (11) (`web/v70/t11.js`) at other profiles' ends.
- **Cases:** t13b_std_l70 (defaults), t13b_odd_heb240_d24 (D24, gap 12, levels 400 / 350), t13b_skewed_cols (D20, columns of different
  heights, 1500 off the line), t13b_v1 (D30, 2 bolts; video status: all 4 Tensioner (7) green); help page only, not in the video:
  t13b_help_two_crosses, t13b_help_split_both (four rods, translation reversed), t13b_help_no_joints_offset (no joints, offset 60, the first
  diagonal split; with no joints the bare diagonals run to the main part axes, as Tekla's would). Rule B 0 on all, app = web (S9GenTest,
  gen/t13b.json; a 1 mm move of the diagonals in the app fails all 7). New GEN
  harness: `gen: [key, [member indexes], q]` cases run by c09_cases.js (rule B), run_cases.js, gen_cases.js (an array file is read as GEN
  cases; the suite's gen step also writes gen/t13b.json) and video_status.js (every added component must be green).
- **Goldens changed:** gen/s9_gen.json T13b_std / _odd / _skew now say `t13b: 0, prof: ''` (v69's D20 cross, bodies unchanged).
- **Recording:** T13bV1RecordingTest (bay 1: the video case through the dialog; a generator keeps no component to Modify, so the parity
  option, two crosses, is applied to bay 2).
- **Decisions (owner may change, HANDOFF):** (1) Tensioner (7) at round bar ends (the video: a plate on the rod end, 2 bolts; v69's
  Windbracing (1) fails rule B on its own: its bearing plate inside the column flange; Bolted gusset (11) makes no bolts on a round bar);
  (2) levels from the lower end of each main part; (3) the diagonal ends on the main part axes.
- **Not built (recorded):** the connection in the bracing cross (Seating (30) / Bolted gusset (11) / Central gusset (169) on split
  diagonals), connected crosses (two crosses meeting at one level with angle diagonals clash at the shared level: keep levels 2 / 3 apart),
  the Levels tab (non-parallel main parts), the windbracing rotation, Shorten windbracings (a drawing UDA), Tensioner position (the
  turnbuckle of Tensioner (7) is not built), Joints dir, the Analysis tab.
- **Status:** in progress: goldens, rule B, app = web, video status done; the parity PNG needs a video frame (none can be taken this cycle),
  the recording runs on the emulator.

## T7t · Tensioner (7): one video + Tekla's help page (main session, 2026-12-04; Bracing)
- **Video:** `En0dtRVaPmE` (Tritio Darma, "TUTORIAL TEKLA STRUCTURE - COMPONENT TENSIONER 7", 12:36): a rod brace into a column flange; the
  gusset welded to the flange, the forked plate (Part 1, circular end) on the rod lapped on it, one bolt (3:47 - 6:17), two along the rod
  (7:57 - 8:47). Apify storyboard skim, then HD frames 3:47-8:47 (640 x 360). Help: det_bracing_tensioner (help_7_2025.txt): "Forked plate
  is welded to a bracing rod and bolted to a gusset plate. The gusset plate is welded to the main part."; picks: main part, brace.
- **Built** (`web/v70/t7t.js`, app `FamT7t.kt`, hooked in FamGU.gen after T60w): v69's fork (two lugs straddling the gusset, a pin, a fork
  body) kept for old T7ts and every non-rod brace. v70, round bars (D / RD / ROD): the gusset in the plane of the face normal and the rod,
  welded to the main part's face, around the bolts with its bolt edge distance and clipped to the face and just beyond the last bolt; the
  forked plate in the rod's plane beside it (Part 1: a circular end around the first bolt; Part 2: a simple plate with an end distance), the
  rod cut back past the last bolt (Fork tab: the rod end distance) and slotted onto the plate (weld length), the bolts along the rod from the
  face distance, through the forked plate and the gusset; the gusset on side 1 or side 2.
- **Cases:** t7t_std_d24, t7t_odd_d30_beam (a rod up into a beam's bottom flange, Part 2, 2 M24), t7t_skewed_d20 (out of the column plane),
  t7t_v1; help page only, not in the video: t7t_help_part2_side2 (Part 2, 15 thick, side 2), t7t_help_gusset_fork_dims (gusset 15, bolt
  edges 60, face distance 90, plate 100 wide, rod 130 / 100, weld 8). Rule B 0 on all, app = web (a 1 mm shift of the gusset fails all 6),
  video status green.
- **Goldens changed:** `comp/s9_gu.json` t7t_standard / t7t_skewed / t7t_nb3 (D rods: Tekla's geometry; t7t_odd_profile keeps v69 with its
  CHS brace); `comp/s10_hw.json`: the T7t option cases (v69's fork options) now say `t7t: 0` (old components) and keep their v69 bodies
  exactly; its source line now names tools/golden/cases/s10_hw.js, so the suite's comp step regenerates it with the others.
- **Decisions (owner may change, HANDOFF):** (1) only new T7ts with a round bar; (2) the rod slotted onto the forked plate (the plate in the
  rod's plane); (3) the face-to-first-bolt distance (70) and the rod end distance (110, help Plate tab item 7) as the plate's positions;
  (4) stand-ins D20 / M16 for the video's illegible sizes.
- **Not built (recorded):** the tensioner (turnbuckle) and extra tensioners, the end plate option (Parameters), the gusset shapes / chamfers /
  width / height overrides, the UDA and Analysis tabs.
- **Status:** in progress (goldens, rule B, app = web done; full suite, emulator recording and parity PNG to follow).

## T60w · Wraparound gusset cross (60): one video + Tekla's help page (main session, 2026-12-04; Bracing)
- **Video:** `R_RklR-f7EY` ("Tekla Bracing - Wraparound Gusset Cross Connection (60)", 0:59 short, imperial): a plan bracing, WT6X15 braces
  into the corners of a W beam and C8X11.5 channels; each corner gusset PL1/2 held to both beams by upper and lower L3X3X3/8 clip angles,
  2 x 2 bolts in each brace. Apify frames 0:00-0:56 every 4 s (640 x 338, USD 0.12). Help page det_bracing_wraparound_gusset_cross (2025):
  1-10 braces to a gusset where 2 or 3 parts form a corner; clip angles or connection plates; the gusset may wrap a third part (a column);
  selection order main part, braces, the secondary part of the corner, then (if needed) the column to wrap.
- **Built** (`web/v70/t60w.js`, app `FamT60w.kt`, hooked in FamGU.gen after T59): v69's corner gusset kept for old T60ws (and their pick
  order). v70, open braces (L, I, channel): Tekla's pick order (main part, brace, secondary part); the corner frame as T57 / T59; the gusset
  lapped on the brace's flat back, clear of both parts (gaps), held to each part by clip angles (upper and lower, or one side only: Gusset
  plate connection), bolted through the angle(s) and the gusset (Gusset conn 1 / 2: number, spacing, edge, gauges on both legs) and through
  each part leg and the part; the brace cut clear of the clip angles (the brace distances measured from the angle legs) and bolted through its
  back and the gusset (Brace bolts 1: number / spacing across and along, edge distance to the brace end).
- **Cases:** t60w_std_l100, t60w_odd_upn160_base (UPN brace on its web back, column foot on a floor beam, L80 angles, M16, 3 bolts),
  t60w_skewed_rafter (L120, sloped rafter, 1 x 3), t60w_v1 (the plan); help page only, not in the video: t60w_help_upper_only_gaps (upper
  angles only, gaps, brace distances, gusset edge), t60w_help_lower_conn2 (lower angles only, conn 1 / conn 2 bolts, gauges, edge). Rule B
  0 on all, app = web (a 1 mm shift of the gusset fails all 6), video status green.
- **Goldens changed:** `comp/s9_gu.json` t60w_standard / t60w_odd_profile / t60w_skewed (Tekla's pick order; the other s9_gu cases only
  shifted body ids); `s7/video_status.json` gains each case's pick order (`ix`, used by S7StatusTest: the T57 / T59 corner cases pick in
  Tekla's order). Catalog: T60w's pick prompts and dialog.
- **Case setup (Tekla's work plane):** the brace is set off the parts' web planes by the gusset's position on its back, so the gusset lies
  on the column / beam web line (otherwise the lower angle's bolts land on the column web: rule B caught it).
- **Decisions (owner may change, HANDOFF):** (1) only new T60ws with an open brace; (2) stand-ins IPE220 for the C8X11.5 (v69's face finder
  takes a channel's web as centred) and L150*150*15 for the WT6X15 (no tees in the catalog); (3) the brace distances from the clip angle legs;
  (4) the gusset lapped on the brace back (Tekla's default "middle of brace" not built for tees).
- **Not built (recorded):** connection plates, the wrapped column (sixth pick) and notches, seal plates, brace notches, round cuts, gusset
  shape / corner angle / edge length, chamfers, more than one brace, clip angle orientation and attachment type (welded legs), erection
  clearance, slotted holes, staggering, Angle bolts tab, the Analysis tab.
- **Status:** in progress (goldens, rule B, app = web done; full suite, emulator recording and parity PNG to follow).

## T59 · Hollow brace wraparound gusset (59): one video + Tekla's help page (main session, 2026-12-04; Bracing)
- **Videos:** `k3SkZuodwIg` (Gani sk, "Tekla Structures Tutorial 104 | Bracing Connection in Tekla", 10:42, imperial): an HSS brace into the
  corner of a column and a beam; the gusset held to each part by a pair of clip angles (L4X4X3/8), Gusset conn 1 / 2: 1/2" bolts at
  2 1/2" with 1 1/2" edges; the brace slotted on the gusset and welded 3/16". Apify storyboard skim, then HD frames 3:36-9:36 (640 x 360).
  The only named video (vsearch.json). Help: the corner bracing family page (det_bracing_corner_bracing_conns) lists it beside 57.
- **Built** (`web/v70/t59.js`, app `FamT59.kt`, hooked at the top of FamGU.gen): v69's corner tube gusset kept for old T59s (and their pick
  order). v70, hollow braces: Tekla's pick order (main part, brace, secondary part of the corner); the corner frame as T57; the gusset in the
  corner plane through the brace axis, clear of both parts (gaps), held to each by a clip angle pair (profile, gauges on both legs, number /
  spacing / edge of the bolts; conn 2 may differ), bolted through both angles and the gusset and through each part leg and the part's
  flange; the brace cut clear of the angles (the brace distances measured from the angle legs), slotted through both walls and welded
  along the slot (slot length, weld size); the gusset around the slot (edge beyond the brace) and long enough on each face for the angles.
- **Cases:** t59_std_shs100, t59_odd_chs89_base (CHS, the column foot on a floor beam, L80 angles, M16, 3 bolts), t59_skewed_rafter (RHS,
  sloped rafter), t59_v1; help page only, not in the videos: t59_help_gaps_slot (gaps, brace distances, slot, weld, gusset edge),
  t59_help_conn2_bolts (conn 2 with its own bolts, gauges, edges). Rule B 0 on all, app = web (a 1 mm shift of the gusset fails all 6),
  video status green.
- **Goldens changed:** `comp/s9_gu.json` t59_standard / t59_odd_profile / t59_skewed (now in Tekla's pick order); nothing else. Catalog: T59's
  pick prompts.
- **Decisions (owner may change, HANDOFF):** (1) only new T59s with a hollow brace; (2) the brace distances from the clip angle legs (the
  brace would hit the angles otherwise; the video's brace stops beyond them); (3) the 3 bolts near the brace end in the video not built;
  (4) metric stand-ins for the imperial sizes.
- **Not built (recorded):** bolts in the slot / seal plates, gusset shape options, notches, chamfers, braces 2-10, stiffeners, slotted holes,
  the Analysis tab.
- **Status:** in progress (goldens, rule B, app = web done; full suite, emulator recording and parity PNG to follow).

## T134 · Bolted moment connection (134): one video + Tekla's help page (main session, 2026-12-03; Group 3, Haunch and moment)
- **Videos:** `Jp5LKPvpeoM` (Gani sk, "Tekla Structures Tutorial 43 | How to Create Bolted Moment Connection", 11:16, imperial): W beam
  into W column flanges; Picture cut 1/2"; Flange Pl upper / lower 1/2"; deck fill (shim) 7/16 x 6 1/2 on the top flange; Stiffeners Top /
  Bottom NS / FS 1/4"; Shear Blt 3/4", 3 rows at 3", 2" edges, Middle, 1 1/2" horizontal; Flange Blt 3/4", 2 across at 4", 1 1/2" edges,
  3 along. Bright Data 720p frames 1:00 ... 10:50 (VIDEO_1.txt). The second candidate XhFD6rrTP5k is Structure3D, not Tekla: one video plus
  Tekla's help page (`tests/steel/videos/T134/help_134_2025.txt`). No Gemini.
- **Built** (`web/v70/t134.js`, app `FamT134.kt` via FamMF): v69 built T134 as the MF family's generic moment plate (kept for T134s saved
  before v70). v70: the shear tab (FAM.ST with 134's Shear Pl / Shear Blt values: rows, pitch, edges, Top / Middle / Bottom position,
  columns), the upper / lower flange plates over the upper / lower deck fills (width typed or the plate's), inset `fpe` from the beam
  flange edges, bolted to the beam flanges (`fx` from the beam end, `fnr` along at the `fsp` list, `fng` across at gauge `fg`, `fe` end
  edge, own bolt size `fbolt`), fillet-welded to the main part; on a sloped or skewed beam the plates, the fill, the tab and the beam end
  are cut on the column face plane. Stiffeners Top / Bottom NS / FS (C20's 186 stiffeners) level with the plates, thickness blank = the
  plate's; on a column web only the far side ones. New components get `t134: 1`.
- **Cases:** t134_std_heb300_ipe400, t134_odd_hea360_web_hea240, t134_sloped_ipe360_10deg, t134_v1; dialog only, not in the videos:
  t134_help_no_stiffeners, t134_help_shear_top, t134_help_stiffener_sizes. Rule B 0 on all, app = web (S7T144Test), video status green.
- **Goldens changed:** `comp/s9_mf_ha.json` t134_standard / odd_profile / skewed / bolt27 (T134's own cases); other cases there by body
  ids only. R13 has no T134.
- **Decisions (owner may change, HANDOFF):** (1) only new T134s; (2) fillet plate welds of size a (6), not CJP; (3) stiffener gap 2 as
  R12's 186; (4) deck fill width blank = the plate width (the video typed 6 1/2"); (5) on a column web only the far side stiffeners;
  (6) profiles not legible: IPE400 into HEB300, imperial values converted (3/4" -> M20); (7) one video + the help page.
- **Not built (recorded):** doubler plate, loose fills, chamfers, bolt staggering, slotted holes, the Analysis tab.
- **Status:** app = web green; full suite passed (only the parked baseline items fail: ruleB_cases t20g_r13_gable_vl_lead, ruleB_r13_app 4
  off-baseline lines; R13 839 / 3701 + 6 NEAR, 64,014.62 kg unchanged; no regenerated golden changed). Emulator CI 47178017954 on 085346b green,
  rule B 0 on the emulator's t134_v1.ss, parity PNG t134_v1.png (flange plates 12.7 x 180 x 254, shear tab 10, shim 11.1 x 165.1, stiffeners
  6.4 (4), M20 3 + 6 + 6). **T134 ✓** (2026-12-03), delivered through PR #37.

## T106 · Apex haunch (106): two videos, no help page read (main session, 2026-12-03; Group 3, Haunch and moment)
- **Videos:** `DowBas-ihFs` (Mohamed Magdi, "Apex haunch (106) in Tekla Structures", Tekla 2026, mm): Parts End Plate 20, Haunch Profile
  IPE300; Bolts M20, 70 from the plate top, "5 | 100" = 5 rows at 100, two across. `73cfMsdikeY` (Mohamed Hamada, 10:05, mm): Picture
  haunch length 2000 / 2000; Parts End Plate 20 x 250; Bolts M16 50 from the plate top, "4 | 220" = 4 rows at 220, "2 | 150" = 2 across
  at 150. Bright Data 720p frames, 5 + 5 (a first run of video 2 timed out, 0 MB). VIDEO_1.txt, VIDEO_2.txt. No Gemini.
- **Built** (`web/v70/t106.js`, app `FamT106.kt` via FamHA): v69 built T106 through the classic apex with fixed defaults (kept for T106s
  saved before v70). v70 maps 106's dialog onto C03's R12-verified Tekla apex (`ClassicV34 apex`): end plates from `top` above the rafter
  (default 90: the first row 20 above the rafter as R12) to `bot` (20) under the haunch, plate height automatic unless typed; the haunch
  `len` horizontal x `depth` (900 / 250, v69's apex) plumb (rule "tekla") or square to the rafter (rule v69); haunch web / flange as
  plates (8 / 10) or cut from a haunch profile; bolt rows from the plate top: `du` then `nr` rows at the `sp` list (or `rowsAt` as R12),
  gauge; end plate stiffeners above the rafters (Parameters, Created). New components get `t106: 1`; explicit ph / rowsAt keep R12's apex.
- **Cases:** t106_std_ipe360_10pct, t106_odd_hea300_plates, t106_sloped_ipe400_15deg, t106_v1, t106_v2; dialog only, not in the videos:
  t106_help_haunch_square, t106_help_stiffeners, t106_help_rows_list. Rule B 0 on all, app = web (S7T144Test).
- **Goldens changed:** `comp/s9_mf_ha.json` t106_standard / odd_profile / skewed / flat (T106's own cases); `app/s10_conns.json`
  ha_T106_stgen (own). Nothing else; R12's apex catalog case and R13 (C03 apexes) unchanged.
- **Decisions (owner may change, HANDOFF):** (1) only new T106s; (2) top 90; (3) haunch default 900 / 250 although R12 and video 2 use
  2000; (4) "5 | 100" = count | spacing; (5) blank haunch parts = plates 8 / 10; (6) profiles not legible: IPE450 (v1), IPE500 (v2).
- **Not built (recorded):** slotted holes (round holes are cut), the Holes and Analysis tabs.
- **Status:** app = web green; full suite passed (only the parked baseline items fail: ruleB_cases t20g_r13_gable_vl_lead, ruleB_r13_app 4
  off-baseline lines; R13 839 / 3701 + 6 NEAR, 64,014.62 kg unchanged; golden files changed 0). Emulator CI 47169751618 on b8dbf12 green (attempt 2; attempt 1 hit the corrupt system image), rule B 0 on
  the emulator's t106_v1.ss, parity PNG t106_v1.png (apex haunch flange 10.7 x 150 x 889.3, web 7.1 x 250 x 881.1, end plates 20 x 200 x 818,
  5 x 2 M20 from 70 under the plate top). **T106 ✓** (2026-12-03), delivered through PR #36.

## T102 · Eaves haunch (102): two videos, no help page read (main session, 2026-12-03; Group 3, Haunch and moment)
- **Videos:** `wBX6BCwW9bo` (Mohamed Magdi, "04I Eaves Haunch 102 in Tekla Structures", 12:27, Tekla 2026, mm): Picture end plate 100
  above / 100 under; Parts End plate 20, Comp stiffener 15, Morris 0, Rib 0, Cap plate 10; Vertic/rafter M16, 3 rows x 2; the column runs on
  above the rafter. `yIbbC1_Eiuc` (Mohamed Hamada, "CH2_4 Column Connections With Rafter (Eaves Haunch 102)", 8:22, mm): 50 under the
  haunch, Comp stiffener 15, Cap plate 10 on the column ending at the eaves, Vertic/rafter M16 75 from the plate top, "5 | 175" = 5 rows at
  175 (the count / spacing boxes). 5 + 5 Bright Data 720p frames (a first run saved none, 9.0 MB). VIDEO_1.txt, VIDEO_2.txt. No Gemini.
- **Built** (`web/v70/t102.js` on T40's generator `web/v70/t40.js`, app `FamT40.kt` via `FamT40.applies102` in FamHA): v69 built T102 as the
  v34 eaves knee with CONN.knee's fixed defaults (as 40 before v70; that stays for T102s saved before v70). Eaves haunch (102) is the same
  joint as Haunch (40), so it runs on T40's v70 generator with T102's dialog (Picture, Parts, Parameters, General, Vertic/rafter,
  Vertic/haunch, Design) and defaults: end plate 20 on the column flange 100 above the rafter and 100 under the haunch, the haunch from a
  haunch profile, or (new in t40.js, T40's defaults unchanged) from vertical / horizontal haunch plates, or else the rafter profile (L span /
  20, H the rafter depth), cap plate 10 where the column ends, compression stiffener 15 in the column at the haunch flange, top stiffener
  0, bolt groups on the rafter (3 rows at 90) and on the haunch (2 rows at 90), gauge 100, M16. New components get `t102: 1`.
- **Cases:** t102_std_hea300_ipe360, t102_odd_heb300_ipe450_plates, t102_sloped_hea300_ipe360_15deg, t102_v1, t102_v2; dialog only, not in
  the videos: t102_help_top_stiffener, t102_help_haunch_profile, t102_help_bolt_groups. Rule B 0 on all gated cases + both video cases
  (green; video 1 shows Tekla's own "Stiffener must lie within flanges of Beam" for its Morris / rib stiffeners at 0). App = web (S7T144Test).
- **Goldens changed:** `comp/s9_mf_ha.json`: t102_odd_profile (T102's own case, now Tekla's 102); t102_skewed, t40_reversed_rafter,
  t40_weld_tab and t106_* only by body ids. `app/s10_conns.json`: ha_T102_* (own). T40's own cases unchanged (hvt / hht are not in T40's
  def). R12 / R13 have no T102.
- **Not built (recorded):** Morris and rib stiffeners, slotted holes (round holes are cut), the Analysis tab.
- **Status:** full suite passed (only the parked baseline items fail: ruleB_cases t20g_r13_gable_vl_lead, ruleB_r13_app 4 off-baseline
  lines; R13 839 / 3701 + 6 NEAR, 64,014.62 kg unchanged). The suite's rule check found t102_v2's rafter rows (5 at 175) 27 from the
  haunch rows (a rafter-deep haunch): the case's haunch depth, not legible in the video, is now 500 (rows 73.5 apart, rule B 0, green).
  Emulator CI 47166056872 on e8f02a9 green (T102V1_recording.mp4, 165 s), rule B 0 on the emulator's t102_v1.ss, parity PNG
  `docs/steel/parity/t102_v1.png`. **T102 ✓** (2026-12-03), delivered through PR #35.

## T41 · Cranked beam (41): two videos, no help page read (main session, 2026-12-03; Group 3, Haunch and moment)
- **Videos:** `jD-f8uQjg5c` (Mohamed Magdi, "03I Cranked Beam 41 in Tekla Structures", 16:29, Tekla 2026, mm): Parts Plate 20, Sec
  plate 20, Vert / Horiz haunch pl 10; Parameters haunch 500 x 250 on the rafter and on the column; Bolts M16, Middle / Middle, 4 x 2.
  `peuBZNhdPec` (Gani sk, "How to Create Cranked Beam", 10:04, inch): Plate / Sec plate 1/2" x 2'-0" x 8", haunch plates and Column /
  Beam stiffener 1/4", Bolts 3/4" 4 rows at 4" x 2 at 3", Middle / Middle, a column stiffener at the knee's inner corner. 5 + 5 Bright Data
  720p frames. VIDEO_1.txt, VIDEO_2.txt. No Gemini.
- **Built** (`web/v70/t41.js`, app `FamT41.kt`, dispatched from FamWF): v69 built T41 as the WF mitre (both members cut on the bisector, a
  mitre plate only with tp > 0, no bolts; that stays for T41s saved before v70). T41 now, on two I members whose webs lie in the knee's
  plane: both members cut on the bisector plane with an end plate on each (Plate t on the main part, Sec plate t on the secondary; width
  blank = the wider flange + 20; length blank = outer corner to inner corner / haunch tip + 10 each side, or Parts b centred on the knee),
  bolted through both (rows blank: 4 spread evenly between the flanges' inner faces less 40; a spacing list centres the group; Middle
  across at the gauge, limited to the narrower flange less 50); plated haunches 1 (secondary) and 2 (main part): a web triangle (length
  along the member's inner face, depth along the knee plate) and a flange plate inside its hypotenuse (or the haunch profile's tw / tf /
  b); a column / beam stiffener pair square to the member at the haunch tip, or at the knee's inner corner where that side has no haunch
  (video 2), sniped clear of the root radius. New components get `t41: 1`.
- **Cases:** t41_std_hea300_ipe360, t41_odd_heb400_ipe450_haunch, t41_sloped_ipe400_crank, t41_v1, t41_v2; dialog only, not in the videos:
  t41_help_stiffeners (stiffeners at the haunch tips), t41_help_haunch_prof, t41_help_bolt_rows (spacing list, gauge, plate width,
  extensions). Rule B 0 on all 6 gated cases + both video cases (green). App = web (S7T144Test, 8 cases; a broken default fails it).
- **Goldens changed:** `comp/s9_wf_op_tu.json`: the v69 T41 cases (t41_standard / odd_profile / skewed / plate), now Tekla's 41; the later
  cases in the file only by body ids (and the assembly ids that follow them). R12 / R13 have no T41.
- **Not built (recorded):** the Picture's -50 corner boxes (blank = 10 beyond the corners), Haunch prof 2 (the first profile is used for
  both), slotted holes (round holes are cut), haunch types other than Default, the Chamfers / Holes / Analysis tabs, members whose webs are
  not in the knee's plane (fall back to v69's mitre).
- **Status:** full suite passed (only the parked baseline items fail: ruleB_cases t20g_r13_gable_vl_lead, ruleB_r13_app 4 off-baseline
  lines; R13 839 / 3701 + 6 NEAR, 64,014.62 kg unchanged; golden files changed 0); emulator CI 47157703857 green (T41V1RecordingTest:
  the Cranked beam (41) dialog, Parts / Parameters / Bolts, 1 END PLATE + 1 SEC END PLATE + 2 HAUNCH WEB, parity Column / Beam stiffener
  10 -> 2 + 2 stiffeners; rule B on the emulator's model 0); parity PNG `docs/steel/parity/t41_v1.png`. **T41 ✓.**

## T40 · Haunch (40): two videos, no help page read (main session, 2026-12-03; Group 3, Haunch and moment)
- **Videos:** `NIm2RdvRTJ0` (Mohamed Magdi, "07I Haunch 40 in Tekla Structures", 30:10, Tekla 2026, mm): IPE600 frame, haunch IPE200,
  the column running on above the joint; Parameters End plate 20, Add. / Compr. stiffeners 10, Cap plate 0, Diagonal 0, Beam stiffener 10,
  chamfers 5 / 5; Picture end plate 50 above / 50 under; Haunch L2 1500, H2 200; Bolts M20, upper group Top, lower group Below. 15 Bright
  Data 720p frames in three runs. `-c3tamBHRT4` (Civilianoo, 32:05): the column ending at the eaves under a cap plate; Parameters End
  plate 20, Add. / Compr. stiffeners 10; Bolts M20 8.8XOX; the weld pictures (stiffeners, diagonal stiffener). 4 frames. VIDEO_1.txt,
  VIDEO_2.txt. No Gemini (the free daily quota was spent).
- **Built** (`web/v70/t40.js`, app `FamT40.kt`, dispatched from FamHA): v69 built T40 as the v34 eaves knee with CONN.knee's fixed
  defaults whatever the dialog said (that stays for 51, 102 and T40s saved before v70). T40 now, on a vertical I column whose flange faces
  the rafter: the end plate on the column flange (t, width blank = rafter b + 20, Picture top / bottom extensions blank 10 / 15); the haunch
  cut from the Haunch prof (blank: the rafter's): its flange on the haunch's lower edge, its web above it, H2 plumb under the rafter at the
  end plate, L2 horizontal from the end plate (blank: span / 20 as v69); column stiffeners at the rafter top flange (Add.) and at the haunch
  flange (Compr.), blank 12 as v69, the web-side corners chamfered b x c (at least the column's root radius); the diagonal stiffener in the
  column web panel; the beam stiffener pair square to the rafter at the haunch tip (sniped clear of the rafter's root radius); bolt groups:
  the upper rows down from the plate top, the lower rows up from the plate bottom, Middle at the gauge (limited to the flange less 50); the
  column cut under a cap plate (blank 15) only where it ends at the joint, kept whole where it runs on (video 1). New components get `t40: 1`.
- **Cases:** t40_std_hea300_ipe360, t40_odd_heb300_ipe450_middle, t40_sloped_hea300_ipe360_15deg, t40_v1, t40_v2; dialog only, not in the
  videos: t40_help_diagonal, t40_help_no_cap, t40_help_bolt_groups, t40_help_plate_width. Rule B 0 on all 7 gated cases + both video cases
  (green, no warning). App = web (S7T144Test, 9 cases).
- **Goldens changed:** the v69 T40 cases `comp/s9_mf_ha.json` (t40_standard / odd_profile / skewed / reversed_rafter / weld_tab) and
  `comp/s10_conns.json` (ha_T40_*) where their members fit the new gate: T40's own cases, now Tekla's 40 (the T51 / T102 / T106 ones are
  unchanged). R12 / R13 have no T40.
- **Not built (recorded):** Rafter bolt stiffener, Top plate, Morris stiffener, the closure plate, the Extra plates / Chamfers / Open beam
  / Analysis tabs, haunch types other than Default, slotted holes (round holes are cut), a rafter skewed in plan (falls back to v69's knee).
- **Status:** ✓ (2026-12-03). Full suite: only the parked baseline items fail (ruleB_cases t20g_r13_gable_vl_lead, ruleB_r13_app 4
  off-baseline lines; R13 839 / 3701 + 6 NEAR, 64,014.62 kg unchanged); emulator CI run 47148372084 green (T40V1RecordingTest); parity
  PNG `docs/steel/parity/t40_v1.png` (video 1 16:30 beside the app: the haunch under the rafter, the column running on, rule B 0 on the
  emulator's model). Merge check: R13 base plates and the T1042 / T1014 / T71 cases unchanged.

## T60 · Seat type 5 (60): one video, no help page (main session, 2026-12-03; Group 2, Seated connections)
- **Video:** `ydbu5ZglvpE` (Gani sk, "Seat Type 5 (60)", 5:33, inch): W16X40 main beam, a W16X40 secondary moved up over its top flange;
  Parts seat profile L 5 x 3 15/16 x 3/16; Bolts 7/8" A325N, slotted / parallel, 1 along at 2", 2 across at 4 1/2" with 2" edges. 15 Bright
  Data 720p frames in three runs (no Gemini: the free daily quota was spent). VIDEO_1.txt.
- **Help page:** none (conn_60_help / detail_60_help are 404). The options the video's dialog shows at 0 / blank are built from the dialog's
  own labels and get "dialog only, not in the video" cases.
- **Built** (`web/v70/t60.js`, app `FamT60.kt`, dispatched from FamSE): v69 built a seat angle L100*100*12 on a column face with two bolts in
  each leg (that stays for seats on a column face: the s9 t60_* goldens are unchanged). T60 now, on a horizontal main beam with the
  secondary's end over its top flange and its top above it: the seat angle (Parts t / b / h, blank 10 / 100 / 100) with its horizontal leg on
  the main's top flange and its vertical leg hanging down past the flange tip; the secondary ends at the seat toe (+ Picture top gap), its
  lower part (bottom flange and the web under the seat top) cut back past the vertical leg (or to the Picture bottom cut length from the main
  web); the bolt grid (along the secondary from the heel, across centred on the secondary web, edges and spacings as Tekla's Bolts picture)
  down through the seat and the main's top flange; the seat welded to the secondary web (and to the main part when there are no bolts); the
  Picture seat Z offset, the Bolts tab's seat Z offset if no bolts, edge tolerance for deleting bolts and bolts eliminated by number; seat
  length if no bolts. Weld size min(a, 0.7 x the seat thickness rounded down) (rule check). New components get `t60: 1`.
- **Cases:** t60_std_ipe400_ipe360, t60_odd_hea300_ipe300_m16, t60_skew_ipe400_ipe360_30deg, t60_v1; dialog only, not in the video:
  t60_help_gap, t60_help_cut_length, t60_help_no_bolts, t60_help_eliminate, t60_help_edge_tolerance, t60_help_offset. Rule B 0 on all 9
  gated cases + the video case (green, no warning, as at 4:40). App = web (S7T144Test). `comp/s9_st_se_jo.json` unchanged.
- **Not built (recorded):** the Parameters tab (never opened in the video), slotted holes (round holes are cut), Pos_No / material fields.
- **Status:** ✓ (PR #32): full suite on 215eaf0 (only the parked items: ruleB_cases t20g_r13_gable_vl_lead, R13_app 4 off-baseline lines; R13 unchanged 839 / 3701 + 6 NEAR, 64,014.62 kg; goldens changed vs main: only the t60 cases and video_status t60_v1; s9 t60_* (v69 seats on a column face) unchanged), CI 47134441466 on 215eaf0 (T60V1 to the end, model saved, rule B 0; seat L127*100*4.8, 2 M22 at 114.3 across), docs/steel/parity/t60_v1.png; app = web on 10 cases.

## T39 · Seating (39): one video + the help page (main session, 2026-12-03; Group 2, Seated connections)
- **Video:** `9GSUvvBIFp0` (Tritio Darma, "Tekla Structures 2021 - Component Seating (39)", 9:02, mm): UC254*254*73 column, top 5000, a
  continuous beam over it; Parts Stiffeners 10; Bolts 3 x 2 Middle / Middle; the rest standard. 10 Bright Data 720p frames (no Gemini: the
  free daily quota was spent). The other three videos found: yovlByRMbw0 / ljrfdSmWSco (Gani sk) give Bright Data no player; 2ak74y2OU90
  (Telugu) not read. VIDEO_1.txt.
- **Help page:** conn_39_help (notes in docs/steel/help/seating_30_37_39.md): picks column, beam 1, beam 2; the end plate welded to the column
  head and bolted to the beams' lower flanges; stiffeners and washer plates only with a thickness; distance between the beams; plate edges
  from the column edges; stiffener gap / position; beam end cut Square / Bevel; chamfers; rounding.
- **Built** (`web/v70/t39.js`, app `FamT39.kt`): v69 built the CP cap plate (column + 25 each side, or the Lp / Wp / xsAt plate of R12 /
  R13's MBC2001). T39 now: the end plate on the column head (t blank = d / 2, edges from the column edges), the column cut under it; the bolt
  grid (horizontal group along the beam, vertical across; n*s spacings; Left / Middle / Right, Top / Middle / Below) through the plate and
  the beam flange; with two beams one group under each beam and both ends cut square g2 apart; stiffeners each side of the beam web in both
  column flange planes (gap, offset, chamfer None / Line / Convex / Concave); washer plates; rounding. New keys `te` / `st` (v69's tp 20 /
  ts 10 stay for the Lp path; v69's stiff 1 + ts still gives stiffeners). New components get `t39: 1`; a given Lp, the crossing kind and
  T39s saved before v70 keep v69's plate (R12 / R13 untouched).
- **Cases:** t39_std_hea300_ipe400, t39_odd_heb240_ipe360_m16, t39_skew_hea300_ipe400_30deg, t39_v1; help page only, not in the video:
  t39_help_two_beams, t39_help_two_beams_gap, t39_help_washers, t39_help_plate_edges, t39_help_rounding, t39_help_stiff_gap_offset,
  t39_help_chamfer_convex, t39_help_chamfer_concave, t39_help_chamfer_none, t39_help_bolt_refs. Rule B 0 on all 13 gated cases + the video
  case (green, no warning). App = web (S7T144Test); `comp/s8_cp_cl_sr_tg.json`: only t39_standard / t39_odd_profile / t39_skewed / t39_stiff
  change (the t39_lp* and t39_cross cases and every other case: body ids only).
- **Not built (recorded):** the Holes tab, staggering, the Bevel end cut, the stiffener angle (square to a sloped beam's flange), the gap
  limit, the end plate orientation, slotted holes (0 = round), Pos_No / material fields.
- **Status:** ✓ (PR #31): full suite on 761fa8e (only the parked items: ruleB_cases t20g_r13_gable_vl_lead, R13_app 4 off-baseline lines; R13 unchanged 839 / 3701 + 6 NEAR, 64,014.62 kg; goldens changed vs main: only the t39 cases, s8_cp_cl_sr_tg (t39_standard / odd / skewed / stiff; t39_lp* and t39_cross ids only) and video_status t39_v1), CI 47128480067 on 761fa8e (T39V1 to the end, model saved, rule B 0; end plate 10 x 254 x 254.6, 4 stiffeners 10 x 85 x 380.4, 3 x 2 M20), docs/steel/parity/t39_v1.png; app = web on 13 cases.

## T37 · Seating cap (37): one video + the help page (main session, 2026-12-03; Group 2, Seated connections)
- **Video:** 1 `nvHJyAEayok` (Basecamp, "Seating cap (37)", 0:53, inch): W16X50 column, W10X30 beam on its head (the beam end flush with the
  column's outer face, the column web along the beam); Picture sec end plate -1/2" / -1'-1", the cap -4" past the column's inner edge;
  Parts sec stiffeners 3/8", sec end plate 1/2"; Bolts 5 at 3*3" 7" along the beam (Middle), the end plate rows from Below 3" at 3".
  Gemini pass 1 (values not in the frames) + 10 Bright Data 720p frames (two runs; pass 2 hit the free-tier daily limit). VIDEO_1.txt.
  The only video naming 37.
- **Help page:** conn_37_help (2025, read 2026-12-03; notes in docs/steel/help/seating_30_37_39.md): the prim end plate (cap) welded to the
  column head and bolted to the beam's lower flange, sec stiffeners, the sec end plate, optional washer plates, plate rounding, stiffener
  offset / angle / chamfers, Bolts and Holes tabs.
- **Built** (`web/v70/t37.js`, app `FamT37.kt`): v69 built a cap plate on the column top (the column + 25 each side) with 2 x 2 bolts and
  stiffeners at the flange lines. T37 now: the cap on the column head (Picture 1 / 3 from the column's outer / inner edge, width across
  the beam, t blank = d / 2), the column cut under it; the cap bolt group along the beam (count, spacings with Tekla's n*s shorthand,
  position, Left / Middle / Right) x the gauge across, through the beam's bottom flange (and washer plates); the sec end plate on the beam
  end at the column's outer face (Picture 2 above the beam top, 5 below its bottom; blank = under the last row + the edge distance), bolted
  to the column flange (rows from Below); sec stiffeners each side of the beam web over the column's inner flange (offset, chamfer None /
  Line / Convex / Concave, size). New components get `t37: 1`; a T37 saved before v70 keeps v69's cap. R13 has no T37.
- **Cases:** t37_std_hea300_ipe300, t37_odd_heb240_ipe360_m16, t37_skew_hea300_ipe300_30deg, t37_v1; help page only, not in the video:
  t37_help_washers, t37_help_no_end_plate, t37_help_plate_size, t37_help_rounding, t37_help_stiff_offset, t37_help_chamfer_concave,
  t37_help_chamfer_none, t37_help_bolt_refs. Rule B 0 on all 11 gated cases (t37_v1 is video-faithful: rule B 0 for information; one
  expected warning, the video's 1" edge under the lowest end-plate row < the checker's 1.5 d). App = web (S7T144Test);
  `comp/s8_cp_cl_sr_tg.json`: only t37_standard / t37_odd_profile / t37_skewed change (every other case: body ids only).
- **Not built (recorded):** the Holes tab, bolt staggering, the stiffener angle (square to the beam flange on a sloped beam), the gap limit
  for fitting the beam end, slotted holes (the video: 0" = round), Pos_No / material fields (as the other components).
- **Status:** ✓ (PR #30): full suite on 2adfaa0 (only the parked items: ruleB_cases t20g_r13_gable_vl_lead, R13_app 4 off-baseline lines; R13 unchanged 839 / 3701 + 6 NEAR, 64,014.62 kg; golden files changed: 0), CI 47120045707 on 2adfaa0 (T37V1 to the end, model saved, rule B 0; cap 10 x 180 x 514.6, end plate 12.7 x 148 x 608.9, 5 x 2 + 4 x 2 M20), docs/steel/parity/t37_v1.png; app = web on 12 cases.

## T30 · Seating (30): one video + the help page (main session, 2026-12-03; Group 2, Seated connections)
- **Video:** 1 `5UnVVz5owo0` (Basecamp, "Tekla Beam Hangs on Beam - Seating Connection (30)", 1:00, mm): W250X49 main beam, S310X60.7 on it
  at 90 deg, no gap; sec stiffeners 10 (tolerance 1.5, chamfers 32), no prim stiffeners, 2 bolts at 70 along the main part x 2 at 130 along
  the secondary (3/4" A325N). Gemini pass 1 (wrong: "angle seat") + pass 2 + 10 Bright Data 720p frames. VIDEO_1.txt. The only video naming 30.
- **Help page:** conn_30_help (2025, read 2026-12-03; notes in docs/steel/help/seating_30_37_39.md): plate in a gap up to 50 (thickness =
  the gap), over 50 a vertical plate with internal stiffeners, prim / sec / int stiffeners, plate type Square / Round / Beam profile,
  chamfer types, stiffener tolerances, the bolt groups' references.
- **Built** (`web/v70/t30.js`, app `FamT30.kt`): v69 built the crossing kind (a seating plate both flanges + 10 when there is a gap, 4 bolts
  at 0.55 x the half flanges). T30 now: the Bolts tab grid through both flanges (horizontal group along the main part, vertical along the
  secondary, counts / spacings / position / Left-Middle-Right, Top-Middle-Below; a parallelogram on a skew), sec stiffeners in the secondary
  and prim stiffeners in the main part at the crossing (each side of the web, between the flanges less the tolerance, out to the flange tip,
  chamfered at the web corners: None / Line / Convex / Concave), the connection plate in a gap up to 50 (square or round), over 50 the
  connection plate on the lower beam + a vertical plate under the upper beam + internal stiffeners. New components get `t30: 1`; a T30 saved
  before v70 and the WF crossing kind (a T30 built with q `{cross: 1}`) keep v69's plate. R13 has no T30.
- **Cases:** t30_std_hea300_ipe300, t30_odd_heb240_hea200_m16, t30_skew_ipe400_ipe270_60deg, t30_v1; help page only, not in the video:
  t30_help_gap_plate, t30_help_gap_round, t30_help_gap_over50, t30_help_prim_stiff_d1, t30_help_chamfer_convex, t30_help_chamfer_concave,
  t30_help_chamfer_none, t30_help_bolt_refs. Rule B 0 on all 12; app = web (S7T144Test: volumes, boxes, bolt points, welds); `comp/s8_cp_cl_sr_tg.json`:
  only t30_standard / t30_odd_profile / t30_skewed change (every other case: body ids only).
- **Not built (recorded):** the 'Beam profile' connection plate, the secondary beam end cut / fitting (crossing beams run on), slotted holes
  (the video: 0 / 0 = round), Pos_No / material fields (as the other components).
- **Status:** ✓ (PR #29): full suite on b53f336 (only the parked items: ruleB_cases t20g_r13_gable_vl_lead, R13_app 4 off-baseline lines; R13 unchanged 839 / 3701 + 6 NEAR, 64,014.62 kg; golden files changed: only video_status t30_v1), CI 47114402682 on b53f336 (T30V1 to the end, model saved, rule B 0), docs/steel/parity/t30_v1.png; app = web on 12 cases.
## T1068 · Tapered column base plate (1068): the two-video test (main session, 2026-12-03; Group 2, Base plates)
- **Videos:** 1 `5snS7pxrrEM` (Tekla Learning House, mm: built-up tapered column, plate 40 x 325, M36 rods 3 along at 140 (edges 130) x 2
  across at 150, grout 40 with slope, web stiffeners 8 / 140 / 140 apart), 2 `4FP8oDzLAKw` (DW, PEB, mm: plate 16 x 185, M20 2 x 2 at
  100 / 100, edges 120 / 42.5, plate 10 past the column flanges, no stiffeners). Notes: `tests/steel/videos/T1068/VIDEO_1.txt`, `VIDEO_2.txt`.
- **Help page:** `detail_1068_help` is not on help.trimble.com (404; 9 URLs tried, 2023-2025). The options beyond the videos come from the
  dialog seen in the two videos (Picture 3-8, Parts rows, Bolts tab); no "help page only" cases for T1068.
- **Built** (`web/v70/t1068.js`, app `FamBP.gen68` / `tap68` / `stiff68`): v69 sized the plate from the tapered profile's larger end depth
  and centred it on the member line. T1068 now replaces the tapered column by its bottom section (a welded I 'BI' of the bottom depth,
  centred on that section, the column's own frame) and runs the v70 1042 / 1004 path: Tekla's Bolts tab grid (the plate = the grid + 2 x
  edge, at least the column + 10 each side: Picture 3 / 6), Parts end plate b (`pb`), anchor rods as parts (straight by default), grout with
  slope, web stiffeners (`wst wsb wsh wsd`: a pair `wsd` apart along the column depth, both sides of the web). New components get
  `t1068: 1`; a T1068 saved before v70 keeps v69's plate. Only T1068 changes: R13 has no T1068.
- **Cases:** t1068_std_phi400_defaults, t1068_odd_mid_unequal_3x2_stiff (unequal flanges, both flanges sloped), t1068_turned_phi500_25deg
  (turned in plan, the other flange sloped, hooks), t1068_v1, t1068_v2; rule B 0 each; app = web; `comp/s8_bp.json`: only the 4 T1068 cases change.
- **Not built (recorded):** flange stiffeners (t 0 in video 2, none seen in video 1's 3D), flange cut (7), end plate offset (8), web
  stiffener edge distance (4), slotted holes with sizes (both videos: slot 0 = round), bolt standards (8.8FIRE / 8.8S2SC).
- **Status:** ✓ on 4437b30 (video cases t1068_v1 / t1068_v2: goldens, rule B 0, app = web, CI emulator 47109423531 green, T1068V1 / T1068V2 ran to the end, t1068_v1.ss / t1068_v2.ss saved, t1068_v1.png / t1068_v2.png beside the Bright Data frames 7:30 and 8:10; measured on the emulator model: v1 base plate 40 x 325 x 540 = 3 @ 140 + 2 x 130, 6 rods M36 x 1331, web stiffeners 8 x 140 x 146); full suite on 4437b30 + the docs: R13 839 MATCHED, 3701 + 6 NEAR, 64,014.62 kg (unchanged), rule B on R13_app 4 findings off the baseline (the known ones), rule B cases: only the parked t20g_r13_gable_vl_lead (the run also picked up the T30 work in progress, started while it ran: its t30 lines are not T1068's)
## T1047 · U.S. Base plate (1047): the two-video test (main session, 2026-12-03; Group 2, Base plates)
- **Videos:** 1 `hFtiwdb3eVs` (Detailio, inch: W10X39, plate 1" x 16" x 16", 2 x 2 ROD3/4 at 12", heavy hex nut + USS washer, levelling
  nut and washer, grout 1 1/2" with slope), 2 `evPQnGWCmUc` (Engr Maidul, mm: plate 20 x 500 x 350, 4 x 2 rods D25 at 120 / 220, hooks
  across the column, stiffeners 3 6 7 8 5 x 100 x 100). Bright Data 720p frames + Gemini pass 1. VIDEO_1.txt, VIDEO_2.txt.
- **Built** (`web/v70/t1047.js`, app `FamBP.bp70` / `stiff47`): T1047 on the v70 1042 / 1004 path (anchor rods as parts, the Bolts tab
  grid, grout), new for 1047: the levelling nut and washer under the plate (`alev`; the grout is cast round them) and the Stiffeners tab
  positions 3 / 6 (web line outside the flanges) and 7 / 8 (between the flanges each side of the web). New components get Tekla's defaults
  (`t1047: 1`); a T1047 saved before v70 keeps v69's anchor bolts. The 1042 / 1004 path is unchanged when `alev` is not set: R13 and the
  C01 / C16, T1042, T1014 and T71 goldens are byte-identical (only body ids shift in `comp/s8_bp.json`).
- **Cases** (`tools/golden/cases/t1047.js`): HEA200 defaults, HEB240 3 x 2 without levelling nuts, IPE400 turned 30 deg 3 x 3 less rod 5,
  HEB300 stiffeners 3 6 7 8, t1047_v1, t1047_v2; rule B 0 each. `comp/s8_bp.json` t1047_standard / odd / sloped now get the rods (app = web).
- **Help page only, not in the videos** (owner rule 2026-12-03 "build the missing options"; detail_1047_help; `opt47` / `stf47` in
  `web/v70/t1047.js`, app `FamBP.opt47` / `stiff47`; every key blank = nothing changes). One golden case each, rule B 0, app = web; the ✓
  stays on the two video cases:
  stiffeners 1 2 4 5 at the flange tips (row `st1 / sb1 / sh1`, defaults t = flange, b = to the plate edge, h = 1.75 b) `t1047_help_stiff1245`;
  top chamfers / weld gap clips `c1w c1h c1k`, `c3w c3h c3k` and offsets `so1..so8` `t1047_help_stiff_chamfer_offset`; shear key
  (`kprof kL kdz kdx kdy krot`, the grout cut round it) `t1047_help_shear_key`; levelling plate (`lpt lpb lph lpd`, at the grout bottom)
  `t1047_help_leveling_plate`; shim plates (`shn sht shb shh`, blank = the base plate) with rod holes `t1047_help_shims_holes` and finger
  slots (`shs fingerh / fingerv`) `t1047_help_shims_finger`; slotted holes (`hty slot`, `slx sly hrot`) `t1047_help_slotted_holes`;
  oversized holes (`hty over`, `hov`) `t1047_help_oversized_holes`; corner chamfers `cc1..cc4` ('w' or 'w*h') and the grout hole
  (`ghd ghx ghy`) `t1047_help_chamfers_grout_hole`. Checked 2026-12-03 (PR #27): CI 47097690237 on 90314c0, full suite baseline only,
  R13 unchanged (839 / 3701 + 6 NEAR, 64,014.62 kg), 0 golden files changed by the suite, `comp/s8_bp.json` unchanged.
- **Still not built (recorded, help page unclear without a picture):** mounting grooves, two separate finger plates, tapped / no-hole types,
  bolt group rotation, plate offsets, eliminate external bolts, extra plates 1 / 2, the levelling nut moved under the shims.
- **Status: ✓ (2026-12-03 10:45)** CI 47080977463 on 48ce53f (T1047V1 / T1047V2 to the end, models saved, rule B 0 on both),
  docs/steel/parity/t1047_v1.png, t1047_v2.png; app = web (6 cases); full suite: baseline only; R13 and the 1042 / 1004 / 1014 / 71 goldens
  byte-identical (owner check before the merge).
## T1014 · Stiffened base plate (1014) (main session, 2026-12-03; Group 2, Base plates)
- **Videos:** 1 `qaf63qsjFuU` (HEB450, mm: plate 20, web plates 10, flange plates 4 pcs 10, M24 3 x 3 at 300 / 225 with bolt 5 deleted,
  both stiffener rows 300 high), 2 `GTEllBic1K8` (Gani sk, inch: W12X53, 1" bolts 4 x 2 at 7", edges 2", plate 1/2", web stiffeners 6" x 4"
  chamfer 2", chair plates 11" x 6"). Bright Data 720p frames (25 for both) + Gemini pass 1 (video 1's read was generic: frames only).
  VIDEO_1.txt, VIDEO_2.txt.
- **v69:** T1014 = the BP family's base plate with v69's 'stiff' choice (flange / web / box: plates with a 25 mm end, no chamfer) and the
  anchor layout by count. v70 (`web/v70/t1014.js`, app `FamBP.bp1014`), only when the new Stiffeners tab type `s14` is set (web / chair /
  tips; blank keeps v69, so saved 1014s, s8_bp goldens and R13 are unchanged): Bolts 1014 tab = a grid lengthwise `bnx` at `bpx` x widthwise
  `bny` at `bpy` (spacing lists), the plate = the grid + 2 x edge (`bex` / `bey`); bolts to delete through the shared Bolts option `bdel`.
  `web`: web stiffeners on the web line out from each flange (`wsh`, `wsw` blank = to the plate end, top outer corner chamfered `wc1` x `wc2`);
  `chair`: + plates parallel to the flanges at the stiffeners' outer end (`fsb` blank = plate width, `fsh`, both top corners chamfered `fsc`);
  `tips`: Tekla's flange plates 4 pcs at the flange tips out to the plate end, and the web plates close the H between the flange tips.
- **Cases** (`tools/golden/cases/t1014.js`): HEA300 web, HEB160 chair, IPE400 turned 30 deg chair (uneven spacings), HEA200 web with the v69
  anchor layout, HEB300 tips 3 x 3 less bolt 5, t1014_v1, t1014_v2; rule B 0 each.
- **Not built (recorded):** the horizontal plates (blank sizes in the video), leveling / fitting plates, additional beam, L profiles,
  extra plates; the anchor rods (hooked rod, nut, washer) stay 1042 / 1004's (C01 / C16) and are not added to 1014 (the bolts stay v69's anchor bolts).
- **Status: ✓ (2026-12-03 06:40)** CI 47048771907 on 1773b75 (T1014V1 / T1014V2 to the end, models saved, rule B 0 on both),
  docs/steel/parity/t1014_v1.png, t1014_v2.png; app = web (7 cases); full suite: baseline only; R13 unchanged.

## T71 · U.S. Base plate connection (71) (main session, 2026-12-03; Group 2, Base plates first)
- **Videos:** 1 `419IdVvVBvw` (W8X18 column on a W16X40 beam; plate 3/8" x 1'-1 3/4" x 7"), 2 `SbHbYS1mvSA` (Gani sk: W16X50 on W16X40;
  plate 1/2" x 1'-10" x 8", 2 x 4 bolts 5/8", beam stiffeners, stiffeners 3 / 6). Both in inch; Bright Data 720p frames + Gemini pass 1.
  VIDEO_1.txt, VIDEO_2.txt. The screening first listed only video 1 (the name match missed "U S" / "us"; see HANDOFF).
- **v69:** T71 = the BP family's column-foot base plate (one pick). Tekla's 71 is a column standing on a beam: main part the beam,
  secondary the column. v70 (`web/v70/t71.js`, app `FamT71`, only `t71 = 1` with two parts): the base plate on the beam's top flange under
  the column (Parts b along the beam, blank = column + 2 x `pext` 75; h across, blank = beam flange width), bolted through the flange
  (`cols` across at `gauge`, `rows` along at the spacing list `pitch`); beam web stiffeners on both sides of the web under the column
  flanges (Beam Stiff t / b / h, chamfer at least the root radius); column stiffeners 3 / 6 (Stiffeners: positions) on the column web line
  outside the flanges, chamfered at the flange-plate corner. The column is cut at the plate's top. Pick order: main part, secondary part.
- **Cases** (`tools/golden/cases/t71.js`): standard IPE400 / HEA200, odd HEA300 / HEB160 with stiffeners 3 6, column turned, beam skewed
  20 deg, t71_v1, t71_v2; rule B 0 each (the default 15 chamfer cut into IPE400's 21 root radius: chamfer = max(chamfer, r + 0.5)).
- **Not built (recorded):** stiffeners 1, 2, 4, 5, 7, 8 (no video shows them), Parameters / General / Design tabs (no values in the videos).
- **Status: ✓ (2026-12-03 04:45)** PR #23: CI 47034878330 on 2f1f819 (T71V1 / T71V2 to the end, models saved, rule B 0 on both),
  docs/steel/parity/t71_v1.png, t71_v2.png; app = web (6 cases); full suite: baseline only; R13 unchanged.

## T186 · Column with stiffeners (186): the two-video check (main session, 2026-11-30)
- **Video:** 1 `lYG_CPzBR40` (Keyack Technology Solutions, 20:04, inch: W12X53 column web, W18X35 beam; the saved Stiffeners_NS_only
  settings: Top FS / Bottom FS t 0, near side stiffeners 3/8", Top NS b 4"; then No stiffeners; bolts default, tolerance 1/16") + help
  `conn_186_help` (2025, pictures). Values read by Gemini 3 Flash preview (static) without frames; the thumbnail IS a frame of the
  dialog (Stiffeners tab) and the joint. VIDEO_1.txt. A second 186 video was not found (one video + help page).
- **R13 (C20) fix kept:** the generator is not rebuilt. One bug found by the video: a stiffener thickness 0 (Tekla: not created) made the
  186 throw (a zero-thickness plate). Now skipped (`colStiff70` 'v70 T186 video', app `Fam.kt`); every R13 golden and match unchanged.
- **Cases** (`tools/golden/cases/t186v.js`): t186_v1 (video-faithful, built-up equivalents, rule B 0).
- **Status: ✓ (2026-11-30 13:05)** PR #20: CI 46421596607 (T186V1 to the end, model saved), docs/steel/parity/t186_v1.png; app = web (0.0 mm); R13 unchanged.

## T147 · Welded to top flange (147) (main session, 2026-11-30)
- **Video:** 1 `KYdjYuRgjAs` (Tawatchai Pinpiti, 41:08, inch: W24X55 / W16X31, gap 1", tab 1/2", 7/8" bolts 4 at 3", edge 1 1/2", a
  notch against the root radius; values read by Gemini 3 Flash preview (static) without frames; the GuJKYGDLnMw thumbnail is a frame of
  the presenter's detail) + help `conn_147_help` (2025, pictures). VIDEO_1.txt.
- **v69:** the ST tab with `top` stopping r + 1 under the flange, no chamfer. Tekla's 147 ("a single shear tab welded to the main beam
  web and the TOP FLANGE, bolted to the secondary web"): the v70 FAM.ST chain (`v70 T147`, app `Fam.st`) takes the tab up to the main
  top flange's underside and chamfers its web / flange corner (`c147`, blank = root radius + 5); Picture gap default 20. Only `t147 = 1`
  on a main beam's web (top set). `web/v70/t147.js` (defaults, TKD.T147 = 146's + the chamfer).
- **Cases** (`tools/golden/cases/t147.js`): standard, deep, chamfer 30 on HEA400 (r 27; a chamfer under r overlaps, as in Tekla) (rule B
  0); t147_v1 (video-faithful, built-up equivalents, rule B 0).
- **Status: ✓ (2026-11-30 12:55)** PR #20: CI 46417730658 (T147V1 to the end, model saved), docs/steel/parity/t147_v1.png; app = web (0.0 mm); R13 unchanged.

## T187 · Column with stiffeners S (187) (main session, 2026-11-30)
- **Video:** 1 `Ve2g3MATVwE` (GEAR Channel, 7:00, mm; values read by Gemini 3 Flash preview without frames: gap 10, tab 10, notches
  20 x 20, four stiffeners 10 x 95 x 95, M20 tolerance 2, 3 at 80, 2 at 60, edges 40) + help `conn_187_help` (2025): "connects a column
  to a beam with a SHAPED shear tab, welded to the main part web and stiffeners" (186 = the square tab). VIDEO_1.txt.
- **Change:** T187 = Tekla's 186 (v70 C20: Stiffener creation, Top / Bottom NS / FS, strip, web clip) with v69's shaped tab: the C20
  FAM.ST wrapper and the app's `v186` path also take T187 (`scr` set; T187's default 'auto'); the shaped corner notch is the Plates key
  `sn` (v69's 15 when blank: T186 / R13 unchanged). `web/v70/t187.js` (defaults, TKD.T187 = 186's + the notch).
- **Cases** (`tools/golden/cases/t187.js`): standard, given stiffeners, notch 25 (rule B 0); t187_v1 (video-faithful; IPE330 stand-in:
  the inferred IPE300 is 1.4 mm short of the video's 3 rows, rule B 0).
- **Status: ✓ (2026-11-30 12:20)** PR #19: CI 46413791537 (T187V1 to the end, model saved), docs/steel/parity/t187_v1.png; app = web (0.0 mm); R13 unchanged.

## T184 · Full depth (184) (main session, 2026-11-30)
- **Video:** 1 `cOJ7ymAG2q0` (1:01, Tekla 2024: W150X18 girder, a C150X12 skewed in; the thumbnail is a frame of the 184 dialog, Plates tab
  t 10) + help `conn_184_help` (2025, pictures); values read by Gemini 3 Flash preview (static) without frames. VIDEO_1.txt.
- **v69:** the ST tab with `full` and an always-on stiffener. Tekla's 184 ("a full depth shear tab welded to the main beam web and
  flanges, bolted to the secondary web; a stiffener on the other side optional"): the T129 generator's 184 mode (`web/v70/t129.js`
  "T184", app `FamT129`): the secondary cut 1 from the main web (default 20) and coped into the main part (skew: parallel, as T35); the
  tab a rectangle between the main flanges, 2 / 3 the gaps to the top / bottom flange, web corners chamfered (root radius + 5); bottom
  flange strip 4; no stiffener unless given. Only `t184 = 1` on a main beam's web.
- **Cases** (`tools/golden/cases/t184.js`): standard, deep, stiffener + 2 columns, skew 30 (rule B 0); t184_v1 (video-faithful, the
  channel as an IPE160 stand-in, rule B 0).
- **Status: ✓ (2026-11-30 11:55)** PR #18: CI 46409939328 (T184V1 to the end, model saved), docs/steel/parity/t184_v1.png; app = web (0.0 mm).

## T129 · Beam with stiffener (129) (main session, 2026-11-30)
- **Videos:** 1 `KdLpbvZPCx8` (Gani sk, inch: W16X40 / W10X33, cut 1", tab 1/2" chamfers 1/2", 3/4" bolts Top 3", 3 at 2 1/2" one
  column (the thumbnail IS a frame of the finished joint), web stiffener 1/4"), 2 `5D3UFfJ1fLA` (Tritio Darma, mm: UB406 / UB254,
  gap 50, tab 10, stiffener 10, M12 Top 2 x 2 at 50); values read by Gemini 3.6 Flash / 3 Flash preview (static) WITHOUT frames;
  help `conn_129_help` (2025) with its Picture tab pictures (the shape). VIDEO_1 / VIDEO_2.txt.
- **v69 was wrong:** T129 was the generic ST tab (a short tab on the main part's face) with stiffener plates. Tekla's 129 is a FULL DEPTH
  shear tab welded to the main BEAM's web between its flanges, reaching out past the main flange edge under the secondary (the bolts
  there), its lower edge diagonal down to the main bottom flange at 3 from the flange edge; the secondary square at 1 beyond the main
  flange edge (not coped into the main part), its bottom flange stripped 4 beyond the tab; chamfers at the web corners (clear of the root
  radius); an optional beam stiffener on the web's other side.
- **New (`web/v70/t129.js`, app `FamT129.kt`; only `t129 = 1` on a main beam's web, else v69):** the shape above with Picture 1 gap,
  2 g2, 3 d3, 4 strip, Plates tab t + chamfer tc, Stiffeners stt, Bolts (146's, with Tekla's vertical position); Picture 1 is the new
  key `g1` (Tekla default 10; v69's `gap` 15 kept for the column cases that keep v69's tab); a skewed secondary: the tab clipped on the
  main web face, the secondary cut parallel to the web (as T35). Not built: haunch
  plates, the beam end / flange / web cut options (square only), the bottom variant (5 / 6).
- **Cases** (`tools/golden/cases/t129.js`): standard, deep secondary, stiffener + 2 columns, Top, skew 30 (rule B 0); t129_v1 /
  t129_v2 (video-faithful, rule B 0). S9 T129 goldens: only the beam-web skewed case changes (column cases keep v69).
- **Status: ✓ (2026-11-30 11:25)** PR #17: CI 46404778437 (T129V1 / T129V2 to the end, models saved), docs/steel/parity/t129_v1.png / t129_v2.png; app = web (0.0 mm).

## T143 · Two sided clip angle (143) (main session, 2026-11-30)
- **Video:** 1 `Mpgzpn4P0GE` (1:01, inch: W16X40 girder and beams, four L4X4X3/8; the thumbnail IS a frame of the 143 Bolts tab: 4 at
  3*3" both sides, edges 1 3/8", 3" from the top) + help `conn_143_help` (2025). The other candidate `v60v5c8beZs` (The How's of Tekla)
  models the joint by hand (not 143). VIDEO_1.txt.
- **Change (`web/v70/t141.js` "T143", app `FamT141`; only `t143 = 1`):** built by the T141 generator (profiles, position, orientation,
  bolt spacing across, primary edge distance, vertical position, angles flat on the face, gap-keeping cut) with Parts Profile 2 NS / 2 FS
  for the second secondary; dialog `TKD.T143` = T141's + Profile 2 NS / FS.
- **v69 was wrong:** the primary bolts are shared through the main part's web (one group from the first side) but the second side's angles
  had no holes for them (rule B BOLTS on v69's own T143 cases). Now those holes are cut.
- **Cases** (`tools/golden/cases/t143.js`): standard (v69 defaults + the holes), beam web L100*75*8, two profiles (2 NS), sloped 6 deg + gm
  (rule B 0); t143_v1 (video-faithful, rule B 0). S9 T143 goldens change (the holes; sloped / skewed: the face frame).
- **Status: ✓ (2026-11-30 09:30)** PR #16: CI 46387558060 (T143V1 to the end, model saved), docs/steel/parity/t143_v1.png; app = web (0.0 mm).

## T141 · Clip angle (141) (main session, 2026-11-30)
- **Videos:** 1 `OqDUxVPyBg0` (The How's of Tekla Structures, mm: profiles L100*80*8 -> L100*75*8, the orientation option, primary
  edge 40 -> 45, 4 rows at 70), 2 `zrVMzn37N9M` (Gani sk, Tekla 21, inch: L3X3X1/2, 3/4" bolts, Top 4", 3 rows at 3", bolt spacing across
  3 1/2"); both read by Gemini 3.6 Flash (static, clipped) WITHOUT frames (frame tools stopped); help `conn_141_help` (2025).
- **v69 was short of Tekla:** two equal angles `L{leg}*{leg}*{t}` only, no profile choice, no position / orientation options, the bolt
  group always centred; on a sloped secondary the angles turned with the rafter and cut into the column (rule B overlap on v69's own
  sloped case), and the square end cut let the rafter's corner run into the column.
- **Fixed (`web/v70/t141.js`, app `FamT141.kt` from FamCA; only `t141 = 1`, blank fields = v69):** Parts Profile NS / FS (unequal angles),
  Clip angle position (both / near / far side), orientation per side (Not switched: the longer leg on the secondary; Switched: on the main
  part), Parts bolt spacing across the angles (`gm`), Bolts primary edge distance (`e2`) and Tekla's vertical position (`refV` / `posV`,
  on the secondary's own section); the angles built flat on the main part's face (heel = face x secondary web plane); the square end
  cut keeps the gap at the nearest section corner (level: v69's xFace + gap). Dialog `TKD.T141` (Picture, Parts, Stiffeners off, Bolts,
  General, Welds).
- **Cases** (`tools/golden/cases/t141.js`): standard (= v69), beam web L100*75*8, switched L120*80*10 + e2, near side + Top, sloped 8 deg
  + gm (rule B 0); t141_v1 / t141_v2 (video-faithful, rule B 0). S9 goldens: the sloped / skewed T141 cases change (the face frame).
- **Not built:** stiffeners, haunch plates, seat angle, staggering, plate washers, welded attachment types, bevel end cut.
- **Status: ✓ (2026-11-30 09:20)** PR #15: CI 46383968754 (T141V1 / T141V2 to the end, models saved), docs/steel/parity/t141_v1.png / t141_v2.png; app = web (0.0 mm).

## T32t · Welded tee (32) in the Shear tabs catalog (main session, 2026-11-29)
- **Catalog:** v69 lists Tekla's Welded tee (32) twice: T32 (End plates; ✓ in v70, `web/v70/t32.js`) and T32t (Shear tabs: the ST
  family's tab with a 12 mm "TEE FLANGE" plate, `tee: 1`). Tekla has ONE component 32.
- **Change (`web/v70/t32t.js`; app `FamT32.applies` + `Fam.st`, `StRegen.owner`):** T32t saved after v70 (`t32: 1`, T32's defaults) is
  built by T32's welded tee: same generator, dialog (TKD.T32t = TKD.T32), defaults and assembly rule (the tee with the secondary, as T32).
  Older models keep v69's tab.
- **Videos:** T32's two (YQsLNA3kXNM Tritio Darma, Jel5ROnXVHs Gani sk; tests/steel/videos/T32/VIDEO_1 / 2.txt, owner frames); no new frames.
- **Cases** (`tools/golden/cases/t32t.js`): every T32 case repeated as T32t; each T32t golden equals its T32 twin (parts, bolts, weights,
  NC, drawings). S9 T32t goldens change (v69's tab -> the welded tee).
- **Owner question (not changed):** Tekla's tee is shop-welded to the MAIN part ("welded to the main part and bolted to the secondary
  beam web"), so Tekla puts it in the main part's assembly; v70 T32 (and so T32t) puts it in the secondary's (the EP family rule). Changing
  it would alter T32's accepted goldens (assembly marks / weights per assembly), so it waits for the owner.
  **Decided (owner 2026-12-03):** the tee goes with the main part (the part it is welded to); `web/v70/t32.js` stOwner, `StRegen.owner`; the
  14 T32 / T32t goldens change (TEE asm / amark, weights per assembly, drawings), nothing else.
- **Status: ✓ (2026-11-29 17:15)** PR #14: CI 46286267685 (T32tV1 / T32tV2 to the end, models saved), docs/steel/parity/t32t_v1.png / t32t_v2.png; app = web; T32t = T32.

## T35 · Shear Pl Simple (35) (main session, 2026-11-29)
- **Videos:** 1 `4fnkuZZYnjs` (Tritio Darma, Tekla 2021, mm: Parts Shear Plate t 10, Btm Web Ext 10 x 100; Bolts size 12, 1 row),
  2 `0sJWxzgqeiA` (Keyack Technology Solutions, inch: "use Shear Pl Simple (35) instead of Shear plate simple (146) for skewed shear
  tabs"; 45 deg skew, 4 rows at 3", the bolt group 4" from the girder web along the secondary); Scrape.do frames; VIDEO_1 / VIDEO_2.txt.
- **v69 was wrong on a skew:** T35 was the generic ST tab. On a secondary skewed in plan it cut the secondary square at the gap from
  where its axis meets the web, and coped it square, so a flange corner ran into the web and under the girder's flange (rule B overlap
  on the skew cases; v69's own S9 skew golden had the beam at x -6.5 against a web face at 5.1). The tab started square on the axis.
- **Fixed (v70 FAM.ST chain, marked 'v70 T35'; app `Fam.st`; only `t35 = 1`, set for components saved after v70):** skewed in plan
  (the secondary's web normal leans to the main web's: |Zb . es| > 0.1 deg; a slope in elevation is not a skew) -> the tab reaches back
  to the web face and ends on it; the secondary cut parallel to the web at the gap; its copes parallel too, 15 beyond the main flange.
  New Bolts-tab field `bx`: the bolt group's distance from the main part, measured along the secondary (blank = gap + edge distance, v69).
  Dialog `TKD.T35` (web/v70/t35.js): Picture, Parts, Parameters (off), General, Weld prep, Copes, Bolts (146's, + bx), Design (off).
- **Cases** (`tools/golden/cases/t35.js`): standard, odd, skew 30, skew 45 + bx (rule B gated, 0), t35_v1 / t35_v2 (video-faithful).
  S9 golden `t35_skewed` changed (the fix); every other golden unchanged.
- **Not built:** web extension plates (Parts), slotted holes as slots, Design / Analysis.
- **Status: ✓ (2026-11-29 16:25)** PR #13: CI 46281578812 (T35V1 / T35V2 to the end, models saved), docs/steel/parity/t35_v1.png / t35_v2.png; app = web on both video cases (0.1 mm).

## Tcap · Cap plate detail (main session, 2026-11-29)
- **Videos:** 1 `PCsGOmzmrhU` (Structural Arena, Tekla 2025: the presenter's PDF 8 THK cap plate 430 x 170, 15 typ.; Scrape.do frames);
  VIDEO_1.txt; help `conn_help_cap_plate_detail`. Candidate 2: `HRcZrDHWn8E` (Gani sk, Tutorial 32 "Cap Plate detail component";
  Scrape.do frames failed / pending).
- **v69 was wrong:** the cap plate 15 beyond the member on every side, at least 15 thick (Math.max(t, 15): the video's 8 impossible).
  Tekla's (help): blank size = the profile height / width plus 2 x the vertical / horizontal edge distance (defaults 10 / 0), a given size
  centred plus the offsets, thickness blank = 1.5 x the web thickness, circular plates (the default on pipes) = diameter + 2 x the edge
  distance. New: web `web/v70/tcap.js`, app `FamTcap.kt` (from FamSD); the plate on the member end (video 06:30); corner chamfers not built;
  the offsets' sign not seen in a video. Only for components saved after v70 (`tcap: 1`).
- **Goldens** (`tools/golden/cases/tcap.js`): std / beam / CHS / given size + tcap_v1: rule B 0, app = web; the S9 tcap comp goldens (6)
  change from v69's plate (green).

- **Status: ✓** (2026-11-29): CI 46269297713 on 0e73a87 green, the recording to the end, parity PNG tcap_v1; one video + Tekla's help page
  (HRcZrDHWn8E not framed); delivered through PR #11 (merge commit). SD done except the BLOCKED T1020, T1026.

## T1026: BLOCKED, no video (2026-11-29): vsearch.py (YouTube, Bilibili) and the YouTube Data API: nothing naming Connection plate (1026). Help saved.

## T1020: BLOCKED, no video (2026-11-29): vsearch.py 6 queries (YouTube, Bilibili): nothing naming LProf base detail (1020). Help saved (tests/steel/videos/T1020/help_1020_2025.txt).

## T112: BLOCKED, no video (2026-11-29): vsearch.py 5 queries (EN, ZH) on YouTube / Bilibili / Vimeo / tekla.com: nothing.

## Weights (owner, 2026-11-26)
**Target:** Tekla's per-part weights (`st.tkW`, 63,705.8 kg; Part List 63,711.7).

**Proof** (Tekla's IFC, `docs/steel/WEIGHTS-R12.md`): every part's Tekla weight is its faceted solid × density, with bolt holes not subtracted.
- Tekla's circles are inscribed polygons. ROD12 / ROD16 / ROD20 are 8-gons (101.82 / 181.02 / 282.84 mm²). CHS48*3 and PD40*10 are 12-gons (405.0 / 900.0 mm²). PD50*5 is a 16-gon (688.83 mm²).
- SHS100*3 has square corners (1,164 mm²).
- Grating density is 1,333 kg/m³; grout is 0.
- The CC purlin is weighed by its section (704 mm² → 5.5264 kg/m).

**Rule (web v70 section "Weights", app `steel/.../model/TeklaWeight.kt`, the same steps):**
- Base: the part's solid without bolt holes.
- Round and square-hollow parametric members: × Tekla's section area ÷ the part's own section area. The own area is measured on the solid: the median of five 10 mm slabs at 20–80 % of the length, which skips a crossing slot.
- Catalog profiles: catalog kg/m × length (v66).

**What v66 got wrong:** it scaled round sections by a fixed table taken from R10 (ROD16 188.4, PD40*10 942.5), so an imported part with Tekla's polygons was scaled twice.

**Result on R12:** web 63,710.3 kg, app 63,711.1 kg, every part web = app within 0.01 kg (`R12WeightTest`). The segment counts are proven only for the sizes in this model.

### Owner's hypothesis tested (2026-11-26): "Tekla's weight is the gross weight (kg/m × length, or the plate's bounding size), with no bolt holes and no chamfers subtracted"
Tested on all 4,945 R12 parts with `st.tkW` (plate bounding size from each part's NC header: length × width × t). **It does not hold:**
- the gross rule matches 2,160 of the 3,405 plates it can be computed for, and none of the 357 parts the current rule misses; it would make the total 65,098 kg against Tekla's 63,706;
- Tekla **does subtract** chamfers, clips and cuts. For example, the C13 Stiff. plate FLT10*50 is 0.22 gross against Tekla's 0.21, and C09's haunch plate is 0.22 / 0.21 gross against Tekla's 0.17. Tekla does **not** subtract bolt holes: the C13 end plate is 6.48 without holes and 6.24 with them.

**The current rule (the solid without bolt holes):**
- 4,588 parts match exactly;
- 353 more are within ±0.01 kg, in both directions: 192 washers PD40*10, C09's haunch plates 0.18 vs 0.17, C13's Stiff. plates 0.20 vs 0.21, gussets. This is Tekla's internal rounding of the same solid, and gross does not explain it;
- the real misses are 4 stair stringers UPN240 (+0.40 / +0.43 kg): our UPN240 kg/m against Tekla's section (open).

**Real gap found (the cause of C13's 6.24 vs 6.48):** the rule fills bolt holes back only for parts drilled by imported TKBOLT groups (v66 `solidNoHoles`). A part drilled by a component's own bolts (the end plate a 144 makes, a column flange a 144 drills) is weighed with its holes, so a model built in the app is weighed light by the holes' weight. **Proposed fix (owner's OK first):** a component records each part's solid before its bolt holes (web `plate()` / app `FamCtx.plate(minus = holes)` already keep them apart), and the weight uses that solid.

### Gross rule (owner, 2026-11-27): no bolt holes taken off, everywhere
- **Rule** (web v70 "Weights" `holeFill70`, app `TeklaWeight.holeFill`, the same steps): imported TKBOLT holes as before (the part rebuilt without them). A component's own bolt holes (its plates and the parts it drills) are filled back: per bolt, from the head point along the shank, if the core (r0 − 0.5) finds no material the part has the hole; its thickness t is measured in a ring r0 + 0.3 … r0 + 1.3 round it (32-gons), and the fill is t × the outer circle's area less the material inside that circle (the hole as drilled). Catalog members weighed as kg/m × length are unchanged (holes never counted); a catalog part with no length (the C04 cleat angle) is weighed by its solid and filled.
- **Grout weighs 0** (Tekla's material GROUT): components name it GROUT on S275, which weighed 1,131.76 kg in the rebuild (`docs/steel/WEIGHT-ANALYSIS.md` D1, agent 2's analysis).
- **Not the bounding size:** chamfers, clips and cuts stay subtracted, as Tekla does (the hypothesis test above; WEIGHT-ANALYSIS.md: a full gross would put R12 1,445 kg over Tekla).
- **Result on R12's rebuild:** every one of the 1,061 R12 parts the rebuild matches now weighs what Tekla says (3,559.64 vs 3,559.28 kg, per-part rounding; before: 15 groups light by their holes, −83.4 kg). Total 62,516.10 kg (web) / 62,517.22 kg (app, every part within 0.01 kg of web, `R12RebuildTest`) against Tekla's parts 63,705.8 kg (Part List 63,711.7): −1,190 kg, all of it parts the rebuild does not make yet or makes differently (anchor rods, EB4006 / EB4008 flanges, tube gussets C05–C07, built-ups X01, stairs C18; WEIGHT-ANALYSIS.md). Before the change: 63,495.66 kg, which looked close only because the grout's +1,132 kg hid the missing parts.
- R12 itself (imported, TKBOLT): unchanged, `R12WeightTest`.

## Reference order (owner, 2026-11-26)
When sources disagree, the higher one wins:
1. **Tekla itself:** R12 (Tekla's IFC) and Tekla's dialog settings.
2. **The Tekla package:** drawings, NC files, bolt list and reports (`tests/steel/tekla/Frame_28mx53m_Package_1.zip`).
3. **A YouTube video of the component:**
   - frames via the Apify actor `emttn/frameskim`;
   - timestamps and dialog values via the Gemini API, given the YouTube URL;
   - Gemini's values are cross-checked with the frames before use.

   `APIFY_TOKEN` and `GEMINI_API_KEY` are set in the environment. Never print them, never write them to a file or a log.

## Reverse-engineering method, per connection (owner, 2026-11-26; step 0 added 2026-11-26 with C13)
0. **Tekla's own site first:** search support.tekla.com / help.trimble.com for the component and the tab in question (help page, picture captions, tips, release notes, the Tekla Discussion forum, Tekla User Assistance videos or animations). Cite every page used in the connection's section. Tekla's own material, including its videos, comes before YouTube. Also check which Tekla component can make the parts at all: a part name can belong to several components (C13: Top / Bottom NS / FS are both 144's and 186's names).
1. **Starting settings:** the video's dialog values.
2. **Target:** every instance of the connection in R12.
3. **Search** the dialog inputs in code (headless web oracle / app over JNI) until the build reproduces **all** instances within 0.1 mm. That covers connection parts AND member bodies, with 0 rule-B failures.
4. **Several settings fit:** prefer the video's or Tekla's default.
5. **Check** the settings on 2–3 other member sizes or slopes.
6. **Fix** in BOTH web v70 (`web/v70_tekla_parity.js` → `reference/solidsketch_v70.html`) and the app. Old models keep their saved result.
7. **Verify on the emulator through the real dialog**, as a user would: place the case, add the component through its dialog, change an option, Modify. The images and the recording sent to the owner come from that final emulator run.

## Delivery after each connection (owner, 2026-11-25 / 2026-11-26)
Sent as files in the chat, in one message:
- the APK (CI artifact `apk-phone`, unzipped; version and sha256);
- `reference/solidsketch_v70.html` from the same commit (the owner's DEV copy, never inside the APK);
- `Frame_28x53m_R12.ss`, if it changed;
- the comparison images (orthographic, labelled, R12 | Tekla drawing | app);
- the emulator recording `<code>_recording.mp4`: 30–60 s, made by `<Code>RecordingTest` in its own pass of `tools/ci/emulator_run.sh`.

Mark ✓ in `docs/steel/R12-REPORT.md` only after the owner's "OK" from the phone. One connection at a time. (Group 1 on: no phone OK; see "Group 1" step 7, owner decision 2026-11-28.)

## Standing rule B: measured checks, never images (owner, 2026-11-25; rule 3 amended 2026-11-26)
**Never mark a connection OK from looking at images.** Images are for the owner; the checks are measured. Every connection case gets automatic geometry checks (`python3 tools/golden/geom_checks.py <model.ss | case dump>`), and the case fails on any of them:
1. **Contact:** parts that should bear on each other (purlin on rafter, plate on flange, cleat on web) have a gap ≤ 1 mm. The gap is measured perpendicular to the contact face (Manifold `min_gap` between the solids; the per-type pairs are in `DESIGNED`).
2. **No floating part:** every part touches (≤ 1 mm) or is bolted / welded to another part of its connection. In an .ss model: of its own assembly, its main part included.
3. **No overlap:** two parts must not intersect.
   - An intersection with a **mean depth under 0.01 mm** counts as contact.
   - Mean depth = 2 × volume ÷ surface area of the intersection solid, i.e. the slab's thickness.
   - Such shallow overlaps come from float32 storage of faces in contact 20–50 m from the origin.
   - Any deeper intersection fails, whatever its volume.
   - The check runs within a connection, between plates of two connections at one joint, and in an .ss model between any two parts of the model.
4. **Bolts:** each bolt passes through a hole in every part it joins, and its grip equals the plate stack ± 2 mm.
   - For an .ss TKBOLT: `q.grip` against the plate thicknesses measured beside the hole.
   - For a component bolt group: no air along the shank between the plates it passes.
5. **Images:** orthographic views (not perspective), large, one view per image, with the key dimensions written on them. The app has an orthographic camera (`OrbitCamera.orthographic`).

The checks run on the connection's own case(s) and on all R12 connections; failures are reported in a table. A check tool that finds nothing has to be shown failing on a known-bad case first (C04: plain v69's upright purlins, 26 failures).

## Earlier rule (2026-11-25, replaced by the sections above)
The first version of the standing rule (send 2–3 video links and wait for the owner's .mp4; R10 / R11 as reference) is replaced by the reference order, the method and the delivery above.

## R11 = R10 with Tekla-proven data fixes (owner 2026-11-25)
`tests/steel/models/Frame_28x53m_R11.ss` is built by `python3 tools/golden/r11_build.py` from R10 (R10 stays unchanged). The source is Tekla's own package `tests/steel/tekla/Frame_28mx53m_Package_1.zip` (drawings, NC, reports, `Tekla Model.db1`), which is reference data only and never goes in the APK. Each fix is one function in the script and one commit. From now on R11 is the reference (golden tests, `R11-REPORT.md`, weight target).

### Fix 1 · C04 purlin cleats (264 × 8503 L140*60*6, 264 × 8504 PL6*44, 440 bolt groups = 1,056 M12)
- **Tekla bolt list** (`Reports/Bolt List (+Weight).xsr`): `4.6XOX Site BOLT 12X30 1056`. An M12×30 clamps about 8–15 mm, which fits the cleat (6) against the purlin web (2). R10 had L144 and 58–72 mm of air inside the C.
- **R3022 assembly drawing** (front view, sections B-B … F-F): the short leg lies on the rafter flange (weld 5) and the tall leg stands against the purlin web (2 bolt rows, axis along the rafter). The stiffener 8504 sits in the cleat's corner, at right angles to the purlin, on the rafter web line. The holes are 50 / 60 from the flange's inner face (= 40 / 100 above the rafter top) and 40 / 70 from the flange edge (= ±35 from the rafter web). R3023 / R3001 give the cleat ends as 57 / 63 from the stiffener's faces, so the cleat is centred on the stiffener (= on the rafter web).
- **Which way the short leg points:** away from the purlin web. On R3022 (purlin toes downhill) that is toward the apex; on R3001 (toes uphill) it is toward the eave. Both drawings match.
- **Single parts and NC:** 8503 `DSTV_Profiles/8503.nc1`: L140*60*6 L120, holes 4 × Ø14 in the 140 leg at x 25 / 95, y 40 / 100. 8504 `DSTV_Plates/8504.nc1`: PL6, outline (0,0) (114,0) (124,10) (124,44) (114,44) (0,10), i.e. 124 up the tall leg, 44 along the short leg, a 10 × 10 snip at the heel and 10 wide at the top.
- **R10 → R11:** the angle moved from the toe line (60 mm from the web, upside down) to the web's back face, with the heel on the rafter top. The stiffener was in the web's plane, turned 90°, and is now across the purlin in the corner with the NC outline. The bolts start at the cleat's outer face and point toward the web: M12 4.6 L30, grip 8. The bolt lines (heights, positions along the purlin), the purlins and their web holes, and the cleats' positions along the purlins are R10's, which already agree with the drawings.
- **Check:** `python3 tools/golden/bolt_hole_check.py --model tests/steel/models/Frame_28x53m_R11.ss`. All 1,056 C04 bolts pass through holes in the cleat and the purlin web with no air (R10: 58–72 mm). The only air left is at the stair brackets (130 mm, fix 2).

### Fix 2 · Stair stringers and tread brackets (12 × UPN240 9507–9518, 46 × L60*6 9501 / 9502, 46 bolt groups = 92 M12)
- **Tekla bolt list:** `8.8XOX Site BOLT 12X35 92`, which clamps about 15 mm: bracket leg 6 + UPN240 web 9.5. R10 had L169, grip 145 and 130 mm of air.
- **SGR9001 assembly drawing (the tread):** tread 9503 PL10*336 L990 with brackets 9501 / 9502 at its ends. 5 + 995 = **1000 between the outer faces of the brackets' bolted legs**, so those faces sit on the stringer webs, and the brackets' other legs run under the tread (end view). NC 9501 / 9502: holes Ø14 in one leg (y 30); NC 9507: holes in the UPN web.
- **R10:** the two stringers' inner edges are exactly 1000 apart (x 608 / 1608), but those edges are the **flange tips**: the webs are on the far side, 85 mm out. The brackets' bolted legs are inboard (54 mm from the stringer edge). With R10's stringers, no bracket position gives both the 1000 and a 15.5 grip. So R10 mirrored both the stringers and the brackets.
- **R11:** each stringer (and the 8 short UPN240 end pieces of the same assemblies SR9001–SR9004) is reflected about its own centre plane across the bolt axis, so the web faces the treads and the flanges point out. Each bracket is reflected about its own centre, so the bolted leg lies on the web. Holes, ends and lengths move with the meshes. Bolts: head at the bracket leg's inner face, axis toward the web, M12 8.8 L35, grip 15.5.
- **Check:** bolt check on R11: no bolt with air along its shank (R10: 130 mm at the stairs); hole results unchanged.

### Checked with the package, not fixed (yet)
- **Node gussets** (176 bolt × gusset failures: marks 6507, 6514, 6515, 6521, 6522, 6523, 6525, 6533, 6534, 6536, 6550, 6554). Proven wrong in R10: on every failing instance R10's gusset outline equals its NC outline in the plate's own frame, but the brace bolts do not pass the NC holes. There is an exact in-plane rigid move (some mirrored) that puts all NC holes on the bolts with 0.0 mm residual, so the gusset, not the brace, is misplaced in its plane. **Not fixed:** the 2 × 2 hole groups are symmetric, giving 4–8 exact moves per plate, and the weld / contact test could not pick one (these gussets have no part of their own assembly next to them). The node drawings (GA "Frame Connections", the HZ / VL / C / R assemblies) are needed to choose each move. Next step after C04, with the owner's go.
- **Stair plate 9505** (2 holes-only anchor bolts, connections 316 / 317): the plate has its NC holes (40 / 110 × 70 / 190); 2 of its 4 anchor points are 124 mm off the plate along the stair. Not decided which (plate or anchors) is wrong; not fixed.

## C17 · Shear plate (146) as a hanger under a sloped rafter: R12's gable column tops (owner 2026-11-27)

### Step 0: Tekla's own site
- Shear plate (146) (conn_146_help, as C14): the tab is welded to the main part and bolted to the secondary's web; Bolts tab vertical measurement (Top / Middle / Below), horizontal edge distance; Plates tab tab size. R12's gable column tops are 146 with the rafter as the main part and the gable column as the secondary: the tab hangs from the rafter's underside, bolted to the column web.
- Tekla's own videos: none for 146 as a hanger (C14's video MrhM4X9opLo shows the Bolts tab only).

### Step 1: videos — C14's (tests/steel/videos/C14), the Bolts tab ("Middle" / "Top"); no hanger values from it (VIDEO.txt).

### Step 2: the Tekla package
- Assembly drawings EG3501 / EG3502: part 3001 FLT10*120 x 192 (Tekla's part length is the tab's longest edge: 190 from the uphill face + the slope over the tab and web); the rafter drawings list the same plate in the rafter's assembly. The bolts (4 M16 8.8 L40 to the gable column web) are R12's.

### R12 (16 gable column tops: 14 tabs in the rafters' assemblies, 2 as their own assemblies EG3501 / EG3502)
- Tab FLT10*120 against the gable column's web, **centred on the rafter** (Vertical measurement Middle, 35 from the column's middle), **190 long**, its top **cut along the rafter's sloped underside**.
- Everything along the column is measured from the rafter's underside **at the column web's uphill face** (both sides of the web: 7 tabs uphill, 7 downhill): tab length 190, column top 49.056 below (the gap), first bolt row 49.056 + 40.949 below.
- 4 M16 8.8 L40 (Tekla's length: grip 16), heads on the tab, 2 x 2 at 60 / 60.
- v69's 146 measured from the face at the column's axis with a flat tab top, centred the tab on the column (35 off) and used L50.

### Change, in web v70 (section "C17") and the app (`Fam.st`)
- 146 Plates tab: **Main part face** = the secondary web's uphill face (a hanger under a sloped part): the tab and bolts measured from there, the tab ends on the main part's face plane. 'Tab plate b' sets the tab length. Old models (v69) unchanged.

### Search result: the R12 inputs (`r10_inputs.py`)
- hang face, refV Middle, posV 34.994, tb 190, gap 49.056, eh 40.949, blrule tekla at all 16 (the two EG hangers find their rafter right above them).

### Checks
| Check | Before (C03, 907edf2) | After |
|---|---|---|
| Row 17 R12 parts (web rebuild, 0.1 mm) | 0 / 16 (14 at 35 mm, 2 missing) | 16 / 16 |
| R12 bolts matched by position (web rebuild) | 4,390 / 4,548 | 4,454 / 4,548 (+64) |
| App vs R12 (`R12C17Test`, 0.1 mm) | — | 16 / 16 hangers; 28.56 kg = Tekla 28.56 |
| Rule B | — | 0 failures: R12 uphill (R3002), downhill (R3008), EG3502, IPE300 on HEA200 at 15 deg |
| Weight (rebuild, web) | 63,102.54 kg | 63,105.97 kg (Tekla 63,705.8): +3.4 (the two EG hangers) |

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C03 · Apex haunch as Tekla 106: haunch dimensions, plumb flange ends, end plate stiffeners above the rafter (owner 2026-11-27)

### Step 0: Tekla's own site
- Apex haunch (106) (conn_106_help): an apex end plate connection with haunches under both rafters and stiffeners. As in C02h's eaves haunch (102), Tekla's haunch length is horizontal and its depth plumb.
- Tekla's own videos: none found.

### Step 1: videos — none read (no 106 video found that shows the Haunch / Stiffeners tabs; noted in VIDEO.txt).

### Step 2: the Tekla package
- Assembly drawing R3008: 3501 FLT20*400 (end plate), 3515 FLT8*130 L2029 (the haunch web, its length along the rafter = 2000 horizontal + the plate), 3516 FLT10*150 L2016 (the haunch flange), 2504 Stiff. x 4.
- Single-part drawing 2504: **FLT10*60, length 88.0**, 48 pieces, 0.3 kg: the stiffener's 88 is Tekla's own dimension (the height at its far end).

### R12 (24 apexes, 192 parts)
- **Haunch web:** the triangle under the rafter from the end plate's back face to **2000 horizontal from the apex joint**, **83.373 deep plumb** at the plate.
- **Haunch flange** 10 x 150 under the web's lower edge, **both ends plumb** (v54's ends were square to the flange).
- **End plate stiffeners FLT10*60** (2 per apex): in the rafter's web plane, behind each end plate where it stands 70 above the rafter top: 60 long (horizontal), from the rafter top to the plate top, the far top corner chamfered 30 x 30; at the far end 88 high (0.24 above the rafter's line: Tekla's stiffener height).
- v54's apex (len along the rafter, depth square to it, from R10's rounded 2029 / 82) put the haunch 1.5 mm off and made no stiffeners.

### Change, in web v70 (section "C03") and the app (`ClassicV34.apex54`, `FamHA`)
- apex options: **Haunch dimensions** = Tekla (length horizontal from the apex, depth plumb at the plate; flange ends plumb); **end plate stiffeners** (length, chamfer, thickness, height at the far end). Old models (v69 rule, no stiffeners) unchanged.
- **Apex haunch (106)** from the catalog now has a Tekla dialog (Picture, Plates, Haunch, Stiffeners, Bolts, General, Welds); with a plate height it builds the same apex (`t106_r12_r3008_catalog` = `t106_r12_r3008`).

### Search result: the R12 inputs (`r10_inputs.py`)
- hrule tekla, len 2000, depth 83.373 (measured on each haunch web at the plate face), ast 1, asl 60, ach 30, att 10, ash 87.988 (measured on each stiffener): the same at all 24 apexes.

### Checks
| Check | Before (C18, c5d9df5) | After |
|---|---|---|
| Row 3 R12 parts (web rebuild, 0.1 mm) | 48 / 192 (end plates; 96 haunch parts 1.5 mm off, 48 stiffeners missing) | 192 / 192 |
| App vs R12 (`R12C03Test`, 0.1 mm) | — | end plates 48 / 48, webs 48 / 48, flanges 48 / 48, stiffeners 48 / 48; 1,885.92 kg = Tekla 1,885.92 |
| Rule B | — | 0 failures: R12 R3008, IPE400 10 deg defaults, HEA300 5 deg without stiffeners, and the catalog route |
| Weight (rebuild, web) | 63,086.22 kg | 63,102.54 kg (Tekla 63,705.8): +16.3 (the stiffeners) |

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C18 · Stairs as Tekla: U-pan grating treads on bolted brackets, stringer mitre fits, stair end plates (owner 2026-11-27)

### Step 0: Tekla's own site
- [Stairs (S71)](https://support.tekla.com/doc/tekla-structures/2025/macro_s71_help): "U pan profile steps with brackets"; the steps are placed from the nosing points of the first and last step; **Bracket tab**: bracket length, "the bracket offset dimension from the center line of the step", bracket-to-step connection (bolted by default, welded, no connection, plate bracket, holes only) and **bracket-to-stringer connection** (bolt size, standard, tolerance, group dimensions, bolt direction, exact length). Step type Catalogue step ignores the U-pan / bracket tabs.
- So R12's treads are S71's U-pan steps (a bent PL10 channel, material Grating) on L60*6 brackets bolted to the stringer webs (no bracket-to-step bolts in R12). The stringer pieces' end plates are not S71's: no Tekla component for them is in the IFC.

### Step 1: videos — none read for C18 (no Tekla video found for S71's U-pan steps; noted in VIDEO.txt).

### R12 (2 flights, 23 treads, 46 brackets, 10 stair plates, 12 stringer pieces)
- **Treads:** PL10 bent channel 300 x 40 (legs down, inner bend radius 5 in 3 chords; developed 335.7), 990 long = 5 clear of each web, material Grating (1,333 kg/m3, 4.62 kg); on the stringer's slope (going = rise x run / height): 12 at rise 156.667 (going 309.92) and 11 at rise 170 (going 290.57); top 47.43 / 39.68 above the stringer centre line.
- **Brackets:** L60*6 x 140 under the tread's top plate, the vertical leg on the stringer web; 2 M12 8.8 L35 per bracket, 90 apart, 30 below the bracket top, 5 up the run from the bracket centre, head on the web's outer face (grip 15.5). Tekla weighs them by catalog kg/m x length (5.42 x 0.14 = 0.76).
- **Stringer pieces:** each sloped stringer mitred to the piece it meets (foot / landing / top): one plane through the centre lines' crossing, square to the sum of the two directions, cutting both pieces.
- **Stair plates FLT12*150:** at the feet 260 x 150 (2 x 2 M16 L12 outward), at the landings 320 x 150 through the posts' flanges (2 x 4 M16 L45, pitch 85, gauge 70), at the top 320 x 150 bolted outward to a counter plate on EB4002 (2 x 4 M16 L50, grip 24).

### Change, in web v70 (section "C18") and the app (`ClassicApps.stairs70`, `FamSEP`)
- Stair treads, **Treads = Tekla**: number of treads, rise, first tread's centre along the run, its top above the stringer line, tread / bracket sizes, bracket bolts (spacing, offset, depth, Tekla length); optional parts 3–6 = the pieces each stringer meets (mitre fit). Old models (Treads = v69) unchanged. Stair treads is now in the catalog (Other) with a Tekla-style dialog.
- **Stair end plate** (SolidSketch, our own; catalog Other): plate t x b x h with its centre offsets, a bolt grid through the main part (head on its far side) or outward, an optional counter plate on the main part.
- Weight: a component's catalog angle part carries its length (st.len70) and is weighed kg/m x length (the brackets).

### Search result: the R12 inputs (`r10_inputs.py`)
- Per flight, measured on R12's treads: ntr, rise, s0, dz; the 4 adjoining pieces (same assembly mark, nearest end). Per stair plate: its stringer end, size and offsets, bolt grid, main part (the post the bolts pass) or outward, explicit bolt length where R12's is not Tekla's rule (the feet's L12).

### Checks
| Check | Before (C01, d7d5374) | After |
|---|---|---|
| Row 18 R12 parts (web rebuild, 0.1 mm) | 4 / 83 (treads, brackets, stair plates missing) + 8 / 12 stringer pieces (4 sloped ones not mitred) | 81 / 83 (all but the 2 counter plates on EB4002) + 12 / 12 stringer pieces |
| R12 bolts matched by position (web rebuild, 0.1 mm) | 4,250 / 4,548 | 4,390 / 4,548 (+140: the 92 bracket bolts and the stair plates' 48) |
| App vs R12 (`R12C18Test`, 0.1 mm) | — | treads 23 / 23, brackets 46 / 46, stair plates 8 / 8, stringer pieces 12 / 12, bolts 148 / 148; treads + brackets 141.22 kg = Tekla 141.22 |
| Rule B | — | 0 failures: R12 flight 1 and 2, UPN200 defaults, UPN240 at 40 deg in plan |
| Weight (rebuild, web) | 63,323.22 kg | 63,086.22 kg (Tekla 63,705.8): -237.0 (v69's PL6 steel treads and L50 supports replaced by R12's grating and brackets) |

### Open
- (Closed on R13, below.) The 2 counter plates FLT12*150 on EB4002.

### R13 (agent C18, 2026-11-28): counter plates, Tekla's stair assemblies (web `web/v70/c18.js`, app `FamSEP`, `StRegen` owner)
- **Counter plates:** R13's 885 / 887 (FLT12*150, assembly EB4002, welded to the girder's flange edges, 4.52 kg each) sit right behind the top plates 884 / 886 (y 16713–16725 against 16701–16713, same x / z). The top Stair end plates now take EB4002 as main part with **Counter plate on the main part = Yes** (`r10_inputs.py`: the plate's TKBOLT partner is an EB Stair Plate; grip 24 = 2 x 12, extra grip 0). Row 18: 83 / 83 MATCHED (before 81 / 83); bolts unchanged (the 16 top bolts already matched).
- **The top plates are loose:** 884 / 886 have no weld and no owner in R13 (Tekla's assembly PLSTR9001, qty 2, 9.0 kg in the Assembly list). New Stair end plate field **Plate welded to the member** (`pweld`, default Yes = old models unchanged): No = no weld, the plate its own assembly. `r10_inputs.py` sets it for a plate with no weld and no assembly.
- **Treads are their own assemblies:** Tekla's SGR9001 x 23 = THREAD (main part) + its two L60*6 brackets. v69 put every tread and bracket in the first stringer's assembly (SR9002 / SR9004 were 251.40 / 226.59 kg). Treads = Tekla now: the tread has no owner, its brackets belong to it.
- **Assembly weights, ours (rebuild, per assembly as the app numbers them) vs Tekla's assembly drawings (Package_2 `Assembley.PDF`, material list total) vs Tekla's Assembly list (`AssembleyList.xsr`):**

| Mark | Parts | Ours | Tekla drawing | Tekla Assembly list | Sum of R13 st.tkW |
|---|---|---|---|---|---|
| SGR9001 (x 23) | THREAD 4.62 + 2 L60*6 0.76 | 141.22 (6.14 each) | 6.1 each | 140.8 | 141.22 |
| SR9001 / SR9002 | UPN240 139.41 + 5.78 + 5.32, plates 4.52 + 3.67, 6 CHS48*3 3.18 | 177.69 | 177.8 | 169.5 | 177.78 |
| SR9003 / SR9004 | UPN240 128.41 + 4.91 + 5.34, plate 4.52, 5 CHS48*3 3.18 | 159.03 | 159.1 | 153.3 | 159.08 |
| PLSTR9001 (x 2) | FLT12*150 4.52 | 9.04 | — | 9.0 | 9.04 |
| EB4002 | girder + 2 counter plates | 530.85 | — | 530.9 | 530.90 |

- **Why Tekla's Assembly list is lower (Tekla's own, not ours):** it weighs each part by its solid without bolt holes, cuts subtracted, catalog sections as Tekla's own solid; the Part List and the assembly drawings weigh a catalog profile by kg/m x length. Proof from R13's solids (IFC mesh volume, holes filled back): SGR9001 4.6188 (tread, 3,500 mm² x 990 x 1,333) + 2 x 0.7517 (L60*6 at 684 mm², the IFC's sharp-cornered angle, x 140) = 6.1222 x 23 = **140.81** (list 140.8; by kg/m 0.7588: 141.14). SR9001: IFC solids 168.91 + the holes (24 x Ø14 through the 9.5 web, 12 x Ø18 through the plates) 0.56 = **169.47** (list 169.5): the mitred stringer weighs 134.58 as a solid against 139.41 by kg/m x length. SR9003: 152.91 + 0.44 = **153.35** (list 153.3). Over the whole model the Assembly list totals 63,995.0 against the Part List's 64,023.4.
- **Left, not C18's:** the stanchions CHS48*3 weigh 3.16–3.21 against Tekla's 3.18 (SR9001 −0.06, SR9003 −0.03): row 19's weld-only connection cuts each stanchion's top by the hand rail; Tekla's top is square and its foot is cut on the stringer slope (R13's mesh: 13 z-levels 1285.9–1310.2 at the foot, one at the top; 404,985 mm³ = 999.96 x 405). The stringers' −0.03 (SR9001) / −0.02 (SR9003): the shared kg/m table (below).
- **Shared changes proposed to the main session (not made, integration rule):** (1) `TK_KGM.UPN240` / `TeklaWeight.KGM` 33.2 → **33.2055** (Tekla's 4,230 mm² x 7,850: every one of R13's 12 stringer pieces then equals st.tkW, e.g. 4198.366 x 33.2055 = 139.41, 173.929 x 33.2055 = 5.78; 33.2 gives 139.39 / 5.77): rebuild +0.10 kg. (2) For an **imported catalog member drilled by TKBOLT**, v66 rebuilds the solid without holes *and without its cuts* and v69 takes max(gross, net): R13's four long UPN240 stringers weigh 139.84 / 128.81 instead of 139.41 / 128.41 (WEIGHTS-R13 UPN240 +1.64 kg). Fix: when `holesKg > 0`, a catalog member is kg/m x length (web `partWeight70`, app `TeklaWeight.part`: skip `max(gross, net)`); checked: only these 4 parts change on R13 (+0.00 then), no rebuild or golden case changes.

| Check | Before (main 5f16e60) | After |
|---|---|---|
| Row 18 R13 parts (web rebuild, 0.1 mm) | 81 / 83 (2 counter plates MISSING) | 83 / 83 |
| App vs R13 (`R13C18Test`, 0.1 mm) | treads, brackets, 8 stair plates, 12 stringers, 148 bolts | + the 2 counter plates (10 / 10 stair plates); every tread, bracket, stair and counter plate weighs st.tkW (0.01 kg); stringers within 0.03 (kg/m 33.2, see the proposal) |
| Assemblies (ours vs Tekla's drawings) | SR9002 251.40, SR9004 226.59, no SGR / PLSTR | SGR9001 141.22, SR9001–4 177.69 / 159.03, PLSTR 9.04, EB4002 530.85 |
| Weight (rebuild, web) | 64,005.59 kg | 64,014.63 kg (+9.04, the counter plates; Tekla's Part List 64,023.4) |

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C19 · Railing welds as Tekla: stanchions welded to the part they stand on, foot fitted on its face, top square at the hand rail (agent C19, 2026-11-28)
**What Tekla does (R13, all 26 stanchions, 6 hand rails, 6 railings; no video needed):**
- Each stanchion CHS48*3 has one workshop fillet weld, a = 2, whose **main part is the part it stands on**: the stringer UPN240 (22: SR9001-SR9004) or the landing beam's top flange (4: STB9001). It is in that part's assembly. The hand rails CHS48*3 (HR9001-HR9003) and railings PD50*5 have no welds and no owner (loose parts).
- **Foot:** cut on the stringer's top face, a plane (R13's mesh: every foot vertex on one plane, residual 0.000). The member line starts at the cut's **lowest point**: p1 = foot centre - r x slope (24 x 0.5055 = 12.13 on the lower flights, 24 x 0.5851 = 14.04 on the upper ones); on the landing the foot is level on the flange.
- **Top:** square (one z level), at the hand rail's **centre line**, 1000 above the foot centre (stair) / the landing top; so each stanchion is 1000 x 405 mm² (Tekla's 12-gon) = 3.18 kg, st.tkW. The hand rail runs from the first post's centre line to the last one's; the railing PD50*5 500 lower. Both run into the posts: R13's own rule B has 26 hand rail / stanchion (992-2468 mm³, 1.52-1.54 deep) and 26 railing / stanchion overlaps.
- **Post layout:** a fixed plan spacing from the first post (700 on the lower flights, 800 on the upper ones), the last post at the end (675.4 / 614.2 short); landing: the two ends.

**Change (web `web/v70/c19.js`, app `ClassicApps.weldonly`, `StairsRailing.railing19`, `GenRun` rail):**
1. Weld (no parts) `weldonly`: `q.fit = 'face'` fits the secondary's end on the main part's face (v69 stFaceAt at that end: a half-space cut, a plane); `'none'` = no cut; absent = v69 (the main part's envelope: for a channel stringer the outline is the C, so the foot's lower wedge stayed inside the channel under the flange, 1,043 mm³ per post).
2. Row 19 inputs (`r10_inputs.py`): `weldonly [the part from R13's tkWelds main, stanchion] {a: 2, fit: 'face'}` instead of `[hand rail, stanchion]` (which cut each top by the rail and left the foot square in the stringer: 22 overlaps).
3. Railing (stRailing, and Railing S77 with the new **Railing type = Tekla (R13)**; fields Post / Hand rail / Knee rail profile, Hand rail height, Knee rail height, Post spacing (plan), Post weld a; defaults R13's): posts at the plan spacing from the first point + the end, foot at the walking line minus r x slope, top square at the hand rail axis, each post welded (fit face, a 2) to the picked part (S77: the first part; the path is its top face between the two picked points), rails end to end with no welds. Railing type v69 (default) = unchanged.

| Check | Before (main 2d5687e) | After |
|---|---|---|
| Stanchions vs R13 (`R13C19Test`, 0.1 mm: p1 / p2, top square at R13's top, foot on R13's foot plane, st.tkW) | 0 / 26 (top cut by the rail: z spread 39-42; foot square) | **26 / 26** |
| Stanchion weights (app, 26) | 82.38 kg (3.15-3.21) | 82.68 kg = Tekla 82.68 (all 3.18) |
| Rule B, app R13 rebuild | 22 Stanchion / STRINGER (not on the list) | 0; **26 Hand Rail / Stanchion new**: R13's own, same parts within 0.1 mm (proposal for the owner, not on `ruleB_r13_baseline.txt`) |
| Web R13 rebuild weight | 64,014.32 kg | 64,014.62 kg (+0.30, the stanchions) |

Tests: golden case `t19_r13_flight1_railing` (c09 rule-B dump), app goldens `rl_tekla_r13` / `rl_tekla_landing` (s10_stairs), `R13C19Test`, `C19RecordingTest` (Railing S77 v69 -> Tekla with R13's values), `parity_png.py C19` (docs/steel/parity/C19_before.png, C19.png).

### Status
Waiting for the main session's merge and the owner's OK on the 26 hand rail / stanchion baseline lines; ✓ only after the owner's phone OK.

## C01 / C16 · Base plate 1042 / 1004 as Tekla: anchor rods as parts, nut and washer, grout with slopes, cast plate under the grout (owner 2026-11-27)

### Step 0: Tekla's own site
- [Base plate (1042)](https://support.tekla.com/doc/tekla-structures/2025/detail_1042_help) and [Base plate (1004)](https://support.tekla.com/doc/tekla-structures/2025/detail_1004_help), **Anchor rods tab**: "Base plate with: bolts, anchor rods, or a custom component" (default bolts). Anchor rod dimensions: 1 nut size (default the rod diameter), 2 washer thickness (half the nut size), 3 gap between the plate and the nut or washer, 4 rod length (500), 5 rod length above the base plate (50), 6 distance between the cast plate and the base plate (60). Hook type 1: a = radius of the hook (2 x diameter), b = width of the hook (1/5 of the rod length). Hook direction types 1–4. The washer has no hole by default. Grout: thickness, "created with or without slopes"; cast unit type Cast in place.
- Tekla's own videos: none on the page.

### Step 1: videos (`tests/steel/videos/C01/`)
- `find.py`: Tekla's pages (no media), then YouTube. `gemini_read.py` on two 1042 videos, Anchor rods tab: see `VIDEO.txt`.

### Step 2: the Tekla package
- Assembly 1001 (192 pieces): 1501 ROD20 St-52 L677.1 1.5 kg + 4 PD40*10 (washer, 10) + 5 PD40*10 (nut, 20). Single-part 1501: 600 overall, hooked, the bend drawn in chords. 1002 / 1502: ROD16 L283.7 0.4 kg, 250 overall.

### R12 (52 bases: 48 columns on 1042, 4 stair posts on 1004)
- **Rod:** an 8-gon (Tekla's ROD20 / ROD16, vertices on the bend plane and across it) from 50 above the plate top down to 600 (250) below it, bent outward along the plate X (the column depth) with a = 2 d (40 / 32) in two chords, the hook's end face b = 120 (68) from the axis. Volume 195,490 (53,399) mm³ = Tekla's 1.53 (0.42) kg.
- **Washer** PD40*10 (12-gon ring 20 / 10) on the plate, 10 thick; **nut** PD40*10 on it, 20 thick. None on the stair posts.
- **Holes** in the base and cast plates: 24-gons of radius d / 2 + 1 (11 / 9).
- **Grout:** directly under the plate, 30 thick, **with slopes**: the plate's size at the top, the margin (30) at the bottom (R12's FLT30*300 / PL30*260 / PL30*230 solids are frustums), no holes, weight 0.
- **Cast plate** PL4, the plate's size, **under the grout** (Tekla 6 = 30). v69 put it directly under the plate, the grout under it (30 mm off).
- The earlier report's "grout 130–150 mm off centre" was R10's; R12's grout is centred on the plate.

### Change, in web v70 (section "C01 / C16") and the app (`FamBP.bp70`)
- 1042 / 1004 Anchor rods tab: **Base plate with** = Anchor rods; group "Anchor rod (Tekla)": 4 length, 5 above the plate, a, b, hook direction (outward / inward along X or Y, or straight), nuts (0 / 1 / 2), 1 nut size, washer, 2 washer thickness; group "Grout and cast plate (Tekla)": order (grout under the plate, cast plate under the grout), 6 cast plate distance, grouting with / without slopes. Old models (Bolts, v69 order) are v69's unchanged.
- Nut and washer: PD(2d)*(d/2) (PD40*10 on M20).
- Weight: a rod part carries its hole (st.hole, a 24-gon) so the base and cast plates are weighed gross; PD rings are weighed by their solid (their bore is the profile's).
- Rule B (`geom_checks.py`): an anchor rod in the grout is embedded (Tekla's grout has no holes); a nut / washer on its own rod touching the rod's corners (< 0.5 mm) is the thread; each rod must pass a hole in the base and cast plate (no grip check: concrete between them).

### Search result: the R12 inputs (`r10_inputs.py`)
- Per base, measured on R12's first rod and the parts under the plate: awith rods, aL, aup, ahr, ahw, ahdir (all x), anut, awash, gorder tekla, castd, gslope slope; the anchor gauges from the rods' own axes (R12's rod reference lines are 55 mm off the rods).

### Checks
| Check | Before (C07, ee9267c) | After |
|---|---|---|
| Row 1 R12 parts (web rebuild, 0.1 mm) | 48 / 720 (the base plates; 192 rods as a bolt group, 384 nuts and washers missing, 48 cast plates 30 mm off, 48 grouts near) | 720 / 720 |
| Row 16 | 4 / 24 (16 rods as bolts, grout near) | 24 / 24 |
| App vs R12 (`R12C01Test`, 0.1 mm, rods also by volume) | — | 744 / 744 parts; their weight 923.41 kg = Tekla 923.41 |
| Rule B | — | 0 failures: R12 C2020, R12 EGC2001, R12 STR9001 (1004), HEA300 defaults Y-hooks 2 nuts, IPE360 turned 30° with 6 rods hooked inward |
| App = web | — | `R12RebuildTest` 0 differences; `S7T144Test` + 5 t1042 cases; host tests 126 / 126 |
| Weight (rebuild, web) | 62,982.42 kg | 63,323.22 kg (app 63,323.36; Tekla 63,705.8): +340.8 kg (rods, nuts, washers as parts) |

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C07 · Tube crossing (Tekla 20 crossing): continuous brace, two halves, crossing gusset (owner 2026-11-27)

### Step 0: Tekla's own site
- [Tube gusset (20), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_20_help): 20's help also covers crossing braces (its Cross plates tab); the halves are connected like any brace (connection plate, end plates, Picture 5 = gusset to end plate, default 20) and use the same Brace conn / Bolts tabs as C05.
- So R12's crossings are Tube gusset (20) with three parts (continuous, half 1, half 2); our Ttgx (v69 "Tube crossing (tongues)") is the place for it. Tekla's own videos: none.

### Step 1: videos — the same as C05 (`tests/steel/videos/C05/VIDEO.txt`); neither shows a crossing (lighter model); nothing from the videos is used.

### Step 2: the Tekla package
- NC 6534 (16 pieces, HZ roof crossings): PL12 572.73 × 330.06, contour (0, 130.82) (49.85, 0) (425.18, 0) (572.74, 199.23) (522.89, 330.06) (147.55, 330.06), 8 holes d18 (two 2 × 2 groups, gauge 60, pitch 60): the hexagon of the rule below. Single-part drawings 6534, 6536, 6554 (HZ), 6514, 6507, 6522, 6523 (VL).

### R12 (52 crossings: 28 HZ roof, 24 VL wall; 52 crossing gussets PL12*318–334, 104 halves)
- The continuous brace runs through; each half ends at its own end point (as C05's tube end) with a 315 × 140 × 12 connection plate on its axis (150 inside, 165 out), two 100 × 44 × 5 end plates and 4 M16 (e 40, p 60, g 60, Tekla bolt length).
- **The crossing gusset**: each half has an edge square to it 20 before its end plate (half-length 70 each side); the outline is the hull of those corners and of each corner brought, along its half, onto the continuous brace's far face (−side × half its width). It lies beside the connection plates (12 thick) and passes through the continuous brace, which is slotted by it.

### Change, in web v70 (section "C07") and the app (`FamTG.cross70`)
- Ttgx Gusset tab, group "Crossing (Tekla 20)": **Tube end** = at the brace end (Tekla's rule above; v69's cut-back tongues for old models), **Gusset side**, **5 · Gusset to the end plate** (20); Bolts tab **Bolt length** = Tekla. Old models unchanged (tend '').

### Search result: the R12 inputs (`c07_q`)
- L, ins, e, p, g measured on the first half (as `c05_q`); tend 'end', blrule 'tekla', gshape 'tekla', side 1 at all 52.

### Checks
| Check | Before (C06, 7b1ec0e) | After |
|---|---|---|
| Row 7 R12 parts (web rebuild, 0.1 mm boxes) | 32 / 118: crossing gussets 0 / 52 (ROUGH), caps 32 / 66 (18 NEAR, 16 ROUGH) | 100 / 118: gussets 52 / 52, caps 48 / 66 (the same 18 NEAR at 0.1–1.7 mm, below) |
| Row 5 (the halves' plates and end plates) | 943 / 1,294 | 1,239 / 1,294 (the rest: the C06 gable nodes) |
| App vs R12 (`R12C07Test`, 0.1 mm) | — | parts 364 / 364, bolts 416 / 416, member bodies 156 / 156 |
| Rule B | — | 0 failures: R12 HZ6004, R12 VL crossing on line 6, SHS80*4 X at 60° (halves 330 from the crossing: at 230 the connection plate would clash with the continuous tube, also in Tekla), SHS120*5 X at 90° side 2 with 285 plates |
| App = web | — | `R12RebuildTest` 0 differences; `S7T144Test` + 4 t20x cases |
| Weight (rebuild, web) | 62,742.75 kg | 62,982.42 kg (app 62,982.56; Tekla 63,705.8) |

### Open (closed on R13, agent TUBES 2026-11-28)
- The 18 PL5 "crossing caps" (Gusset Plate PL5*32-93) are the end plates of VL6011-VL6014 at their upper ends, i.e. at the gable / end-frame nodes, not at a crossing: their 0.3 deg turn is the connection plate turned square to the gusset normal (C06 "Gable / end-frame nodes"), not IFC rounding. With gplane 'perp' all 18 match (0.002 mm), row 7 118 / 118.

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C06 · Tube gusset (20), the gusset: node gussets, single-brace gussets, fins (owner 2026-11-27)

### Step 0: Tekla's own site
- [Tube gusset (20), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_20_help): the gusset is 20's own part (part key 1). **Picture tab:** 1 / 10 the gusset's upper / lower edge from the connection plates; 2 corner angle; 3 / 7 "length of the edge of the gusset plate that is perpendicular to the uppermost / lowest brace"; 6 "length of the edges of the gusset plate perpendicular to the braces"; 5 "distance between the gusset plate and the brace; if the braces are sealed with end plates, between the gusset plate and the end plate", default 20; 8 / 9 main part to the first brace, between braces. **Gusset tab:** welded directly to the main part (default) / clip angles / connection plate; "Gusset plate shape: optimize the weight"; "Gusset plate position on the brace: in the middle of the brace (default) / on the top flange".
- So the node gusset is Tube gusset (20)'s own gusset (one component for 1–10 braces); no separate "node gusset" component is needed. Tekla's own videos: none for 20.

### Step 1: videos — the same as C05 (`tests/steel/videos/C05/VIDEO.txt`): the Gusset tab is not read in either video (lighter model); nothing from the videos is used.

### Step 2: the Tekla package
- NC 6532 (R3019's node gusset, 5 pieces): PL12 549.34 × 280.39, contour (0, 0) (549.34, 0) (549.34, 190.21) (426.53, 257.42) (339.32, 280.39) (199.32, 280.39) …, 12 holes d18 — the same outline as R12's IFC solid and as the rule below.

### R12 (250 gussets of row 6: 168 node gussets, 82 fins)
- Every brace has an edge square to it at **Picture 5 = 20 before its end plate** (plate tip + 140 for the 315 plates, + 110 for the 285 ones: 166 / 166 brace edges), its half-lengths 70 (half the plate width; 22 brace edges at 55 on one side: Picture 3 / 7).
- **The outline is the convex hull of those edges' corners and of each corner brought back onto the main part's web face, square to the face and along its brace.** It fits all 62 multi-brace node gussets (51 within 0.1 mm, 11 within 0.4) and all 104 single-brace PL12 gussets (within 0.1 mm); the 82 FLT12*140 fins already matched after C05.
- At the 6 gable / end-frame nodes (gussets that are their own assembly, marks 11 / 12 / 13) no plate is on its own axis: the gusset is centred on the braces (Gusset tab "middle of the brace", Tekla's default) and the plates lie beside it. Their vertical braces are skewed 4–60 mm out of the gusset's plane, and those 17 gussets stay within 0.2–4.3 mm (open).

### Change, in web v70 (section "C06") and the app (`FamTG.teklaOutline`)
- Ttg Gusset tab, group "Gusset plate shape": **Gusset shape** = Tekla (the rule above; v69's hull of the tongues for old models), **5 · Gusset to the end plate** (20), the brace edge's half-lengths **toward / away from the main part end** (default half the plate width), **Gusset plate position on the brace** = middle.
- One brace with Gusset shape Tekla: Tekla's gusset instead of v69's fin.

### Search result: the R12 inputs (`c05_q`, `c05_order`)
- gshape 'tekla' at every node and every PL12 single-brace gusset; gwa / gwb where R12's edge is shorter than half the plate width (22 ends: 55); gpos 'middle' where no plate of the node is on its axis (12 ends).

### Checks
| Check | Before (C05, bccb1e7) | After |
|---|---|---|
| Row 6 R12 parts (web rebuild, 0.1 mm boxes) | 82 / 250 (fins only; node gussets 15 NEAR, 153 ROUGH) | 233 / 250 (17 NEAR: the gable nodes) |
| App vs R12 (`R12C05Test`, gussets) | — | 230 / 230 (gable nodes apart: 3 / 18) |
| Row 5 plates at the C06 nodes | 27 / 82 | the same 27 / 82 (the gable nodes' skewed braces) |
| Rule B | — | 0 failures: R12 node R3019, R12 single gusset, HEA240 two braces 'middle', IPE360 V node with a shortened edge |
| App = web | — | `R12RebuildTest` 0 differences; `S7T144Test` + 4 t20g cases |
| Weight (rebuild, web) | 62,591.88 kg | 62,742.75 kg (Tekla 63,705.8); the 233 matched gussets 1,107.25 kg vs Tekla's 1,109.77 (e.g. the 32 PL12*213.4: 108.8 = 108.8) |

### Gable / end-frame nodes (R13, agent TUBES, 2026-11-28)
The 18 own-assembly gussets (marks 11 / 12 / 13) at the gable and end-frame columns: a strut (ST5005 / ST5006 / ST5007) and a wall brace (VL6009-VL6014) on one gusset, the strut skewed 0.82-9.0 mrad out of the wall (its Tekla reference line starts on the far column's centre, IFC placement), so the two braces are not in one plane. Measured on R13 with the IFC placements (Package_2 `out.ifc` = `Frame_28x53m_tekla_v3.ifc`: each plate's origin = its tip centre, X along its brace):
- **Gusset plane:** square to the strut (the brace most square to the main part): normal = strut × column axis, to 1e-6 at all 18 nodes.
- **Plates turned to the gusset:** every connection plate keeps its brace's direction and has its width in the gusset plane (normal = the gusset normal made square to the brace; e.g. VL6012 at 3419: plate N (0.99999, -0.00251, 0.00403) = (0.99996, -0.00897, 0) less its component along the brace). The end plates follow (they are boxes in the plate's frame, to the tube wall at the nearer corner; R13's 0.3 deg "turn" of the C07 caps is this, not IFC rounding).
- **The plates' plane (gusset ± 12) passes through the middle of the first brace's Tekla reference line** (its IFC start to its far end): 12.0000 mm from the gusset mid-plane at all 10 nodes whose first brace is a VL (VL6010 / VL6011 / VL6012, reference start 280.09 / 421.50 mm before the tube end). At the 8 nodes whose first brace is the strut (plate on its axis) this is the strut's own plane, as before.
- **A plate whose brace is off that plane crosses it at its own gusset edge** (Picture 5: plate tip + 140): VL6009 / VL6013 / VL6014 at 139.88-140.0 from the tip (all 8 strut-led nodes).
- **The first brace's plate (VL, 10 nodes) is 1.10-12.02 mm off its axis**, proportional to the strut's skew (1339 x the skew at the y = 5645 columns, 1296 x at y = 27925), toward no point of the model found: entered as a measured input (pofs), not a rule.
- **The gusset's brace edges:** Picture 5 is the least gap to the end plate, at the gusset face nearest it: the edge sits tf/2 x |sin tilt| nearer the tip (139.954 for 7.6 mrad, 139.995 for 0.8 mrad: all 36 VL edges in the plate's frame, ±70 across), its corners moved along the plate normal onto the gusset mid-plane.
- **Open (6 gussets, 0.126 mm):** at the strut-led nodes with the 9 mrad strut (3425, 3487, 3601, 3674, 3747, 4057) Tekla's main part edge (square to the strut) is 0.234 mm off the column web at the mid-plane (ours 0.108); at the VL-led nodes it is 0.101 inside (ours 0.000 from the plates' line, within 0.1). No point of the model was found that puts it there (the edge's plane meets the web 14 mm beyond the plates' plane at the strut-led nodes, 12 mm before the VL plane at the VL-led ones).
- **Rule B:** the 8 VL lead plates at the 9 mrad VL-led nodes stand 1.45-2.5 mm off the gusset along their bolts (R13: TKBOLT grip 25.8 / 26.7 against a 24 mm stack): Tekla's own geometry, reproduced (case t20g_r13_gable_vl_lead: 2 bolt-grip findings "air 2.3"). Every other t20 / t20g / t20x case: 0 failures.

**Change (web v70 sections "C05" / "C06", app `FamTG.gen` / `teklaOutline` / `nodeToff`):** Ttg Gusset tab, group "Gusset plate shape": **Gusset plane at a node** = Tekla (gplane 'perp': the rules above), **First brace modelled from (mm before its tube end)** (gmid), **Connection plate off the brace axis** (pofs, measured). Old models unchanged (gplane '').
**R13 inputs (`r10_inputs.py` `c05_gable`):** a node whose braces are not all in the gusset's plane gets gplane 'perp' (36 ends at 18 nodes); where no plate is on its axis the VL goes first with gmid (from R13: 273.3-283.7 / 421.9, Tekla's 280.09 / 421.50 within the 0.001 mm rounding) and pofs.

| Check (R13 rebuild, web, 0.1 mm boxes) | Before (main 5f16e60) | After |
|---|---|---|
| Row 5 (tube ends) | 1,239 / 1,294 (55 NEAR) | 1,294 / 1,294 |
| Row 6 (gussets) | 233 / 250 (17 NEAR, 0.2-4.3 mm) | 244 / 250 (6 NEAR, 0.126 mm) |
| Row 7 (crossings) | 100 / 118 (18 NEAR) | 118 / 118 |
| Bolts at the same position (R13 4,596) | 4,524 (groups 1,276) | 4,548 (groups 1,282) |
| App (`R13C05Test`) | gable nodes not asserted | plates / end plates 82 / 82, bolts 144 / 144, bodies 72 / 72; gable gussets 12 / 18 (6 open) |
| Weight (rebuild, web) | 64,005.59 kg | 64,005.36 kg (rows 5-7: 4,041.92 -> 4,041.83; Tekla's parts 4,044.29) |

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C05 · Tube gusset (20), the tube end: connection plate, end plates, slot, bolts (owner 2026-11-27)

### Step 0: Tekla's own site
- [Tube gusset (20), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_20_help) (also [2024](https://support.tekla.com/doc/tekla-structures/2024/conn_20_help)): connects 1–10 hollow braces to a beam or column with a gusset plate; "bolts the braces to the gusset plate using a connection plate and an optional tongue plate"; "the hollow braces can be sealed with end plates". Part key: 1 gusset, 3 tongue plate, 6 connection plate, 7 end plates (seal plates).
  - **Picture tab:** 4 "Brace length on the connection plate", default 150 mm; 5 "Distance between the gusset plate and the brace (the end plate)", default 20 mm; 1 / 10 gusset edges; 2, 3, 6, 7 gusset shape.
  - **Brace conn tab:** Connection plate t / b / h (default t 20); End plates (default t 5); brace connection types (welded / bolted / notched); "Cut in bracing": width "where t is the thickness of the connection plate" and length; connection plate cut or brace notched; one or two connection plates; end plate shape (square / round) and edge distance.
  - **Selection order:** main part, then the braces (first, second, …).
- So R12's names are Tekla's: "Connection Plate" FLT12*140 = 20's connection plate (no tongue plate); "Gusset Plate" FLT5*100 = its end plates (the IFC names them after the gusset part type).
- Tekla's own videos: none found for 20 (the "Tekla Software" hit is Multiple stiffeners 1064, C20).

### Step 1: videos (`tests/steel/videos/C05/`)
- `find.py`: Tekla's page above, then YouTube "TUBE GUSSET 20" (Z5SVpvwDdv8) and "[Tekla Structures 2020] Tube Gusset" (igIjArVFNn0); `gemini_read.py` on both, Brace conn tab. Values in `VIDEO.txt`.

### Step 2: the Tekla package
- NC 6508 (380 pieces): connection plate 315 × 140 × 12, holes d18 at 40 / 100 along × 40 / 100 across (gauge 60). NC 6512 (42): 285 × 140 × 12, holes at 30 / 80 × 45 / 95 (gauge 50). NC 1 (794): end plate 44 × 100 × 5. Single-part drawings 6508, 6512, 1.

### R12 (456 tube ends; row 5 = 352 Ttg ends + 104 crossing halves of row 7)
- Every brace solid ends exactly at its own end points (Tekla cut it there) and lies on its reference line; SHS100*3 with square corners.
- Connection plate on the tube axis, 150 inside, 165 (or 135) out; slot = the plate (12 wide, 150 long). Two end plates 5 thick on the tube's end face, each from the plate to the tube wall (100 × 44).
- 4 M16 8.8 L50 (grip 24 = plate + gusset): 40 + 60 (30 + 50) from the plate's tip, gauge 60 (50); head point on the plate face.
- The plate plane: v69's automatic choice at 272 ends; the rafter's plane at 80 strut ends (single struts on a rafter top: Tekla's plate is in the rafter slope, v69 stood it vertical).
- At a node (several braces on one gusset) the first picked brace's plate is on its own axis; the others lie against the same gusset, off their axes by 9.4 / 11.3 / 46.9 mm (R12's lead = the brace whose plate is on its axis).

### Change, in web v70 (section "C05") and the app (`FamTG`, `StProf`, `TeklaWeight`)
- Ttg options (old models unchanged): **Tube end** = at the brace end (as Tekla); **Connection plate position** = against the gusset (at a node); **Gusset side**; **Gusset plane** adds Vertical; Bolts tab **Bolt length** = Tekla. In 'at the brace end' mode the slot is Tekla's (t × the length inside) and the head point is on the plate face.
- Parametric SHS / RHS written in Tekla's `*` notation have square corners (r 0), as Tekla's IFC; v69's own names (SHS80x5) keep r = 2 t.
- Weight: the hole fill now measures on the part's own mesh (rays; the drilled hole is stBolts' 12-gon), so a page that builds many models leaks no Manifold objects (the S10 portal golden crashed); same numbers as before (tab 2.47, cleat 1.10); app = web.

### Search result: the R12 inputs (`tools/golden/r10_inputs.py` `c05_q`, `c05_order`)
- Per end, measured on R12: L, ins, e, p, gauge, plane, side; tend 'end', tpos 'gusset', blrule 'tekla'. The node's first brace (plate on its axis) goes first in the list (Tekla's pick order).

### Checks
| Check | Before (ce01af4) | After |
|---|---|---|
| Row 5 R12 parts matched (web rebuild, 0.1 mm boxes) | 0 / 1,294 (584 MISSING) | 943 / 1,294 (0 MISSING); the rest: 104 crossing-half plates + their end plates (row 7, C07) and the ends at 6 own-assembly gusset nodes (C06) |
| App vs R12 (`R12C05Test`, 0.1 mm) | — | plates 916 / 916, bolts 1,264 / 1,264, member bodies 632 / 632 (the C06-node ends counted apart: plates 27 / 82) |
| Brace bodies (web) | HZ 96 / ST 68 / VL 56 SOLID DIFFERS | 228 / 228 MATCHED (box 0.0, volume 0.999–1.001) |
| R12 bolts on the same line | 2,450 of 4,548 (2,096 same length / grade) | 3,834 (3,480) |
| Rule B | — | 0 failures on 4 cases (R12 node R3019, R12 single strut, HEA200 + SHS80*4 at 45°, IPE300 V node with SHS120*5) and on every earlier case |
| App = web | — | `R12RebuildTest` 0 differences; `S7T144Test` + 4 t20 cases; host tests 124 / 124 |
| Weight (rebuild, web) | 62,516.10 kg | 62,591.88 kg (Tekla 63,705.8): +75.8 kg from the square-cornered SHS braces and the row-5 parts now made as Tekla's |

### R13 (agent TUBES, 2026-11-28)
- The 55 row-5 parts left NEAR on R13 (plates and end plates at the 18 gable / end-frame nodes) all match with C06's gable-node rules (plates turned square to the gusset normal; the plates' plane through the first brace's middle): row 5 1,294 / 1,294; app `R13C05Test` asserts them (82 / 82 plates, 144 / 144 bolts, 72 / 72 member bodies).

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C20 · Column with stiffeners (186) at the mezzanine column webs, and row 12 (owner 2026-11-26)

**Scope (owner):** the column stiffeners FLT10*70 / FLT10*90 (Top / Bot, FS / NS) at the mezzanine columns, and the shear tab 186 makes on the column web; where R12 has 186 (tab + column stiffeners together), 186 replaces 146 in row 12. No other connection touched.

### Step 0: Tekla's own site
- [Column with stiffeners (186), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_186_help) (also [2024](https://support.tekla.com/doc/tekla-structures/2024/conn_186_help), the same text):
  - **Picture tab:** 1 "Cut of the secondary part … creates a gap between the main part and the secondary part", default 20; 2 "Size of the strip made to the secondary part flange. The cut of the flange is defined from the shear tab edge. The flange is automatically stripped when the shear tab crosses the flange", default 20; Beam end cut (Automatic / Square / Bevel, default Bevel); Beam flange cut (Bevel / Square, default Bevel).
  - **Plates tab:** Tab plate t, b, h; shear tab chamfers 1 / 2 and type; position.
  - **Stiffeners tab:** Top NS / Top FS / Bottom NS / Bottom FS (t, b, h); orientation (default parallel to the secondary part); creation (default: created; Automatic; not created); shape (default line chamfered; square; gap for the web rounding); **Stiffener gap** 1 "distance from the edge of the flange to the edge of the stiffener", 2 "size of the gap between the flanges and the stiffener"; positions 1–5; chamfer 1 / 2, **default 10 mm**; chamfer type (none / line / convex / concave / line and arc).
  - Bolts tab (as 146: horizontal position, edge distance, number, spacing, vertical position Top / Middle / Below, delete, staggering, orientation), Haunch, Notch, Doubler plate, General, Welds.
- [Shear plate simple (146), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_146_help) and [End plate (144), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_144_help): the same Bolts tab and the same stiffener names (C13).
- Tekla's own videos: `find.py` found "Stiffener and Gusset Plate Width Tolerance" (channel Tekla Software, [qvQZWnkhhas](https://www.youtube.com/watch?v=qvQZWnkhhas)); its frames show **Multiple stiffeners (1064)**, not 186, so Tekla has no 186 video that was found.

### Step 1: videos (`tests/steel/videos/C20/VIDEO.txt`)
- `find.py` → Tekla's page above, then YouTube: [lYG_CPzBR40](https://www.youtube.com/watch?v=lYG_CPzBR40), [XdvAYaGJ5OY](https://www.youtube.com/watch?v=XdvAYaGJ5OY), [ebPk5Jc3ENI](https://www.youtube.com/watch?v=ebPk5Jc3ENI) and Tekla's qvQZWnkhhas.
- > **Gemini model used (2026-11-26):** the three YouTube videos were read with the main model (gemini-flash-latest). Tekla's qvQZWnkhhas was read with the **lighter model** (gemini-flash-lite-latest; the main model's daily quota was spent, 429); the lite model called it a 186 dialog, and the Apify frames show Multiple stiffeners (1064) instead: not used, no re-read needed.
- Apify frames of a real 186 Stiffeners tab: lYG_CPzBR40 01:14–03:14 (`frames_lYG_CPzBR40`); 02:14 is the video panel of C20.png.
- Result: every video leaves the stiffener t / b / h blank (computed by Tekla); none shows the gaps, the chamfers or the strip. The only two-source agreement is "Bottom NS blank". So the starting values are Tekla's site defaults (Picture 1 = 20, 2 = 20, chamfer 10 × 10 line) and the targets are R12's parts.

### Step 2: the Tekla package
- NC 4511 (C20 tab): 210 × 150 × 10, holes d18 at 55 / 115 from the welded edge, rows 50 apart; NC 4501 (EGC2002 tab): 210 × 100 × 10, one column at 55.
- NC 4509 / 4510 (stiffeners FLT10*70) and the FLT10*90 ones at EGC2002: 296 / 196 long, corner chamfers 5.6 / 4.2 on the web side, weld bevels on three edges.
- Assembly drawings C2013, C2020, EGC2002: tab and stiffener positions, beam gap 20.

### R12 (all 68 stiffeners, 24 column-web shear tabs)
| | R12 | Fits |
|---|---|---|
| Stiffeners | 60 FLT10*70 on 15 C20 columns, 8 FLT10*90 on EGC2002 (2 sets) | t 10; width 70 / 90 (set; the outstand is 71 / 97); length = clear depth − 2 × 2 (**Stiffener gap 2 = 2**); flush with the secondary's flange outer faces; NS = the secondary's side; web-side corner chamfers 5.6 / 4.2 (0.7 × the column web, on the root face); the web edge and both flange edges prepared for a K weld (45°, t / 3 from each face, root t / 3) |
| Shear tabs | 20 FLT10*150 on C20 webs, 4 FLT10*100 on EGC2002 | tab from the web face, b 150 / 100, h 210; M16 8.8 L45, 2 × 4 (55 / 115, rows 50) and 1 × 4 (55), centred (Middle 0), grip 18 |
| Beams | BI324-8-250-12 and BI320-8-120-10 | web 20 from the column web (Picture 1 = 20); **both flanges stripped to the near side stiffener's edge + 20** (90 / 110 from the web face, Picture 2 = 20), also at the second beam of a column, which shares the first one's stiffeners |
| Not reproducible | 3 stiffener sets (12 plates) at C2019 and the two C2023 joints; 6 tabs (3615, 3620, 3688, 3693, 3761, 3766) | the beams there, EB4006 / EB4008, have flanges only and no web in R12: no member, so no secondary part to pick (R12 data) |
| Bolt heads | 16 of 18 joints on the beam's Y × X side (C14's rule) | joints C2014 / EB4009 and C2016 / EB4009 have them on the other side: Bolts tab **Bolting direction 2** there |

### Change, in web v70 (section "C20") and the app (`Fam.st` → `colStiff186`, `strip186`)
- New catalog component **T186 Column with stiffeners (186)** with Tekla's tabs: Picture (gap, t, **2 = strip**), Plates (Tab plate t, **b**), Stiffeners (Tekla's groups, including Stiffener gap 1 / 2 and "Welds (stiffeners): K preparation"), Haunch / Notch off, Bolts, **Doubler plate** (off), General, Welds.
- v69's T186 stays for old models: the v70 behaviour applies when Stiffener creation is set.
- Stiffeners: between the main part's flanges at the secondary's flange levels; t default max(8, secondary tf); b default = outstand − gap 1; length = clear depth − 2 × gap 2; chamfer default Tekla's 10, never less than a rolled main part's root radius (rule B: a 10 chamfer cuts into an HEA300's r 27); NS on the secondary's side; K preparation when set.
- Flange strip: both secondary flanges cut square to the beam, the full width, to Picture 2 (default 20) past the near side stiffener's outer edge, also when that 186 creates no stiffeners (the second beam at a column).
- A skewed secondary's tab ends on the main part's web face.

### Search result: the R12 inputs (`tools/golden/r10_inputs.py` `c20_q`)
- 18 joints → T186 (row 20): t 10, tb 150 / 100, bolts as measured (eh 35 / 45, gap 20 / 10 in v69's tab rule), refV Middle 0; Stiffeners: created at the first beam of a column, "not created" at the second (with the same sizes, for the strip), line shape, gap 2 = 2, t 10, b 70 / 90, chamfer 5.6 / 4.2 line, K; bdir 2 at the 2 joints above.
- Every input is measured from R12's parts (no fitting constants).

### Checks
| Check | C20 (row 20) before → after | C12 (row 12) before → after |
|---|---|---|
| Components | 0 → 18 T186 | 22 T146 → 4 T146 (R12 9–12: stair posts STR9001–9004 to the stair beam STB9002; inputs unchanged) |
| R12 parts, web rebuild | stiffeners 0 / 68 → 56 / 68 at box 0.0 mm, volume 1.000–1.002 (12 = R12 data, above); tabs (in row 12 before) 18 / 18 → 18 / 18 | 22 / 28 → 4 / 10 (the same 4 146 tabs at box 0.0; the 6 un-bolted tabs MISSING as before) |
| App, `R12C20Test` (vs R12 itself, 0.1 mm) | plates 74 / 74, bolts 128 / 128 (point, axis, length, grade), member bodies 36 / 36 | plates 4 / 4 as before; their 16 bolts and 2 of 8 member bodies were not reproduced before C20 either (bolts 5 mm off, L 50 vs Tekla 40: a row 12 item of its own) |
| Member bodies, web rebuild | EB BI324 beams 7 INPUT EQUAL, SOLID DIFFERS (volume 1.015–1.019) → 7 MATCHED (1.000); EB BI320 3 + 2 → 5 MATCHED (1.000–1.001) | — |
| Bolts, web rebuild | M16 on the same line 674 → 802 of R12's | — |
| Rule B (`build/c09/case_t186_*-web.json`) | 5 cases (R12 C2020, R12 EGC2002, HEA300 / IPE300, HEB240 / IPE240 Tekla defaults, HEA260 / IPE270 skewed 15°): 0 failures; the 13 C02 / C09 / C13 / C02h cases still 0 | — |
| Golden (app = web) | `S7T144Test`: the 5 t186 cases (every body's volume and box, bolts, welds) + the 16 earlier cases; `R12RebuildTest`: app = web on the whole R12, 0 differences | |
| Weights vs Tekla (`st.tkW`) | stiffeners 1.59 / 1.35 kg each = Tekla (56 plates, K preparation included); tabs 2.32 / 1.57 vs Tekla 2.47 / 1.65 kg: ours are weighed with their bolt holes (the open component-hole item in "Weights") | — |

Checker fix on the way (`geom_checks.py`, rule 4): a part wholly past the shank's end (EGC2002's column flange, 45 mm beyond a 45 mm bolt) was counted as drilled ("air 61 along the shank"); now only parts the shank reaches count.

### Follow-up (owner, 2026-11-27: flange cut-back as R12 and chamfer max(10, r) approved)
- **The 12 stiffeners not reproduced** (C2019, C2023 × 2; `docs/steel/parity/C20_missing.png`): R12 and the drawings agree. Assembly EB4006 is one FLT12*250 top flange and EB4008 one bottom flange (3 Nos. each, drawings EB4006 / EB4008), with no web: the VL6005 / VL6006 bracing gussets PL12*214 sit where the web would be. C2019's drawing still lists tab 4506 and stiffeners 4507–4510, and the tabs have no bolts. So 186 was applied while the web existed and the web was deleted afterwards. 186 cannot be made again there (it needs the secondary beam); not fixed. A fix belongs in the Tekla model (put the webs back, or delete the 186s there).
- **Stair posts (row 12, the 4 remaining 146 joints):** Tekla's Bolts tab as C14 (Middle 0, horizontal edge 35, beam gap 20, tab b 150) and Tekla's bolt length in 146 (grip + nut + washer + 5, up to 5; the earlier approximation ceil((stack + 1.5 d + 2) / 5) × 5 gave 45 for grip 16): plates 4 / 4, bolts 16 / 16 (L40), member bodies 8 / 8 (`R12C20Test`). R12's C14 and C20 joints are unchanged (45 by both rules); C14's other-size golden cases with an IPE240 secondary now get L40 (grip 16.2) instead of 45.
- **Weights:** the tabs now weigh like Tekla (2.47 / 1.65 kg; gross rule above).

### Status
Delivered for the owner's phone check; ✓ only after the owner's OK.

## C12 / C20 / C14 on R13 · the fixed girders EB4007 at C/D/E 5-6 (owner 2026-11-28; agent R13, branch r13-conn)

**Scope:** R13's change (see "Reference model: R13"): the 3 mezzanine girders EB4007 at x 26,498 / 39,693 / 52,838 between the columns at y 22,355 (C2022 / C2022 / C2017) and y 27,925 (C2024 / C2024 / C2021) now have their web FLT8*300 (4518), bolted to the column shear plates (C12's 6 tabs, now drilled: 4515 at y 22,355, 4514 at y 27,925) with 8 × M16 8.8 L45 each. So the 186 (C20) at those 6 joints has its secondary again, and the 12 stiffeners R12 could not place (C2021, C2024 × 2: Top / Bot NS / FS FLT10*70) are made. C12 here = row 20 (the 186 tab is Tekla's 146-style shear plate); row 12 keeps the 4 stair-post 146 joints.

### Step 0 / 1: Tekla's site and videos
As "C20" and "C14" (186 / 146 help pages: Picture 1 = gap between the main part and the secondary, Bolts tab horizontal edge distance, Plates tab b). No new video: nothing here depends on a dialog value that R13 does not show itself.

### Step 2: R13 and the package (what Tekla did)
- **Tekla's web is 30 mm along y.** EB4007's web runs y 22,409 – 27,931; EB4006's (the same girder on the other side, and every R12 186 beam) runs 22,379 – 27,901: 20 from each column web face (Picture 1 = 20). Same length 5,522 (the assembly drawing EB4007: web 5,522, flanges 5,382). The flanges are unchanged (22,449 – 27,831, the 186 strip 70 + 20 from each web face). So the web, with its bolt group, was placed 30 mm too far in +y: Picture 1 = **50** at C2017 / C2022 and **-10** at C2021 / C2024.
- **The bolts follow the web, not the tab:** 35 from each web end (22,444 / 22,504 and 27,896 / 27,836), 60 apart. The tab (150 from the column web face, unchanged) gets them at **85 / 145** (NC 4515, a 150 plate: the 145 hole, d18, breaks out of the tab's end by 4 mm) and **25 / 85** (NC 4514) from its welded edge, against 55 / 115 on every other tab (4506). This is why R13 reads these tabs as two new marks.
- **R13's own rule B** (`geom_checks.py` on R13's mezzanine, 107 connections): 6 failures, all here.
  - 3 × OVERLAP: the web runs 10 mm past the C2021 / C2024 column web face, through the whole 8 mm web (18,176 mm³ = 8 × 8 × 284, mean depth 3.94 mm; 2 mm stick out on the far side between the FS stiffeners).
  - 3 × BOLTS grip 18 vs 8: the groups at C2017 / C2022; the checker reads the tab beside the hole on the bolt line, and at the 145 hole the tab is not there (the hole is open at the tab's end), so only the 8 mm web counts.
  - Both are in Tekla's model as exported (a web copied 30 mm off). In Tekla: move the 3 webs 30 mm in -y (Picture 1 = 20 both ends); the tabs then get 55 / 115 holes (4506) and the clash goes. Owner's decision; nothing in R13 is changed.

### Change, in web v70 (`web/v70/c20.js`, section `// == C20 ==`) and the app (`Fam.st`)
- **Inputs** (`r10_inputs.py c20_q`): Picture 1 = the secondary's own end from the main part's web face, and the Bolts tab's horizontal edge distance from that end (Tekla's 146 / 186 dimension). R12 could not tell this from "the tab end less the edge" (gap 20 + eh 35 = tab 150 - eh 35 at every R12 joint), so v69's tab-based reading gave the EB4007 joints gap 80 / eh 5 and gap -40 / eh 65: our 186 then cut 30 mm off Tekla's web at C2017 / C2022 (`R13C20Test`: 72,431 mm³). Now gap 50 / -10, eh 35 at the six; every other joint keeps gap 20, eh 35 (EGC2002's 10 / 45 becomes 20 / 35: the same bolts, the beam end where it is).
- **186 with Picture 1 < 0** (web `web/v70/c20.js`: a FAM.ST wrapper that runs the 186 with gap 0, edge + gap and the tab length kept; app `Fam.st`: the end cut at max(gap, 0); only T186 with Stiffener creation set): the secondary is cut at the main part's web face, never into it (rule B); the bolts stay at Picture 1 + the edge distance. So our rebuild is Tekla's EB4007 less its clash.
- Not reproduced on purpose: the clash itself. Reproduced as Tekla: the open 145 hole (it is Tekla's NC; our rule B does not flag it for a component bolt, whose axis is 5 mm inside the tab).

### Checks
| Check | before → after |
|---|---|
| `R13C20Test` (app vs R13, 0.1 mm) row 20 | plates 92 / 92, bolts 176 / 176, member bodies **45 / 48 → 48 / 48**; the reference at a joint where Tekla's secondary runs into the main part is Tekla's part cut at the main part's face, and the test asserts those clashes are exactly the 3 EB4007 / C2021-C2024 joints at 18,176 mm³ each |
| `R13C20Test` row 12 (stair posts, 146) | 4 / 4, 16 / 16, 8 / 8 (unchanged) |
| `R13C14Test` (row 14, 68 joist tabs) | tabs 68 / 68, bolts 272 / 272, joists 68 / 68, girders 66 / 68 as on R12 (the 2 EB4005 ends stripped by EGC2002's 186, not built in the C14-only run): **nothing changed on R13** |
| Web rebuild (`R13-REPORT.md`) | EB BI324 members 7 + 3 INPUT EQUAL, SOLID DIFFERS (box 30.0) → **10 / 10 MATCHED** (all 839 members now MATCHED) (the 3 EB4007 against R13 less its clash, box 0.0; `r10_compare.py` `tekla_clash`); rows 12 / 14 / 20 reproduced as before |
| App = web (`R13RebuildTest`) | 6,864 bodies, 1,369 connections, 0 differences |
| Rule B, our rebuild (`build/R13_app.ss`, the mezzanine y ≥ 16,000: 504 bodies, 169 connections) | **0 failures** at C12 / C20 / C14 (4 others: stair railings / stanchions, row 18, also in R13 itself); R13 itself, same region: the 6 above + those 4 |
| Rule B, golden cases (`build/c09/case_t186_*`) | 6 cases 0 failures, new **`t186_r13_c2021_eb4007`** (Picture 1 = -10: the beam ends on the column web face, bolts 25 / 85); `S7T144Test` app = web on it |
| Weight (web rebuild, on main with C08 / C10) | 64,005.59 → **64,005.41 kg** (-0.18: Tekla's 10 mm clash taken off the 3 webs); Tekla 64,023.4 kg (list) / 64,017.49 kg (`st.tkW`) |

### Emulator
`C20RecordingTest` now places R13's C2021 / EB4007 (Tekla's web 22,409 – 27,931), the 186 through its dialog with R13's values (Picture 1 = -10, strip 20; tab 10 × 150; stiffeners created, 10 × 70, gap 2, chamfer 5.6, K; Bolts M16 4 × 2, e 30, pitch 50 / 60, edge 35, Middle 0), checks the beam ends on the column web face (27,921), orbits, orthographic plan, saves; then Top NS b 50 + Modify. `parity_png.py C20`: R13 | Tekla's EB4007 drawing (Package_2) | video | app.

### Status
Waiting for the owner's phone OK; not marked.

## C13 · End plate (144) at the mezzanine, girder → column flange (owner 2026-11-26)

**Owner's decision (2026-11-26):** C13 is the 144 only. The column stiffeners FLT10*70 / FLT10*90 are Column with stiffeners (186)'s and come next, as their own connection (replacing row 12's 146 there).

### Step 0: Tekla's own site
- [End plate (144), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_144_help), Stiffeners tab:
  - stiffeners in the main part: Top NS, Top FS, Bottom NS, Bottom FS (t, b, h);
  - orientation; creation (Automatic / created / not created);
  - shape (line chamfered / square / gap for the web rounding);
  - positions 1–5 (gaps to the beam web and flange edges);
  - chamfer 1 / 2, whose default is "the radius of the profile", and chamfer type.
- [End plate (144), 2024](https://support.tekla.com/doc/tekla-structures/2024/conn_144_help): the same tab, with chamfer defaults of 10 mm.
- [What's new in components, 2025](https://support.tekla.com/doc/tekla-structures/2025/rel_improvements_in_components): the "radius of the profile" default chamfer, which this note gives for Stiffener (1003).
- [Shear plate simple (146), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_146_help): its Stiffeners tab makes only an "opposite web stiffener".
- [Column with stiffeners (186), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_186_help):
  - a square shear tab "welded to the main part web and stiffeners"; stiffeners Top / Bottom NS / FS;
  - **Stiffener gap**: "distance from the edge of the flange to the edge of the stiffener" and "gap between the flanges and the stiffener";
  - positions 1–5 as in 144.
- Videos: none of Tekla's own videos found for 144's or 186's Stiffeners tab (search of support.tekla.com / help.trimble.com).

### R12 (all 84 stiffeners; R10's grouping was a hint only)
| Where | Joints | Parts | Fits |
|---|---|---|---|
| Mezzanine girder EB (BI320) → column C20 flange: End Plate PL16*120 (Tekla name "End Plate " with a trailing space), 16 × 120 × 430, ext 55 / 55; M16 8.8 L50, 2 × 4 at 60, rows 30 / 100 / 330 / 400 from the top | 6 | girder side "Top Stiff." / "Bot Stiff." FLT10*50: 2 per joint, against the extended end plate in the girder web plane, 50 × 55, clip 15 × 15, chamfer 12.5 | **144**: Haunch tab plates (as C09) |
| The same 6 columns and 9 more C20 columns (all 15) | 15 | "Top FS / Top NS / Bot FS / Bot Ns" FLT10*70: 296 × 70 × 10, square, 2 mm from each column flange, 1 mm in from the flange edge, flush with the **BI312 web-side beam's** flanges (bottom at 3676: 4 mm below the 144 girder's bottom flange) | **186** at the BI312 beam on the column web (its shear tab FLT10*150, stiffener gaps 1 and 2): one rule for all 15; 144 would need a non-default 4 mm bottom gap at 6 of them and could not explain the other 9 |
| Gable columns EGC2002 (2) | 2 | FS / NS FLT10*90 at shear-plate joints | 186 (or 146) at those joints |
| Mezzanine column MBC2001 standing on the girders: End Plate PL16*120 | 2 | "Top / Bot Stiff." FLT10*50 | 144, column on beam (R04: row 15 "Cap 39") |

**Input bug found and fixed:** `r10_inputs.py` took the name "End Plate " (trailing space) as Cap 39, so all 8 PL16*120 end plates were rebuilt as T39 (row 15) and row 13 had no component. Now the 6 EB girder end plates are T144 (row 13); the 2 MBC2001 column end plates stay with row 15.

### Step 1: videos (tools/video, its first real use)
> **Gemini model used (2026-11-26):** gemini-flash-lite-latest read all three videos. gemini-flash's free tier (20 requests a day) was used up by the first attempts. When the quota resets, re-read the values marked one-source or unread with gemini-flash (`GEMINI_MODEL=gemini-flash-latest`).
- `find.py`: Tekla's own pages first (conn_144_help 2025 / 2024: the Stiffeners tab text, no embedded video or animation), then YouTube (Tekla's own channel "Tekla Software" has no 144 Stiffeners video). Gemini's Google Search grounding has no quota on this key, so `find.py` reads the pages directly.
- `gemini_read.py` on the 3 best candidates:
  - pass 1 at low resolution for the time spans;
  - pass 2 at high resolution on those spans, in 60 s pieces;
  - the free tier's 20 requests a day on gemini-flash were used up, so the lite model read them; the result records the model.
- What was read, and what two sources agree on: `tests/steel/videos/C13/VIDEO.txt`.

### Step 2: the Tekla package
- **NC 4512 (end plate):** 430 × 120 × 16, holes d18 at 30 / 100 / 330 / 400 × 30 / 90.
- **NC 4513 (Stiff.):** 55 × 50 × 10, clip 15 × 15, chamfer 12.5 × 12.5.
- **NC 4509 (186's column stiffener):** 296 × 70 × 10, with 5.6 corner chamfers and weld bevels, which R12's IFC solid does not show.
- Assembly drawings EB4002 and C2015.

### Step 3: the R12 inputs (row 13, 6 joints)
- **End plate:** t 16, ext 55 / 55 (1 = −55, 2 = −55), gap 0.
- **Bolts:** M16 8.8, 2 × 4, gauge 60, side 30, e 30, s = 70 230 70; Tekla bolt length (L50); bolting direction 2.
- **Haunch tab:** Top / Bottom plate 10 × 55 × 50 (b along the end plate, h along the girder), chamfer 12.5 line, created. These are R12's girder-side "Top Stiff." / "Bot Stiff.".
- **Stiffeners tab:** not created (186's, above).

### Step 4: 144 Stiffeners tab with Tekla's fields (web v70 section "C13", app `Fam.stiffeners`)
- **Fields:** Top NS / Top FS / Bottom NS / Bottom FS (t, b, h); orientation (parallel to the secondary / perpendicular to the main part); creation (Not created (v69) / Automatic / created / not created); shape (line chamfered / square / gap for the web rounding); positions 1–5; chamfer 1 / 2 (default the root radius) and chamfer type.
- **Geometry:**
  - a stiffener's outer face is flush with the secondary's flange outer face, less its gap 2–5;
  - it spans the main part's clear depth (h, blank = all, centred) and runs from the web face + gap 1 (+ the root radius for "gap") to the flange edge (b);
  - t defaults to the secondary's flange thickness;
  - it is trimmed at the flanges' inner faces (a tilted "parallel" stiffener);
  - near side = the main part's +es side.
- The default "Not created (v69)" keeps every existing 144; v69's own `stiff` stays for old models.

### Checks
| Check | Result |
|---|---|
| Web rebuild vs R12 (R12-REPORT rows 13 / 15) | 6 / 6 end plates and 12 / 12 Stiff. plates at box 0.0; +48 bolts with the same point, length and grade (M16 8.8 L50). Before: 0 end plates as 144 (2 of 8 matched as Cap 39), 12 Stiff. MISSING |
| App `R12C09Test` row 13 | plates 18 / 18, bolts 48 / 48, member bodies 12 / 12 (≤ 0.001 mm) |
| App vs web, whole R12 (`R12RebuildTest`) | 0 differences; the Cap 39 bolt difference seen with C02 was these end plates |
| Cases (`tools/golden/cases/t144.js` t144_c13_*) | R12's joint; HEA300 + IPE360 with the default stiffeners; HEM300 + IPE450 at 8°, parallel, "gap" shape, gaps 5 / 4 / 4, t 15, b 120; HEB400 + IPE500 at 5°, perpendicular, concave 20 × 15, automatic, h 300: 0 rule-B failures; app = web (`S7T144Test`) |
| Weights vs Tekla (st.tkW) | Stiff. plates 0.20 kg vs 0.21 (12 plates: 2.40 vs 2.52; the chamfer weighting differs, as C09); end plate 6.24 vs 6.48: Tekla does not take bolt holes off, and our rule only skips holes made by imported TKBOLT groups (open item for the Weights rule) |

**Emulator** (`C13RecordingTest`, CI 45875510138; image `docs/steel/parity/C13.png`):
- R12's joint through the dialog (Picture, Haunch, Stiffeners "not created", Bolts), Pick parts, orbit, saved `c13_case.ss`;
- then the Stiffeners tab created (square, t 10, b 70), Modify, orbit, saved `c13_stiff.ss`; then Top NS b 50, Modify, orbit;
- landscape orthographic stills. The activity now keeps its model on rotation (`configChanges`): before, turning the phone recreated it and lost the model.

### Status
Delivered; waiting for the owner's phone OK; not marked.

## C02h · Eave haunch (our own component), at each eave with End plate 144 (owner 2026-11-26)

### References
- **The owner:** the eave haunch is exploded in Tekla (plain plates, no component symbol). Tekla itself cannot say which component made it, so R12's geometry is the truth.
- **R12, all 48 eaves** (24 at the BI320 frame columns, 24 at the BI220 gable-end columns):
  - the web's far corner is **2,000 from the column axis** at both column sizes (1,820 / 1,870 from the end plate);
  - the web's plumb depth at the end plate (at the column) is 82.926 (BI320) / 82.900 (BI220): **one setting, 82.91**, reproduces both within 0.02;
  - the web is t 8, a triangle under the rafter's underside;
  - the flange is 10 × 150 along the web's lower edge, with plumb ends at the end plate and at the far corner;
  - welds (a 6): web to rafter flange, both sides, 1,866.4; web to end plate, both sides, 82.9; flange to web, all round, 3,789.1; flange to end plate, 2 × 71 on top and 150 underneath; flange end to rafter flange, both sides, 150;
  - no cut of the rafter.

### Step 1: Tekla components tried
- **Eaves haunch (102)** (help `conn_102_help_eaves_haunch`). Objects: end plate, compression / Morris / rib stiffeners, cap plate, vertical and horizontal haunch plates, bolts.
  - Its **Haunch length** ("horizontal distance from the center line of the column to the intersection between the haunch flange and the bottom flange of the rafter") fits R12 exactly: 2,000 at both column sizes.
  - None of its depth settings is one value over R12:
    - Picture 5 ("vertical dimension of the haunch plate from the rafter flange"; the picture draws it as the haunch's whole height, from the far corner down to the bottom at the end plate) is 496.72 / 508.06;
    - Parameters 2 ("from the intersection between the rafter and column center line to the bottom of the haunch plate flange") is 154.81 / 166.15 (219.48 / 217.01 extended to the column axis).
  - 102 also always makes its own end plate and stiffeners. R12's eaves have 144's end plate and none of 102's stiffeners.
  - So 102 reproduces R12 only with a different depth per column size, plus parts R12 does not have.
- **Haunch (40)** (help `conn_40_help`, read): a haunch made from a profile or plates under a beam. It is not an eave (column-to-rafter) component, and its settings are not from the column axis.
- **Videos:** the two eave videos (2FK1f5_Nzj4, MjAJSPlILsY) could not be read (Gemini dropped the connection or answered 503; YouTube blocked Apify). This is noted, not hidden.

### Step 2: our own component, "Eave haunch" (key Teh, code C02h)
The fewest fields that reproduce all 48:
- **L, Haunch length**: from the column axis, horizontal, to where the haunch flange meets the rafter's bottom flange (Tekla 102's own definition);
- **D, Depth at the column**: the web's plumb depth at the end plate, below the rafter's underside;
- **Haunch web t**;
- **Haunch flange t and width**.

R12's values are L 2,000, D 82.91, web 8 and flange 10 × 150; they are also the defaults.

### Input fix found on the way (all R12 built-up members)
`r10_inputs.py` read each plate's frame from Tekla's NC data (`ncF`), whose directions are rounded to 3 decimals (0.975, −0.222). A 6.3 m rafter's axis was therefore tilted 0.00033 rad against its own flanges (the "webGap −1.04"), so its underside at the eave was 1.07 mm low.

R12 frames now come from the plate outline (exact plane, and the outline edge along ncF's X). Every built-up web now sits on its flanges (webGap 0), and the rafter's underside at the eave equals Tekla's (7,326.68). No R12-REPORT row lost a match, and app C04 / C14 / C09 stay 528 / 528, 68 / 68 and 72 / 72.

### Change, in web v70 (section "C02h") and the app (`FamEH`)
- **New catalog component:** "Eave haunch" (key Teh, code C02h), in group Haunch and moment next to Eaves haunch (102). Main part = column, secondary = rafter.
- **Dialog:** Picture (L, D), Parts (Haunch web t; Haunch flange t, width; names Web / Bottom flange as R12), General, Welds.
- **Where the haunch starts:** at the back face of the End plate (144) joining the same column and rafter (column face + gap + shim / front + plate), else at the column face.
- **Parts:** web triangle (rafter underside at the start, the far corner on the underside at L, depth D plumb below the start); flange under its lower edge with plumb ends. Parts belong to the rafter's assembly. Welds as R12.

| Check | Result |
|---|---|
| Web rebuild vs R12 (`docs/steel/R12-REPORT.md` row 2) | 144 / 144 MATCHED: 48 end plates, 48 haunch webs, 48 haunch flanges (worst box 0.016 mm); 384 / 384 bolts |
| App `R12C09Test` (row "2h") | 96 / 96 haunch parts: box within 0.1 mm and the same solid (symmetric difference ≤ 0.1 mm × its surface) |
| Other sizes and slopes (`tools/golden/cases/teh.js`) | R12's eave; HEA300 / IPE360 at 10° (length 1,500, depth 200, flange 12 × 170); HEA240 / IPE300 at 15° with tp 25; IPE400 / IPE330 at 5° with no end plate: 0 rule-B failures each (`c09_cases.js` + `geom_checks.py`); app = web on all (`S7T144Test`, 13 cases) |
| Weights (`compare_v69.json`, v70 weight rule) | 48 webs 230.64 kg (Tekla st.tkW 230.64); 48 flanges 1,080.72 kg (Tekla 1,080.72): equal |

**Emulator** (`C02C09RecordingTest.c02Recording`, CI 45833553102): End plate 144 through its dialog (Picture, Haunch tab "not created", Bolts: Tekla length, direction 2), Pick parts; Eave haunch through its dialog (L 2000, D 82.91, web 8, flange 10 × 150), Pick parts; orbit, orthographic stills, model saved (`c02_case.ss`); then L 1500, Modify, orbit. Measured on the saved model: L 2000.00, D 82.91, start 180.0, flange 150, M20 8.8 L60, rule B 0 failures. Image: `docs/steel/parity/C02.png`.

### Status
Delivered; waiting for the owner's phone OK; not marked.

## Exploded connections in R12 (no component in Tekla, so the dialog cannot be proven by Tekla)
Tekla's IFC carries no component information. Which connections were components in the owner's model, and which were exploded, cannot be read from R12. Known so far:

| Connection | Status in Tekla | Evidence | Consequence |
|---|---|---|---|
| C02h eave haunch (row 2: Web FLT8*80 + Bottom flange FLT10*150, 48 + 48) | **exploded** | the owner, 2026-11-26 | our own Eave haunch: L as Tekla 102, D from R12 geometry only |
| Apex haunch (row 3: Web FLT8*130 + Bottom flange FLT10*150 + End Plate FLT20*400 + Stiff. FLT10*60) | **likely exploded** (to confirm) | same naming as the built-up rafter's own plates (Web / Bottom flange) and the eave haunch, in the rafter's assembly | as C02h |
| Built-up members (BI columns, rafters, beams, monitor posts: Web / Top flange / Bottom flange plates) | **likely exploded** (to confirm) | plain FLT / PL plates named Web / Top flange / Bottom flange, no profile | modelled as one BI member each |
| C09 monitor post haunch plates (HAUNCH_PLATE) | likely a component (144) | Tekla 144's default part name style (HAUNCH_PLATE) | 144 Haunch tab |

The owner can see the component symbols in Tekla. Rows marked "to confirm" wait for that.

## C08 · Sag rod at purlin: no nut or washer parts (owner 2026-11-28)

### Target: R13
- **R13 (and R12):** the 140 tie rods (ROD12, "Tie Rod THREAD100MM") are plain members. Tekla has no connection, bolt, nut or washer on them: no TKBOLT joins a rod, and Package_2's BOLT-LIST has no M12 nuts.
- **Purlins:** the purlins are drilled where the rods pass. Our Sag rod component already cuts that hole, and 220 / 220 purlins match R13.
- **Weight:** v69's Sag rod (Tsag) made a nut and a washer M12 as steel parts at each purlin web face: 560 + 560 parts, +22.40 kg that Tekla doesn't have.

### Change
- **Settings, not code:** the Sag rod component already has the Parts tab switches "Nuts" / "Washers" in web v70 and the app (FamSR), so no generator changes. v69's default (on) is kept for new models.
- **R13 inputs:** `tools/golden/r10_inputs.py` sets them off for models built from Tekla's IFC (R12, R13).
- **Dialog test tag:** dialog checkboxes now carry the test tag `tk_<key>` (CompUi.kt), so the emulator tests can set them.

### Result (R13 rebuild, web = app)
- **Extra parts:** v69 parts Tekla doesn't have went from 1,120 to 0.
- **Weight:** 64,025.41 → 64,003.01 kg (web; app 64,003.12), so −22.40 kg.
- **vs Tekla:** against `st.tkW` 64,017.49 kg: +7.92 → −14.48 kg (the parts still missing: C18 counter plates −9.04, C10 / C13 −3.44, tubes −2.33). Against the Part List 64,023.4: −20.39 kg.
- **Recording:** C08RecordingTest (Sag rod at purlin through its dialog: Nuts / Washers off, then on + Modify).

## C10 / C13 on R13: the last plates of rows 10 and 13 (owner 2026-11-28)

- **C10, the data quirk:** R13's monitor rafter end plate F7501 (PLATE FLT12*120) has the assembly mark '14' with no letters, so the inputs found no group (PR) and no member for it. Its 144 was never made, and PR7001 kept a square end. For a model built from Tekla's IFC, a plate whose mark has no letters now takes the nearest member within 200 mm as its own (`r10_inputs.py`). Result: the plate is matched, and PR7001 is matched, so 836 / 839 members match; the 3 left are agent R13's EB4007.
- **C13, MBC2001's column-top plates:** the two 'End Plate ' PL16*120 on top of MBC2001, under girders EB4001 / EB4002, were rebuilt as Seating (39). Their 4 'Top / Bot Stiff.' FLT10*50 were missing. The names prove they are Tekla's 144: the same 'End Plate ' (with Tekla's trailing space) and 'Top / Bot Stiff.' haunch tab plates as the 6 girder end plates of C13. They are now 144 (main part = the girder, secondary = the column) with the Haunch tab read from R13: 10 x 55 x 50, chamfer 12.5. Result: both plates and all 4 stiffeners match within 0.0 mm. No code change; the 144 Haunch tab is C09's.
- **R13 rebuild after C08, C10 and C13:** 3,615 detail parts matched, 90 near, 2 missing (agent C18's counter plates); web 64,005.59 kg, app 64,005.70 kg.

## X01 · Built-ups as three plates with end cuts, and Tekla's fittings (owner 2026-11-27)

### Target: R12
Every built-up member is three Tekla parts: Web, Top flange, Bottom flange (for example R3011: FLT8*200 + 2 FLT10*150, pos 3503 / 3502 / 3504). Tekla weighs each part as its own solid, without bolt holes. Across the 198 built-ups:
- **Weights.** Tekla's parts are lighter than the catalog kg/m × length that v69 used, because v69 counted none of the end cuts, copes or fits. That made the built-ups +257 kg too heavy.
- **Rafter apex ends.** The 96 rafters and monitor rafters are fitted to their end plates. Their plumb end reaches the plate face over the whole depth: R3011's top flange ends 4.5 mm past the rafter's end point and its bottom flange 45.4 mm short of it. v69 cut the member at the plate but kept its square end, so the top corner stopped short.
- **Monitor rafter eave ends.** The monitor rafters' other end is fitted to its 144 end plate the same way (the top flange reaches 2.1 mm past).

### Change, in web v70 (sections "Weights" → X01, "X01 · Fittings", "X02") and the app (`TeklaWeight.builtUp`, `Fits`, `StRegen.cutPart`, `ClassicV34.apex54`)
- **The three plates.** A BI member is weighed as its three plates. Each plate is the member's own solid (with every cut, fit, cope and hole) inside that plate's slab of the section, with its bolt holes filled. The slabs are sized to the member: a 1e6 mm box in float32 tilts its faces, which cost 0.05 kg per rafter.
- **Where the plates show.** The plates are also what the drawings and part lists show: `tkSubs` gives the plates as cut, not plain boxes, and now covers 4-number BI profiles as well. The weight report lists them as part rows.
- **Fittings.** A component can fit a member end to a plane. The member is built longer at that end, then cut by the plane, before the component's own cuts.
- **Apex fits.** Every Tekla apex (106 with a plate height) fits both rafters to their end plate faces.
- **End plate (144) fits.** 144 fits the secondary part to the end plate face. The face direction is taken toward the secondary's middle, because its end may lie on the main part's axis (crane brackets).
- **Golden case change.** The golden case `teh_hea240_ipe300_15deg_tp25` now puts its top bolt row 60 mm below the plate top. Once the rafter reaches the plate over its full depth, the default 35 mm put two bolts through its top flange (rule B).

### Result (R12 rebuild, web = app)
- **Members:** 835 / 836 match (every R, PR, PC and C built-up).
- **Built-up weight vs Tekla:** +257 kg → −2.3 kg.
- **Open:** PR7001 (the R12 data quirk above).

## X02 · Column tops and cap plates (owner 2026-11-27)

### Target: R12
- **Column tops.** At the 12 eave columns and the 24 monitor posts, the column top is cut along the rafter's top face: the plane of its top flange's upper side, extended over the column. For example, C2017 is at 7,547.7 at the face toward the rafter and 7,475.0 at the far face.
- **Cap plates.** There are 30 cap plates FLT8*150, which no Tekla component in the IFC made:
  - 18 sit on the interior columns: flat, centred, h − 2 tf long (200 / 300).
  - 12 sit on the eave columns, on the sloped top: 320 / 215 long, with the far end 5.64 mm (along the slope) inside the column's far face.

### Change
- **144 Plates tab.** New field "Main part end" = "Fitted to the secondary's top face" (`cfit: 'top'`).
- **New component: Column cap plate** (`Tcolcap`, group Other, family CAP). It places t × b × L on the column's end face, or on the beam's top face when a beam is picked. Defaults: L = h − 2 tf, b = flange width. e = the far end's distance inside the far face; empty means centred.
- **R12 inputs.** `cfit` is set where R12's column top slopes. Each R12 cap gives one Column cap plate, with L, b, t and e measured from R12.

### Result
- **Cap plates:** 30 / 30 match.
- **Column weights:** columns −0.21 kg, monitor posts +0.19 kg vs Tekla.

## C09 · End plate (144) Haunch tab at the monitor post, and C02 · 144 at the eave (owner 2026-11-26)

### References
- **Tekla's 144 help** (`conn_144_help`, Haunch tab): *Haunch plates*: Top plate and Bottom plate, each t, b, h; *Haunch plate chamfers* 1 (width, top), 2 (height, top), 3 (height, bottom), 4 (width, bottom) and *Chamfer type* (No chamfer / Line / Convex arc / Concave arc); *Haunch plate creation* (Automatic / Top and bottom haunch plates are created / Not created; t = 0 leaves one plate out). Part 4 of the picture is "Haunch plate".
- **Video** rf0oBDvnNjE 10:53–12:22 (Gemini; the Apify frames were blocked by YouTube that day): the Haunch tab with all boxes blank, then t set (plates created, their length = the end plate's reach past the flange), then b = 5" and 4". Notes in `tests/steel/videos/C09/`.
- **R12**: the 24 monitor-post joints (PC7001) each have two HAUNCH_PLATE t 8 (marks 7503 FLT8*60 and 7502 PL8*56.7) in the post's assembly. All 24 are the same:
  - in the post's web plane, standing on the end plate against each post flange;
  - bottom edge on the end plate, **b = 60 measured along the end plate**;
  - outer edge along the post; top edge square to the post at **h = 60** above the lower bottom corner;
  - outer top corner **chamfered 15 × 15** (line); inner corner (flange / end plate weld) **cut 15 × 15**.

### C02's tapered eave haunch is not a 144 feature: it is C02h (below)
Tekla's 144 Haunch tab makes only the haunch plates above. R12's eave haunch (48 × Web FLT8*80 + 48 × Bottom flange FLT10*150) is a tapered haunch under the rafter. In the owner's Tekla model it is **exploded** (plain plates, no component symbol; owner 2026-11-26), so it is the separate component C02h.

### Change, in web v70 (section "C09") and the app (`Fam.ep`, `Fam.haunchPlates`, `Fam.tkBoltLen`)
- **144 Haunch tab** with Tekla's fields: Top plate / Bottom plate t, b, h (part name HAUNCH_PLATE); chamfers 1–4 and chamfer type; Haunch plate creation.
  - Blank b = the end plate's reach past the flange (the video); blank h = b.
  - Automatic = a plate where the end plate reaches more than 10 mm past the flange.
  - Across a slope (the end plate tilted square to the plate's plane) the plate is fitted to the end plate: its bottom is trimmed at the end plate's back face.
  - The new default 'Not created (v69)' keeps every existing 144 joint unchanged. v69's own 'comp' (a 250 mm FLANGE PLATE) stays for old models that set it; the dialog no longer shows it.
- **Bolts tab, Bolt assembly: 'Bolt length'** = v69 (grip + 2 + 2 d; the default and old models) / **Tekla**. Tekla's rule fits all 1,288 R12 bolt groups: grip = the plate stack, length = grip + nut (ISO 4032 m) + washer (ISO 7089) + 5, rounded up to 5 mm (M12 8 → 30, 15.5 → 35; M16 16 → 40, 18–22 → 45, 24–26.7 → 50; M20 30 → 60, 40 → 70). With 'Bolting direction 2' (Tekla's heads on the other side), C09's bolts are M16 L45 with heads under the rafter flange and C02's are M20 L60.

### Search result: the R12 inputs (`tools/golden/r10_inputs.py`)
- **Row 9:**
  - Haunch tab: both plates t 8, b 60, h 60, chamfers 15, Line, created;
  - Bolts: Tekla length, direction 2;
  - gap 0, ext 55.36, extb 60.81 (with the exact plate frames of C02h; before that fix the nominal rafter face was 0.75 mm off Tekla's flange plate and the inputs needed gap −0.75).
- **Row 2:** ext 10, extb 104.39, gap 0; Bolts: Tekla length, direction 2.

| Check | Result |
|---|---|
| Web rebuild vs R12 (`docs/steel/R12-REPORT.md`) | C09: 24 / 24 end plates and 48 / 48 haunch plates MATCHED (≤ 0.044 mm), was 24 NEAR 0.8 + 48 MISSING; C02: 48 / 48 end plates; bolts with the same point, axis, length and grade +576 (C09 192, C02 384) |
| App `R12C09Test` | C09: plates 72 / 72, bolts 192 / 192, member bodies 48 / 48; C02: plates 48 / 48, bolts 384 / 384, member bodies 96 / 96 |
| Member bodies | the post within 0.003 mm. The built-up rafters and columns differ from R12 by 0.15–0.99 mm averaged over their faces **with or without the connection**: their own section (web 1.04 mm off the flanges, flange plates not parallel to the axis; R12-REPORT "INPUT EQUAL, SOLID DIFFERS"). The test also checks that the connection's cut and holes remove no material Tekla keeps (≤ 28 mm³ of 19,000–114,000 mm³ removed) |
| Other sizes and slopes (`tools/golden/cases/t144.js`, `tools/golden/c09_cases.js` + `geom_checks.py`) | R12's post joint; HEA160 on IPE300 at 5° (b, h blank); IPE200 on IPE360 at 10°, Automatic, convex; IPE240 on a level HEB300, concave; R12's eave (C02): 0 rule-B failures each; app = web on all (`S7T144Test`, 8 cases) |
| Weights | Haunch plate 0.18 kg each (= Tekla's own IFC solid, 0.182 kg); Tekla's st.tkW says 0.17 (48 plates: 8.74 vs 8.16 kg). Not explained yet: Tekla's IFC solid itself weighs 0.18 |

**Emulator** (`C02C09RecordingTest.c09Recording`, CI 45833553102): End plate 144 through its dialog (Picture; Haunch tab 8 × 60 × 60, chamfers 15 line, created; Bolts: Tekla length, direction 2), Pick parts; orbit, orthographic stills, model saved (`c09_case.ss`); then Top plate b 40, Modify, orbit. Measured on the saved model: haunch plates 58.5 × 60.0 and 58.5 × 56.7 (as R12), end plate 265.9 × 71.6, M16 8.8 L45, rule B 0 failures. Image: `docs/steel/parity/C09.png`.

### Status
C09: owner OK on the work (2026-11-26); delivered, waiting for the phone OK; not marked. C02: the end plate and bolts with C02h (above).

## C14 · Shear plate (146), joist ← girder (reverse-engineered on R12, owner 2026-11-26)

### Starting settings: the video (reference order 3)
- Video: https://www.youtube.com/watch?v=MrhM4X9opLo (imperial units). Evidence is in `tests/steel/videos/C14/`.
- Gemini gives the dialog's timestamps: Picture 1:18, Plates 2:21, Notch 9:37, Bolts 13:13–15:48.
- Apify frames (`emttn/frameskim`, 12:50–16:10) show the Bolts tab: the bolt group's vertical position is a dimension with a reference list set to **Top**.
- Cross-check: frame 14:50 reads 3"1/2 with Top. Gemini gave 1 1/2", so its value is not used; the reference "Top" agrees in both.

### Target: R12 (68 joist tabs FLT10*130, mark 4515, on 59 girders 430 deep and 9 girders 320 deep)
**Fixed relative to the joist** (the same on both girder depths, so any rule measured from the girder is ruled out):
- top bolt row 77.2 below the joist top;
- bottom row 72.8 above the joist bottom;
- rows 70 apart;
- tab 130 tall, top 47.2 below the joist top (vertical edge 30).

**Along the joist:**
- the joist end is 20 from the girder face;
- the bolt columns are 35 from the joist end and 60 apart;
- the tab runs 35 beyond the last column (horizontal edge 35);
- the tab is 150 long from the girder face.

**Bolts:**
- M16 8.8 L45, grip 18 (tab 10 + joist web 8);
- the length follows ⌈(grip + 1.5·d + 2) / 5⌉ × 5, the same rule as C04 (M12, 8 → 30);
- the heads are on the left looking along the joist from the girder: on the tab for 34 tabs, on the joist web for the other 34.

**What R12 cannot decide:** every joist has the same depth (220), so "Top 77.2" and "Middle, 2.2 below the centre" both reproduce R12. The video's setting, Top, is used.

### Change, in web v70 (section "C14") and the app (`Fam.st`)
- **146 Bolts tab:**
  - 'Vertical measurement': Centred (v69, the default) / Top / Middle / Below;
  - 'Vertical position' (dimension 1);
  - 'Horizontal edge distance' (dimension 5).
- **Where they are measured:** on the secondary's own section, not its coped zone. Measured from the cope, all 68 tabs were 20 mm off.
- **When a vertical measurement is set:** the grip is the plate stack, Tekla's bolt length applies, and the heads go on the Y × X side.
- **Old models and the default:** they keep v69's centred group.

### Search result: the R12 inputs
Row 14 now has refV Top, posV 77.2, e 30, eh 35, gap 20, M16, 2 × 2 at 70 / 60.

| Check | Result |
|---|---|
| Web rebuild vs R12 (`docs/steel/R12-REPORT.md`) | 68 / 68 tabs, 272 / 272 bolts (point, axis, length, grade) |
| App `R12C14Test` | the same, within 0.1 mm |
| Member bodies within 300 mm of each tab (`tools/golden/c14_check.py`, `R12C14Test`) | joists 68 / 68; girders 66 / 68 |
| Other sizes (`tools/golden/c14_cases.js`): R12's built-up pair, IPE450 + IPE240, HEA300 + IPE300 (joist 40 below) | top bolt 77.2 below the joist top, tab 47.2–177.2, L45, 0 rule-B failures; app = web on these and on Middle / Below cases (`CompGoldenTest`, 83 cases) |

The two girders that differ are girder ends cut by the column's own shear plate (row 12), which is not built in the C14-only run.

**Emulator:** `C14RecordingTest` goes through the real dialog (Picture, Plates, Bolts tabs), picks the girder and joist, orbits, takes orthographic stills, saves the model, then changes the reference to Middle and runs Modify.

### Status
Waiting for the owner's phone OK; not marked.

## C04 · Purlin cleat (Tcl, Tekla "Cold rolled overlap (1)")

### C04 on R12 (owner 2026-11-26)
**R11 had the purlins turned 180°.** R11's 220 purlins (from R10) are turned 180° about their axis compared with Tekla (R12: the web is on the other side, 220 / 220). That put R11's cleats on the wrong side.

**Tekla's rule, measured on R12** (264 joints):
- The cleat is on the web's back (Back).
- Its underside is the purlin's underside, within 0.02 mm at every joint.
- Tekla's built-up rafter flange is not quite parallel to the rafter axis, so a cleat placed from the rafter axis drifts up to 2 mm along a rafter.

**Change, in web v70 and the app (`FamCL.back`):**
- **Cleat level:** the cleat's underside is the purlin section's lowest point along the rafter normal.
- **One cleat per joint:** adding a purlin cleat L on a rafter and purlin(s) removes the purlin generator's own plate cleat (Tpc) on that rafter and those purlins (web `stConnAdd`, app `Components.add`).
- **Purlin application dialog:** the Profile field is text, so a typed CC200-2-20-60 is used. In v69 it was a number box, and a typed name was dropped.

**Checks:**
- Web rebuild vs R12 (`docs/steel/R12-REPORT.md`): 528 / 528 parts, 1,056 / 1,056 bolts (position, length, grade).
- App `R12C04Test`: 528 / 528 parts and 1,056 / 1,056 bolts within 0.1 mm.
- Workflow case (default RAFTER set, purlin application with CC200-2-20-60, C04): 0 rule-B failures in web and app; web = app 0.0 mm; purlin underside − rafter top 0.00 mm.
- Emulator: `C04RecordingTest.c04Recording` follows the same workflow through the dialogs and saves the model it built (`c04/c04_workflow.ss`), which is measured again.

> **Superseded 2026-11-25 by Tekla's package (R11 fix 1 above).** The "Front = toe side" rule below was read from R10, and R10 was wrong there (an importer error: Tekla's bolt list has M12×30, and its drawings show the cleat against the web). **v70 now:** Cleat location **Back** is the default for new cleats and is Tekla's cleat: v69's angle and side, NC 8504's stiffener, bolts from the cleat face, M12 4.6 L30 (`web/v70_tekla_parity.js`, `FamCL.kt` `back()`). **v69** (or no `loc` = an old model) keeps the result from before v70. The Front placement is removed. Result against R11: 528 / 528 parts, 1,056 / 1,056 bolts within 0.1 mm (`R11C04Test`); with v69's placement 264 / 528 (the angles match, the stiffeners don't), 960 / 1,056 bolts. The text below is kept as the record of the R10 analysis.

**Rule (one line):** Tekla's *Cleat location* is **Front** by default. On a C / U purlin, Front means the cleat stands on the purlin's **toe (open) side, whatever the slope**: its long leg sits on the toe line and its short leg is at the top, pointing away. The angle is placed like a Tekla L member at Middle / Middle, so on a slope it shifts a few mm. **Back** = v69: behind the web.

### Tekla help (text)
The Cold rolled overlap (1) page (Tekla Structures 2026; support.tekla.com redirects to help.trimble.com), read as text:
- Objects created: "Angle cleat, Stiffener, Stays, Bolts, Welds". Selection order: "Select the main part (rafter or stanchion). Select the secondary parts (one or two purlins)."
- Cleat tab, **Cleat location**, Default: "The cleat is attached to the front of the purlin. Tekla Structures positions the cleat according to the purlin profile that is used. AutoDefaults can change this option." Options: "The cleat is attached to the front of the purlin." / "The cleat is attached to the back of the purlin."
- Before you start: "Create the purlins using alternate rotations, first top, then bottom, and so on."

The page **does not say in words which side "front" is**; that is in its pictures, which I did not use (text only). The page also gives no rule based on the slope. Neither "uphill" nor "downhill" appears on it. So which side Front is comes from R10, below.

### R10 (264 cleats = 528 parts, 1,056 bolts)
Measured with R10's own meshes: the purlin's web is the side of the section with no lip vertices, and positions are taken in each purlin's frame. Script: `python3 tools/golden/r10_c04_proof.py` (prints this table, the stiffener outlines and the bolt groups). The golden data is `tests/steel/golden/r10/c04_r10.json` (`tools/golden/r10_c04.py`). Every purlin is `CC200-2-20-60` (b = 60).

| Support | purlin rAng | toes point | cleats | cleat rAng (R10) | long leg, from the web back | cleat height, from the support face | shift predicted by the L rule (toe, down) |
|---|---|---|---|---|---|---|---|
| R rafter, 12.81° | 347.19 | downhill | 120 (80 with 2 purlins) | −167.19 | 61.3 … 121.3 | −5.8 … 134.2 | 1.3, 5.8 |
| R rafter, 12.81° | 12.81 | uphill | 96 (64 with 2 purlins) | 167.19 | 74.5 … 134.5 | −3.3 … 136.7 | 14.5, 3.3 |
| PR rafter, 15.03° | 344.97 | downhill | 24 (16 with 2 purlins) | −164.97 | 61.8 … 121.8 | −6.8 … 133.2 | 1.8, 6.8 |
| PC column side | 270 | down | 24 (16 with 2 purlins) | −90 | 60.0 … 120.0 | 0.0 … 140.0 | 0, 0 |

- **Side:** all 264 cleats are on the toe side, at 60 mm (= b) or more from the web back, toward the lips. That holds for toes uphill (96) and toes downhill (168). So the side follows the profile (C toes) and not the slope or the purlin direction, which matches "according to the purlin profile". Not one R10 cleat is behind the web (v69's side).
- **Shape:** the 140 leg stands on the toe line (6 thick), and the 60 leg is at its top (heel up), pointing away from the purlin. The L's box is 60 × 140 × 120 (w), centred on the frame line (rafter web ± 60 along the purlin).
- **Where Tekla puts the L:** every R10 cleat has the same member axis relative to its purlin (`st.p1`: 90 mm from the web back toward the toes, 30 mm along the depth), i.e. the L's own box centre on the toe line + 30 / rafter top + 70. The meshes are moved off that by the four shifts above. Each shift equals, **to 0.1 mm**, what you get when the L 60 × 140 × 6 is turned by its rAng and then its **bounding box in the part's Top frame** is centred on the axis: (1.3, 5.8), (14.5, 3.3), (1.8, 6.8), (0, 0). Tekla's Middle / Middle uses the box of the turned profile, not the L's own box.
- **Stiffener `Stiff.` PL6*44 (264):** the same in all four groups. It lies in the plane of the long leg's outer face (toe line + 6, depth Middle, so it spans 3 … 9 from the toe line). Outline (height above the support face, along the purlin from the cleat centre): (135, 22) (21, 22) (11, 12) (11, −22) (21, −22) (135, 12). It is not shifted (it is a plate).
- **Bolts:** 528 groups of 2 × M12 8.8 **L144**. They start on the purlin's web back face and point toward the toes; heights 40 / 100 above the support (h1 / h2); ±35 from the frame line (e). Each purlin gets its own group on its side.

### Change
- **Web (v70 chapter):** `CONN.Tcl.def.loc = 'front'`, so new cleats get Front (`stCQ` copies the default into `c.q`). The Tekla dialog's Parts tab, Cleat group, gets **Cleat location** (Front / Back), and `ST_LBL.loc` is added. `FAM.CL` is wrapped: when the **stored** `c.q.loc` is `'front'` and the purlin is C / U, the new placement runs; otherwise the v69 chain runs. `famGeom` merges `def` into `q` again at regen, so the wrapper reads `c.q` and not `q`: a model saved before v70 has no `loc` and stays v69.
- **New placement:** frame at the rafter top on the toe line (x = toward the toes, y = up from the support face, z along the purlin). L outline `[0,0] [t,0] [t,L1−t] [L2,L1−t] [L2,L1] [0,L1]`, z ±w/2, moved by (own box centre − bounding box centre in the Top frame: y = global Z made square to the purlin, z = x × y). The stiffener uses the R10 outline. Bolts start at the web back (x = −b) and point toward the toes, with grip = b + L2, so L = b + L2 + 2·d = 144 as R10. Holes go in the cleat and in each purlin. The weld is as in v69.
- **App:** `steel/.../conn/FamCL.kt` `front()` makes the same steps in the same order, and reads `conn.q["loc"]`. `tk_ui.json` / `tk_catalog.json` are re-exported from the v70 page (`tools/golden/s7_catalog.js`, `data_export.js`): Tcl `def.loc = "front"` and the dialog field, so the app's dialog shows the row with no Kotlin UI code. Z and I purlins are unchanged (q.side).

### Tests
- **`R10C04Test` (app vs R10, -PhostJni):** the 835 members, then only the 264 Tcl components with R10's inputs and the new default. Result: **528 / 528 parts (box 0.1 mm on all six numbers, volume within 2 %) and 1,056 / 1,056 bolt positions within 0.1 mm**. With `loc: 'back'`, and with settings stored without `loc` (an old model), 0 / 528 and 0 / 1,056, i.e. v69.
- **Web vs R10:** `docs/steel/R10-REPORT.md` row 4: **528 matched (was 0)**, M12 8.8 L144 1,056 / 1,056 (the v69 rebuild had M12 L34). All other rows are unchanged. Weight 62,143.16 → 62,145.80 kg (the holes).
- **App = web:** `R10RebuildTest` (all 6,327 bodies, 0 differences). `CompGoldenTest` CL 15 / 15: `tests/steel/golden/comp/s8_cp_cl_sr_tg.json` was regenerated through v70. `tcl_odd_profile` (C200 purlin) is now Front. New cases: `tcl_odd_profile_back` (= the v69 golden of `tcl_odd_profile`, box for box), and four R10 cleats as they are in the model (toes down, toes up, column, 15° slope), plus one purlin and Back. `S7DialogTest`: `tcl_modify_loc_back` and `tcl_apply_loc_front` through the web dialog's DOM and the app's CompDialog. `EmulatorFlowTest` step `cleat_dialog`: the Parts tab shows "Cleat location" with "Front".

### Video reference (standing rule step 1/3)
Links (found by search; none could be played here): [a5N_x5zrTYk "Tekla Structures Create C Purlin & Connected with Rafter"](https://www.youtube.com/watch?v=a5N_x5zrTYk) (kept: the only frame with a readable cleat), [CbOBUXL_4EI "Correctly modelling Cold Rolled Overlap"](https://www.youtube.com/watch?v=CbOBUXL_4EI), [froi0jRFbCM "C Purlins connection to rafter … cold rolled overlap"](https://www.youtube.com/watch?v=froi0jRFbCM).
- Access: yt-dlp → "Sign in to confirm you're not a bot" / HTTP 403 on the video data; Playwright on the watch page → reCAPTCHA "unusual traffic" page (not solved); signed storyboards → 403. Only the public thumbnails load (cover + YouTube's frames at ≈25 / 50 / 75 % of the video, 480×360). Exact times are unknown (no player, no captions).
- Frames kept in `tests/steel/videos/C04/`: `a5N_x5zrTYk_~50pct_hq2.jpg` (+ `…_cleat_zoom4x.png`), `a5N_x5zrTYk_cover.jpg`, `CbOBUXL_4EI_~50pct_hq2.jpg`, `froi0jRFbCM_~50pct_hq2.jpg`.
- **What the readable frame shows (a5N ≈50 %):** an L cleat with its **short leg flat on the rafter's top flange** and its **tall leg against the purlin with 2 bolts**. That is the shape of v69's placement (Back in the app: bolts through the purlin web), **not** the R10-mesh shape used for Front (long leg upright on the C toe line, 60 mm from the web, short leg at the top, bolts crossing the open C). Which side of the purlin (toes or web back) cannot be read at 480×360.
- `docs/steel/parity/C04.png`: video frames | app (Front 3D, Back 3D, Front end view). Verdict: **the video contradicts R10's cleat meshes on the cleat shape**; owner decision needed (PROGRESS.md, Decisions). Purlin on the rafter: in the app the purlin bottom is 1.4 mm from the rafter top at the cleat (sits on it).

### Purlin body and bolts vs R10 (owner question 2026-11-25: is the app's C mirrored?)
- **Not mirrored.** All 220 R10 C purlins: the web is on the same side in R10's Tekla mesh, in the web build's solid (`tools/golden/r10_purlin_web.js` → `tests/steel/golden/r10/purlin_web.json`: 0 / 220 mirrored, web faces within 0.003 mm) and in the app's solid (`R10PurlinBodyTest`, -PhostJni: **220 / 220**, web side, web face 0.1 mm, box 0.1 mm).
- **So R10 itself has the C04 cleat on the open side of the C**, 60 mm from the web: its 1,056 C04 bolts pass through holes in the purlin web and in the cleat, with **58–72 mm of air** between them inside the C (`tools/golden/bolt_hole_check.py`). Front copies that (528 / 528 parts, 1,056 / 1,056 bolts). The video (a5N_x5zrTYk) shows the cleat against the web, as v69 / Back. R10 and the video disagree; the app does not mirror anything.
- **Bolt check** (new, `python3 tools/golden/bolt_hole_check.py --report` → `docs/steel/BOLT-HOLES.md`): every bolt of every R10 TKBOLT connection must pass through a hole in each part it joins. R10: 3,035 connections, 17,248 bolt × part checks: 16,685 HOLE, 221 NO HOLE (bolt through solid steel), 342 MISSES (bolt does not reach the part); all failures are node gusset plates (Gusset Plate PL12*2xx / 3xx) and one stair plate (2). Air along the shank: C04 cleats 58–72 mm (1,056 bolts), stair brackets 130 mm (92).

### Is R10 wrong at C04? (owner 2026-11-25: fix the data as R11 only if proven from Tekla's own data)
**Not provable with the data here; nothing changed (no R11).**
- R10's bolt data is not Tekla's: in 1,679 of 1,693 bolt groups L = grip + 2·d exactly (the other 14 within 0.5 mm), with lengths no Tekla bolt catalogue gives (M12 L144, M16 L56 / L59, M12 L169). The grip is the span of the joined parts along the bolt on R10's own geometry (C04: 120 = web back face to the far side of the cleat; stair brackets: 145). So L144 / grip 120 repeat the importer's geometry and cannot show what Tekla had.
- The only Tekla figures in the repo (`tests/steel/models/Frame_28x53m_R04_vs_Tekla.md`) are counts: Tekla M12 = 1,148 = R10's 1,056 C04 bolts + 92 stair bracket bolts; parts "8503 L140*60*6 L120, 8504 PL6 124×44, 4 M12". No bolt lengths, no drawings, no NC.
- NC would not decide it either: the holes in the purlin web and in the cleat are the same in both placements; only the bolt length (bolt list) or an assembly drawing / section of the cleat shows the gap.
- Pointer (not proof): the two places where bolts cross air are both L-angle members the importer had to place by solving their rotation (`tk_how: 'solved'`): the C04 cleats (58–72 mm) and the stair BRACKET L60*6 (130 mm). That pattern fits an importer error on L members, but it is not Tekla data.
- **Needed to decide:** Tekla's bolt list (M12 lengths for the purlin cleats), or the assembly drawing of a rafter (R3022 / PR / PC) with the cleat section, or the `.db1`. With an M12 length of about 30–40 mm the cleat sits against the web (R11 then moves the 264 cleats, stiffeners and 528 bolt groups, and Front = v69's side); with about 140–150 mm Tekla really had the gap and R10 stays.

### C04 follow-up: "the purlin floats above the cleat" (owner 2026-11-25)
- **Cause: the test case's input, not the placement rule and not the component.** C04RecordingTest (and the S7 dialog case `r10cl`) built the rafter from the RAFTER property set with only prof / p1 / p2. That set has **depth Behind** (the beam below its line), while R11's rafter has depth Middle, so the rafter sat 110 mm (half of BI220) lower. The dialog case's purlin also took the PURLIN set's depth Front. The cleat followed the rafter, so the purlin looked lifted by about a cleat height.
- **Measured** (`C04MemberGapTest`, perpendicular to the rafter at cleat 3185's joint): recording inputs **+110.00 mm** without C04 and **+110.00 mm** with C04. R11 inputs **0.00 mm** without and with C04. R11 file **0.00 mm**. C04 moves no member, and the app places members exactly as R11 when given R11's fields. End views: `docs/steel/parity/C04_gap.png` (`tools/golden/c04_gap_view.py`).
- **Fix:** both cases now use R11's position fields (rot / rAng / plane / depth). The S7 dialog golden was regenerated.
- **New check:** `R11MemberBodyTest`. At all 264 C04 joints, the app's member bodies vs R11 within 0.1 mm: purlin boxes, rafter top and purlin underside perpendicular to the support. Result: **264 / 264**.

### C04 workflow (owner 2026-11-25, part A): the user's own way, not R11's fields
Case (`tools/golden/c04_workflow.js` in web v70, `C04WorkflowTest` in the app): two rafters from the **default RAFTER set** (IPE360, **depth Behind**) on a 12.8° slope, purlins by **Generation of purlins (50)** (T50p, profile CC200-2-20-60 chosen in its dialog), then C04 (Tcl) on rafter A and the middle purlin. Measured perpendicular to rafter A (`tools/golden/c04_measure.py`; end views `docs/steel/parity/C04_workflow.png`):
- **plain v69:** the purlins are **IPE160** (the PURLIN property set overrode the profile chosen in the dialog), upright, and **cut into the rafter by 13.56 mm** (lowest bottom corner) and 1.00 mm (the other). They don't float: the depth Behind rafter is placed right (v69's member frame uses the real section centre), but the generator put the purlin line at centre + h/2 straight up and kept the purlins vertical.
- **fix (web v70 chapter "Generation of purlins" + app `GenRun`):** the profile is the dialog's (the PURLIN set's when blank); each purlin's section centre is at rafter top + h/2 perpendicular to the rafter, and the section is turned so its web stands perpendicular to the rafters (rAng −12.80° here, as R11's purlins). Purlins between vertical members keep v69's purlins.
- **after:** web v70 and app **0.00 / 0.00 mm** (both bottom corners) on every purlin; profile CC200-2-20-60; the C04 bolts pass the purlin web (22 bolts through holes, no air).
- **B checks** (geom_checks): plain v69 26 failures (rafter / purlin and purlin / cleat overlaps); web v70 and app **2**: at the C04 joint the generator's own **Purlin cleat (Tpc, PL8)** overlaps the C04 cleat and stiffener. T50p puts a Tpc cleat on every purlin end, so adding C04 there doubles the cleat. **Owner decision needed** (see PROGRESS).

### Status (standing rule)
1 links sent (YouTube blocks downloads from the container: owner sends the .mp4) · 2 done (00318c0) · 3 R10 golden ✓, video frames vs emulator: waiting for the video · 4 delivery: see PROGRESS.md · 5 ✓: waiting for the owner's phone OK.

### Unclear / not proven
- **Z and I purlins:** R10 has only C purlins, and the Tekla text does not say where Front is for Z or I profiles. v70 leaves them as v69 (`q.side`). Front / Back has no effect on them.
- **Stiffener outline:** this is R10's, for L140*60*6 with ts = 6 only. The rule for other leg lengths is not shown (the outline is kept in mm and does not scale with L1 / L2).
- **Bolt length:** R10's L144 fits both b + L2 + 2·d and 2·b + 2·d (b = L2 = 60 in R10). v70 uses b + L2 (the bolt then always reaches the shifted leg). R10 cannot tell the two apart.
- **The 3 mm overlap:** in R10 the stiffener is half inside the long leg (Tekla's depth Middle on the leg face), and on a slope the shifted leg goes up to 6.8 mm into the rafter flange. v70 copies both as they are.

## T144 · End plate (144): the two-video test (Group 1, agent g1-t144, 2026-11-28)
T144 already matched R13 (C02 / C09 / C13 and the X02 / C10 fixes); this section checks its dialog and geometry against two independent Tekla videos (method above). Evidence: `tests/steel/videos/T144/` (VIDEO_1.txt, VIDEO_2.txt, every Gemini read and frame).

### Step 1: videos
- Tekla's own site: [End plate (144), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_144_help) and [2024](https://support.tekla.com/doc/tekla-structures/2024/conn_144_help): tab text and pictures, no video or animation (`find.json`). Its example ("Click Apply to add the component using the default properties") gives no profiles or values.
- **Video 1:** [VLQiysAuEr4](https://www.youtube.com/watch?v=VLQiysAuEr4) (Mohamed Magdi, Tekla 2026, English UI): HEA360 column, IPE400 beam on its flange; every tab is changed.
- **Video 2:** [IBVnHuj1F-s](https://www.youtube.com/watch?v=IBVnHuj1F-s) (Civilianoo, Tekla 2022, English UI): HEA400 column, HEA400 beam on its flange. Most of its tabs were read with the lighter Gemini model only (the full models' free daily quota was used up) and no frames could be taken (Apify monthly limit reached, YouTube 429); a value is used only where two reads agree (VIDEO_2.txt).
- Read first and not used: [Bds3oxGdc2k](https://www.youtube.com/watch?v=Bds3oxGdc2k): its beam is Tekla's default profile, never named.

### Step 2: settings differences (video 1, then video 2) and what was changed
| Tab | Tekla (video / help) | SolidSketch before | Now (web `web/v70/t144.js`, app `Fam.ep` / `TkUi.Acc`) |
|---|---|---|---|
| Plates | End plate t, **b, h** (video 1: 20 x 180 x 560; help: "width and height defined by the bolt group edge distances") | t only | **b / h added** (`epb` / `eph`, blank = as before). b is centred on the plate, h runs down from its top edge (Picture 1); the bolts stay where the Bolts tab puts them (Bds3oxGdc2k 04:15-04:25: h 200 / 400 moves only the plate's lower edge); shim plates follow the end plate |
| Bolts | 6 = vertical position **from the upper edge of the secondary part** (help; video 1: -40 = 40 above the IPE400 top, measured 40 from the plate's top edge at 23:50) | 6 = e, from the plate's top edge | **The dialog shows and takes Tekla's value** (6 = e - Picture 1 reach); e and old models unchanged |
| Bolts | 5 (horizontal spacing) may be **blank** (video 1 24:28: b 180, edge 40 / 40) | blank not accepted | **Blank = b - 2 x edge distance** (2 across), b blank: 90 |
| Stiffeners | positions 2 / 5: **positive = up** (video 1 15:02-15:30, the presenter's own words), 3 / 4 positive = up | sg2 / sg5 positive = toward the beam's middle (down) | **The dialog shows and takes Tekla's sign for 2 / 5** (`neg`), the saved value unchanged; tips on 2-5 |
| Picture | 3 (gap) default **0** (help; video 1 02:48) | default 2 | **not changed: shared default** (main session / owner): models saved without `gap` (the portal frame and stairs applications) would move |
| Bolts | Tekla's bolt length | default v69 (grip + 2 d) | not changed (shared default, same reason); both cases use Tekla's |
| Bolts | standards 6914 / A325M / A325N | 8.8 / 10.9 / 4.6 / HSFG / 7990 | not changed: bolt catalog (shared) |
| Haunch | video 2: four more boxes = 10 (meaning not readable; likely the inner corner clips) | inner clip fixed 15 | not changed: not proven |
| Stiffeners / Plates | materials St 52 / St-52, names | not in the material list | not changed: material catalog (shared) |

### Steps 3-4: the examples as golden cases (`tools/golden/cases/t144.js`)
- **`t144_v1`** (video 1's final state): end plate 20 x 180 x 560 (80 above / below the IPE400), fitting plate 12 x 180 x 560, 4 stiffeners 10 x 125 x 315 (20 off the web; the top pair 40 above the top flange, the bottom pair 40 below the bottom flange), 2 haunch plates 12 x 80 x 80 fully chamfered (triangles), 2 x 5 bolts M20 (rows 40 above the beam to 40 below it, s 120, 100 across), Tekla length L80. Loops: 2 (b / h; then the stiffener sign from the presenter's words).
- **`t144_v2`** (video 2's final state): end plate 20 x 180 x 390 flush with the HEA400, fitting plate 20, 4 stiffeners 10 with 30 x 30 chamfers, 2 haunch plates 10 x 75 x 75 with 55 chamfers, 2 x 4 bolts M20 (30 from the top, s 120, 120 across), L85. Loops: 1.
- App = web on both (`S7T144Test`, every body's volume and box, bolts, welds), next to the earlier std / odd / skew / C02 / C09 / C13 cases.
- **Rule B on the two video cases: 4 findings each, all from the video's own values** (so the cases are not in `c09_cases.js`; nothing added to `ruleB_known.txt`; for the owner):
  - `t144_v1`: the top and bottom bolt rows (40 outside the beam) pass through the top / bottom stiffener pairs, which the presenter moved 40 up / down (BOLTS: NO HOLE in STIFFENER x 4). Any reading of Tekla's offset puts a 10 mm stiffener on those rows.
  - `t144_v2`: 30 + 3 x 120 = 390 puts the lowest row on the plate's lower edge, through the beam's bottom flange and the bottom stiffeners (BOLTS: NO HOLE in BEAM x 2, STIFFENER x 2). Tekla says the same on its status bar at 19:38 ("Bolt edge distance of the bolt ... is too small").

### Step 5: emulator
`T144V1RecordingTest` / `T144V2RecordingTest` (base `T144RecordingBase`): the members placed, End plate (144) through its dialog with the video's values (video 1: Plates b 180 / h 560, Bolts 6 = -40 typed as Tekla's, 5 left blank, Stiffeners 2 / 5 = 40 typed as Tekla's), Pick parts, orbit front / end / top / 3D, orthographic stills, the model saved (`t144_v1.ss` / `t144_v2.ss`), then one option changed + Modify (v1: Plates b 200; v2: stiffener chamfers 15) and orbit again. `REC_CLASSES` on the branch: these two. Images: `python3 tools/golden/parity_png.py T144_V1 | T144_V2 <shots> <video frame>` -> `docs/steel/parity/t144_v1.png` / `t144_v2.png`. The C02 / C09 / C13 recordings now type Bolts 6 as Tekla's value (40.045 / -25.333 / -25; the same e).

Emulator result (CI 46074849242, both recording tests rc 0): the models the emulator built through the dialog (`t144_v1.ss`, `t144_v2.ss`) equal the goldens at 0.0 mm (every plate's box; bolts M20 L80 x 10 / M20 L85 x 8) and show the same rule-B findings (4 / 4).

### Status
Accepted (pending phone OK) only after the main session's merge and delivery. R13 rebuild unchanged (no T144 geometry changes for existing settings).

## T142 · Two sided end plate (142): the two-video test (Group 1, agent g1-t142, 2026-11-28)

**Status (owner, 2026-11-28): video evidence provisional (read without frames, quota-limited).** Delivered in DELIVERY_2026-11-28_3.md; no ✓ until both videos are re-read with the full Gemini model (docs/steel/HANDOFF.md, step 1).
The first End plate (EP) component after T144; its golden / recording / composer code is the pattern for the rest of the family (two-sided: T115, T24, T34, T112). Evidence: `tests/steel/videos/T142/` (VIDEO_1.txt, VIDEO_2.txt, every Gemini read, YouTube's stills). R13 has **0** T142 instances (no R13 rows change).

### Step 1: videos
- Tekla's own site: [Two sided end plate (142), 2025](https://support.tekla.com/doc/tekla-structures/2025/conn_142_help) (`help_142_2025.txt`): tab text, no video or animation, no worked example with values. Its rules used here: "One bolt group goes through all the three parts"; Picture 1-4 = end plate edges from the top / bottom of secondary 1 / 2, 5 = the gap of each side; Plates 1 / Plates 2 = each end plate's t / b / h ("bolt group dimensions affect the size of the end plates"); Haunch Top plate / Top plate 2 / Bottom plate / Bottom plate 2 with chamfers 1-4 and a creation option per secondary; Bolts 1 / 2 the vertical position from the secondary (Top / Middle / Below), 3 edge distance, 4 number, 5 spacing, 6 / 7 horizontal, 8 delete; Sort secondaries by profile height.
- **Video 1:** [_Au1wpEDNzw](https://www.youtube.com/watch?v=_Au1wpEDNzw) (Bangladesh Civil Engineering, Tekla 2017, mm): HEB300 column, two IPE300 beams on its flanges; Picture 5 = 2 / 2; Plates 1 / 2: 16 x 150 x 450; Bolts M16, Middle, 5 at 90, edge 45, 2 at 80, edge 35; Haunch 4 plates 6 x 75 x 75, chamfers 75.
- **Video 2:** [J2OINltOa4I](https://www.youtube.com/watch?v=J2OINltOa4I) (Gani sk, imperial): two beams on a column web; Plates 1 / 2 t 1/2"; Bolts 5/8", tolerance 1/16", Middle, 3 at 5", edge 3 1/2", 2 at 3 1/2", edge 2". **Its profiles are never named** (the Properties pane is never shown; imperial W shapes are not in the catalog): the golden uses video 1's HEB300 / IPE300 as stand-ins, turned so the beams land on the web (not from the video).
- **Read with the lighter Gemini models only** (`gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`): every full model's free daily quota was used up when this run started. No frames: Apify's monthly limit is used up and YouTube refuses yt-dlp and the watch page; YouTube's own stills (maxres1/2/3) were fetched instead. A value is used only where two reads agree (VIDEO_1 / VIDEO_2 say which).
- Read and not used: Z1VWgy1vYnY (Civil Raja) and YCIyLguxW8c (Civil 4 Sure): 142 with Tekla's defaults only (all boxes blank), members never named; 837yJ6xiNrQ: component 34, not 142.

### Step 2: settings differences (video 1, then video 2) and what was changed
| Tab | Tekla (video / help) | SolidSketch before (v69) | Now (web `web/v70/t142.js`, app `FamT142`, dialog `TKD.T142`) |
|---|---|---|---|
| (all) | one bolt group through end plate 1, the main part and end plate 2 (help; video 1 12:10-12:17: long bolts across both HEB300 flanges; video 2 stills) | two End plate 144 groups at the same holes, the second one's grip padded | **one group**, grip = both plate stacks + the main part along the bolt line, Tekla's bolt length (video 1: M16 L360; video 2: M16 L60) |
| (all) | the end plates on the main part's face | a skewed beam's plate square to the beam (into the web) | **on the face** (web / flange normal); the beam's end cut parallel to it |
| Picture | tabs Picture, Plates 1, Plates 2, Haunch, Notch, Bolts, Holes, General, Design, Welds; 1-4 per secondary, 5 per side | End plate 144's dialog (Stiffeners, Angle box; one plate) | **TKD.T142**: 1 / 2 (secondary 1), 3 / 4 (secondary 2: blank = end plate 2 mirrors end plate 1), 5 / 5 (gap per side), Sort secondaries (default Yes); compensation plates shown off |
| Picture | 1-4 blank = the plate from the bolt group (video 1: h 450 with a centred group, 75 above / below, filled by the 75 x 75 haunch plates) | blank not accepted | **blank = from the bolt group** (top bolt + 3, lowest bolt - 3; h given: centred on the group) |
| Picture | gap default (Tekla's End plate family: 0) | 2 | **T142 default gap 0 / 0** (two 2 mm gaps fail rule B: 4 mm of air on the bolt line); old models keep their stored gap |
| Plates 1 / 2 | each end plate t / b / h (video 1: 16 x 150 x 450 both) | one t for both plates | **tp / epb / eph and tp2 / epb2 / eph2**, blank b / h = the bolt group + edge distances |
| Haunch | Top plate, Top plate 2, Bottom plate, Bottom plate 2; creation per secondary (video 1: 4 x 6 x 75 x 75, chamfers 75; video 2: none) | 144's two plates for both | **four plates** (hpt1 / hpt3 top, hpt2 / hpt4 bottom), creation hpc / hpc2 (Automatic: where the end plate reaches past the flange and t is given; blank t = no plate, as video 2) |
| Bolts | 1 / 2 vertical position from the secondary (Top / Middle / Below), 3 edge, 4 number, 5 spacing; 6 / 7 horizontal; 8 delete (help numbering) | 144's labels | **labels as 142's**; Middle = centred on secondary 1 (video 1 and 2 both use Middle) |
| Bolts | standards 8.8 / imperial "Default" | 8.8 / 10.9 / 4.6 / HSFG / 7990 | not changed: bolt catalog (shared) |
| Plates | Pos_No / material "50" / names | material list | not changed (shared) |
| Plates 1 / 2 | shim shapes, safety connections, end plate moves | - | shown off (not used by either video) |
Old models: the Tekla path runs only when the stored settings carry `bgrp: 'one'` (made after v70); older T142s keep v69's two groups.

### Steps 3-4: the examples as golden cases (`tools/golden/cases/t142.js`)
- **`t142_v1`** (video-faithful): HEB300 (beams on its flanges), 2 x IPE300; end plates 16 x 150 x 450 centred (75 above and below), gap 2 / 2; M16 x 10 (5 rows at 90 from +180 to -180 about the beam centre, 2 across at 80) L360; 4 haunch plates 6 x 75 x 75 chamfered 75 (triangles, inner corner 15). **Rule B: 10 findings, all from the video's own geometry**: Tekla's bolts cross the whole column (air 263.8 mm along each shank: the 262 mm between the HEB300 flanges + the two 2 mm gaps). So `videoFaithful: true` (not on `ruleB_known.txt`); `videoStatus`: Tekla's status bar shows only "Information: polygon depth value put as zero" (12:05), no warning; ours: green, no message. Loops: 2 (the plate from the bolt group with h; the bolt group through both flanges).
- **`t142_v2`**: HEB300 (beams on its web, stand-in), 2 x IPE300; end plates 12.7 x 190.5 x 431.8 centred; M16 x 6 (3 rows at 127, 2 across at 88.9) L60. **Rule B: 0** (gated). Loops: 1.
- Default cases (rule B gated, all 0): `t142_std_hea300_ipe360`, `t142_odd_heb300_ipe270_ipe300` (picked small first: sorted), `t142_sloped_hea300_ipe360_10deg`, `t142_beam_web_ipe500_ipe300` (coped: the plate kept clear of the main beam's flanges and root radius), `t142_skew_hea300_ipe300_10deg` (plates on the web).
- App = web on all 7 (`S7T144Test`), and on the S9 comp goldens (`tests/steel/golden/comp/s9_ep_ca_be.json`: the five `t142_*` cases now one bolt group; the other entries change only their body ids).

### Step 5: emulator
`T142V1RecordingTest` / `T142V2RecordingTest` (base `T142RecordingBase`: three-part Pick parts, the views; on `T144RecordingBase`): the members placed, Two sided end plate (142) through its dialog with the video's values (v1: Picture 1-4 blank, 5 = 2 / 2, Plates 1 / 2, Haunch 4 plates, Bolts Middle; v2: inch values in mm), Pick parts (column, beam, beam), orbit front / end / top / 3D, orthographic stills, saved (`t142_v1.ss` / `t142_v2.ss`), then one option + Modify (v1: Haunch plate creation (secondary 2) not created; v2: Bolts 4 rows). `REC_CLASSES` on the branch: these two. Images: `python3 tools/golden/parity_png.py T142_V1 | T142_V2 <shots> <video still>` (composer `twovideo`, for the whole EP family).

Emulator result (CI 46087555492 on f2a1483, both recording tests rc 0; also CI 46085919033 before the rebase): the models the emulator built through the dialog (`t142_v1.ss`, `t142_v2.ss`) equal the goldens (v1: END PLATE 16 x 150 x 450 x 2, HAUNCH_PLATE x 4, M16 L360 x 10, rows z 7030 ... 6670, across y +-40; v2: END PLATE 12.7 x 190.5 x 431.8 x 2, M16 L60 x 6) and show the same rule-B results (10 / 0). Images `docs/steel/parity/t142_v1.png` / `t142_v2.png` (the video 1 still shows the members and the 142 in the catalog: YouTube's stills hold no frame of the finished 142 in video 1).

### Status
Reported to the main session (branch `agent/g1-t142`); accepted (pending phone OK) only after its merge and delivery.

## Rule checks: the bolt's own hole and the bolt-through-plate clash (main session, 2026-11-28)
Owner decisions 2026-11-28: (1) the bolt edge distance is measured only in plates where the bolt has its own hole (approved after T144
video 1: Tekla is green after the Modify at 24:31; ours was yellow from bolts 1, 2, 9, 10 in a STIFFENER they have no hole in);
(2) a bolt shank passing through a plate with no hole for it is a red error, in web and app, with a golden case, run on t25 / t33 / t117
and reported before the delivery. Web `web/v70/rulecheck.js` (tkStatus70), app `steel/.../comp/TkCheck.kt`.
- **Own hole:** a cylinder of radius min(d, d0) / 2 - 1 (inside any drilled hole; tapped too; v69 keeps d0 22 for an M24 bolt in
  t46_bolt24) over the bolt's way through the plate holds no plate material (> 1 mm³ = no hole). Booleans, not the mesh outline: a
  count of hole-outline segments and the ring's angle both depended on the triangulation (t143_skewed: 2 segments in web, 3 in the app).
  A plate without the bolt's hole still counts as one the bolt passes through ("outside the plates" unchanged).
- **Clash (red, deep check):** each plate is intersected with the bolt solid; a bolt is named when the intersection lies on its shank
  (within d / 2 + 0.5 of its axis, after the head, before its washer / nut found on the bolt's own mesh) and the plate's intersection
  is over 100 mm³ per named bolt (a tapped hole, radius d / 2, touches the shank's 10-gon by a few mm³: bo_tapped 175 mm³ for 8 bolts).
  Message: "Bolts 1, 2 (M20) pass through CLIP ANGLE with no hole for them" (no volume: web and app volumes differ up to 8 % on sloped cases).
- **Golden cases:** `tools/golden/s7_status.js` clash_t25_heights (T25, IPE300 / IPE270 on an IPE500: red) and clash_none_t25 (equal
  heights: green).
- **t25 / t33 / t117 (asked by the owner):** _odd_profile (IPE300 and IPE270 on one IPE500): yellow 10 mm edge -> RED, bolts 1-4 of each
  side pass 15 mm off the other side's holes through its CLIP ANGLE (no hole for them); _sloped: yellow 12 mm (bolts 1-6) -> RED, bolts 1, 2.
- **Every golden that changed (36; web = app, host tests 131 / 131):** most new reds are v69's own geometry, e.g. t30 / t36n / t39_cross: the
  SEATING PLATE is not drilled (the 4 bolts pass the upper flange, the PL20 and the lower flange); t27 / t37: the bolts at x 131.25 sit under
  the STIFFENERS at x 133-143 (washer, nut and the last 2 mm of shank inside them); t1066 / t1044 / t1014: stiffeners over anchor / bolts;
  t143: CLIP ANGLE legs without holes for the other side's bolts; t18: CENTRE GUSSET. Not changed in geometry (the checks only report).

| golden | case | status | added | gone |
|---|---|---|---|---|
| s8_boltopts.json | bo_nohole | 3 -> 3 | Bolts 1, 2, 3, 4, 5, 6, 7, 8 (M20) pass through END PLATE with no hole for them | - |
| s8_bp.json | t1066_standard | 2 -> 3 | Bolts 2, 4, 5, 7 (M24) pass through STIFFENER with no hole for them | - |
| s8_bp.json | t1066_odd_profile | 2 -> 3 | Bolts 2, 4, 5, 7 (M24) pass through STIFFENER with no hole for them | - |
| s8_bp.json | t1066_sloped | 2 -> 3 | Bolts 2, 4, 5, 7 (M24) pass through STIFFENER with no hole for them | - |
| s8_bp.json | t1066_rhs | 2 -> 3 | Bolts 2, 4, 5, 7 (M24) pass through STIFFENER with no hole for them | - |
| s8_bp.json | t1044_column | 1 -> 3 | Bolts 1, 2 (M24) pass through STIFFENER with no hole for them | - |
| s8_bp.json | t1014_box_ext | 1 -> 3 | Bolts 3, 4 (M20) pass through STIFFENER with no hole for them | - |
| s8_bp.json | t1014_steep_box | 1 -> 3 | Bolts 1, 4, 5, 8 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t27_standard | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t27_odd_profile | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t37_standard | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t37_odd_profile | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t27_stiff_ts | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t14_skewed | 2 -> 3 | Bolts 1, 2 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t30_standard | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through SEATING PLATE with no hole for them | - |
| s8_cp_cl_sr_tg.json | t30_skewed | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through SEATING PLATE with no hole for them | - |
| s8_cp_cl_sr_tg.json | t36n_standard | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through SEATING PLATE with no hole for them | - |
| s8_cp_cl_sr_tg.json | t36n_odd_profile | 1 -> 3 | Bolts 1, 2, 3, 4 (M16) pass through SEATING PLATE with no hole for them | - |
| s8_cp_cl_sr_tg.json | t36n_skewed | 2 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through SEATING PLATE with no hole for them | - |
| s8_cp_cl_sr_tg.json | t39_stiff | 2 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through STIFFENER with no hole for them | - |
| s8_cp_cl_sr_tg.json | t39_cross | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through SEATING PLATE with no hole for them | - |
| s9_ep_ca_be.json | t25_odd_profile | 2 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through CLIP ANGLE with no hole for them | Bolt edge distance of the bolts 1, 2, 3, 4 (M20) in CLIP ANGLE is too small: 10 mm < 30 mm (1.5·d) |
| s9_ep_ca_be.json | t25_sloped | 2 -> 3 | Bolts 1, 2 (M20) pass through CLIP ANGLE with no hole for them | Bolt edge distance of the bolts 1, 2, 3, 4, 5, 6 (M20) in CLIP ANGLE is too small: 12 mm < 30 mm (1.5·d) |
| s9_ep_ca_be.json | t33_odd_profile | 2 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through CLIP ANGLE with no hole for them | Bolt edge distance of the bolts 1, 2, 3, 4 (M20) in CLIP ANGLE is too small: 10 mm < 30 mm (1.5·d) |
| s9_ep_ca_be.json | t33_sloped | 2 -> 3 | Bolts 1, 2 (M20) pass through CLIP ANGLE with no hole for them | Bolt edge distance of the bolts 1, 2, 3, 4, 5, 6 (M20) in CLIP ANGLE is too small: 12 mm < 30 mm (1.5·d) |
| s9_ep_ca_be.json | t117_odd_profile | 2 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through CLIP ANGLE with no hole for them | Bolt edge distance of the bolts 1, 2, 3, 4 (M20) in CLIP ANGLE is too small: 10 mm < 30 mm (1.5·d) |
| s9_ep_ca_be.json | t117_sloped | 2 -> 3 | Bolts 1, 2 (M20) pass through CLIP ANGLE with no hole for them | Bolt edge distance of the bolts 1, 2, 3, 4, 5, 6 (M20) in CLIP ANGLE is too small: 12 mm < 30 mm (1.5·d) |
| s9_ep_ca_be.json | t143_standard | 1 -> 3 | Bolts 1, 2, 3, 4, 5, 6 (M20) pass through CLIP ANGLE with no hole for them | - |
| s9_ep_ca_be.json | t143_odd_profile | 1 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through CLIP ANGLE with no hole for them | - |
| s9_ep_ca_be.json | t143_skewed | 2 -> 2 | - | Bolt edge distance of the bolts 1, 3 (M20) in CLIP ANGLE is too small: 8 mm < 30 mm (1.5·d) |
| s9_ep_ca_be.json | t143_sloped | 2 -> 3 | Bolts 1, 2, 3, 4 (M20) pass through CLIP ANGLE with no hole for them | - |
| s9_gu.json | t18_standard | 1 -> 3 | Bolt 1 (M20) passes through CENTRE GUSSET with no hole for it | - |
| s9_gu.json | t18_skewed | 1 -> 3 | Bolt 1 (M20) passes through CENTRE GUSSET with no hole for it | - |
| status.json | clash_t25_heights | None -> 3 | Bolts 1, 2, 3, 4 (M20) pass through CLIP ANGLE with no hole for them | - |
| status.json | clash_none_t25 | None -> 1 | - | - |
| video_status.json | t144_v1 | 2 -> 1 | - | Bolt edge distance of the bolts 1, 2, 9, 10 (M20) in STIFFENER is too small: 0 mm < 30 mm (1.5·d) |

## T101 · End plate (101): one video + Tekla's help page (Group 1, main session, 2026-11-28)
- **References:** video 1 `GhD-Ba6Mr2s` (Dizar Smart, Tekla Educational, mm; `tests/steel/videos/T101/VIDEO_1.txt`, 3.6 + 3.8 reads and a focused
  3.6 re-read of the Bolts tab and the joint). **No second video exists** (34 YouTube queries, 20 videos screened: the others use 144, 141, 10,
  40 or PEB tools), so Tekla's help page `conn_101_help` (`help_101_2025.txt`) is the second reference, as the method allows: its dialog
  layout and defaults (no worked example with values).
- **Settings check (video 1 + help), fixed in web `web/v70/t101.js` and the app (`tk_ui.json` regenerated, `Fam.ep`):**
  - v69 showed End plate 144's layout (Stiffeners, Haunch, Holes, Angle box, fitting / front / seat plates). Now Tekla's tabs: Picture (1 gap,
    default 2; 2 the plate edge distance to the secondary flange, top / bottom, blank), End plate (t, h; edge type and adapt to slope listed,
    not used), Notch (listed, not used), Bolts with Tekla's 101 numbering (1 / 2 horizontal reference and position, 3 edge distance, 4 number,
    5 spacing, 6 / 7 vertical reference and position), General, Design, Analysis, Welds.
  - Picture 2 blank (Tekla's default; the video leaves it): the plate's upper / lower edge = the uppermost / lowest bolt + the vertical edge
    distance 3; the bolts are measured from the secondary part (Tekla's help). v69 made the plate 10 mm inside the flanges (ext / extb -10).
    Coped beams (into a beam web): the plate stays max(10, r + 1) clear of the main part's flanges (as T142). Only components saved after v70
    (`t101: 1`); older models keep v69's plate.
- **Video 1 case `t101_v1` (video-faithful):** M16 (H.T.B not in the list: 8.8), tolerance blank = default 2 (owner frames 01:45 / 02:10; was 0 from the model reads, which had read the slot boxes), thread in mat Yes, Site; vertical Middle, 3 at 90,
  edge 60; horizontal 2 at 90 (assumed, see below), edge 30; gap 2; t 10 -> PL10 300 x 150, 6 bolts M16 L50 (Tekla length), status green as the
  video (`video_status.js`). Rule B (information, not gated): 6 x 2.0 mm air = the video's gap 2.
- **Owner frames 2026-11-28 (01:23, 01:45, 02:10, 02:45):** settled: tolerance blank, horizontal number / spacing blank (Tekla's default, the dialog picture 2 columns) -> 2 at 90 kept, plate PL10*150 SS400 about as tall as the beam (about 300). Still open: the profile names.
- **Earlier NOT SETTLED list:** the profiles (one 3.6 read "HEB200 / IPE200"; HEB200 / IPE300
  stand in: with the video's own bolts an IPE200 would put the outer nuts in the beam flanges while Tekla is green) and the horizontal bolt
  count (model reads: "one vertical line", seen from the side; built with 2 at 90 = the PL10*150 of the property pane). Owner screenshots asked:
  01:23 (property pane), 01:45 / 02:10 (Bolts tab), 02:45 (the joint).
- **Goldens:** `tools/golden/cases/t101.js`: std / odd / sloped / beam web (rule B 0 each; gated cases use gap 0: Tekla's default gap 2 is 2 mm
  of air, on rule B's limit, as T142) and skew; `t101_v1`. App = web (`S7T144Test`). Recording test `T101V1RecordingTest`.
- **Open:** the skewed case (beam 10 deg in plan into the column flange) overlaps the flange (121 cm³): the EP family's plate is square to the
  beam, not on the face (v69, also T144: 135 cm³); T142 has its own face frame. Not gated; changing the shared EP frame moves T144's goldens and
  R13 matches (owner item).

## Skewed beams (owner decision 2026-11-28)
A beam skewed in plan gets its end plate ON the main part's face (flange or web), the Tekla way, and its end is cut to the skew by the
plate's back face. Web `ep70Face` in `web/v70_tekla_parity.js` (used by FAM_EP70, the haunch plates hp70, T144's b / h resize and T101's
wrapper), app `Fam.epFace`. Only when the beam is skewed IN PLAN (the horizontal parts of u and the face normal differ): a sloped secondary (a rafter on a column,
a stair stringer into a landing beam's web) keeps v69's frame (a first version also caught the stringers: s10_stairs changed, narrowed); the owner's condition: non-skewed T144 goldens and R13 matches must stay unchanged (checked by the full
suite's golden list after the change). Before: the plate square to the beam ran into the flange (t101 skew 121 cm³, T144 135 cm³).

## Rule B: the component's own configured gap (owner decision 2026-11-28)
`tools/golden/geom_checks.py`: for the End plate family (EP_GAP) the component's configured gap (Tekla's default 2 between the end plate or
its shims and the main part) is subtracted from the air along that component's bolts; T142 with one bolt group: gap + gap2. Any other air
still fails. Golden case `t101_gap5_hea300_ipe360` (gap 5: 0 failures). Effect: T101's gated cases run with Tekla's default gap 2 again;
t142_v1 (the video's 2 / 2) 10 findings -> 0; T142's own default stays 0 / 0 (Tekla's 142 help gives no default; the End plate family's 0).

## T32 · Welded tee (32): two videos (Group 1, main session, 2026-11-29)
- **References:** video 1 `YQsLNA3kXNM` (Tritio Darma, mm), video 2 `Jel5ROnXVHs` (Gani sk, inch); `tests/steel/videos/T32/VIDEO_1.txt`,
  `VIDEO_2.txt` (partial model reads, HD frames, the owner's 8 frames); Tekla's help `conn_32_help` (`help_32_2025.txt`).
- **v69 was wrong:** it had 32 as "Simple end plate (32)" (EP family). Tekla's 32 is a **welded tee**: a tee cut from an I-profile, its
  flange welded to the main part, its stem bolted beside the secondary web. Web `web/v70/t32.js`, app `FamT32.kt` (dispatch at the start of
  `Fam.ep`); renamed "Welded tee" / "Welded tee (32)" (catalog search "end plate" no longer finds it: `tests/steel/golden/s7/dialog.json`).
  Only components saved after v70 (`t32: 1`); older models keep v69's end plate.
- **Tekla's dialog:** Picture (1 / 2 the tee's edge distance from the secondary's top / bottom, blank = the bolts + edge distance 3; 3 gap,
  default 10), Parts (tee profile, blank = the secondary's own; Pos_No / material / name / finish listed), Parameters (tee left / right of
  the web), General, Primary bolts (listed, not used: both videos weld the flange; video 2's final 3D has no bolts in it), Secondary bolts
  (vertical reference Top / Middle / Below and distance 7, rows 4, spacing 5, edge 3; horizontal distance 2 from the tee flange, columns,
  spacing, far edge 3), Design, Analysis, Welds.
- **Geometry:** flange b x tf of the tee profile on the main part's face (face frame, `ep70Face`), the stem tw beside the secondary web on the
  chosen side, from half-way into the flange to the last column + the far edge; the tee kept inside the secondary's clear depth (flange +
  root) and, into a beam web (coped), max(10, r + 1) clear of the main part's flanges; bolts through stem + secondary web (Tekla grip, Tekla
  length when chosen); the secondary cut at max(gap, tf) from the face. **Skewed in plan:** the flange on the face, the stem along the beam's
  own horizontal direction (owner rule "Skewed beams"); a first version kept the stem in the face frame: rule B 4 x "no hole" in the beam
  web, fixed.
- **Default vertical reference Middle** (Tekla's dialog default Top 50 put the tee against the flange of shallow sections: edge warnings).
- **Cases** (`tools/golden/cases/t32.js`): std / odd (HEA200 tee, right side, 3 x 2) / sloped / beam web / skew (rule B 0 each) and the videos:
  `t32_v1` (BI equivalents of UB406*140*39 / UB178*102*19, M16, tol 5, Middle, 2 x 2 at 50; rule B 0; green; Tekla keeps an unreadable
  "...is too small" edge message: reported, not matched) and `t32_v2` (W16X40 / W12X40 equivalents, tee WT4X9 = half W8X18, 3/4" bolts as
  M20, Top 4", 3 at 2 1/2", edge 1 1/2", 2" from the flange, 2 columns at 2 1/2"; rule B 0; green as the video). App = web (`S7T144Test`).
- **S9 component goldens:** the five `t32_*` cases of `s9_ep_ca_be` are now tees. `t32_hea` (HEA260 secondary, 3 rows at 100 with Picture
  20 / 20, an end-plate input) goes red: the three rows need 200 mm, the tee fits 177 mm between the flanges and roots, so two bolts are
  outside the tee ("2 bolts are outside the plates"); this is the honest result for those inputs.
- **Recording tests** `T32V1RecordingTest` (parity option: tee on the right side, Modify), `T32V2RecordingTest` (parity option: vertical
  Middle, Modify).
- **Not settled from the videos:** the Picture and Primary bolts final values, video 1's tee profile (UB178*102*19 or H-200X100X5.5X8; the
  secondary's own used), video 2's PL1/4 plate.
