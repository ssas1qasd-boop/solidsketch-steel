package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T124 video 1 (tests/steel/videos/T124/VIDEO_1.txt: n7EGX8RSNlo, Tritio Darma, "Tekla Structures 2021 - Component Round Joining Plates
 * (124)", mm), rebuilt through the real dialog: two CHS168.3x8 beams end to end (the pipe size is not legible); Round joining plates (124):
 * Parts base plate 10, tube stiffeners 1 / 2 thickness 5 / 10; Parameters 3 stiffeners, chamfers 10 / 10 / 10; Bolts M20 tolerance 5,
 * bolt circle 300, inner diameters 180 / 180, bolt angle 0. Pick the first beam, then the second; orbit, orthographic stills, saved
 * (t124v1/t124_v1.ss); then the parity option: Parameters "Square base plate", Modify, orbit again. /sdcard/t124v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T124V1RecordingTest : T142RecordingBase() {
    @Test fun t124v1Recording() {
        dir = "t124v1"; start()
        val c = Vec3(3000.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.6), 1100.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t124v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"CHS168.3x8","p1":[0,0,5000],"p2":[3000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"CHS168.3x8","p1":[3000,0,5000],"p2":[6000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Round joining plates (124)")
            tab("Parts"); field("tp", "10"); field("ts1", "5"); field("ts2", "10"); shot("dialog124_parts")
            tab("Parameters"); field("ns", "3"); field("ch1", "10"); field("ch2", "10"); field("ch3", "10"); shot("dialog124_parameters")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "5"); field("bcd", "300"); field("id1", "180"); field("id2", "180"); field("ba", "0"); shot("dialog124_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 5000.0), Vec3(0.0, -1.0, 0.15), 9000.0) }
            val pairs = listOf(1200.0 to 4800.0, 1800.0 to 4200.0, 900.0 to 5100.0, 2100.0 to 3900.0).map { (ax, bx) -> Vec3(ax, -100.0, 5000.0) to Vec3(bx, -100.0, 5000.0) }
            pickParts("T124", cam, pairs)
            assertTrue("124 t124 ${q("T124", "t124")}", q("T124", "t124")?.toDoubleOrNull() == 1.0)
            assertTrue("base plates ${count("BASE PLATE")}", count("BASE PLATE") == 2)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 6)
            views(c, "v1", 1100.0)
            save("t124_v1.ss")
            // the parity option: Parameters, square base plates
            reopen144("Parameters", "BASE PLATE"); tab("Parameters"); pick("bps", "Square base plate"); pause(600); shot("dialog124_parity")
            modifyAndClose("square base plates") { q("T124", "bps") == "square" && count("BASE PLATE") == 2 }
            views(c, "parity", 1100.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
