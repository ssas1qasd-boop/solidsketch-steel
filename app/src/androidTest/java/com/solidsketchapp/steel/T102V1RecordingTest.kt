package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T102 video 1 (tests/steel/videos/T102/VIDEO_1.txt: wBX6BCwW9bo, Mohamed Magdi, "04I Eaves Haunch 102 in Tekla Structures", Tekla 2026,
 * mm), rebuilt through the real dialog: an IPE400 column (flanges facing X) to +6500, an IPE360 rafter from its axis at +5000 rising 1:10;
 * Eaves haunch (102) Picture end plate 100 above / 100 under; Parts End plate 20, Comp stiffener 15, Cap plate 10; Vertic/rafter M16, 3 rows.
 * Pick the column, then the rafter; orbit, orthographic stills, saved (t102v1/t102_v1.ss); then the parity option: a top stiffener 12 at the
 * rafter top flange (video 2's stiffened column), Modify, orbit again. /sdcard/t102v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T102V1RecordingTest : T142RecordingBase() {
    @Test fun t102v1Recording() {
        dir = "t102v1"; start()
        val c = Vec3(500.0, 0.0, 4800.0); look(c, Vec3(0.9, -1.2, 0.7), 2500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t102v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"IPE400","p1":[0,0,0],"p2":[0,0,6500],"rot":"Top"}"""); pause(800)
            member("RAFTER", """{"prof":"IPE360","p1":[0,0,5000],"p2":[10000,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("Eaves haunch")
            tab("Picture"); field("ext1", "100"); field("ext2", "100"); shot("dialog102_picture")
            tab("Parts"); field("ept", "20"); field("cst", "15"); field("cpt", "10"); shot("dialog102_parts")
            tab("Vertic/rafter"); pick("bolt", "M16"); field("nu", "3"); shot("dialog102_bolts")
            val cam = { look(Vec3(800.0, 0.0, 4500.0), Vec3(0.9, -1.2, 0.5), 7000.0) }
            val pairs = listOf(3200.0, 3600.0, 4000.0, 2800.0).map { z -> Vec3(120.0, -4.0, z) to Vec3(1200.0 + (4000.0 - z), -6.0, 4900.0 + (1200.0 + (4000.0 - z)) / 10.0 - 50.0) }
            pickParts("T102", cam, pairs)
            assertTrue("102 t102 ${q("T102", "t102")}", q("T102", "t102")?.toDoubleOrNull() == 1.0)
            assertTrue("haunch ${count("HAUNCH WEB")}", count("HAUNCH WEB") == 1)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 2)
            views(c, "v1", 2500.0)
            save("t102_v1.ss")
            // the parity option: a top stiffener 12 at the rafter top flange
            reopen144("Parameters", "END PLATE"); tab("Parameters"); field("ast", "12"); pause(600); shot("dialog102_parity")
            modifyAndClose("top stiffener 12") { count("STIFFENER") == 4 }
            views(c, "parity", 2500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
