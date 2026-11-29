package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T35 video 1 (tests/steel/videos/T35/VIDEO_1.txt: 4fnkuZZYnjs, Tritio Darma, Tekla 2021, mm): a beam into a column flange (HEA300 turned
 * / IPE300 stand in); Shear Pl Simple (35) Parts tab Shear Plate t 10; Bolts tab bolt size 12, 1 row. Pick parts (column, beam), orbit,
 * orthographic stills, saved (t35v1/t35_v1.ss); then the parity option: 2 rows, Modify, orbit again. /sdcard/t35v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T35V1RecordingTest : T142RecordingBase() {
    @Test fun t35v1Recording() {
        dir = "t35v1"; start()
        val c = Vec3(200.0, 0.0, 6850.0); look(c, Vec3(0.9, -1.2, 0.7), 1600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t35v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7500],"rot":"Top"}"""); pause(800)
            member("BEAM", """{"prof":"IPE300","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Shear plate simple")   // the first hit is Shear plate simple (35); 146 is opened by its number
            tab("Parts"); field("t", "10"); shot("dialog35_parts")
            tab("Bolts"); pick("bolt", "M12"); field("rows", "1"); shot("dialog35_bolts")
            val cam = { look(Vec3(1200.0, 0.0, 6900.0), Vec3(-0.12, -1.0, 0.22), 7000.0) }
            val pairs = listOf(7350.0 to 2200.0, 6300.0 to 2600.0, 7250.0 to 1900.0, 6100.0 to 3000.0).map { (cz, bx) -> Vec3(0.0, -4.0, cz) to Vec3(bx, -5.0, 6850.0) }
            pickParts("T35", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v1", 1000.0)
            save("t35_v1.ss")
            reopen144("Bolts", "SHEAR TAB"); tab("Bolts"); field("rows", "2"); pause(600); shot("dialog35_parity")
            modifyAndClose("2 rows") { q("T35", "rows")?.toDoubleOrNull() == 2.0 }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
