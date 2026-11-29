package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T2 video 2 (tests/steel/videos/T2/VIDEO_2.txt: osCPGIaVb_Y, DECODE BD, Tekla v21.1): Seating cap plate (2) with its standard settings on
 * the end bay column, the rafter running on over the column head (HEA300 / IPE400 rising 5 deg stand in: the video never names its profiles).
 * Pick parts (column, rafter) with the defaults, orbit, orthographic stills, saved (t2v2/t2_v2.ss); then the parity option: 3 x 2 bolts,
 * Modify, orbit again. /sdcard/t2v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T2V2RecordingTest : T142RecordingBase() {
    @Test fun t2v2Recording() {
        dir = "t2v2"; start()
        val c = Vec3(0.0, 0.0, 7100.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t2v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7000]}"""); pause(800)
            member("RAFTER", """{"prof":"IPE400","p1":[-3000,0,7161.447095],"p2":[6000,0,7948.848095]}"""); pause(1000)
            shot("members")
            openCatalog("Seating cap plate")
            tab("Parts"); shot("dialog2_parts"); tab("Bolts"); shot("dialog2_bolts")
            val cam = { look(Vec3(0.0, 0.0, 7100.0), Vec3(-0.05, -1.0, 0.2), 7000.0) }
            val zw = { x: Double -> 7436.6 + (x - 145.0) * 0.087489 - 210.0 }
            val pairs = listOf(6400.0 to 1500.0, 6000.0 to 1800.0, 6700.0 to 1200.0, 5600.0 to 2100.0).map { (cz, bx) -> Vec3(0.0, -150.0, cz) to Vec3(bx, -4.0, zw(bx)) }
            pickParts("T2", cam, pairs)
            assertTrue("2 t2 ${q("T2", "t2")}", q("T2", "t2")?.toDoubleOrNull() == 1.0)
            assertTrue("plates ${count("CAP PLATE")} / ${count("UPPER CAP PLATE")}", count("CAP PLATE") == 1 && count("UPPER CAP PLATE") == 1)
            views(c, "v2", 1400.0)
            save("t2_v2.ss")
            // the parity option: 3 rows along the rafter
            reopen144("Bolts", "UPPER CAP PLATE"); tab("Bolts"); field("rows", "3"); pause(600); shot("dialog2_parity")
            modifyAndClose("3 rows") { q("T2", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
