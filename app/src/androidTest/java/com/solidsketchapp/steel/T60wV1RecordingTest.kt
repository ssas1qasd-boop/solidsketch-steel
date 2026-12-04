package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T60w video 1 (tests/steel/videos/T60w/VIDEO_1.txt: R_RklR-f7EY, "Tekla Bracing - Wraparound Gusset Cross Connection (60)"), rebuilt through
 * the real dialog: a plan bracing, an L150*150*15 brace (the video's WT6X15) into the corner of an IPE400 main beam and an IPE220 secondary
 * beam (the C8X11.5); Wraparound gusset cross (60): gusset 12, upper and lower L80*80*8 clip angles on both parts, 2 x 2 brace bolts at 70.
 * Pick the main beam, the brace, then the secondary beam (Tekla's order); orbit, orthographic stills, saved (t60wv1/t60w_v1.ss); then the
 * parity option: 3 bolts in Gusset conn 1, Modify, orbit again.
 */
@RunWith(AndroidJUnit4::class)
class T60wV1RecordingTest : T142RecordingBase() {
    @Test fun t60wv1Recording() {
        dir = "t60wv1"; start()
        val c = Vec3(150.0, 150.0, -200.0); look(c, Vec3(0.9, -1.0, 1.1), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t60wv1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"IPE400","p1":[0,-3000,0],"p2":[0,3000,0]}"""); pause(800)
            member("BRACING", """{"prof":"L150*150*15","p1":[300,300,-129],"p2":[4000,4500,-129]}"""); pause(800)
            member("BEAM", """{"prof":"IPE220","p1":[100,0,-100],"p2":[6000,0,-100]}"""); pause(1000)
            shot("members")
            openCatalog("Wraparound gusset cross (60)")
            tab("Gusset"); field("gt60w", "12"); field("ap60w", "L80*80*8"); shot("dialog60w_gusset")
            tab("Gusset conn 1"); field("ag60w", "45"); field("af60w", "45"); field("ae60w", "30"); shot("dialog60w_conn1")
            tab("Brace bolts 1"); field("bn60w", "2"); field("bsp60w", "70"); field("ln60w", "2"); field("lsp60w", "70"); shot("dialog60w_bolts")
            val cam = { look(Vec3(400.0, 400.0, -150.0), Vec3(0.0, -0.05, 1.0), 7000.0) }   // portrait shows about +-1.3 m across at 7 m: every tap within it
            val by = { x: Double -> 300.0 + 4200.0 * (x - 300.0) / 3700.0 }
            val triples = listOf(800.0 to 1000.0, 1000.0 to 1200.0, 1200.0 to 800.0).mapIndexed { i, (xb, xs) -> Triple(Vec3(0.0, 1200.0 + 300.0 * i, 0.0), Vec3(xb, by(xb), -129.0), Vec3(xs, 0.0, -100.0)) }
            pickParts3("T60w", cam, triples)
            assertTrue("60w t60w ${q("T60w", "t60w")}", q("T60w", "t60w")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 7)
            assertTrue("clip angles ${count("CLIP ANGLE")}", count("CLIP ANGLE") == 4)
            assertTrue("gusset ${count("GUSSET")}", count("GUSSET") == 1)
            views(c, "v1", 1500.0)
            save("t60w_v1.ss")
            // the parity option: 3 bolts in Gusset conn 1 (conn 2 follows: its own number is blank)
            reopen144("Gusset conn 1", "BOLTS"); tab("Gusset conn 1"); field("an60w", "3"); pause(600); shot("dialog60w_parity")
            modifyAndClose("3 bolts") { q("T60w", "an60w")?.toDoubleOrNull() == 3.0 && boltSt()["n"]?.toString()?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
