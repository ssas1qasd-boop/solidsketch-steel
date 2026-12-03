package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T30 video 1 (tests/steel/videos/T30/VIDEO_1.txt: 5UnVVz5owo0, "Tekla Beam Hangs on Beam - Seating Connection (30)", mm), rebuilt through
 * the real dialog: a W250X49 main beam (built-up BI247-7.4-202-11) with an S310X60.7 beam (BI305-11.7-133-16.7) on it at 90 deg, no gap;
 * Seating (30) Picture 3 (sec stiffener tolerance) 1.5; Parts Prim stiffeners 0, Sec stiffeners 10; Parameters chamfers 32; Bolts M20 (the
 * video's 19.05), tolerance 1.59, 2 at 70 along the main part, 2 at 130 along the secondary. Pick main, then secondary; orbit, orthographic
 * stills, saved (t30v1/t30_v1.ss); then the parity option: Sec stiffeners 12, Modify, orbit again. /sdcard/t30v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T30V1RecordingTest : T142RecordingBase() {
    @Test fun t30v1Recording() {
        dir = "t30v1"; start()
        val c = Vec3(0.0, 0.0, 5050.0); look(c, Vec3(0.9, -1.2, 0.7), 2000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t30v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI247-7.4-202-11","p1":[-3000,0,5000],"p2":[3000,0,5000]}"""); pause(800)
            member("BEAM", """{"prof":"BI305-11.7-133-16.7","p1":[0,-3000,5305],"p2":[0,3000,5305]}"""); pause(1000)
            shot("members")
            openCatalog("Seating (30)")
            tab("Picture"); field("tol2", "1.5"); shot("dialog30_picture")
            tab("Parts"); field("st1", "0"); field("st2", "10"); shot("dialog30_parts")
            tab("Parameters"); field("ch1", "32"); field("cv1", "32"); field("ch2", "32"); field("cv2", "32"); shot("dialog30_parameters")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "1.59"); field("bnh", "2"); field("bsh", "70"); field("bnv", "2"); field("bsv", "130"); shot("dialog30_bolts")
            // picks seen from the corner: the main beam's web (facing -Y), then the secondary beam's web (facing +X)
            val cam = { look(Vec3(0.0, 0.0, 5050.0), Vec3(0.9, -1.2, 0.5), 7000.0) }
            val pairs = listOf(1500.0, 1800.0, 1200.0, 2100.0).map { s -> Vec3(s, -4.0, 4876.0) to Vec3(6.0, -s, 5152.0) }
            pickParts("T30", cam, pairs)
            assertTrue("30 t30 ${q("T30", "t30")}", q("T30", "t30")?.toDoubleOrNull() == 1.0)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 2)
            views(c, "v1", 1200.0)
            save("t30_v1.ss")
            // the parity option: Sec stiffeners 12
            reopen144("Parts", "STIFFENER"); tab("Parts"); field("st2", "12"); pause(600); shot("dialog30_parity")
            modifyAndClose("sec stiffeners 12") { q("T30", "st2")?.toDoubleOrNull() == 12.0 }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
