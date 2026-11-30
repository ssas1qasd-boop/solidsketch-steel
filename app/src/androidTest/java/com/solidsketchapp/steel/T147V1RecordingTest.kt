package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T147 video 1 (tests/steel/videos/T147/VIDEO_1.txt: KYdjYuRgjAs, inch; one video + Tekla's help page): a W24X55 main beam, a W16X31
 * secondary (built-up equivalents), tops flush; Welded to top flange (147): Picture gap 25.4; Plates t 12.7; Bolts 22, tolerance 1.5875,
 * 4 rows at 76.2, edge 38.1. Pick parts from above, orbit, orthographic stills, saved (t147v1/t147_v1.ss); then the parity option: the
 * web / top flange chamfer 30, Modify, orbit again. /sdcard/t147v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T147V1RecordingTest : T142RecordingBase() {
    @Test fun t147v1Recording() {
        dir = "t147v1"; start()
        val c = Vec3(120.0, 0.0, 6750.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t147v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI598.2-9.9-178-12.8","p1":[0,-3000,7000],"p2":[0,3000,7000]}"""); pause(800)
            member("BEAM", """{"prof":"BI403.4-7-140.3-11.2","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Welded to top flange (147)")
            tab("Picture"); field("gap", "25.4"); tab("Plates"); field("t", "12.7"); shot("dialog147_plates")
            tab("Bolts"); pick("bolt", "M22"); field("tol", "1.5875"); field("rows", "4"); field("pitch", "76.2"); field("e", "38.1"); shot("dialog147_bolts")
            // from above: the main beam's top flange, the secondary's top flange
            val cam = { look(Vec3(600.0, 0.0, 7000.0), Vec3(0.25, -0.45, 1.0), 5000.0) }
            val pairs = listOf(700.0 to 1200.0, 1000.0 to 1600.0, 500.0 to 900.0, 1300.0 to 2000.0).map { (my, s) -> Vec3(0.0, -my, 7000.0) to Vec3(s, 0.0, 7000.0) }
            pickParts("T147", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v1", 1000.0)
            save("t147_v1.ss")
            reopen144("Plates", "SHEAR TAB"); tab("Plates"); field("c147", "30"); pause(600); shot("dialog147_parity")
            modifyAndClose("chamfer 30") { q("T147", "c147")?.toDoubleOrNull() == 30.0 }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
