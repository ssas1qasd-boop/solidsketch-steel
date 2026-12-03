package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T37 video 1 (tests/steel/videos/T37/VIDEO_1.txt: nvHJyAEayok, "Seating cap (37)", inch), rebuilt through the real dialog: a W16X50 column
 * (built-up BI413-9.7-180-16) with a W10X30 beam (BI266-7.6-148-13) on its head, its end at the column's outer face; Seating cap (37) Picture
 * 2 = -12.7 (1/2" above the beam), 5 = -330.2 (1'-1" below), 3 = -101.6 (the cap 4" past the column); Parts Sec stiffeners 9.525, Sec end
 * plate 12.7; Bolts M20 (the video's 3/4"), 5 along at 3*76.2 177.8 Middle, the end plate 4 rows at 76.2 from 76.2 below. Pick the column,
 * then the beam; orbit, orthographic stills, saved (t37v1/t37_v1.ss); then the parity option: Sec stiffeners 12, Modify, orbit again.
 * /sdcard/t37v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T37V1RecordingTest : T142RecordingBase() {
    @Test fun t37v1Recording() {
        dir = "t37v1"; start()
        val c = Vec3(0.0, 0.0, 6900.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t37v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI413-9.7-180-16","p1":[0,0,0],"p2":[0,0,7000],"rot":"Top"}"""); pause(800)
            member("BEAM", """{"prof":"BI266-7.6-148-13","p1":[-206.5,0,7276],"p2":[6000,0,7276]}"""); pause(1000)
            shot("members")
            openCatalog("Seating cap (37)")
            tab("Picture"); field("e2", "-12.7"); field("e5", "-330.2"); field("c4", "-101.6"); shot("dialog37_picture")
            tab("Parts"); field("ts", "9.525"); field("te", "12.7"); shot("dialog37_parts")
            tab("Bolts"); pick("bolt", "M20"); field("bnh", "5"); field("bsh", "3*76.2 177.8"); field("bnv", "4"); field("bsv", "76.2"); field("bdv", "76.2"); shot("dialog37_bolts")
            // picks seen from the corner: the column's web (facing -Y) below the joint, then the beam's web (facing -Y)
            val cam = { look(Vec3(0.0, 0.0, 6900.0), Vec3(0.9, -1.2, 0.5), 7000.0) }
            val pairs = listOf(1200.0, 1600.0, 2000.0, 2600.0).map { s -> Vec3(0.0, -6.0, 7000.0 - s) to Vec3(s, -5.0, 7143.0) }
            pickParts("T37", cam, pairs)
            assertTrue("37 t37 ${q("T37", "t37")}", q("T37", "t37")?.toDoubleOrNull() == 1.0)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 2)
            assertTrue("end plate ${count("END PLATE")}", count("END PLATE") == 1)
            views(c, "v1", 1500.0)
            save("t37_v1.ss")
            // the parity option: Sec stiffeners 12
            reopen144("Parts", "STIFFENER"); tab("Parts"); field("ts", "12"); pause(600); shot("dialog37_parity")
            modifyAndClose("sec stiffeners 12") { q("T37", "ts")?.toDoubleOrNull() == 12.0 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
