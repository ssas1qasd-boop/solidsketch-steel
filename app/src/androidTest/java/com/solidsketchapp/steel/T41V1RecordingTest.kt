package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T41 video 1 (tests/steel/videos/T41/VIDEO_1.txt: jD-f8uQjg5c, Mohamed Magdi, "03I Cranked Beam 41 in Tekla Structures", Tekla 2026, mm),
 * rebuilt through the real dialog: an IPE450 column (web in the knee's plane) to +6500, an IPE450 rafter from its top rising 1:10; Cranked
 * beam (41) Parts Plate 20, Sec plate 20, Vert / Horiz haunch pl 10; Parameters haunch 500 x 250 on the rafter and on the column; Bolts M16,
 * 4 rows x 2. Pick the column, then the rafter; orbit, orthographic stills, saved (t41v1/t41_v1.ss); then the parity option: Column and Beam
 * stiffeners 10 at the haunch tips, Modify, orbit again. /sdcard/t41v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T41V1RecordingTest : T142RecordingBase() {
    @Test fun t41v1Recording() {
        dir = "t41v1"; start()
        val c = Vec3(300.0, 0.0, 6300.0); look(c, Vec3(0.9, -1.2, 0.7), 2500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t41v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"IPE450","p1":[0,0,0],"p2":[0,0,6500],"rot":"Top"}"""); pause(800)
            member("RAFTER", """{"prof":"IPE450","p1":[0,0,6500],"p2":[10000,0,7500]}"""); pause(1000)
            shot("members")
            openCatalog("Cranked")
            tab("Parts"); field("tp1", "20"); field("tp2", "20"); field("hvt", "10"); field("hht", "10"); shot("dialog41_parts")
            tab("Parameters"); field("hL1", "500"); field("hD1", "250"); field("hL2", "500"); field("hD2", "250"); shot("dialog41_parameters")
            tab("Bolts"); pick("bolt", "M16"); field("nr", "4"); field("nc", "2"); shot("dialog41_bolts")
            // picks seen from the corner: the column web under the knee, then the rafter web
            val cam = { look(Vec3(800.0, 0.0, 6000.0), Vec3(0.9, -1.2, 0.5), 7000.0) }
            val pairs = listOf(5000.0, 5400.0, 4600.0, 4200.0).map { z -> Vec3(80.0, -4.0, z) to Vec3(1500.0 + (5000.0 - z), -7.0, 6500.0 + (1500.0 + (5000.0 - z)) / 10.0 - 60.0) }
            pickParts("T41", cam, pairs)
            assertTrue("41 t41 ${q("T41", "t41")}", q("T41", "t41")?.toDoubleOrNull() == 1.0)
            assertTrue("end plates ${count("END PLATE")} / ${count("SEC END PLATE")}", count("END PLATE") == 1 && count("SEC END PLATE") == 1)
            assertTrue("haunches ${count("HAUNCH WEB")}", count("HAUNCH WEB") == 2)
            views(c, "v1", 2500.0)
            save("t41_v1.ss")
            // the parity option: Column stiffener 10 and Beam stiffener 10 at the haunch tips
            reopen144("Parts", "END PLATE"); tab("Parts"); field("cst", "10"); field("bst", "10"); pause(600); shot("dialog41_parity")
            modifyAndClose("stiffeners 10") { count("COLUMN STIFFENER") == 2 && count("BEAM STIFFENER") == 2 }
            views(c, "parity", 2500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
