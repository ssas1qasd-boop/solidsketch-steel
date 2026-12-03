package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T40 video 1 (tests/steel/videos/T40/VIDEO_1.txt: NIm2RdvRTJ0, Mohamed Magdi, "07I Haunch 40 in Tekla Structures", Tekla 2026, mm), rebuilt
 * through the real dialog: an IPE600 column (flanges facing X) to +6500, an IPE600 rafter from its axis at +5000 rising 1:10; Haunch (40)
 * Picture end plate 50 above the rafter / 50 under the haunch; Parameters End plate 20, Add. / Compr. stiffeners 10, Cap plate 0, Beam
 * stiffener 10, chamfers 5 / 5; Haunch IPE200, L2 1500, H2 200; Bolts M20. Pick the column, then the rafter; orbit, orthographic stills,
 * saved (t40v1/t40_v1.ss); then the parity option: Diagonal stiffener 10 (video 2's weld picture), Modify, orbit again. /sdcard/t40v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T40V1RecordingTest : T142RecordingBase() {
    @Test fun t40v1Recording() {
        dir = "t40v1"; start()
        val c = Vec3(500.0, 0.0, 4700.0); look(c, Vec3(0.9, -1.2, 0.7), 2500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t40v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"IPE600","p1":[0,0,0],"p2":[0,0,6500],"rot":"Top"}"""); pause(800)
            member("RAFTER", """{"prof":"IPE600","p1":[0,0,5000],"p2":[10000,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("Haunch")
            tab("Picture"); field("ext1", "50"); field("ext2", "50"); shot("dialog40_picture")
            tab("Parameters"); field("ept", "20"); field("ast", "10"); field("cst", "10"); field("cpt", "0"); field("bst", "10"); field("chb", "5"); field("chc", "5"); shot("dialog40_parameters")
            tab("Haunch"); field("hprof", "IPE200"); field("hL2", "1500"); field("hH2", "200"); shot("dialog40_haunch")
            tab("Bolts"); pick("bolt", "M20"); shot("dialog40_bolts")
            // picks seen from the corner: the column web under the rafter, then the rafter web
            val cam = { look(Vec3(800.0, 0.0, 4500.0), Vec3(0.9, -1.2, 0.5), 7000.0) }
            val pairs = listOf(3200.0, 3600.0, 4000.0, 2800.0).map { z -> Vec3(150.0, -4.0, z) to Vec3(1200.0 + (4000.0 - z), -7.0, 4900.0 + (1200.0 + (4000.0 - z)) / 10.0 - 50.0) }
            pickParts("T40", cam, pairs)
            assertTrue("40 t40 ${q("T40", "t40")}", q("T40", "t40")?.toDoubleOrNull() == 1.0)
            assertTrue("haunch ${count("HAUNCH WEB")}", count("HAUNCH WEB") == 1)
            assertTrue("beam stiffeners ${count("BEAM STIFFENER")}", count("BEAM STIFFENER") == 2)
            views(c, "v1", 2500.0)
            save("t40_v1.ss")
            // the parity option: Diagonal stiffener 10
            reopen144("Parameters", "END PLATE"); tab("Parameters"); field("dst", "10"); pause(600); shot("dialog40_parity")
            modifyAndClose("diagonal stiffener 10") { count("DIAGONAL STIFFENER") == 2 }
            views(c, "parity", 2500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
