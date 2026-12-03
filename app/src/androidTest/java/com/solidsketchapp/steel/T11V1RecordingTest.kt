package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T11 video 1 (tests/steel/videos/T11/VIDEO_1.txt: ypfHxv6esaE, GEAR Channel, "Use to Bolted gusset -11 in Tekla Structures"), rebuilt through
 * the real dialog: a channel brace (UPN160 stand-in) onto the column flange (HEA300 stand-in, rotation Top: the flange faces the brace);
 * Bolted gusset (11): Brace bolts 1 M20, tolerance 2, Middle 0, 2 across at 50, 3 along at 100, edges 45 / 45. Pick the column, then the
 * brace; orbit, orthographic stills, saved (t11v1/t11_v1.ss); then the parity option: 4 bolts along the brace, Modify, orbit again.
 * /sdcard/t11v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T11V1RecordingTest : T142RecordingBase() {
    @Test fun t11v1Recording() {
        dir = "t11v1"; start()
        val c = Vec3(450.0, 0.0, 3300.0); look(c, Vec3(0.9, -1.2, 0.6), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t11v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BRACING", """{"prof":"UPN160","p1":[150,0,3000],"p2":[4150,0,5800],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Bolted gusset (11)")
            tab("Brace bolts 1"); pick("bolt", "M20"); field("tol", "2")
            field("bn11", "2"); field("bsp11", "50"); field("ln11", "3"); field("lsp11", "100"); field("le11", "45"); field("be11", "45"); shot("dialog11_bolts")
            val cam = { look(Vec3(1500.0, 0.0, 4000.0), Vec3(0.0, -1.0, 0.15), 7000.0) }
            val pairs = listOf(4500.0 to 2150.0, 5000.0 to 2650.0, 4000.0 to 1650.0, 5500.0 to 3150.0).map { (az, bx) -> Vec3(0.0, -150.0, az) to Vec3(bx, -80.0, 3000.0 + (bx - 150.0) * 0.7) }
            pickParts("T11", cam, pairs)
            assertTrue("11 t11 ${q("T11", "t11")}", q("T11", "t11")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 1)
            assertTrue("gusset ${count("GUSSET")}", count("GUSSET") == 1)
            views(c, "v1", 1500.0)
            save("t11_v1.ss")
            // the parity option: 4 bolts along the brace (the gusset grows with the lap)
            reopen144("Brace bolts 1", "BOLTS"); tab("Brace bolts 1"); field("ln11", "4"); pause(600); shot("dialog11_parity")
            modifyAndClose("4 along") { q("T11", "ln11")?.toDoubleOrNull() == 4.0 && boltSt()["n"]?.toString()?.toDoubleOrNull() == 8.0 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
