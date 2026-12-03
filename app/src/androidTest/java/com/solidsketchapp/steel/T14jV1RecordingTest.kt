package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T14j video 1 (tests/steel/videos/T14j/VIDEO_1.txt: QHVImAx8X1k, Tritio Darma, "Tekla Structure 2021 - Component Joining Plates (14)", mm),
 * rebuilt through the real dialog: two HEA320 beams end to end; Joining plates (14): Picture the secondary end plate upper edge -50; Parts
 * Sec end plate 8 x 200 x 220; Bolts M12, 3 vertical at 50, 2 horizontal at 150, Middle / Middle. Pick the first beam, then the second;
 * orbit, orthographic stills, saved (t14jv1/t14j_v1.ss); then the parity option: Parts Fitting Plate 1 5 mm, Modify, orbit again.
 * /sdcard/t14jv1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T14jV1RecordingTest : T142RecordingBase() {
    @Test fun t14jv1Recording() {
        dir = "t14jv1"; start()
        val c = Vec3(3000.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.6), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t14jv1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"HEA320","p1":[0,0,5000],"p2":[3000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"HEA320","p1":[3000,0,5000],"p2":[6000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Joining plates (14)")
            tab("Picture"); field("ext", "-50"); shot("dialog14_picture")
            tab("Parts"); field("tp", "8"); field("epb", "200"); field("eph", "220"); shot("dialog14_parts")
            tab("Bolts"); field("bolt", "12"); field("rows", "3"); field("pitches", "50"); field("cols", "2"); field("pitchH", "150"); shot("dialog14_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 5000.0), Vec3(0.0, -1.0, 0.15), 9000.0) }
            val pairs = listOf(1200.0 to 4800.0, 1800.0 to 4200.0, 900.0 to 5100.0, 2100.0 to 3900.0).map { (ax, bx) -> Vec3(ax, -100.0, 5000.0) to Vec3(bx, -100.0, 5000.0) }
            pickParts("T14j", cam, pairs)
            assertTrue("14 t14j ${q("T14j", "t14j")}", q("T14j", "t14j")?.toDoubleOrNull() == 1.0)
            assertTrue("end plates ${count("END PLATE")}", count("END PLATE") == 2)
            views(c, "v1", 1800.0)
            save("t14j_v1.ss")
            // the parity option: Parts, Fitting Plate 1 5 mm between the end plates
            reopen144("Parts", "END PLATE"); tab("Parts"); field("ft1", "5"); pause(600); shot("dialog14_parity")
            modifyAndClose("fitting plate") { count("FITTING PLATE") == 1 }
            views(c, "parity", 1800.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
