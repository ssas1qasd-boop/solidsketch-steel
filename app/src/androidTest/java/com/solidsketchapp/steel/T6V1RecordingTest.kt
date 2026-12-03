package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T6 video 1 (tests/steel/videos/T6/VIDEO_1.txt: _nhfBUY5IPw, Structural Arena, "How to Create a Tube Splice in Tekla Structures", mm),
 * rebuilt through the real dialog: two SHS400x400x12.5 beams end to end; Tube splice (6): Picture connection plates 10 apart, 150 into the
 * tubes, splice plates 10 clear of the end plates; Parts splice plate 10; Bolts 60 from the joint, 2 along at 100, 55 end edges, 4 across at
 * 100, 55 side edges. Pick the first tube, then the second; orbit, orthographic stills, saved (t6v1/t6_v1.ss); then the parity option:
 * End plates tab: the end plates 40 beyond the tube both ways (typed; the shape dropdown's menu opens off screen on the emulator), Modify,
 * orbit again. /sdcard/t6v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T6V1RecordingTest : T142RecordingBase() {
    @Test fun t6v1Recording() {
        dir = "t6v1"; start()
        val c = Vec3(3000.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.6), 2600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t6v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"SHS400x400x12.5","p1":[0,0,5000],"p2":[3000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"SHS400x400x12.5","p1":[3000,0,5000],"p2":[6000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Tube splice (6)")
            tab("Picture"); field("sd", "10"); field("cd", "150"); field("cg", "10"); shot("dialog6_picture")
            tab("Parts"); field("tsp", "10"); shot("dialog6_parts")
            tab("Bolts"); field("bx", "60"); field("bnx", "2"); field("bsx", "100"); field("bex", "55"); field("bnz", "4"); field("bsz", "100"); field("bez", "55"); shot("dialog6_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 5000.0), Vec3(0.0, -1.0, 0.15), 9000.0) }
            val pairs = listOf(1200.0 to 4800.0, 1800.0 to 4200.0, 900.0 to 5100.0, 2100.0 to 3900.0).map { (ax, bx) -> Vec3(ax, -200.0, 5100.0) to Vec3(bx, -200.0, 5100.0) }
            pickParts("T6", cam, pairs)
            assertTrue("6 t6 ${q("T6", "t6")}", q("T6", "t6")?.toDoubleOrNull() == 1.0)
            assertTrue("splice plates ${count("SPLICE PLATE")}", count("SPLICE PLATE") == 2)
            assertTrue("connection plates ${count("CONNECTION PLATE")}", count("CONNECTION PLATE") == 2)
            assertTrue("end plates ${count("END PLATE")}", count("END PLATE") == 2)
            views(c, "v1", 2600.0)
            save("t6_v1.ss")
            // the parity option: End plates tab, the end plates 40 beyond the tube (horizontal and vertical)
            reopen144("End plates", "SPLICE PLATE"); tab("End plates"); field("epx", "40"); field("epy", "40"); pause(600); shot("dialog6_parity")
            modifyAndClose("end plates 40 beyond") { q("T6", "epx")?.toDoubleOrNull() == 40.0 && q("T6", "epy")?.toDoubleOrNull() == 40.0 && count("END PLATE") == 2 }
            views(c, "parity", 2600.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
