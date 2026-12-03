package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T71 video 2 (tests/steel/videos/T71/VIDEO_2.txt: SbHbYS1mvSA, Gani sk, inch): a W16X50 column standing on a W16X40 beam (built-up
 * BI413-9.65-179.6-16 / BI406.4-7.75-177.8-12.83). U.S. Base plate connection (71): pick the beam, then the column; Parts: plate 1/2"
 * (12.7), b 1'-10" (558.8), h 8" (203.2); stiffeners 3,6 t 1/4" b 2 3/4" h 4"; Beam Stiff t 1/2" b 3 1/4" h 1'-3"; Bolts 5/8" (M16),
 * tolerance 1/16", 2 across at 4", 4 along at 6" 7" 6"; Stiffeners: 3 6; chamfers 1" / 1/2". Orbit, orthographic stills, saved
 * (t71v2/t71_v2.ss); then the parity option: the column stiffeners 3" long (76.2, the video's value before 6:18), Modify, orbit again.
 * /sdcard/t71v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T71V2RecordingTest : T142RecordingBase() {
    @Test fun t71v2Recording() {
        dir = "t71v2"; start()
        val c = Vec3(0.0, 0.0, 4000.0); look(c, Vec3(-1.0, -1.1, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t71v2_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI406.4-7.75-177.8-12.83","p1":[0,-3000,4000],"p2":[0,3000,4000]}"""); pause(800)
            member("COLUMN", """{"prof":"BI413-9.65-179.6-16","p1":[0,0,4000],"p2":[0,0,7500]}"""); pause(1000)
            shot("members")
            openCatalog("U.S. Base plate")
            tab("Parts"); field("t", "12.7"); field("bp", "558.8"); field("hp", "203.2"); field("tcs", "6.35"); field("bcs", "69.85"); field("hcs", "101.6")
            field("bst", "12.7"); field("bsb", "82.55"); field("bsh", "381"); shot("dialog71_parts")
            tab("Stiffeners"); field("spos", "3 6"); tab("Beam Stiff"); field("bsc", "12.7"); tab("Picture"); field("ccs", "25.4")
            tab("Bolts"); pick("bolt", "M16"); field("tol", "1.5875"); field("cols", "2"); field("gauge", "101.6"); field("rows", "4"); field("pitch", "152.4 177.8 152.4"); shot("dialog71_bolts")
            val cam = { look(Vec3(0.0, 0.0, 4300.0), Vec3(-1.0, -0.1, 0.15), 8000.0) }
            val pairs = listOf(1500.0 to 5200.0, 1800.0 to 5600.0, 1200.0 to 4900.0, 2100.0 to 6000.0).map { (by, cz) -> Vec3(-5.0, by, 3800.0) to Vec3(-6.0, 0.0, cz) }
            pickParts("T71", cam, pairs)
            assertTrue("t71 ${q("T71", "t71")}", q("T71", "t71")?.toDoubleOrNull() == 1.0)
            assertTrue("plates ${count("BEAM STIFFENER")} / ${count("STIFFENER")}", count("BEAM STIFFENER") == 4 && count("STIFFENER") == 2)
            views(c, "v2", 1600.0)
            save("t71_v2.ss")
            reopen144("Parts", "BASE PLATE"); tab("Parts"); field("bcs", "76.2"); pause(600); shot("dialog71_parity")
            modifyAndClose("column stiffeners 76.2") { q("T71", "bcs")?.toDoubleOrNull() == 76.2 }
            views(c, "parity", 1600.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
