package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T169 video 1 (tests/steel/videos/T169/VIDEO_1.txt: Mm-1xoz3NHY, TeklaBD, "Connection- Central Gusset (169)"), rebuilt through the real
 * dialog: two L100*100*10 diagonals crossing in a 6000 x 4000 bay, the second in two halves; Central gusset (169): gusset 16 x 450 x 450,
 * Connection type Bolted, M20, 2 bolts at 70 on each arm. Pick the continuous diagonal, then the two halves; orbit, orthographic stills,
 * saved (t169v1/t169_v1.ss); then the parity option: 3 bolts on each brace, Modify, orbit again. /sdcard/t169v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T169V1RecordingTest : T142RecordingBase() {
    @Test fun t169v1Recording() {
        dir = "t169v1"; start()
        val c = Vec3(3000.0, 0.0, 2000.0); look(c, Vec3(0.9, -1.2, 0.6), 2000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t169v1_rec.mp4")
        try {
            pause(1200)
            member("BRACING", """{"prof":"L100*100*10","p1":[0,0,0],"p2":[6000,0,4000],"plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BRACING", """{"prof":"L100*100*10","p1":[0,0,4000],"p2":[3000,0,2000],"plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BRACING", """{"prof":"L100*100*10","p1":[3000,0,2000],"p2":[6000,0,0],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Central gusset (169)")
            tab("Gusset"); field("gt169", "16"); field("gw169", "450"); field("gh169", "450"); shot("dialog169_gusset")
            tab("Brace bolts 1"); pick("bolt", "M20"); field("n169", "2"); field("sp169", "70"); field("le169", "40"); shot("dialog169_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 2000.0), Vec3(0.0, -1.0, 0.1), 6000.0) }
            val zm = { x: Double -> x * 4000.0 / 6000.0 }; val zh = { x: Double -> 4000.0 - x * 4000.0 / 6000.0 }
            val triples = listOf(2300.0 to 2200.0, 2500.0 to 2000.0, 2100.0 to 2400.0).map { (xm, xh) -> Triple(Vec3(xm + 1500.0, -60.0, zm(xm + 1500.0)), Vec3(xh, -60.0, zh(xh)), Vec3(6000.0 - xh, -60.0, zh(6000.0 - xh))) }
            pickParts3("T169", cam, triples)
            assertTrue("169 t169 ${q("T169", "t169")}", q("T169", "t169")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 3)
            assertTrue("gusset ${count("GUSSET")}", count("GUSSET") == 1)
            views(c, "v1", 2000.0)
            save("t169_v1.ss")
            // the parity option: 3 bolts on each brace (the main part follows)
            reopen144("Brace bolts 1", "BOLTS"); tab("Brace bolts 1"); field("n169", "3"); pause(600); shot("dialog169_parity")
            modifyAndClose("3 bolts") { q("T169", "n169")?.toDoubleOrNull() == 3.0 && boltSt()["n"]?.toString()?.toDoubleOrNull() == 6.0 }
            views(c, "parity", 2000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
