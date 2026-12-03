package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T42 video 1 (tests/steel/videos/T42/VIDEO_1.txt: ew1yPX1F9M4, Tritio Darma, "TUTORIAL TEKLA STRUCTURE - COMPONENT COLUMN SPLICE (42)", mm),
 * rebuilt through the real dialog: an IPE360 column split at +4000 (H-300X150X6.5X9 in the video, not in the catalog); Column splice (42):
 * Picture gap 20, web plates 300 / 300; Parts web plates 15 x 280, flange plates 15 x 150 x 800; Web bolts M20 tolerance 5, 2 at 150 across,
 * 2 at 100 on the main part, 3 at 100 on the secondary; Flange bolts M20, 2 at 80 across, 2 at 300 along each part. Pick the lower column,
 * then the upper; orbit, orthographic stills, saved (t42v1/t42_v1.ss); then the parity option: Parts flange plates 20 thick, Modify, orbit
 * again. /sdcard/t42v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T42V1RecordingTest : T142RecordingBase() {
    @Test fun t42v1Recording() {
        dir = "t42v1"; start()
        val c = Vec3(0.0, 0.0, 4000.0); look(c, Vec3(0.9, -1.2, 0.4), 2200.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t42v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"IPE360","p1":[0,0,0],"p2":[0,0,4000]}"""); pause(800)
            member("COLUMN", """{"prof":"IPE360","p1":[0,0,4000],"p2":[0,0,8000]}"""); pause(1000)
            shot("members")
            openCatalog("Column splice (42)")
            tab("Picture"); field("gap", "20"); field("lw1", "300"); field("lw2", "300"); shot("dialog42_picture")
            tab("Parts"); field("twp", "15"); field("bwp", "280"); field("tfp", "15"); field("bfp", "150"); field("hfp", "800"); shot("dialog42_parts")
            tab("Web bolts"); pick("bolt", "M20"); field("tol", "5"); field("wnc", "2"); field("wph", "150"); field("wnM", "2"); field("wpM", "100"); field("wnS", "3"); field("wpS", "100"); shot("dialog42_web_bolts")
            tab("Flange bolts"); field("fbolt", "20"); field("fnc", "2"); field("fph", "80"); field("fnM", "2"); field("fpM", "300"); field("fnS", "2"); field("fpS", "300"); shot("dialog42_flange_bolts")
            val cam = { look(Vec3(0.0, 0.0, 4000.0), Vec3(0.15, -1.0, 0.1), 9000.0) }
            val pairs = listOf(1500.0 to 6500.0, 2200.0 to 5800.0, 1000.0 to 7000.0, 2800.0 to 5200.0).map { (az, bz) -> Vec3(0.0, -180.0, az) to Vec3(0.0, -180.0, bz) }
            pickParts("T42", cam, pairs)
            assertTrue("42 t42 ${q("T42", "t42")}", q("T42", "t42")?.toDoubleOrNull() == 1.0)
            assertTrue("web plates ${count("WEB PLATE")}", count("WEB PLATE") == 2)
            assertTrue("flange plates ${count("FLANGE PLATE")}", count("FLANGE PLATE") == 2)
            views(c, "v1", 2200.0)
            save("t42_v1.ss")
            // the parity option: Parts, flange plates 20 thick
            reopen144("Parts", "FLANGE PLATE"); tab("Parts"); field("tfp", "20"); pause(600); shot("dialog42_parity")
            modifyAndClose("flange plates 20") { q("T42", "tfp")?.toDoubleOrNull() == 20.0 && count("FLANGE PLATE") == 2 }
            views(c, "parity", 2200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
