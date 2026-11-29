package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T146 video 1 (tests/steel/videos/T146/VIDEO_1.txt: LYAoWG4MWF4, Mohamed Magdi, mm), the two-video check of the R13 fix (generator
 * unchanged): a secondary beam into a main beam's web (IPE450 / IPE300 stand in); Shear plate simple (146) Plates tab plate 12, b 150;
 * 2 x 2 bolts (spacing 70 vertical, 55 across). Pick parts (main beam, secondary), orbit, orthographic stills, saved (t146v1/t146_v1.ss);
 * then the parity option: 3 rows, Modify, orbit again. /sdcard/t146v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T146V1RecordingTest : T142RecordingBase() {
    @Test fun t146v1Recording() {
        dir = "t146v1"; start()
        val c = Vec3(100.0, 0.0, 3850.0); look(c, Vec3(0.9, -1.2, 0.7), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t146v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"IPE450","p1":[0,-3000,4000],"p2":[0,3000,4000]}"""); pause(800)
            member("BEAM", """{"prof":"IPE300","p1":[0,0,4000],"p2":[6000,0,4000]}"""); pause(1000)
            shot("members")
            openCatalog("146")   // by number: "Shear plate simple" also finds Shear plate simple (35)
            tab("Plates"); field("t", "12"); field("tb", "150"); shot("dialog146_plates")
            tab("Bolts"); field("rows", "2"); field("pitch", "70"); field("e", "40"); field("cols", "2"); field("pitchH", "55"); shot("dialog146_bolts")
            // seen from above: the main beam's (+y side: -y runs off the screen towards the camera) and the secondary's top flanges
            val cam = { look(Vec3(800.0, 0.0, 4000.0), Vec3(0.25, -0.45, 1.0), 6000.0) }
            val pairs = listOf(700.0 to 1500.0, 1000.0 to 2000.0, 500.0 to 1200.0, 1300.0 to 2500.0).map { (my, bx) -> Vec3(0.0, my, 4000.0) to Vec3(bx, 0.0, 4000.0) }
            pickParts("T146", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v1", 1000.0)
            save("t146_v1.ss")
            reopen144("Bolts", "SHEAR TAB"); tab("Bolts"); field("rows", "3"); pause(600); shot("dialog146_parity")
            modifyAndClose("3 rows") { q("T146", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
