package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T59 video 1 (tests/steel/videos/T59/VIDEO_1.txt: k3SkZuodwIg, Gani sk, "Tekla Structures Tutorial 104 | Bracing Connection"), rebuilt
 * through the real dialog: an SHS100x100x5 brace into the corner of an HEA300 column and the IPE360 beam on it; Hollow brace wraparound
 * gusset (59): L100*100*10 clip angle pairs, M12, 2 at 64 (edges 38), the slot welded 5. Pick the column, the brace, then the beam (Tekla's
 * order); orbit, orthographic stills, saved (t59v1/t59_v1.ss); then the parity option: 3 bolts in Gusset conn 1, Modify, orbit again.
 */
@RunWith(AndroidJUnit4::class)
class T59V1RecordingTest : T142RecordingBase() {
    @Test fun t59v1Recording() {
        dir = "t59v1"; start()
        val c = Vec3(400.0, 0.0, 5200.0); look(c, Vec3(0.9, -1.2, 0.6), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t59v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,6000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"IPE360","p1":[150,0,5850],"p2":[6000,0,5850]}"""); pause(800)
            member("BRACING", """{"prof":"SHS100x100x5","p1":[150,0,5400],"p2":[4000,0,1500],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Hollow brace wraparound gusset (59)")
            tab("Brace conn"); field("aw59", "5"); shot("dialog59_brace")
            tab("Gusset conn 1"); pick("bolt", "M12"); field("an59", "2"); field("as59", "64"); field("ae59", "38"); shot("dialog59_conn1")
            val cam = { look(Vec3(400.0, 0.0, 4800.0), Vec3(0.0, -1.0, 0.15), 6000.0) }   // portrait shows about +-1.1 m across at 6 m: every tap within it
            val zb = { x: Double -> 5400.0 - 3900.0 * (x - 150.0) / 3850.0 }
            val triples = listOf(900.0 to 900.0, 1100.0 to 1100.0, 1300.0 to 1300.0).mapIndexed { i, (xb, xf) -> Triple(Vec3(0.0, -150.0, 4000.0 + 300.0 * i), Vec3(xb, -50.0, zb(xb)), Vec3(xf, -10.0, 5650.0)) }
            pickParts3("T59", cam, triples)
            assertTrue("59 t59 ${q("T59", "t59")}", q("T59", "t59")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 6)
            assertTrue("clip angles ${count("CLIP ANGLE")}", count("CLIP ANGLE") == 4)
            assertTrue("gusset ${count("GUSSET")}", count("GUSSET") == 1)
            views(c, "v1", 1500.0)
            save("t59_v1.ss")
            // the parity option: 3 bolts in Gusset conn 1 (conn 2 follows: its own number is blank)
            reopen144("Gusset conn 1", "BOLTS"); tab("Gusset conn 1"); field("an59", "3"); pause(600); shot("dialog59_parity")
            modifyAndClose("3 bolts") { q("T59", "an59")?.toDoubleOrNull() == 3.0 && boltSt()["n"]?.toString()?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
