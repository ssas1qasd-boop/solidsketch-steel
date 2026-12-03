package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T176 video 1 (tests/steel/videos/T176/VIDEO_1.txt: Yi8AR6gH-3A, Gani sk, "Tekla Structures Tutorial 54 | How to Create Parallel L profiles
 * Connection", inch), rebuilt through the real dialog: two angles end to end, the second moved up by the thickness (L200*200*16 stand-in);
 * Parallel L profiles (176): Bolts 1/2" (M12) tolerance 1/16", the upper group 2 rows at 3" (edge 2") and 2 columns at 3" (edges 2" / 2"),
 * the lower group's edge 1 15/16". Pick the first angle, then the second; orbit, orthographic stills, saved (t176v1/t176_v1.ss); then the
 * parity option: 3 columns along the profile, Modify, orbit again. /sdcard/t176v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T176V1RecordingTest : T142RecordingBase() {
    @Test fun t176v1Recording() {
        dir = "t176v1"; start()
        val c = Vec3(3000.0, 0.0, 3000.0); look(c, Vec3(0.9, -1.2, 0.6), 1200.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t176v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"L200*200*16","p1":[0,0,3000],"p2":[3100,0,3000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"L200*200*16","p1":[2900,0,3000],"p2":[6000,0,3000],"rot":"Top","plane":"Middle","depth":"Middle","pOff":16,"dOff":16}"""); pause(1000)
            shot("members")
            openCatalog("Parallel L profiles (176)")
            tab("Bolts"); pick("bolt", "M12"); field("tol", "1.6")
            field("ue76", "50.8"); field("un76", "2"); field("usp76", "76.2"); field("uh176", "50.8"); field("uh276", "50.8"); field("uhn76", "2"); field("uhsp76", "76.2")
            field("le76", "49.2"); shot("dialog176_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 3000.0), Vec3(0.0, -1.0, 0.15), 6000.0) }
            val pairs = listOf(2200.0 to 3800.0, 2500.0 to 3500.0, 1900.0 to 4100.0, 2700.0 to 3300.0).map { (ax, bx) -> Vec3(ax, -100.0, 3000.0) to Vec3(bx, -84.0, 3000.0) }
            pickParts("T176", cam, pairs)
            assertTrue("176 t176 ${q("T176", "t176")}", q("T176", "t176")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 2)
            views(c, "v1", 1200.0)
            save("t176_v1.ss")
            // the parity option: 3 columns along the profile (the overlap follows: 2" + 2 x 3" + 2")
            reopen144("Bolts", "BOLTS"); tab("Bolts"); field("uhn76", "3"); pause(600); shot("dialog176_parity")
            modifyAndClose("3 columns") { q("T176", "uhn76")?.toDoubleOrNull() == 3.0 && boltSt()["n"]?.toString()?.toDoubleOrNull() == 6.0 }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
