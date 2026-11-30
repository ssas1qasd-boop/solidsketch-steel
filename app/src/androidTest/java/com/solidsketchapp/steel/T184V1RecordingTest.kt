package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T184 video 1 (tests/steel/videos/T184/VIDEO_1.txt: cOJ7ymAG2q0; one video + Tekla's help page): a W150X18 girder (built-up equivalent),
 * a secondary skewed 30 deg into its web (IPE160 stand in for the video's C150X12); Full depth (184) Picture 1 13, 2 12.9, 3 15.9; Plates
 * tab 10; Bolts tolerance 1.59, Top 25, 2 rows at 60, edge 25, horizontal edge 45. Pick parts from above, orbit, orthographic stills,
 * saved (t184v1/t184_v1.ss); then the parity option: a 10 mm stiffener, Modify, orbit again. /sdcard/t184v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T184V1RecordingTest : T142RecordingBase() {
    @Test fun t184v1Recording() {
        dir = "t184v1"; start()
        val c = Vec3(100.0, 50.0, 6930.0); look(c, Vec3(0.9, -1.2, 0.7), 900.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t184v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI152-5.8-102-7.1","p1":[0,-3000,7000],"p2":[0,3000,7000]}"""); pause(800)
            member("BEAM", """{"prof":"IPE160","p1":[0,0,7000],"p2":[5196.15,3000,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Full depth (184)")
            tab("Picture"); field("g1", "13"); field("g2", "12.9"); field("g3", "15.9"); tab("Plates"); field("t", "10"); shot("dialog184_plates")
            tab("Bolts"); field("tol", "1.59"); pick("refV", "Top"); pause(500); field("posV", "25"); field("rows", "2"); field("pitch", "60"); field("e", "25"); field("eh", "45"); field("cols", "1"); shot("dialog184_bolts")
            // from above: the girder's top flange (-y side, away from the skewed secondary), the secondary's top flange
            val cam = { look(Vec3(600.0, 300.0, 7000.0), Vec3(0.25, -0.45, 1.0), 5000.0) }
            val pairs = listOf(700.0 to 1200.0, 1000.0 to 1600.0, 500.0 to 900.0, 1300.0 to 2000.0).map { (my, s) -> Vec3(0.0, -my, 7000.0) to Vec3(s * 0.8660, s * 0.5, 7000.0) }
            pickParts("T184", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v1", 700.0)
            save("t184_v1.ss")
            reopen144("Stiffeners", "SHEAR TAB"); tab("Stiffeners"); field("stt", "10"); pause(600); shot("dialog184_parity")
            modifyAndClose("stiffener 10") { q("T184", "stt")?.toDoubleOrNull() == 10.0 }
            views(c, "parity", 700.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
