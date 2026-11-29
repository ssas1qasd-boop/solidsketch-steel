package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T2 video 1 (tests/steel/videos/T2/VIDEO_1.txt: JIeF2Tmq_r4, Focus Tekla & Revit, Tekla 2020, mm), rebuilt through the real dialog: a
 * UC356x406x287 column with a UB356x127x33 beam running on over its head (built-up equivalents); Seating cap plate (2) Parts upper cap
 * plate 10, end plate blank (none), both cap plates 594 x 419 (the presenter's PDF); Bolts M20, tolerance 2, 2 x 2: 319 along, 494 across,
 * edges 50. Pick parts (column, beam), orbit, orthographic stills, saved (t2v1/t2_v1.ss); then the parity option: the end plate 10 (the
 * dialog's default) - the beam runs on, so none is built - and the upper cap plate 15, Modify, orbit again. /sdcard/t2v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T2V1RecordingTest : T142RecordingBase() {
    @Test fun t2v1Recording() {
        dir = "t2v1"; start()
        val c = Vec3(0.0, 0.0, 7050.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t2v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI393.6-22.6-399-36.5","p1":[0,0,0],"p2":[0,0,7000]}"""); pause(800)
            member("BEAM", """{"prof":"BI349-6-125.4-8.5","p1":[-3000,0,7379],"p2":[3000,0,7379]}"""); pause(1000)
            shot("members")
            openCatalog("Seating cap plate")
            tab("Parts"); field("tu", "10"); field("te", ""); field("bl", "594"); field("hl", "419"); field("bu", "594"); field("hu", "419"); shot("dialog2_parts")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "2"); field("rows", "2"); field("pitch", "319"); field("cols", "2"); field("gauge", "494"); field("e", "50"); shot("dialog2_bolts")
            val cam = { look(Vec3(0.0, 0.0, 7100.0), Vec3(-0.05, -1.0, 0.2), 7000.0) }
            val pairs = listOf(6400.0 to 1500.0, 6000.0 to 1800.0, 6700.0 to 1200.0, 5600.0 to 2100.0).map { (cz, bx) -> Vec3(0.0, -14.0, cz) to Vec3(bx, -4.0, 7379.0 - 175.0) }
            pickParts("T2", cam, pairs)
            assertTrue("2 t2 ${q("T2", "t2")}", q("T2", "t2")?.toDoubleOrNull() == 1.0)
            assertTrue("plates ${count("CAP PLATE")} / ${count("UPPER CAP PLATE")}", count("CAP PLATE") == 1 && count("UPPER CAP PLATE") == 1)
            views(c, "v1", 1400.0)
            save("t2_v1.ss")
            // the parity option: the upper cap plate 15
            reopen144("Parts", "UPPER CAP PLATE"); tab("Parts"); field("tu", "15"); pause(600); shot("dialog2_parity")
            modifyAndClose("upper cap plate 15") { q("T2", "tu")?.toDoubleOrNull() == 15.0 }
            views(c, "parity", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
