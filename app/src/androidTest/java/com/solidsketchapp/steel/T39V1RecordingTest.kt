package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T39 video (tests/steel/videos/T39/VIDEO_1.txt: 9GSUvvBIFp0, "Tekla Structures 2021 - Component Seating (39)", mm), rebuilt through the
 * real dialog: a UC254*254*73 column (built-up BI254-8.6-254.6-14.2), top 5000, a continuous beam over it (BI406-7.9-178-12.8, not legible in
 * the video); Seating (39) Parts Stiffeners 10; Bolts M20 (Default in the video), 3 along x 2 across, Middle / Middle. Pick the column, then
 * the beam; orbit, orthographic stills, saved (t39v1/t39_v1.ss); then the parity option: Stiffeners 12, Modify, orbit again.
 * /sdcard/t39v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T39V1RecordingTest : T142RecordingBase() {
    @Test fun t39v1Recording() {
        dir = "t39v1"; start()
        val c = Vec3(0.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t39v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI254-8.6-254.6-14.2","p1":[0,0,0],"p2":[0,0,5000],"rot":"Top"}"""); pause(800)
            member("BEAM", """{"prof":"BI406-7.9-178-12.8","p1":[-3000,0,5416],"p2":[3000,0,5416]}"""); pause(1000)
            shot("members")
            openCatalog("Seating (39)")
            tab("Picture"); shot("dialog39_picture")
            tab("Parts"); field("st", "10"); shot("dialog39_parts")
            tab("Bolts"); pick("bolt", "M20"); field("bnh", "3"); field("bnv", "2"); shot("dialog39_bolts")
            // picks seen from the corner: the column's web (facing -Y) below the joint, then the beam's web (facing -Y)
            val cam = { look(Vec3(0.0, 0.0, 5000.0), Vec3(0.9, -1.2, 0.5), 7000.0) }
            val pairs = listOf(1200.0, 1600.0, 2000.0, 2600.0).map { s -> Vec3(0.0, -6.0, 5000.0 - s) to Vec3(s, -5.0, 5213.0) }
            pickParts("T39", cam, pairs)
            assertTrue("39 t39 ${q("T39", "t39")}", q("T39", "t39")?.toDoubleOrNull() == 1.0)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 4)
            assertTrue("end plate ${count("END PLATE")}", count("END PLATE") == 1)
            views(c, "v1", 1500.0)
            save("t39_v1.ss")
            // the parity option: Stiffeners 12
            reopen144("Parts", "STIFFENER"); tab("Parts"); field("st", "12"); pause(600); shot("dialog39_parity")
            modifyAndClose("stiffeners 12") { q("T39", "st")?.toDoubleOrNull() == 12.0 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
