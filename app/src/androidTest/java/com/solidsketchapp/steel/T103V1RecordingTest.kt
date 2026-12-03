package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T103 video 1 (tests/steel/videos/T103/VIDEO_1.txt: HOsDhP9gHtg, mm; one video, no help page): an H-250X250X9X14 column flange and beam
 * (built-up BI250-9-250-14); Shear plate (103): Picture gap 10, clearances 20 / 20 to the beam flanges; Plates t 12, near side; Bolts M20,
 * tolerance 2, Middle 0, 3 rows at 60, first bolt 170.5 from the column centre line, 2 columns at 60, edge 40. Pick parts, orbit,
 * orthographic stills, saved (t103v1/t103_v1.ss); then the parity option: clearances 10 / 10 (the plate grows to the flanges), Modify,
 * orbit again. /sdcard/t103v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T103V1RecordingTest : T142RecordingBase() {
    @Test fun t103v1Recording() {
        dir = "t103v1"; start()
        val c = Vec3(0.0, 220.0, 6870.0); look(c, Vec3(1.0, 0.9, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t103v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI250-9-250-14","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"BI250-9-250-14","p1":[0,0,7000],"p2":[0,6000,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Shear plate (103)")
            tab("Picture"); field("gap", "10"); field("ct", "20"); field("cb", "20"); shot("dialog103_picture")
            tab("Plates"); field("t", "12"); pick("side", "Near side"); shot("dialog103_plates")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "2"); pick("refV", "Middle"); field("posV", "0"); field("rows", "3"); field("pitch", "60")
            field("bxc", "170.5"); field("cols", "2"); field("pitchH", "60"); field("eh", "40"); shot("dialog103_bolts")
            // from +x: the column web between its flanges, then the beam's web
            val cam = { look(Vec3(0.0, 1200.0, 6800.0), Vec3(1.0, -0.12, 0.22), 8000.0) }
            val pairs = listOf(7400.0 to 2200.0, 6200.0 to 2600.0, 7300.0 to 1900.0, 6000.0 to 3000.0).map { (cz, by) -> Vec3(5.0, 0.0, cz) to Vec3(5.0, by, 6875.0) }
            pickParts("T103", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v1", 1000.0)
            save("t103_v1.ss")
            reopen144("Picture", "SHEAR TAB"); tab("Picture"); field("ct", "10"); field("cb", "10"); pause(600); shot("dialog103_parity")
            modifyAndClose("clearances 10 / 10") { q("T103", "ct")?.toDoubleOrNull() == 10.0 && q("T103", "cb")?.toDoubleOrNull() == 10.0 }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
