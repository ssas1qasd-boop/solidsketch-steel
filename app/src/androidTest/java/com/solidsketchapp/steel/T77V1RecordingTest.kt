package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T77 video 1 (tests/steel/videos/T77/VIDEO_1.txt: QSZ4cPNItjM, MJQ Machinery, "Tekla2021/How to create 77 splice connection", mm), rebuilt
 * through the real dialog: two IPE360 beams end to end (ISMB300 in the video, not in the catalog); Splice connection (77): Parts top / bottom
 * external and internal flange plates 10; Web bolts M20 tolerance 2, 3 at 85 vertical with edge 50, 50 / 3 at 85 / 50 along each part;
 * Flange bolts M20, gauge 75, edge 45, 1 per side, 50 / 3 at 85 / 50 along each part. Pick the first beam, then the second; orbit,
 * orthographic stills, saved (t77v1/t77_v1.ss); then the parity option: Parts internal flange plates 0 (none), Modify, orbit again.
 * /sdcard/t77v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T77V1RecordingTest : T142RecordingBase() {
    @Test fun t77v1Recording() {
        dir = "t77v1"; start()
        val c = Vec3(3000.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.6), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t77v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"IPE360","p1":[0,0,5000],"p2":[3000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"IPE360","p1":[3000,0,5000],"p2":[6000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Splice connection (77)")
            tab("Parts"); field("tte", "10"); field("tti", "10"); field("tbe", "10"); field("tbi", "10"); shot("dialog77_parts")
            tab("Web bolts"); pick("bolt", "M20"); field("tol", "2"); field("wev", "50"); field("wnr", "3"); field("wpr", "85")
            field("weM", "50"); field("woM", "50"); field("wnM", "3"); field("wpM", "85"); field("weS", "50"); field("woS", "50"); field("wnS", "3"); field("wpS", "85"); shot("dialog77_web_bolts")
            tab("Flange bolts"); field("fbolt", "20"); field("fg", "75"); field("fe", "45"); field("fn", "1")
            field("feM", "50"); field("foM", "50"); field("fnM", "3"); field("fpM", "85"); field("feS", "50"); field("foS", "50"); field("fnS", "3"); field("fpS", "85"); shot("dialog77_flange_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 5000.0), Vec3(0.0, -1.0, 0.15), 9000.0) }
            val pairs = listOf(1200.0 to 4800.0, 1800.0 to 4200.0, 900.0 to 5100.0, 2100.0 to 3900.0).map { (ax, bx) -> Vec3(ax, -100.0, 5000.0) to Vec3(bx, -100.0, 5000.0) }
            pickParts("T77", cam, pairs)
            assertTrue("77 t77 ${q("T77", "t77")}", q("T77", "t77")?.toDoubleOrNull() == 1.0)
            assertTrue("web plates ${count("WEB PLATE")}", count("WEB PLATE") == 2)
            assertTrue("flange plates ${count("FLANGE PLATE")}", count("FLANGE PLATE") == 6)
            views(c, "v1", 1800.0)
            save("t77_v1.ss")
            // the parity option: Parts, no internal flange plates (thickness 0)
            reopen144("Parts", "WEB PLATE"); tab("Parts"); field("tti", "0"); field("tbi", "0"); pause(600); shot("dialog77_parity")
            modifyAndClose("no internal plates") { count("FLANGE PLATE") == 2 }
            views(c, "parity", 1800.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
