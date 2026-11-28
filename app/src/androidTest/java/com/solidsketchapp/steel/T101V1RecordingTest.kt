package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T101 video 1 (tests/steel/videos/T101/VIDEO_1.txt: GhD-Ba6Mr2s, Dizar Smart, 00:12-03:00), rebuilt through the real dialog: a column
 * and a beam on its flange (profiles not settled: HEB200 / IPE300 stand in, docs/steel/PARITY.md "T101"); End plate (101) Picture as
 * Tekla's defaults (1 gap 2, 2 blank: the plate from the bolt group); End plate t 10; Bolts M16, tolerance blank (default 2), vertical: reference
 * Middle, 3 bolts at 90, edge 60; horizontal: 2 at 90, edge 30; Tekla bolt length. Pick parts, orbit, orthographic stills, saved
 * (t101v1/t101_v1.ss); then the Bolts tab's vertical reference back to Top (Tekla's default), Modify, orbit again. /sdcard/t101v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T101V1RecordingTest : T142RecordingBase() {
    @Test fun t101v1Recording() {
        dir = "t101v1"; start()
        val j = Vec3(100.0, 0.0, 5850.0); look(j, Vec3(0.9, -1.2, 0.7), 3000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t101v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEB200","rot":"Top","p1":[0,0,0],"p2":[0,0,7000]}"""); pause(800)
            member("BEAM", """{"prof":"IPE300","p1":[0,0,6000],"p2":[6000,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("End plate (101)")
            tab("Picture"); field("gap", "2"); field("ext", ""); field("extb", ""); shot("dialog101_picture")
            tab("End plate"); field("tp", "10"); field("eph", ""); shot("dialog101_endplate")
            tab("Bolts"); pick("bolt", "M16"); field("tol", ""); pick("refV", "Middle"); field("posV", ""); field("e", "60"); field("rows", "3"); field("pitches", "90")
            field("side", "30"); field("gauge", "90"); pick("blrule", "Tekla (grip + nut + washer + 5, up to 5 mm)"); shot("dialog101_bolts")
            // picks on the web faces, square to the camera: the column's web above the joint, the beam's web near it
            val cam = { look(Vec3(1200.0, 0.0, 6300.0), Vec3(-0.12, -1.0, 0.22), 8000.0) }
            val pairs = listOf(7000.0 to 2200.0, 7400.0 to 2600.0, 6700.0 to 1900.0, 7600.0 to 2400.0).map { (cz, bx) -> Vec3(0.0, -10.0, cz) to Vec3(bx, -10.0, 5850.0) }
            pickParts("T101", cam, pairs)
            assertTrue("101 t101 ${q("T101", "t101")}", q("T101", "t101")?.toDoubleOrNull() == 1.0)
            assertTrue("101 refV ${q("T101", "refV")}", q("T101", "refV") == "Middle")
            assertTrue("101 e ${q("T101", "e")}", q("T101", "e")?.toDoubleOrNull() == 60.0)
            val b = boltSt(); assertTrue("bolts ${b["n"]} L ${b["L"]}", (b["n"] as JsonPrimitive).content.toDouble() == 6.0 && (b["L"] as JsonPrimitive).content.toDouble() == 50.0)   // grip 10 + 2 + 15 -> Tekla M16 L50
            assertTrue("end plates ${count("END PLATE")}", count("END PLATE") == 1)
            val c = endPlateCentre()
            views(c, "v1", 1300.0)
            save("t101_v1.ss")
            // the parity option: the vertical reference back to Top (Tekla's default), Modify
            reopen144("Bolts"); tab("Bolts"); pick("refV", "Top"); pause(600); shot("dialog101_top")
            modifyAndClose("refV Top") { q("T101", "refV") == "Top" }
            views(c, "top", 1300.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
