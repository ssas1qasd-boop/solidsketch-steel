package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T106 video 1 (tests/steel/videos/T106/VIDEO_1.txt: DowBas-ihFs, Mohamed Magdi, "Apex haunch 106 in Tekla Structures", Tekla 2026, mm),
 * rebuilt through the real dialog: two IPE450 rafters from the eaves +5000 (grids A and C, 20 m apart) to the apex +6500 on grid B;
 * Apex haunch (106) Parts End Plate 20, Haunch Profile IPE300; Bolts M20, first row 70 under the plate top, 5 rows at 100. Pick the
 * left rafter, then the right one; orbit, orthographic stills, saved (t106v1/t106_v1.ss); then the parity option: the end plate
 * stiffeners above the rafters (Created), Modify, orbit again. /sdcard/t106v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T106V1RecordingTest : T142RecordingBase() {
    @Test fun t106v1Recording() {
        dir = "t106v1"; start()
        val c = Vec3(10000.0, 0.0, 6200.0); look(c, Vec3(0.9, -1.2, 0.5), 3000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t106v1_rec.mp4")
        try {
            pause(1200)
            member("RAFTER", """{"prof":"IPE450","p1":[0,0,5000],"p2":[10000,0,6500],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("RAFTER", """{"prof":"IPE450","p1":[20000,0,5000],"p2":[10000,0,6500],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Apex haunch (106)")
            tab("Parts"); field("tp", "20"); field("hprof", "IPE300"); shot("dialog106_parts")
            tab("Bolts"); pick("bolt", "M20"); field("du", "70"); field("nr", "5"); field("sp", "100"); shot("dialog106_bolts")
            val cam = { look(Vec3(10000.0, 0.0, 6000.0), Vec3(0.3, -1.2, 0.3), 9000.0) }
            val pairs = listOf(8000.0, 7000.0, 9000.0, 6000.0).map { s -> Vec3(s, -6.0, 5000.0 + 0.15 * s) to Vec3(20000.0 - s, -6.0, 5000.0 + 0.15 * s) }
            pickParts("T106", cam, pairs)
            assertTrue("106 t106 ${q("T106", "t106")}", q("T106", "t106")?.toDoubleOrNull() == 1.0)
            assertTrue("end plates ${count("END PLATE")}", count("END PLATE") == 2)
            assertTrue("haunch ${count("APEX HAUNCH WEB")}", count("APEX HAUNCH WEB") == 2)
            views(c, "v1", 3000.0)
            save("t106_v1.ss")
            // the parity option: the end plate stiffeners above the rafters
            reopen144("Parameters", "END PLATE"); tab("Parameters"); pick("ast", "Created"); pause(600); shot("dialog106_parity")
            modifyAndClose("end plate stiffeners") { count("APEX STIFFENER") == 2 }
            views(c, "parity", 3000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
