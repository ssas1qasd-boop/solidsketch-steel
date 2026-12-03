package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T71 video 1 (tests/steel/videos/T71/VIDEO_1.txt: 419IdVvVBvw, inch): a W8X18 column standing on a W16X40 beam (built-up
 * BI206.8-5.84-133.4-8.38 / BI406.4-7.75-177.8-12.83). U.S. Base plate connection (71): pick the beam (main part), then the column;
 * Parts: plate t 3/8" (9.525), b 1'-1 3/4" (349.25) along the beam, h 7" (177.8); bolts and beam stiffeners at the defaults. Orbit,
 * orthographic stills, saved (t71v1/t71_v1.ss); then the parity option: the plate back to 1 1/2" (38.1, the video's value before 0:45),
 * Modify, orbit again. /sdcard/t71v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T71V1RecordingTest : T142RecordingBase() {
    @Test fun t71v1Recording() {
        dir = "t71v1"; start()
        val c = Vec3(0.0, 0.0, 4000.0); look(c, Vec3(-1.0, -1.1, 0.7), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t71v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI406.4-7.75-177.8-12.83","p1":[0,-3000,4000],"p2":[0,3000,4000]}"""); pause(800)
            member("COLUMN", """{"prof":"BI206.8-5.84-133.4-8.38","p1":[0,0,4000],"p2":[0,0,7500]}"""); pause(1000)
            shot("members")
            openCatalog("U.S. Base plate")
            tab("Parts"); field("t", "9.525"); field("bp", "349.25"); field("hp", "177.8"); shot("dialog71_parts")
            tab("Bolts"); shot("dialog71_bolts")
            // from -x: the beam's web (main part first, as Tekla asks), then the column's web above the plate
            val cam = { look(Vec3(0.0, 0.0, 4300.0), Vec3(-1.0, -0.1, 0.15), 7000.0) }
            val pairs = listOf(1500.0 to 5200.0, 1800.0 to 5600.0, 1200.0 to 4900.0, 2100.0 to 6000.0).map { (by, cz) -> Vec3(-5.0, by, 3800.0) to Vec3(-4.0, 0.0, cz) }
            pickParts("T71", cam, pairs)
            assertTrue("t71 ${q("T71", "t71")}", q("T71", "t71")?.toDoubleOrNull() == 1.0)
            assertTrue("plates ${count("BASE PLATE")} / ${count("BEAM STIFFENER")}", count("BASE PLATE") == 1 && count("BEAM STIFFENER") == 4)
            views(c, "v1", 1200.0)
            save("t71_v1.ss")
            reopen144("Parts", "BASE PLATE"); tab("Parts"); field("t", "38.1"); pause(600); shot("dialog71_parity")
            modifyAndClose("plate 38.1") { q("T71", "t")?.toDoubleOrNull() == 38.1 }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
