package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T187 video 1 (tests/steel/videos/T187/VIDEO_1.txt: Ve2g3MATVwE, GEAR Channel, mm; one video + Tekla's help page): a beam into a column
 * web (HEB300 / IPE330 stand in); Column with stiffeners S (187): Picture gap 10; Plates t 10, corner notch 20; Stiffeners created, four
 * 10 x 95 x 95; Bolts M20, tolerance 2, Top 50, 3 rows at 80, 2 columns at 60, edges 40. Pick parts (column, beam), orbit, orthographic
 * stills, saved (t187v1/t187_v1.ss); then the parity option: corner notch 30, Modify, orbit again. /sdcard/t187v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T187V1RecordingTest : T142RecordingBase() {
    @Test fun t187v1Recording() {
        dir = "t187v1"; start()
        val c = Vec3(150.0, 0.0, 6830.0); look(c, Vec3(0.9, -1.2, 0.7), 1600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t187v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEB300","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"IPE330","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Column with stiffeners S (187)")
            tab("Picture"); field("gap", "10"); tab("Plates"); field("t", "10"); field("sn", "20"); shot("dialog187_plates")
            tab("Stiffeners"); pick("scr", "Stiffeners are created"); for (k in listOf("stt1", "stt2", "stt3", "stt4")) field(k, "10"); for (k in listOf("stb1", "stb2", "stb3", "stb4", "sth1", "sth2", "sth3", "sth4")) field(k, "95"); shot("dialog187_stiffeners")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "2"); pick("refV", "Top"); pause(500); field("posV", "50"); field("rows", "3"); field("pitch", "80"); field("cols", "2"); field("pitchH", "60"); field("e", "40"); field("eh", "40"); shot("dialog187_bolts")
            val cam = { look(Vec3(1200.0, 0.0, 6800.0), Vec3(-0.12, -1.0, 0.22), 8000.0) }
            val pairs = listOf(7400.0 to 2200.0, 6200.0 to 2600.0, 7300.0 to 1900.0, 6000.0 to 3000.0).map { (cz, bx) -> Vec3(0.0, -150.0, cz) to Vec3(bx, -5.0, 6835.0) }
            pickParts("T187", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v1", 1100.0)
            save("t187_v1.ss")
            reopen144("Plates", "SHEAR TAB"); tab("Plates"); field("sn", "30"); pause(600); shot("dialog187_parity")
            modifyAndClose("notch 30") { q("T187", "sn")?.toDoubleOrNull() == 30.0 }
            views(c, "parity", 1100.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
