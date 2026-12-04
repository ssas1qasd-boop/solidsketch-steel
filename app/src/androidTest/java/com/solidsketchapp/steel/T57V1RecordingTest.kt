package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T57 video 1 (tests/steel/videos/T57/VIDEO_1.txt: r9Gx0rVV23Q, "Tekla Angle Bracing - Corner Bolted Gusset connection"), rebuilt through
 * the real dialog: an L80*80*8 brace into the corner of an HEA300 column and an HEB200 floor beam (the base plate stand-in); Corner bolted
 * gusset (57): Picture 10 / 10 / 10, M20, 1 x 2 bolts along the leg. Pick the column, the brace, then the floor beam (Tekla's order); orbit,
 * orthographic stills, saved (t57v1/t57_v1.ss); then the parity option: 3 bolts along, Modify, orbit again. /sdcard/t57v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T57V1RecordingTest : T142RecordingBase() {
    @Test fun t57v1Recording() {
        dir = "t57v1"; start()
        val c = Vec3(300.0, 0.0, 200.0); look(c, Vec3(0.9, -1.2, 0.6), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t57v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,6000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"HEB200","p1":[-1000,0,-100],"p2":[3500,0,-100]}"""); pause(800)
            member("BRACING", """{"prof":"L80*80*8","p1":[150,0,0],"p2":[5000,0,2500],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Corner bolted gusset (57)")
            tab("Picture"); field("bd57", "10"); field("bd257", "10"); field("ge57", "10"); shot("dialog57_picture")
            tab("Brace bolts 1"); pick("bolt", "M20"); field("bn57", "1"); field("ln57", "2"); shot("dialog57_bolts")
            val cam = { look(Vec3(300.0, 0.0, 800.0), Vec3(0.0, -1.0, 0.15), 6000.0) }   // portrait shows about +-1.1 m across at 6 m: every tap within it
            val zb = { x: Double -> 2500.0 * (x - 150.0) / 4850.0 }
            val triples = listOf(900.0 to -350.0, 1000.0 to -500.0, 1100.0 to -650.0).mapIndexed { i, (xb, xf) -> Triple(Vec3(0.0, -150.0, 1500.0 + 300.0 * i), Vec3(xb, -40.0, zb(xb)), Vec3(xf, -100.0, -100.0)) }
            pickParts3("T57", cam, triples)
            assertTrue("57 t57 ${q("T57", "t57")}", q("T57", "t57")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 1)
            assertTrue("gusset ${count("GUSSET")}", count("GUSSET") == 1)
            views(c, "v1", 1500.0)
            save("t57_v1.ss")
            // the parity option: 3 bolts along the brace
            reopen144("Brace bolts 1", "BOLTS"); tab("Brace bolts 1"); field("ln57", "3"); pause(600); shot("dialog57_parity")
            modifyAndClose("3 bolts") { q("T57", "ln57")?.toDoubleOrNull() == 3.0 && boltSt()["n"]?.toString()?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
