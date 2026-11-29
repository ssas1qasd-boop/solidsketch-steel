package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T35 video 2 (tests/steel/videos/T35/VIDEO_2.txt: 0sJWxzgqeiA, Keyack Technology Solutions, "Skewed Shear Tab", inch): a secondary skewed
 * 45 deg in plan into a girder web (IPE600 / IPE450 stand in), tops flush; Shear Pl Simple (35) Bolts tab M20 (3/4"), tolerance 1/16", Top,
 * 4 rows at 3", the bolt group 4" from the main part along the secondary. Pick parts (girder, secondary), orbit, orthographic stills, saved
 * (t35v2/t35_v2.ss); then the parity option: 3 rows, Modify, orbit again. /sdcard/t35v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T35V2RecordingTest : T142RecordingBase() {
    @Test fun t35v2Recording() {
        dir = "t35v2"; start()
        val c = Vec3(120.0, 120.0, 3750.0); look(c, Vec3(0.2, -1.2, 0.8), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t35v2_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"IPE600","p1":[-3000,0,4000],"p2":[3000,0,4000]}"""); pause(800)
            member("BEAM", """{"prof":"IPE450","p1":[0,0,4000],"p2":[4242.64,4242.64,4000]}"""); pause(1000)
            shot("members")
            openCatalog("Shear plate simple")   // the first hit is Shear plate simple (35)
            tab("Bolts"); pick("bolt", "M20"); field("tol", "1.5875"); pick("refV", "Top"); pause(500); field("rows", "4"); field("pitch", "76.2"); field("cols", "1"); field("bx", "101.6"); shot("dialog35_bolts")
            // from the -y side: the girder's web right of the joint (left of it runs off the screen), the secondary's top flange above the girder
            val cam = { look(Vec3(500.0, 500.0, 3750.0), Vec3(0.3, -1.0, 0.45), 7000.0) }
            val pairs = listOf(600.0 to 1600.0, 900.0 to 2000.0, 400.0 to 1300.0, 1200.0 to 2400.0).map { (mx, s) -> Vec3(mx, -6.0, 3700.0) to Vec3(s * 0.7071, s * 0.7071, 4000.0) }
            pickParts("T35", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v2", 1200.0)
            save("t35_v2.ss")
            reopen144("Bolts", "SHEAR TAB"); tab("Bolts"); field("rows", "3"); pause(600); shot("dialog35_parity")
            modifyAndClose("3 rows") { q("T35", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
