package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T14 video 2 (tests/steel/videos/T14/VIDEO_2.txt: osCPGIaVb_Y, DECODE BD, Tekla v21.1): Column - 2 beams (14) with its standard settings at
 * an apex over an interior column (HEA300 column, IPE400 rafters falling 5 deg stand in: the video never names its profiles). Pick parts
 * (column, rafter, rafter) with the defaults, orbit, orthographic stills, saved (t14v2/t14_v2.ss); then the parity option: Bolts 1-2 3 rows
 * (the video's frame 10:40 shows 3 rows), Modify, orbit again. /sdcard/t14v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T14V2RecordingTest : T142RecordingBase() {
    @Test fun t14v2Recording() {
        dir = "t14v2"; start()
        val c = Vec3(0.0, 0.0, 7200.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t14v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7000]}"""); pause(800)
            member("RAFTER", """{"prof":"IPE400","p1":[0,0,7416.585],"p2":[5977.168,0,6893.651]}"""); pause(600)
            member("RAFTER", """{"prof":"IPE400","p1":[0,0,7416.585],"p2":[-5977.168,0,6893.651]}"""); pause(1000)
            shot("members")
            openCatalog("Column - 2 beams")
            tab("Picture"); shot("dialog14_picture"); tab("Bolts 1-2"); shot("dialog14_bolts12")
            // picks seen from the side: the column below its top, then each rafter's web
            val cam = { look(Vec3(0.0, 0.0, 7100.0), Vec3(-0.05, -1.0, 0.2), 8000.0) }
            val zw = { x: Double -> 7416.585 - kotlin.math.abs(x) * 0.087489 - 210.0 }
            val triples = listOf(Triple(6400.0, 1500.0, -1500.0), Triple(6000.0, 1800.0, -1800.0), Triple(6700.0, 1200.0, -1200.0), Triple(5600.0, 2100.0, -2100.0))
                .map { (cz, b1, b2) -> Triple(Vec3(0.0, -150.0, cz), Vec3(b1, -4.0, zw(b1)), Vec3(b2, -4.0, zw(b2))) }
            pickParts3("T14", cam, triples)
            assertTrue("14 t14 ${q("T14", "t14")}", q("T14", "t14")?.toDoubleOrNull() == 1.0)
            assertTrue("plates ${count("END PLATE")} / ${count("CAP PLATE")}", count("END PLATE") == 2 && count("CAP PLATE") == 2)
            views(c, "v2", 1400.0)
            save("t14_v2.ss")
            // the parity option: 3 rows, as the video's frame
            reopen144("Bolts 1-2", "CAP PLATE"); tab("Bolts 1-2"); field("rows", "3"); pause(600); shot("dialog14_parity")
            modifyAndClose("Bolts 1-2 3 rows") { q("T14", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
