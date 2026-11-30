package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T141 video 2 (tests/steel/videos/T141/VIDEO_2.txt: zrVMzn37N9M, Gani sk, Tekla 21, inch): a beam into a column flange (HEA300 turned /
 * IPE450 stand in); Clip angle (141) Parts Profile NS / FS L3X3X1/2 (L76.2*76.2*12.7), bolt spacing across 3 1/2"; Bolts M20 (3/4"),
 * tolerance 1/16", Top 4", 3 rows at 3". Pick parts, orbit, orthographic stills, saved (t141v2/t141_v2.ss); then the parity option: 2 rows,
 * Modify, orbit again. /sdcard/t141v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T141V2RecordingTest : T142RecordingBase() {
    @Test fun t141v2Recording() {
        dir = "t141v2"; start()
        val c = Vec3(200.0, 0.0, 6800.0); look(c, Vec3(0.9, -1.2, 0.7), 1700.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t141v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7500],"rot":"Top"}"""); pause(800)
            member("BEAM", """{"prof":"IPE450","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Clip angle (141)")
            tab("Parts"); field("pNS", "L76.2*76.2*12.7"); field("pFS", "L76.2*76.2*12.7"); field("gm", "88.9"); shot("dialog141_parts")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "1.5875"); pick("refV", "Top"); pause(500); field("posV", "101.6"); field("rows", "3"); field("pitch", "76.2"); shot("dialog141_bolts")
            val cam = { look(Vec3(1200.0, 0.0, 6900.0), Vec3(-0.12, -1.0, 0.22), 7000.0) }
            val pairs = listOf(7350.0 to 2200.0, 6300.0 to 2600.0, 7250.0 to 1900.0, 6100.0 to 3000.0).map { (cz, bx) -> Vec3(0.0, -4.0, cz) to Vec3(bx, -5.0, 6775.0) }
            pickParts("T141", cam, pairs)
            assertTrue("angles ${count("CLIP ANGLE")}", count("CLIP ANGLE") == 2)
            views(c, "v2", 1200.0)
            save("t141_v2.ss")
            reopen144("Bolts", "CLIP ANGLE"); tab("Bolts"); field("rows", "2"); pause(600); shot("dialog141_parity")
            modifyAndClose("2 rows") { q("T141", "rows")?.toDoubleOrNull() == 2.0 }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
