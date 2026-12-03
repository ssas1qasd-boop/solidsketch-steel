package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T60 video (tests/steel/videos/T60/VIDEO_1.txt: ydbu5ZglvpE, Gani sk, "Seat Type 5 (60)", inch), rebuilt through the real dialog: a
 * W16X40 main beam (built-up BI406-7.9-178-12.8) along Y, top 5000, a W16X40 secondary along X over its top flange, top 5200; Seat type 5
 * (60) Parts seat profile L 127 x 100 x 4.8 (L 5 x 3 15/16 x 3/16); Bolts M22 (7/8"), 1 along at 50.8 from the heel, 2 across at 114.3,
 * edges 50.8. Pick the main beam, then the secondary; orbit, orthographic stills, saved (t60v1/t60_v1.ss); then the parity option: seat
 * thickness 6, Modify, orbit again. /sdcard/t60v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T60V1RecordingTest : T142RecordingBase() {
    @Test fun t60v1Recording() {
        dir = "t60v1"; start()
        val c = Vec3(0.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t60v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI406-7.9-178-12.8","p1":[0,-3000,5000],"p2":[0,3000,5000]}"""); pause(800)
            member("BEAM", """{"prof":"BI406-7.9-178-12.8","p1":[-40,0,5200],"p2":[4000,0,5200]}"""); pause(1000)
            shot("members")
            openCatalog("Seat type 5")
            tab("Picture"); shot("dialog60_picture")
            tab("Parts"); field("pt", "4.8"); field("pb", "100"); field("ph", "127"); shot("dialog60_parts")
            tab("Bolts"); pick("bolt", "M22"); field("bnh", "1"); field("be1", "50.8"); field("bnv", "2"); field("bsv", "114.3"); field("bet", "50.8"); field("beb", "50.8"); shot("dialog60_bolts")
            // picks seen from the corner: the main beam's web (facing +X) away from the secondary, then the secondary's web (facing -Y)
            val cam = { look(Vec3(0.0, 0.0, 5000.0), Vec3(0.9, -1.2, 0.5), 6000.0) }
            val pairs = listOf(1200.0, 1600.0, 2000.0, 2600.0).map { s -> Vec3(5.0, -s, 4800.0) to Vec3(s, -5.0, 5100.0) }
            pickParts("T60", cam, pairs)
            assertTrue("60 t60 ${q("T60", "t60")}", q("T60", "t60")?.toDoubleOrNull() == 1.0)
            assertTrue("seat ${count("SEAT ANGLE")}", count("SEAT ANGLE") == 1)
            views(c, "v1", 1000.0)
            save("t60_v1.ss")
            // the parity option: seat thickness 6
            reopen144("Parts", "SEAT ANGLE"); tab("Parts"); field("pt", "6"); pause(600); shot("dialog60_parity")
            modifyAndClose("seat thickness 6") { q("T60", "pt")?.toDoubleOrNull() == 6.0 }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
