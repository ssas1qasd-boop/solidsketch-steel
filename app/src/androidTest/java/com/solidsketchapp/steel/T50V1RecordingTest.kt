package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T50 video 1 (tests/steel/videos/T50/VIDEO_1.txt: J3GIZNzDbNE, Mohamed Magdi, Tekla 2020, mm), rebuilt through the real dialog: a column with two rafters on its top (HEA300 / IPE300 at 10 deg stand in: the video never names its
 * profiles); Double plate (50) Parts beam end plates 20, column end plates 20, width 220; Flange Blt M16, tolerance 2, top edge 40, 2 rows
 * at 120, 120 across, edge 50; Web Bolts M16, 4 at 90 along the rafters, 2 at 120 across.
 * Pick parts (column, rafter, rafter), orbit, orthographic stills, saved (t50v1/t50_v1.ss); then the parity option: flange bolts 3 rows,
 * Modify, orbit again. /sdcard/t50v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T50V1RecordingTest : T142RecordingBase() {
    @Test fun t50v1Recording() {
        dir = "t50v1"; start()
        val c = Vec3(0.0, 0.0, 7200.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t50v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7000]}"""); pause(800)
            member("RAFTER", """{"prof":"IPE300","p1":[0,0,7541.101],"p2":[6000,0,8599.063]}"""); pause(600)
            member("RAFTER", """{"prof":"IPE300","p1":[0,0,7541.101],"p2":[-6000,0,8599.063]}"""); pause(1000)
            shot("members")
            openCatalog("Double plate")
            tab("Parts"); field("tb", "20"); field("pw", "220"); field("tc", "20"); shot("dialog50_parts")
            tab("Flange Blt"); pick("bolt", "M16"); field("tol", "2"); field("e", "40"); field("rows", "2"); field("pitch", "120"); field("gauge", "120"); field("side", "50"); shot("dialog50_flange")
            tab("Web Bolts"); field("wbolt", "16"); field("wnx", "4"); field("wsx", "90"); field("wny", "2"); field("wsy", "120"); shot("dialog50_web")
            // picks seen from the side: the column below its top, then each rafter's web
            val cam = { look(Vec3(0.0, 0.0, 7300.0), Vec3(-0.05, -1.0, 0.2), 8000.0) }
            val triples = listOf(Triple(6400.0, 1500.0, -1500.0), Triple(6000.0, 1800.0, -1800.0), Triple(6700.0, 1200.0, -1200.0), Triple(5600.0, 2100.0, -2100.0))
                .map { (cz, b1, b2) -> Triple(Vec3(0.0, -150.0, cz), Vec3(b1, -4.0, 7541.101 + kotlin.math.abs(b1) * 0.176327 - 150.0), Vec3(b2, -4.0, 7541.101 + kotlin.math.abs(b2) * 0.176327 - 150.0)) }
            pickParts3("T50", cam, triples)
            assertTrue("50 t50 ${q("T50", "t50")}", q("T50", "t50")?.toDoubleOrNull() == 1.0)
            assertTrue("plates ${count("END PLATE")} / ${count("COLUMN END PLATE")}", count("END PLATE") == 2 && count("COLUMN END PLATE") == 2)
            views(c, "v1", 1400.0)
            save("t50_v1.ss")
            // the parity option
            reopen144("Flange Blt", "COLUMN END PLATE"); tab("Flange Blt"); field("rows", "3"); pause(600); shot("dialog50_parity")
            modifyAndClose("flange bolts 3 rows") { q("T50", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
