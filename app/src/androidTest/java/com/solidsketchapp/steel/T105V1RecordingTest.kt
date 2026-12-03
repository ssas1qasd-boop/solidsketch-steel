package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T105 video 1 (tests/steel/videos/T105/VIDEO_1.txt: _WuIr0fDUX4, GEAR Channel, "Use to Portal bracing-105 in Tekla Structures"), rebuilt through
 * the real dialog: a CHS brace (CHS139.7x5 stand-in) onto the column flange (HEA300 stand-in, rotation Top: the flange faces the brace);
 * Portal bracing (105): Bolts 1 M20, tolerance 2, 2 across at 60 (edges 40), 2 along at 100 (edge 40). Pick the column, then the
 * brace; orbit, orthographic stills, saved (t105v1/t105_v1.ss); then the parity option: 3 bolts along the tee, Modify, orbit again.
 * /sdcard/t105v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T105V1RecordingTest : T142RecordingBase() {
    @Test fun t105v1Recording() {
        dir = "t105v1"; start()
        val c = Vec3(450.0, 0.0, 3300.0); look(c, Vec3(0.9, -1.2, 0.6), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t105v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BRACING", """{"prof":"CHS139.7x5","p1":[150,0,3000],"p2":[4150,0,5800],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Portal bracing (105)")
            tab("Bolts 1"); pick("bolt", "M20"); field("tol", "2")
            field("bn105", "2"); field("bsp105", "60"); field("be105", "40"); field("ln105", "2"); field("lsp105", "100"); field("le105", "40"); shot("dialog105_bolts")
            val cam = { look(Vec3(1500.0, 0.0, 4000.0), Vec3(0.0, -1.0, 0.15), 7000.0) }
            val pairs = listOf(4500.0 to 2150.0, 5000.0 to 2650.0, 4000.0 to 1650.0, 5500.0 to 3150.0).map { (az, bx) -> Vec3(0.0, -150.0, az) to Vec3(bx, -80.0, 3000.0 + (bx - 150.0) * 0.7) }
            pickParts("T105", cam, pairs)
            assertTrue("105 t105 ${q("T105", "t105")}", q("T105", "t105")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 1)
            assertTrue("gusset ${count("GUSSET")}", count("GUSSET") == 1)
            assertTrue("tee plates ${count("TEE")}", count("TEE") == 2)
            views(c, "v1", 1500.0)
            save("t105_v1.ss")
            // the parity option: 3 bolts along the tee (the tee and the gusset grow)
            reopen144("Bolts 1", "BOLTS"); tab("Bolts 1"); field("ln105", "3"); pause(600); shot("dialog105_parity")
            modifyAndClose("3 along") { q("T105", "ln105")?.toDoubleOrNull() == 3.0 && boltSt()["n"]?.toString()?.toDoubleOrNull() == 6.0 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
