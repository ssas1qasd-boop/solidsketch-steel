# Group 1 time tracking (PARITY.md "Group 1 Tekla parity: the two-video method", time tracking)

Hours = real work only, from picking the videos to "accepted (pending phone OK)". Wait hours = session paused, usage limits, CI queue.

| code | family | agent | start (UTC) | end (UTC) | hours | wait hours | videos found (0/1/2) | loops | blocked by |
|---|---|---|---|---|---|---|---|---|---|
| T144 | End plates (EP) | g1-t144 | 2026-11-27 21:03 | 2026-11-27 22:33 | 0.9 | 0.6 | 2 | v1: 2, v2: 1 | Gemini free quota (full models used up mid-run, the rest read with the lighter model) and the Apify monthly limit (HTTP 403, no frames for video 2). Merged 2026-11-27 23:45 (a575a45), CI on main green 2026-11-28 00:20 (run 46084338482); delivery with the next component |
| T142 | End plates (EP) | g1-t142 | 2026-11-27 23:33 | 2026-11-28 00:46 | 0.9 | 0.3 | 2 | v1: 2, v2: 1 (+3 on the default cases) | Gemini full-model quota and Apify limit gone: lite-model reads only, no frames (video 2's profiles stand-ins); CI wait. Merged 2026-11-28 (5f8378f), CI on main green (run 46091133130); delivery held for the owner's decision on re-reading the videos with the new Gemini key |
| T101 | End plates (EP) | main session | 2026-11-28 12:36 | 2026-11-28 13:20 | 0.6 | 0.2 | 1 (+ Tekla help page) | v1: 3 | delivered from 64f0c85 (CI 46147687451); no second video (34 queries, 20 screened); profiles and the horizontal bolt count not readable without frames (screenshot API blocked by YouTube: Error 153 / Video unavailable) |

| T29 | End plates (EP) | main session | 2026-11-28 13:20 | 2026-11-28 15:45 | 1.6 | 0.8 | 2 | v1: 3, v2: 1 | Apify HD frames USD 0.632 (v1 08:26-09:08); owner frames for v2 and v1 08:24 / 09:05 |
| T32 | End plates (EP) | main session | 2026-11-28 15:50 | 2026-11-29 01:20 | | | 2 | v1: 4 owner frames, v2: 4 owner frames | v69 had T32 as an end plate; Tekla's 32 is a Welded tee (new generator, web + app FamT32); Apify at the USD 4 stop (3.85): owner frames; full suite ok on 28f2c7a (only the parked C06 items); CI 46208334018 green; ✓ |
| T24 | End plates (EP) | main session | 2026-11-29 01:45 | 2026-11-29 02:05 | 0.3 | 0 | 0 | - | BLOCKED: no T24 video (20 queries, 4 screened: 34 / 142); moved to the end of EP |
| T34 | End plates (EP) | main session | 2026-11-29 02:05 | 2026-11-29 03:35 | 1.0 | 0.5 | 1 (no help page: Tekla 2023+ renamed 34) | v1: 2 (rule B configured gap for T34) | one video only; Scrape.do frames (ads, 3 frames per call); Apify account 2 HD run 0.632; v69 made two bolt groups, Tekla one (frame 4:30); CI 46218892920 red on Robolectric's Maven Central download (fixed: Google's mirror), CI 46219940960 green; ✓ |
| T115 | End plates (EP) | main session | 2026-11-29 03:10 | 2026-11-29 03:15 | 0.1 | 0 | 0 | - | BLOCKED: no T115 video (Data API 5 queries, find.py 2, vsearch.py 5 queries on YouTube / Bilibili / Vimeo / tekla.com); moved to the end of EP |
| T27s | End plates (EP) | main session | 2026-11-29 03:40 | 2026-11-29 03:58 | 0.1 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Trimble video library; names in several languages) |
| T65 | End plates (EP) | main session | 2026-11-29 03:40 | 2026-11-29 03:58 | 0.1 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Trimble video library; names in several languages) |
| T97 | End plates (EP) | main session | 2026-11-29 03:40 | 2026-11-29 03:58 | 0.1 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Trimble video library; names in several languages) |
| T111 | End plates (EP) | main session | 2026-11-29 03:40 | 2026-11-29 03:58 | 0.1 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Trimble video library; names in several languages) |
| T112 | End plates (EP) | main session | 2026-11-29 04:00 | 2026-11-29 04:02 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py, 5 queries; renamed in Tekla 2025: Concrete beam-beam) |
| T119 | End plates (EP) | main session | 2026-11-29 04:02 | 2026-11-29 09:50 | 2.5 | 3.0 | 2 | v1: 3 (taper, plate size from bolts, Picture 4 on a beam web), v2: 1 (chamfers, bolt deletion); CI: 1 (tab off-screen) | v69 had an end plate (new generator); Gemini reads slow (per-minute limits), quota until 08:00; CI's recording step does not fail the job (a failed recording looked green) |
| T50 | End plates (EP) | main session | 2026-11-29 09:50 | 2026-11-29 10:45 | 0.8 | 0.5 | 2 | v1: 2 (web bolts vs rafter 1 mm above: cases leave 200; blank flange count ran past the plate), v2: 1; CI: 1 (S7CatalogTest pick prompts) | v69 had T50 as an end plate with a front plate on one secondary (new generator: column top + 2 rafters); stiffeners / ear plates not built; profiles stand-ins (never named in either video) |
| T48 | End plates (EP) | main session | 2026-11-29 10:55 | 2026-11-29 11:00 | 0.1 | 0 | 0 | - | BLOCKED: no video (the one hit uses Batten plates S85) |
| T14 | Cap plates (CP) | main session | 2026-11-29 10:46 | 2026-11-29 11:47 | 1.0 | 0.2 | 2 | v1: 3 (sloped cap / end plate clip, spacing defaults, weld size), v2: 0 | two components numbered 14 (Joining plates vs Column - 2 beams): the first candidates were the wrong one; v2 found in T2's search; Scrape.do frames often failed (ROTATION_FAILED / no frames), Apify HD for v2; v1 slope read without frames |
| T2 | Cap plates (CP) | main session | 2026-11-29 11:50 | 2026-11-29 12:36 | 0.7 | 0.2 | 2 | v1: 2 (continuous beam: no end plate / cut; given plate lengths centred), v2: 0; cases: 1 (rising case's gauge inside the flange) | v69 had one cap plate (new generator); v1 frames by Apify HD (Scrape.do gave no frames); the 494 / 319 directions not readable |
| T27 | Cap plates (CP) | main session | 2026-11-29 12:20 | 2026-11-29 13:05 | 0.6 | 0.2 | 1 (+ Tekla help page) | v1: 1 (stand-in flange too narrow for the 4" gauge + 1" tolerance) | Gemini daily quota used up on every model (values read from Apify HD frames); second use in osCPGIaVb_Y unreadable (storyboard frames); Apify at USD 3.83 of 4.00 |
| T1002 | SD | main session | 2026-11-29 13:00 | 2026-11-29 13:33 | 0.5 | 0.3 | 1 (+ Tekla help page) | v1: 0 | the candidate PCsGOmzmrhU was Tcap (Cap plate detail); values from Scrape.do frames (Gemini quota used up); thickness: help 'rounded up' vs the video's 12 for 1.5 x 8.6 |
| Tcap | SD | main session | 2026-11-29 13:30 | 2026-11-29 14:07 | 0.6 | 0.2 | 1 (+ Tekla help page) | v1: 0 | the second candidate HRcZrDHWn8E (Gani sk) could not be framed (Scrape.do ROTATION_FAILED / reset); values from Scrape.do frames (Gemini quota used up) |
| T146 | Shear tabs (ST) | main session | 2026-11-29 14:10 | 2026-11-29 15:42 | 1.0 | 0.6 | 2 | v1: 0, v2: 0 (generator unchanged: the R13 fix); CI: 2 (catalog name clash: 'Shear plate simple' opened 35, now by number; v1 picks off-screen) | two-video check only (owner rule): no rebuild, 0 golden files changed; frames by Scrape.do (Gemini quota used up); plate washers seen in v1 not built |
| T35 | Shear tabs (ST) | main session | 2026-11-29 15:10 | 2026-11-29 16:25 | 1.0 | 0.4 | 2 | v2: 3 (skewed tab ends on the web face; secondary cut and coped parallel to the web; skew test |Zb.es| not |X.es|: a slope is not a skew), v1: 0; CI: 1 (v2 picks off-screen) | v69's generic ST tab was wrong on a skew (flange into the web / under the flange); new field bx (bolt distance along the secondary); frames by Scrape.do (Gemini quota used up) |
| T34s | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number) (T34s: Tekla 2023+ renamed 34 to Shear plate); moved to the end of Shear tabs |
| T118 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T36 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T149 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T38t | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T81 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T185 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T185s | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T39f | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T17 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T38 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T40s | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T43w | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T64 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T80 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T182 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T41s | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T131 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T47 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T189 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T43 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T46 | Shear tabs (ST) | main session | 2026-11-29 16:30 | 2026-11-29 16:50 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com, Scrape.do capped at 0; YouTube Data API on the Tekla name / number); moved to the end of Shear tabs |
| T103 | Shear tabs (ST) | main session | 2026-11-29 16:20 | 2026-11-29 16:45 | 0.2 | 0 | 1 | - | PENDING FRAMES: one video HOsDhP9gHtg (Tekla with AT, 'Component Shear Plate (103)'); no help page (conn_103_help is Squeezed tube (103)); Scrape.do: YouTube ROTATION_FAILED x 6 (not charged) and one charged call with no frames; thumbnail only (full-height plate, 3 x 2 bolts on a column flange); moved to the end |
| T147 / T184 / T187 / T129 | Shear tabs (ST) | main session | 2026-11-29 16:40 | 2026-11-29 16:50 | 0 | 0 | 1-2 | - | candidates (frames pending, Scrape.do 44 credits left this month): T147 GuJKYGDLnMw / KYdjYuRgjAs (the same video twice), T184 cOJ7ymAG2q0, T187 Ve2g3MATVwE, T129 KdLpbvZPCx8 (Gani sk) + 5D3UFfJ1fLA (Tritio Darma) |
| T32t | Shear tabs (ST) | main session | 2026-11-29 16:45 | 2026-11-29 17:15 | 0.5 | 0 | 2 (T32's) | v1: 0, v2: 0; assembly rule as T32 (the tee with the secondary) | the same Tekla component as T32: built by T32's generator; no new frames; T32t goldens equal T32's |
| T31 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com; Scrape.do capped at 0); moved to the end of Clip angles |
| T82 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com; Scrape.do capped at 0); moved to the end of Clip angles |
| T116 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com; Scrape.do capped at 0); moved to the end of Clip angles |
| T25 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com; Scrape.do capped at 0); moved to the end of Clip angles |
| T33 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com; Scrape.do capped at 0); moved to the end of Clip angles |
| T117 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com; Scrape.do capped at 0); moved to the end of Clip angles |
| T44 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch.py: YouTube results page, Bilibili, Vimeo, tekla.com; Scrape.do capped at 0); moved to the end of Clip angles |
| T141 / T143 / T3 | Clip angles (CA) | main session | 2026-11-29 17:20 | 2026-11-29 17:35 | 0.1 | 0 | 2+ | - | candidates: T141 OqDUxVPyBg0 (The How's of Tekla, 'System Component 141'), zrVMzn37N9M (Gani sk, old version), OAkirC4K1Uk (Keyack, 141 for MBS girt clips); T143 v60v5c8beZs + Mpgzpn4P0GE; T3 only generic hits. Scrape.do: one charged call on OqDUxVPyBg0 with no frames (19 credits left: stopped for the month); thumbnails saved; dialog values wait for Gemini (08:00 UTC) |
| T141 | Clip angles (CA) | main session | 2026-11-30 08:07 | 2026-11-30 09:20 | 1.2 | 0.3 | 2 | v1: 0, v2: 0; cases: 2 (v69's sloped angles into the column: face frame; square cut corner: gap kept) | v69 had only two equal angles (no profiles / position / orientation, centred bolts); values read by Gemini 3.6 Flash static WITHOUT frames (frame tools stopped); parity frames: Gani sk thumbnail (v2), Tekla help picture (v1) |
| T143 | Clip angles (CA) | main session | 2026-11-30 08:45 | 2026-11-30 09:30 | 0.5 | 0.2 | 1 (+ Tekla help page) | v1: 0; cases: 1 (v69: no holes in the second side's angles for the shared primary bolts) | the T141 generator for two secondaries; the other candidate v60v5c8beZs models the joint by hand; the video thumbnail is a frame of the 143 Bolts tab |
| T129 | Shear tabs (ST) | main session | 2026-11-30 09:10 | 2026-11-30 11:25 | 1.6 | 1.2 | 2 | v1: 1 (edge 1 1/4" so the thumbnail's 3 rows fit), v2: 0; cases: 3 (root radii, column cases kept v69 via g1, skew clip / parallel cut) | v69's ST tab was not Tekla's full depth tab (new shape from the help pictures); values read by Gemini WITHOUT frames (slow free tier: ~1.5 h of reads); Gani sk's thumbnail is a frame of the joint |
| T184 | Shear tabs (ST) | main session | 2026-11-30 11:25 | 2026-11-30 11:55 | 0.5 | 0.2 | 1 (+ Tekla help page) | v1: 0 | the T129 generator's 184 mode; the video's channel secondary as an IPE160 stand-in; the thumbnail is a frame of the 184 dialog |
| T187 | Shear tabs (ST) | main session | 2026-11-30 11:55 | 2026-11-30 12:20 | 0.4 | 0.2 | 1 (+ Tekla help page) | v1: 1 (IPE300 1.4 mm short of 3 rows: IPE330 stand-in) | Tekla's 186 (R13 C20) with the shaped tab; T186 / R13 unchanged (r13 MATCHED); values read without frames |
| T147 | Shear tabs (ST) | main session | 2026-11-30 12:00 | 2026-11-30 12:55 | 0.9 | 0.3 | 1 (+ Tekla help page) | v1: 1 (chamfer 25 under HEA400 r 27 overlaps: case set to 30) | the tab up to the main top flange, chamfered at the web corner (c147); built-up W24X55 / W16X31; values read without frames |
| T186 | Shear tabs (ST) | main session | 2026-11-30 12:20 | 2026-11-30 13:05 | 0.75 | 0.3 | 1 (+ Tekla help page) | v1: 1 (stiffener t 0 threw: fixed, skipped) | the R13 C20 fix kept (two-video check); video case Stiffeners_NS_only; built-up W12X53 / W18X35; values read without frames |
| T103 | Shear tabs (ST), Group 2 first | main session | 2026-12-03 00:40 | 2026-12-03 01:55 | 1.25 | 0.4 | 1 (no help page: conn_103_help is Squeezed tube) | v1: 3 (rows cut to fit: kept for 103; sloped / skewed overlap 2.7 mm in v69: face-parallel end; 3D stills from the far side: views turned) | plate between the beam flanges less the clearances, first bolt from the column centre line (bxc); Apify HD frames 12:55-14:07 (USD 0.652); Bright Data frames blocked (secret empty in Actions) |
| T103 (reopen) | Shear tabs (ST), Group 2 | main session | 2026-12-03 03:10 | 2026-12-03 03:35 | 0.4 | 0.3 | 1 | 1 (the video's beam frames into the column WEB, from the Bright Data 720p frames 5:38 / 14:07: OVERLAP beam flanges / column flanges until the fc cut) | t103_v1 into the column web; beam flanges cut fc (20) past the column flange tips; CI 47026143228 on 8418ab4 (T103V1 to the end); rule B 0 on the emulator model; Bright Data 29.0 MB |
| T71 | Base plates (BP), Group 2 | main session | 2026-12-03 03:40 | 2026-12-03 04:45 | 1.1 | 0.4 | 2 | 3 (stiffener chamfer into IPE400's root radius: chamfer >= r + 0.5; catalog pick prompts test; '3 6' / spacing list dropped by numeric fields: list fields) | new generator web/v70/t71.js + FamT71; Bright Data frames 17.2 MB (USD 0.14) |
| T1014 | Base plates (BP), Group 2 | main session | 2026-12-03 05:00 | 2026-12-03 06:40 | 1.7 | 0.6 | 2 | 2 (the frames request with [skip ci] skipped the frames workflow too: dispatched by hand; video 1 bolts on the web line under the web-line stiffener: the 4-pcs layout closes the H instead) | web/v70/t1014.js + FamBP.bp1014; Bright Data frames 33.9 MB (USD 0.28) |
| T1042 | Base plates (BP), Group 2 | main session | 2026-12-03 06:45 | 2026-12-03 08:30 | 1.75 | 0.7 | 2 | 3 (a 7-frame run hit the 20 min limit: 3 timestamps next; two grid cases badly placed: rods under the column, bolts through undrilled grout; video 2 grid measured 400 x 250 at 720p, then READ at 1080p: 250 x 160 and the column W8X18, not HEB300) | Bolt grid in the C01 / C16 path; Bright Data frames 41.3 MB + the failed run |
| T1047 | Base plates (BP), Group 2 | main session | 2026-12-03 08:40 | 2026-12-03 10:45 | 2.1 | 0.8 | 2 | 2 (video 2 Gemini pass 1 hit the 30 min background limit: restarted; video 2 hooks along X crossed the next rods: across the column as the video) | v70 1042 / 1004 path + levelling nut + stiffeners 3 6 7 8; Bright Data frames 24.7 MB (USD 0.20) |
| T1047 (help options) | Base plates (BP), Group 2 | main session | 2026-12-03 10:55 | 2026-12-03 12:05 | 1.2 | 0.4 | 0 (help page) | 3 (the shims' grout cut: web kept grout in the shim holes, app did not -> both stop at the outline; a brace swallowed by a comment broke the page: every case timed out until fixed) | help page only, not in the videos: 9 options, 9 golden cases, rule B 0, app = web; the ✓ stays on the video cases |
| T39 | Seated connections (CP), Group 2 | main session | 2026-12-03 13:52 | 2026-12-03 15:05 | 1.2 | 0.4 | 1 (+ conn_39_help; 2 videos give no player) | | new generator web/v70/t39.js + FamT39; 10 help-page-only cases |
| T41 | Haunch and moment (WF), Group 3 | main session | 2026-12-03 15:50 | 2026-12-03 17:25 | 1.2 | 0.4 | 2 (no help page read) | 1 (rule B: a middle bolt through the webs in a dialog case, re-placed) | new generator web/v70/t41.js + FamT41; 3 dialog-only cases |
| T51 | Haunch and moment (HA), Group 3 | main session | 2026-12-03 16:30 | 2026-12-03 16:33 | 0.05 | 0 | 0 | - | BLOCKED: no video (vsearch 3 queries: nothing naming Fit haunch (51)) |
| T102 | Haunch and moment (HA), Group 3 | main session | 2026-12-03 16:33 | 2026-12-03 18:03 | 1.5 | | 2 (no help page read) | 2 (a frames run saved nothing; a JS string apostrophe) | T40's generator + plated haunch; 3 dialog-only cases |
| T106 | Haunch and moment (HA), Group 3 | main session | 2026-12-03 17:05 | 2026-12-03 18:55 | 1.8 | 0.9 | 2 (no help page read) | 1 (a frames run timed out) | C03 apex via a mapping layer; 3 dialog-only cases |
| T130 | Haunch and moment (HA), Group 3 | main session | 2026-12-03 17:25 | 2026-12-03 18:00 | 0.6 | 0 | 0 | - | BLOCKED: no video (vsearch 14 named; 3 candidates framed, none is 130) |
| T134 | Haunch and moment (HA), Group 3 | main session | 2026-12-03 18:00 | 2026-12-03 19:30 | 1.5 | 0.5 | 1 + help page | 6 (rule B: web-side stiffeners, sloped plates, stiffener sliver, root radius, 3-across bolts, odd shear row) | new generator via FAM.ST + colStiff70; 3 dialog-only cases |
| T181 | Haunch and moment (HA), Group 3 | main session | 2026-12-03 18:20 | 2026-12-03 18:35 | 0.25 | 0 | 0 | - | BLOCKED: no video (vsearch 9 generic hits, none 181; HMGdFGEr_I8 opens 141) |
| T6 | Splices (SP) | main session | 2026-12-03 18:35 | (open) | | | 1 + help page | 2 (YouTube search returned 0 hits when run as a script: run through the module; a Kotlin syntax slip) | new generator; 3 dialog-only cases |
| T40 | Haunch and moment (HA), Group 3 | main session | 2026-12-03 15:05 | 2026-12-03 16:33 | 1.5 | 0.5 | 2 (no help page read) | 2 (rule B: the cap plate / stiffeners / fillets, the column orientation from the section) | new generator web/v70/t40.js + FamT40; 4 dialog-only cases |
| T60 | Seated connections (SE), Group 2 | main session | 2026-12-03 14:35 | 2026-12-03 15:45 | 1.2 | 0.4 | 1 (help page 404) | 1 (rule B: bolts on the main web / the secondary web line in two dialog cases, re-placed; weld size vs the rule check) | new generator web/v70/t60.js + FamT60; 6 dialog-only cases |
| T37 | Seated connections (CP), Group 2 | main session | 2026-12-03 13:15 | 2026-12-03 14:10 | 0.6 | 0.3 | 1 (+ conn_37_help) | 3 (COLUMN set's rot Front: the cases use rot Top; cap overrides kept the outer edge; washers clear of the root radius) | new generator web/v70/t37.js + FamT37; 8 help-page-only cases |
| T30 | Seated connections (CP), Group 2 | main session | 2026-12-03 12:45 | 2026-12-03 13:50 | 0.8 | 0.3 | 1 (+ conn_30_help) | 3 (point C shadowed the core module; convex / concave arcs swapped; T37 WIP contaminated the suite's video_status stage: rerun) | new generator web/v70/t30.js + FamT30; 8 help-page-only cases |
| T1068 | Base plates (BP), Group 2 | main session | 2026-12-03 11:25 | 2026-12-03 13:20 | 1.9 | 0.7 | 2 (no help page: 404) | 2 (c09 registration line broken by a sed: fixed; the bottom-section substitution needed the same BI string in the app: f6) | v70 1042 / 1004 path under the bottom section of the tapered column + web stiffeners |
| T1020 | Cap plates / SD | main session | 2026-11-29 13:15 | 2026-11-29 13:20 | 0.1 | 0 | 0 | - | BLOCKED: no video (vsearch.py 6 queries on YouTube / Bilibili: none naming LProf base detail / 1020); moved to the end of SD |
| T1026 | SD | main session | 2026-11-29 13:20 | 2026-11-29 13:45 | 0.1 | 0 | 0 | - | BLOCKED: no video (vsearch.py on YouTube / Bilibili, YouTube Data API 2 queries: nothing naming Connection plate (1026)); moved to the end of SD |
| T11 | Bracing (GU) | main session | 2026-12-03 22:30 | 2026-12-04 00:35 | 2.0 | 1.0 | 1 (+ Tekla help page) | v1: 2 (UPN lap face, column rotation); CI: 1 (pick camera off screen) | ✓ CI 47233218537 |
| T105 | Bracing (GU) | main session | 2026-12-03 23:40 | 2026-12-04 00:35 | 1.0 | 0.5 | 1 (+ Tekla help page) | v1: 0 | ✓ CI 47233218537; Bright Data suspended, frames from Apify |
| T169 | Bracing (GU) | main session | 2026-12-04 | 2026-12-04 00:35 | 1.0 | 0.5 | 1 (+ Tekla help page) | v1: 1 (odd case brace offset sign); pick order ms -> mss | ✓ CI 47233218537 |
| T56 T58 T63 T165 T18 T1w T16 T110 | Bracing | main session | 2026-12-04 | 2026-12-04 | 0.2 | 0 | 0 | - | BLOCKED: no video (vsearch.py) |
| T57 | Bracing (GU) | main session | 2026-12-04 | - | 1.0 | 0.4 | 1 (+ Tekla help page) | cases: 1 (gusset past the corner faces: clipped) | in progress |
| T59 | Bracing (GU) | main session | 2026-12-04 | - | 1.5 | 0.6 | 1 (+ family help page) | cases: 1 (the brace into the clip angles: distances from the angle legs) | in progress |
| T60w | Bracing (GU) | main session | 2026-12-04 | - | 1.0 | 0.1 | 1 (+ help page) | cases: 2 (gusset off the web line; channel / root fillet stand-ins) | in progress |
| TS56 | Bracing (GEN) | main session | 2026-12-04 | - | 0.5 | - | 1 (Gemini, no frames) | cases: 0 | in progress |
| T1c | Purlins and cold rolled (PU) | main session | 2026-12-04 | - | 0.6 | - | 2 (Gemini, no frames) | cases: 0 | in progress |
| T13c | Bracing (GEN) | main session | 2026-12-04 | - | 0.5 | - | 1 (Gemini, no frames) | cases: 0 | in progress |
| T13b | Bracing (GEN) | main session | 2026-12-04 | - | 0.8 | - | 1 (not read yet) + help page | cases: 0 | in progress |
| T7t | Bracing (GU) | main session | 2026-12-04 | - | 1.0 | 0.7 | 1 (+ help page) | cases: 0 | in progress |

## Apify Frameskim ledger (account 1, history)
(owner rule 2026-11-28, amended 2026-11-29: stop at USD 4.00 of 5.00 a month, every run capped below 4.00; then Scrape.do / HasData / "read without frames"; tools/video/frameskim.py writes this)

**Account 1 final, cycle 2026-11-28 - 2026-12-27: USD 3.85 of 4.00 (stopped). Owner 2026-11-29: use the new token (account 2, ledger below).**

| date (UTC) | component | video | range / every / frames | quality | cap USD | run cost USD | month total USD | cycle |
|---|---|---|---|---|---|---|---|---|
| 2026-11-28 13:52 | T29 | -rjRW7J65oA | 8:24-9:05 / 41 s / 2 | standard | 0.15 | 0.0000 (storyboard 320 x 180, not readable) | 0.0000 | 2026-11-28 - 2026-12-27 |
| 2026-11-28 13:54 | T29 | -rjRW7J65oA | 8:26-9:08 / 6 s / 8 | hd | 0.65 | 0.6320 | 0.6320 | 2026-11-28 - 2026-12-27 |
| 2026-11-28 14:52 | T29 | G7ILRDoE0GU | 2:43-7:23 / 40 s / 8 | hd | 0.65 | 0.6320 | 1.3241 | 2026-11-28 - 2026-12-27 |
| 2026-11-28 15:07 | T29 | -rjRW7J65oA | 0:30-7:09 / 57 s / 8 | hd | 0.65 | 0.6320 | 1.9561 | 2026-11-28 - 2026-12-27 |
| 2026-11-28 15:09 | T29 | -rjRW7J65oA | 6:35-7:05 / 5 s / 7 | hd | 0.65 | 0.6320 (posted late; Apify month total 2.5842) | 2.5842 | 2026-11-28 - 2026-12-27 |
| 2026-11-28 15:58 | T32 | YQsLNA3kXNM | 5:20-6:20 / 8 s / 8 | hd | 0.65 | 0.6320 | 3.2162 | 2026-11-28 - 2026-12-27 |
| 2026-11-28 15:58 | T32 | Jel5ROnXVHs | 4:20-5:12 / 7 s / 8 | hd | 0.65 | 0.6320 | 3.8483 | 2026-11-28 - 2026-12-27 |


## Apify Frameskim ledger (account 2)
(owner 2026-11-29: the new APIFY_TOKEN; usage checked before every run, cap below USD 4.00; at 4.00 continue with Scrape.do / read without frames; tools/video/frameskim.py writes this)

**Running total, cycle 2026-11-28 - 2026-12-27: USD 3.99 of 4.00.**

| date (UTC) | component | video | range / every / frames | quality | cap USD | run cost USD | month total USD | cycle |
|---|---|---|---|---|---|---|---|---|
| 2026-11-29 02:41 | T34 | 837yJ6xiNrQ | 0:45-3:26 / 23 s / 8 | hd | 0.65 | 0.6320 | 0.6320 | 2026-11-28 - 2026-12-27 |
| 2026-11-29 07:07 | T119 | mSadxBSb5kM | 1:00-10:00 / 77 s / 8 | hd | 0.65 | 0.6320 | 1.2641 | 2026-11-28 - 2026-12-27 |
| 2026-11-29 07:10 | T119 | p_SAHyvisWU | 1:00-13:00 / 102 s / 8 | hd | 0.65 | 0.0000 | 1.2641 | 2026-11-28 - 2026-12-27 |
| 2026-11-29 11:25 | T2 | osCPGIaVb_Y | 8:40-10:50 / 10 s / 14 | hd | 0.70 | 0.6560 | 1.9201 | 2026-11-28 - 2026-12-27 |
| 2026-11-29 12:10 | T2 | JIeF2Tmq_r4 | 4:10-6:10 / 10 s / 13 | hd | 0.70 | 0.6520 | 2.5722 | 2026-11-28 - 2026-12-27 |
| 2026-11-29 12:38 | T27 | sgBzqi2n2Yg | 4:00-6:10 / 10 s / 14 | hd | 0.70 | 0.6560 | 3.2283 | 2026-11-28 - 2026-12-27 |
| 2026-11-29 12:44 | T27 | osCPGIaVb_Y | 6:20-8:40 / 10 s / 15 | hd | 0.70 | 0.6000 | 3.8284 | 2026-11-28 - 2026-12-27 |
| 2026-12-03 00:54 | T103 | HOsDhP9gHtg | 12:55-14:07 / 6 s / 13 | hd | 0.75 | 0.6520 | 0.6520 | 2026-12-03 - 2027-01-02 |
| 2026-12-03 23:45 | T105 | _WuIr0fDUX4 | 2:30-4:00 / 90 s / 2 | hd | 0.63 | 0.6080 | 1.2601 | 2026-12-03 - 2027-01-02 |
| 2026-12-03 23:54 | T169 | Mm-1xoz3NHY | 1:30-2:40 / 70 s / 2 | hd | 0.63 | 0.6080 | 1.8681 | 2026-12-03 - 2027-01-02 |
| 2026-12-04 00:07 | T57 | r9Gx0rVV23Q | 0:04-0:56 / 8 s / 7 | hd | 0.65 | 0.6280 | 2.4961 | 2026-12-03 - 2027-01-02 |
| 2026-12-04 00:28 | T59 | k3SkZuodwIg | 0:20-10:40 / 40 s / 16 | standard | 0.14 | 0.0600 | 2.5562 | 2026-12-03 - 2027-01-02 |
| 2026-12-04 00:31 | T59 | k3SkZuodwIg | 3:36-9:36 / 60 s / 7 | hd | 0.65 | 0.6280 | 3.1843 | 2026-12-03 - 2027-01-02 |
| 2026-12-04 00:45 | T60w | R_RklR-f7EY | 0-58 / 4 s / 15 | standard | 0.14 | 0.1200 | 3.3043 | 2026-12-03 - 2027-01-02 |
| 2026-12-04 01:01 | T7t | En0dtRVaPmE | 20-740 / 40 s / 18 | standard | 0.15 | 0.0600 | 3.3644 | 2026-12-03 - 2027-01-02 |
| 2026-12-04 01:03 | T7t | En0dtRVaPmE | 227-527 / 50 s / 7 | hd | 0.64 | 0.6280 | 3.9924 | 2026-12-03 - 2027-01-02 |

## Scrape.do ledger
(owner 2026-11-29: Scrape.do, render + residential, 25 credits a call, 1,000 a month; tools/video/sdframe.py writes this)

| date (UTC) | component | video | timestamps | mode | frames | credits | credits left |
|---|---|---|---|---|---|---|---|
| 2026-11-29 01:39 | T32 (key test 1 of 2, page screenshot by hand) | YQsLNA3kXNM | 2:30 | shot | 1 | 25 | 975 |
| 2026-11-29 01:39 | T32 (key test 2 of 2) | YQsLNA3kXNM | 2:30 3:40 | canvas | 2 | 25 | 950 |
| 2026-11-29 01:56 | T34 | YQsLNA3kXNM | 1:00 | canvas | 1 | 25 | 925 |
| 2026-11-29 02:03 | T34 | 837yJ6xiNrQ | 1:31 | canvas | 0 | 25 | 900 |
| 2026-11-29 02:04 | T34 | 837yJ6xiNrQ | 1:31 | shot | 1 | 25 | 875 |
| 2026-11-29 02:05 | T34 | 837yJ6xiNrQ | 1:13 1:31 1:35 | canvas | 3 | 25 | 850 |
| 2026-11-29 02:14 | T34 | 837yJ6xiNrQ | 1:40 1:46 1:52 | canvas | 3 | 25 | 825 |
| 2026-11-29 02:15 | T34 | 837yJ6xiNrQ | 1:58 2:05 2:12 | canvas | 0 | 25 | 800 |
| 2026-11-29 02:17 | T34 | 837yJ6xiNrQ | 2:20 2:27 2:34 | canvas | 3 | 25 | 775 |
| 2026-11-29 02:21 | T34 | 837yJ6xiNrQ | 1:57 2:03 2:09 | canvas | 3 | 25 | 750 |
| 2026-11-29 02:24 | T34 | 837yJ6xiNrQ | 2:42 2:55 3:10 | canvas | 0 | 25 | 725 |
| 2026-11-29 02:45 | T34 | 837yJ6xiNrQ | 3:45 4:05 4:30 | canvas | 3 | 25 | 700 |
| 2026-11-29 03:55 | T27s | (search) | tekla stiffened end plate x 10 queries (EN, ZH, RU, PL, ES, VI) | search | 0 | 30 | 670 |
| 2026-11-29 03:55 | T65 | (search) | partial stiff end plate x 6 (EN, ZH, RU) | search | 0 | 10 | 660 |
| 2026-11-29 03:55 | T97 | (search) | HQ end plate x 6 (EN, ZH, RU) | search | 0 | 12 | 648 |
| 2026-11-29 03:55 | T111 | (search) | compensating flange plates x 5 (EN, ZH) | search | 0 | 10 | 638 |
| 2026-11-29 03:55 | T24 | (search) | two sided end plate (24) x 6 (EN, ZH, RU) | search | 0 | 12 | 626 |
| 2026-11-29 03:55 | T115 | (search) | two sided end plate (115) x 5 (EN, ZH) | search | 0 | 10 | 616 |
| 2026-11-29 03:55 | T65 (all EP) | (search) | videos.trimble.com library search "end plate", rendered | search | 0 | 5 | 611 |
| 2026-11-29 04:51 | T119 | UxjL9vIRb58 | 1:30 3:30 5:30 | canvas | 3 | 25 | 573 |
| 2026-11-29 04:58 | T119 | UxjL9vIRb58 | 7:30 9:30 11:30 | canvas | 3 | 25 | 548 |
| 2026-11-29 07:13 | T119 | p_SAHyvisWU | 3:00 6:30 10:00 | canvas | 0 | 25 | 523 |
| 2026-11-29 09:46 | T119 | zm2QFxS07Xs | 11:40 12:40 | canvas | 2 | 25 | 490 |
| 2026-11-29 09:50 | T50 | J3GIZNzDbNE | 1:15 6:45 9:40 | canvas | 3 | 25 | 465 |
| 2026-11-29 09:52 | T50 | l_J6fReQnSI | 8:40 9:20 | canvas | 2 | 25 | 440 |
| 2026-11-29 10:54 | T14 | QHVImAx8X1k | 1:30 2:20 8:30 | canvas | 3 | 25 | 405 |
| 2026-11-29 10:58 | T14 | 4M8R0fyfyAY | 1:20 3:00 6:00 | canvas | 3 | 25 | 380 |
| 2026-11-29 11:16 | T14 | 4M8R0fyfyAY | 1:32 8:50 11:30 | canvas | 0 | 25 | 345 |
| 2026-11-29 11:24 | T2 | osCPGIaVb_Y | 8:50 9:30 10:35 | canvas | 0 | 25 | 316 |
| 2026-11-29 13:07 | T1002 | PCsGOmzmrhU | 3:00 5:00 8:51 | canvas | 3 | 25 | 291 |
| 2026-11-29 13:08 | T1002 | YHynbqogKD4 | 1:00 2:30 4:00 | canvas | 3 | 25 | 266 |
| 2026-11-29 13:35 | Tcap | PCsGOmzmrhU | 3:40 4:30 6:30 | canvas | 3 | 25 | 241 |
| 2026-11-29 13:36 | Tcap | PCsGOmzmrhU | 9:20 10:10 11:00 | canvas | 3 | 25 | 216 |
| 2026-11-29 14:12 | T146 | LYAoWG4MWF4 | 3:00 9:00 16:30 | canvas | 3 | 25 | 191 |
| 2026-11-29 14:13 | T146 | MrhM4X9opLo | 5:00 12:00 19:00 | canvas | 3 | 25 | 166 |
| 2026-11-29 14:14 | T146 | LYAoWG4MWF4 | 5:00 6:40 12:30 | canvas | 3 | 25 | 141 |
| 2026-11-29 15:25 | T35 | 4fnkuZZYnjs | 2:00 3:30 5:30 | canvas | 3 | 25 | 108 |
| 2026-11-29 15:25 | T35 | 0sJWxzgqeiA | 2:50 4:00 5:30 | canvas | 3 | 25 | 83 |
| 2026-11-29 16:35 | T103 | HOsDhP9gHtg | 3:30 8:00 13:00 | canvas | 0 | 25 | 44 |
| 2026-11-29 17:16 | T141 | OqDUxVPyBg0 | 1:30 3:00 4:30 | canvas | 0 | 25 | 19 |

## Bright Data ledger
(owner 2026-12-03: Bright Data Browser API is the main frame source; free 1 GB a month, renews on the 1st; tools/video/bdframe.js writes this; MB = the CDP bytes of every response in the session)

| date (UTC) | component | video | timestamps | quality | frames | MB | USD at list price | MB this month |
|---|---|---|---|---|---|---|---|---|
| 2026-12-03 02:21 | T144 | VLQiysAuEr4 | 24:21 24:31 | hd720 | 2 | 7.7 | 0.063 | 7.7 |
| 2026-12-03 02:34 | T103 | HOsDhP9gHtg | 5:38 12:55 13:34 14:07 | hd720 | 3 (14:07 empty) | 24.2 | 0.199 | 31.9 |
| 2026-12-03 02:49 | T103 | HOsDhP9gHtg | 13:45 13:50 14:00 14:07 | hd720 | 0 (navigation 3 times) | 8.5 | 0.069 | 40.4 |
| 2026-12-03 03:04 | T103 | HOsDhP9gHtg | 14:00 14:07 | hd720 | 0 (navigation 3 times) | 7.9 | 0.065 | 48.3 |
| 2026-12-03 03:10 | T103 | HOsDhP9gHtg | 14:00 14:07 | hd720 | 2 (one page per timestamp) | 29.0 | 0.238 | 77.3 |
| 2026-12-03 03:16 | T71 | 419IdVvVBvw | 0:12 0:20 0:32 0:45 0:58 | hd720 | 5 | 5.8 | 0.048 | 83.1 |
| 2026-12-03 03:56 | T71 | SbHbYS1mvSA | 2:58 4:04 4:56 6:31 7:18 | hd720 | 5 | 11.4 | 0.093 | 94.5 |
| 2026-12-03 05:52 | T1014 | GTEllBic1K8 | 5:40 8:21 10:42 11:40 | hd720 | 4 | 11.0 | 0.090 | 105.5 |
| 2026-12-03 06:05 | T1014 | GTEllBic1K8 | 6:58 7:45 8:05 8:40 9:35 10:15 10:32 11:15 11:30 | hd720 | 9 | 10.4 | 0.086 | 115.9 (the run's own counter said 104.9: it reads the zone's billed total, which lags; this column sums the runs) |
| 2026-12-03 06:10 | T1014 | qaf63qsjFuU | 1:12 1:52 2:19 2:45 3:32 4:36 5:22 5:34 | hd720 | 8 | 12.5 | 0.102 | 128.4 |
| 2026-12-03 07:13 | T1042 | sOIIUmpj7Mo | 3:56 5:39 6:12 9:08 9:20 11:48 12:10 | hd720 | 6 (3:56 empty) | 16.7 | 0.137 | 145.1 |
| 2026-12-03 07:34 | T1042 | mF6ESX_rJ-A | 6:01 6:50 8:57 9:24 10:01 11:18 11:49 | hd720 | 0 (the 20 min workflow limit) | ? (not reported) | ? | 145.1 + ? |
| 2026-12-03 07:36 | T1042 | mF6ESX_rJ-A | 6:01 9:24 11:49 | hd720 | 3 | 12.9 | 0.106 | 158.0 + the failed run (the run's own counter: 141.3, lagging) |
| 2026-12-03 07:48 | T1042 | mF6ESX_rJ-A | 9:58 (dialog grid fields, cropped) | hd1080 (1920x1080) | 1 | 11.7 | 0.096 | 169.7 |
| 2026-12-03 09:17 | T1047 | hFtiwdb3eVs | 3:47 5:58 8:43 12:15 | hd720 | 4 | 8.6 | 0.070 | 178.3 |
| 2026-12-03 09:51 | T1047 | evPQnGWCmUc | 5:05 6:05 7:55 9:16 9:20 | hd720 | 5 | 16.1 | 0.132 | 194.4 |
| 2026-12-03 12:33 | T1068 | 5snS7pxrrEM | 2:03 4:36 5:30 5:46 7:30 | hd720 | 5 | 9.7 | 0.079 | 204.1 |
| 2026-12-03 12:49 | T1068 | 4FP8oDzLAKw | 3:22 4:41 6:38 8:10 | hd720 | 4 | 7.5 | 0.061 | 201.9 |
| 2026-12-03 12:59 | T30 | 5UnVVz5owo0 | 0:21 0:32 0:35 0:39 0:52 | hd720 | 5 | 4.5 | 0.037 | 216.1 |
| 2026-12-03 13:02 | T30 | 5UnVVz5owo0 | 0:08 0:31 0:36 0:37 0:46 | hd720 | 5 | 9.7 | 0.080 | 225.8 |
| 2026-12-03 13:25 | T37 | nvHJyAEayok | 0:05 0:22 0:30 0:45 0:52 | hd720 | 5 | 25.5 | 0.209 | 251.3 |
| 2026-12-03 13:28 | T37 | nvHJyAEayok | 0:02 0:12 0:25 0:38 0:42 | hd720 | 5 | 3.8 | 0.031 | 255.1 |
| 2026-12-03 14:06 | T39 | yovlByRMbw0 | 1:30 3:00 4:30 6:00 7:30 | hd720 | 0 (no player) | 0.6 | 0.005 | 255.7 |
| 2026-12-03 14:19 | T39 | 9GSUvvBIFp0 | 1:30 3:00 4:30 6:00 7:30 | hd720 | 5 | 4.0 | 0.032 | 259.7 |
| 2026-12-03 14:27 | T39 | 9GSUvvBIFp0 | 2:15 3:20 3:45 5:00 5:30 | hd720 | 5 | 14.4 | 0.118 | 274.1 |
| 2026-12-03 14:37 | T60 | ydbu5ZglvpE | 1:00 2:00 3:00 4:00 5:00 | hd720 | 5 | 11.9 | 0.098 | 286.0 |
| 2026-12-03 14:39 | T60 | ydbu5ZglvpE | 1:40 2:25 2:45 3:30 4:30 | hd720 | 5 | 4.9 | 0.040 | 290.9 |
| 2026-12-03 14:44 | T60 | ydbu5ZglvpE | 0:40 1:15 4:10 4:20 4:40 | hd720 | 5 | 3.8 | 0.031 | 294.7 |
| 2026-12-03 15:08 | T40 | NIm2RdvRTJ0 | 3:00 8:00 13:00 18:00 24:00 | hd720 | 5 | 9.6 | 0.079 | 304.3 |
| 2026-12-03 15:09 | T40 | NIm2RdvRTJ0 | 6:00 10:00 15:30 21:00 27:00 | hd720 | 5 | 10.1 | 0.083 | 314.4 |
| 2026-12-03 15:26 | T40 | -c3tamBHRT4 | 4:00 10:00 16:00 22:00 28:00 | hd720 | 4 | 18.1 | 0.148 | 332.5 |
| 2026-12-03 15:32 | T40 | NIm2RdvRTJ0 | 11:30 14:00 16:30 25:30 29:30 | hd720 | 5 | 7.4 | 0.060 | 339.9 |
| 2026-12-03 15:51 | T41 | jD-f8uQjg5c | 2:00 4:30 7:00 10:00 13:30 | hd720 | 5 | 7.5 | 0.062 | 347.4 |
| 2026-12-03 16:27 | T41 | peuBZNhdPec | 1:30 3:30 5:30 7:30 9:30 | hd720 | 5 | 11.3 | 0.093 | 358.7 |
| 2026-12-03 16:34 | T102 | wBX6BCwW9bo | 1:30 3:30 5:30 8:00 11:00 | hd720 | 0 | 9.0 | - | - (the browser closed, no frame saved) |
| 2026-12-03 16:36 | T102 | wBX6BCwW9bo | 1:30 3:30 5:30 8:00 11:00 | hd720 | 5 | 10.0 | 0.082 | 368.7 |
| 2026-12-03 16:39 | T102 | yIbbC1_Eiuc | 1:00 2:30 4:00 5:30 7:30 | hd720 | 5 | 10.9 | 0.090 | 369.6 |
| 2026-12-03 17:06 | T106 | DowBas-ihFs | 1:30 3:00 4:30 6:30 8:30 | hd720 | 5 | 3.8 | 0.031 | 362.5 |
| 2026-12-03 17:22 | T106 | 73cfMsdikeY | 2:00 4:00 6:00 7:30 9:00 | hd720 | 0 | 0.0 | - | - (page load timed out, no frame saved) |
| 2026-12-03 17:27 | T106 | 73cfMsdikeY | 2:00 4:00 6:00 7:30 9:00 | hd720 | 5 | 14.4 | 0.118 | 406.8 |
| 2026-12-03 17:31 | T130 | HMGdFGEr_I8 | 3:00 6:00 9:00 12:00 15:00 | hd720 | 5 | 3.9 | 0.032 | 396.3 |
| 2026-12-03 17:47 | T130 | HMGdFGEr_I8 | 10:30 11:00 11:20 11:40 12:30 | hd720 | 5 | 14.8 | 0.121 | 407.2 |
| 2026-12-03 17:57 | T130 | oxE8X925l9A | 1:00 2:30 4:00 5:30 7:00 | hd720 | 5 | 11.1 | 0.091 | 436.6 |
| 2026-12-03 17:58 | T130 | lH9ObJAzCLk | 0:40 1:30 3:00 4:30 6:00 | hd720 | 5 | 9.9 | 0.081 | 446.5 |
| 2026-12-03 18:01 | T134 | Jp5LKPvpeoM | 1:00 2:30 4:30 6:30 9:00 | hd720 | 0 | 0.0 | - | - (page.goto timed out, no frame saved) |
| 2026-12-03 18:05 | T134 | Jp5LKPvpeoM | 1:00 2:30 4:30 6:30 9:00 | hd720 | 5 | 12.5 | 0.102 | 459.0 |
| 2026-12-03 18:06 | T134 | Jp5LKPvpeoM | 3:30 5:30 7:30 10:00 10:50 | hd720 | 5 | 13.3 | 0.109 | 472.3 |
| 2026-12-03 18:08 | T134 | XhFD6rrTP5k | 0:08 0:20 0:32 0:44 0:56 | hd720 | 5 | 6.2 | 0.051 | 478.5 |
| 2026-12-03 18:45 | T6 | _nhfBUY5IPw | 1:30 4:00 6:30 9:30 12:30 | hd720 | 5 | 33.9 | 0.278 | 512.4 |
| 2026-12-03 18:54 | T6 | _nhfBUY5IPw | 4:40 5:20 5:50 13:30 14:40 | hd720 | 3 | 33.4 | 0.274 | 545.8 |
| 2026-12-03 19:06 | T14j | QHVImAx8X1k | 3:00 6:00 9:00 11:30 14:00 | hd720 | 5 | 7.1 | 0.058 | 519.5 |
| 2026-12-03 19:19 | T33t | l-pXMyTGMOc | 1:30 3:00 4:30 6:00 7:50 | hd720 | 5 | 12.7 | 0.104 | 532.2 |
| 2026-12-03 19:22 | T33t | l-pXMyTGMOc | 3:45 5:00 5:20 5:40 6:40 | hd720 | 5 | 5.4 | 0.044 | 537.6 |
| 2026-12-03 19:30 | T42 | ew1yPX1F9M4 | 3:00 5:30 8:00 10:30 13:00 | hd720 | 5 | 11.1 | 0.091 | 548.7 |
| 2026-12-03 19:37 | T42 | ew1yPX1F9M4 | 1:00 2:15 4:15 6:45 11:45 | hd720 | 5 | 3.8 | 0.031 | 552.5 |
| 2026-12-03 19:46 | T77 | QSZ4cPNItjM | 2:00 4:00 6:00 8:00 10:00 | hd720 | 5 | 7.1 | 0.058 | 559.6 |
| 2026-12-03 19:49 | T77 | QSZ4cPNItjM | 1:15 2:45 3:20 5:00 9:00 | hd720 | 5 | 6.9 | 0.057 | 566.5 |
| 2026-12-03 20:13 | T124 | n7EGX8RSNlo | 1:30 3:30 5:30 7:30 9:15 | hd720 | 5 | 11.2 | 0.092 | 577.7 |
| 2026-12-03 20:16 | T124 | n7EGX8RSNlo | 2:00 2:30 2:50 4:15 6:30 | hd720 | 5 | 16.4 | 0.135 | 594.1 |
| 2026-12-03 20:37 | T125 | Y8xp-cYg0AI | 1:00 2:30 4:00 5:15 6:30 | hd720 | 5 | 11.0 | 0.090 | 605.1 |
| 2026-12-03 20:51 | T126 | 3CgJ6LdlP0w | 1:00 2:30 4:00 5:30 7:00 | hd720 | 5 | 6.0 | 0.049 | 611.1 |
| 2026-12-03 20:58 | T132 | 8ZxAScSxS5U | 2:00 4:00 6:00 8:00 9:45 | hd720 | 5 | 3.8 | 0.031 | 614.9 |
| 2026-12-03 21:16 | T133 | p_SAHyvisWU | 2:00 4:00 6:00 8:00 10:30 | hd720 | 4 | 44.0 | 0.361 | 658.9 |
| 2026-12-03 21:17 | T137 | AKEsGHn1eR0 | 1:30 3:00 4:30 5:45 6:50 | hd720 | 0 | (none logged) | - | - |   <!-- the job hung at the 20 min limit and was cancelled: no frames, no ledger row -->
| 2026-12-03 21:38 | T137 | AKEsGHn1eR0 | 3:00 4:30 6:50 | hd720 | 3 | 11.8 | 0.097 | 622.9 |
| 2026-12-03 21:51 | T152 | jAMouaT2uWk | 1:30 3:00 4:30 5:45 6:45 | hd720 | 0 | (none logged) | - | - |   <!-- the job hung before any frame and was cancelled at the 20 min limit -->
| 2026-12-03 22:12 | T152 | jAMouaT2uWk | 3:00 4:30 6:00 | hd720 | 3 | 12.1 | 0.100 | 623.2 |
| 2026-12-03 22:22 | T176 | Yi8AR6gH-3A | 4:00 7:00 10:00 | hd720 | 3 | 9.7 | 0.080 | 620.8 |
| 2026-12-03 22:30 | T176 | Yi8AR6gH-3A | 4:00 7:00 10:00 | hd720 | 3 | 9.7 | 0.080 | 620.8 |   <!-- not asked for: the PR #39 merge commit changed frames_request.json on main, so the push trigger ran the T176 request again -->
| 2026-12-03 22:41 | T11 | ypfHxv6esaE | 2:00 3:30 5:00 | hd720 | 0 | (none logged) | - | - |   <!-- the job hung before any frame and was cancelled at the 20 min limit -->
| 2026-12-03 23:01 | T11 | Dtpt2FbxrfE | 5:00 10:00 15:00 | hd720 | 0 | (none logged) | - | - |   <!-- the job hung before any frame and was cancelled at the 20 min limit; bdframe.js now has an 8 min watchdog and progress lines -->
| 2026-12-03 23:24 | T11 | ypfHxv6esaE | 3:00 4:30 | hd720 | 2 | 7.7 | 0.063 | 743.3 |
| 2026-12-03 23:43 | T105 | _WuIr0fDUX4 | 2:30 4:00 | hd720 | 0 | (none) | - | 743.3 |   <!-- 403 Auth Failed (customer_suspended): the Bright Data account is suspended; frames taken with Apify Frameskim instead -->
