package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T146 video 2 (tests/steel/videos/T146/VIDEO_2.txt: MrhM4X9opLo, FACE EDUCATION, inch), the two-video check of the R13 fix (generator
 * unchanged): a beam into a column flange (HEA300 / IPE450 stand in); Shear plate simple (146) Plates tab plate 1/2", gap 1/16"; Bolts
 * 3/4" (M20), tolerance 1/16", Top 3 1/2", 4 rows at 3", edge 1 1/2", 3 columns at 3", horizontal edge 1 1/2". Pick parts (column, beam),
 * orbit, orthographic stills, saved (t146v2/t146_v2.ss); then the parity option: 3 rows, Modify, orbit again. /sdcard/t146v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T146V2RecordingTest : T142RecordingBase() {
    @Test fun t146v2Recording() {
        dir = "t146v2"; start()
        val c = Vec3(150.0, 0.0, 6800.0); look(c, Vec3(0.9, -1.2, 0.7), 2000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t146v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"IPE450","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("146")   // by number: "Shear plate simple" also finds Shear plate simple (35)
            tab("Picture"); field("gap", "1.5875"); tab("Plates"); field("t", "12.7"); shot("dialog146_plates")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "1.5875"); pick("refV", "Top"); pause(500); field("posV", "88.9"); field("rows", "4"); field("pitch", "76.2"); field("e", "38.1")
            field("cols", "3"); field("pitchH", "76.2"); field("eh", "38.1"); shot("dialog146_bolts")
            val cam = { look(Vec3(1200.0, 0.0, 6800.0), Vec3(-0.12, -1.0, 0.22), 8000.0) }
            val pairs = listOf(7400.0 to 2200.0, 6200.0 to 2600.0, 7300.0 to 1900.0, 6000.0 to 3000.0).map { (cz, bx) -> Vec3(0.0, -145.0, cz) to Vec3(bx, -5.0, 6775.0) }
            pickParts("T146", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v2", 1200.0)
            save("t146_v2.ss")
            reopen144("Bolts", "SHEAR TAB"); tab("Bolts"); field("rows", "3"); pause(600); shot("dialog146_parity")
            modifyAndClose("3 rows") { q("T146", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
