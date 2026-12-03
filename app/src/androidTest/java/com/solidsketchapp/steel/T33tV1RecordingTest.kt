package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T33t video 1 (tests/steel/videos/T33t/VIDEO_1.txt: l-pXMyTGMOc, MJQ Machinery, "Tekla2021/How to create Tab plate(33) connection", mm),
 * rebuilt through the real dialog: two IPE240 beams end to end (ISMB250 in the video, not in the catalog); Tab plate (33): Picture the main
 * side 100; Parts plate 12; Bolts M16 tolerance 2, 2 vertical at 70 with edges 25 / 25 (Middle), 2 horizontal at 60, the first 45 from the
 * main part's end, edge 35. Pick the main beam, then the secondary; orbit, orthographic stills, saved (t33tv1/t33t_v1.ss); then the parity
 * option: Parameters "Middle, plates on both sides", Modify, orbit again. /sdcard/t33tv1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T33tV1RecordingTest : T142RecordingBase() {
    @Test fun t33tv1Recording() {
        dir = "t33tv1"; start()
        val c = Vec3(3000.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.6), 1200.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t33tv1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"IPE240","p1":[0,0,5000],"p2":[3000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"IPE240","p1":[3000,0,5000],"p2":[6000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Tab plate (33)")
            tab("Picture"); field("w1", "100"); shot("dialog33_picture")
            tab("Parts"); field("tp", "12"); shot("dialog33_parts")
            tab("Bolts"); field("bolt", "16"); field("tol", "2"); field("rows", "2"); field("pitches", "70"); field("e", "25"); field("eb", "25")
            field("cols", "2"); field("pitchH", "60"); field("posH", "45"); field("eh", "35"); shot("dialog33_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 5000.0), Vec3(0.0, -1.0, 0.15), 9000.0) }
            val pairs = listOf(1200.0 to 4800.0, 1800.0 to 4200.0, 900.0 to 5100.0, 2100.0 to 3900.0).map { (ax, bx) -> Vec3(ax, -100.0, 5000.0) to Vec3(bx, -100.0, 5000.0) }
            pickParts("T33t", cam, pairs)
            assertTrue("33 t33t ${q("T33t", "t33t")}", q("T33t", "t33t")?.toDoubleOrNull() == 1.0)
            assertTrue("end plates ${count("END PLATE")}", count("END PLATE") == 1)
            views(c, "v1", 1200.0)
            save("t33t_v1.ss")
            // the parity option: Parameters, Middle (plates on both sides of the secondary part)
            reopen144("Parameters", "END PLATE"); tab("Parameters"); pick("side", "Middle, plates on both sides of the secondary part"); pause(600); shot("dialog33_parity")
            modifyAndClose("both sides") { q("T33t", "side") == "Middle" && count("END PLATE") == 2 }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
