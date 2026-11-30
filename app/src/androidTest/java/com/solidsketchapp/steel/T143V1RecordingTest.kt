package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T143 video 1 (tests/steel/videos/T143/VIDEO_1.txt: Mpgzpn4P0GE, inch; one video + Tekla's help page): a W16X40 girder, two W16X40 beams
 * into its web from both sides, tops flush (built-up equivalent BI406.4-7.75-177.8-12.83); Two sided clip angle (143) Parts Profile NS /
 * FS / 2 NS / 2 FS L4X4X3/8 (L101.6*101.6*9.525); Bolts Top 3", 4 rows at 3", edges 1 3/8". Pick parts (girder, beam 1, beam 2) from above, orbit, orthographic
 * stills, saved (t143v1/t143_v1.ss); then the parity option: 3 rows, Modify, orbit again. /sdcard/t143v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T143V1RecordingTest : T142RecordingBase() {
    @Test fun t143v1Recording() {
        dir = "t143v1"; start()
        val c = Vec3(0.0, 0.0, 6800.0); look(c, Vec3(0.9, -1.2, 0.7), 2600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t143v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI406.4-7.75-177.8-12.83","p1":[0,-3000,7000],"p2":[0,3000,7000]}"""); pause(800)
            member("BEAM", """{"prof":"BI406.4-7.75-177.8-12.83","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(600)
            member("BEAM", """{"prof":"BI406.4-7.75-177.8-12.83","p1":[0,0,7000],"p2":[-6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Two sided clip angle (143)")
            tab("Parts"); for (k in listOf("pNS", "pFS", "pNS2", "pFS2")) field(k, "L101.6*101.6*9.525"); shot("dialog143_parts")
            tab("Bolts"); pick("refV", "Top"); pause(500); field("posV", "76.2"); field("rows", "4"); field("pitch", "76.2"); field("e", "34.925"); shot("dialog143_bolts")
            // from above: the girder's top flange (+y side), each beam's top flange
            val cam = { look(Vec3(0.0, 400.0, 7000.0), Vec3(0.12, -0.45, 1.0), 8000.0) }
            val triples = listOf(Triple(700.0, 1300.0, -1300.0), Triple(1000.0, 1700.0, -1700.0), Triple(500.0, 1000.0, -1000.0), Triple(1300.0, 2100.0, -2100.0))
                .map { (my, b1, b2) -> Triple(Vec3(0.0, my, 7000.0), Vec3(b1, 0.0, 7000.0), Vec3(b2, 0.0, 7000.0)) }
            pickParts3("T143", cam, triples)
            assertTrue("angles ${count("CLIP ANGLE")}", count("CLIP ANGLE") == 4)
            views(c, "v1", 1400.0)
            save("t143_v1.ss")
            reopen144("Bolts", "CLIP ANGLE"); tab("Bolts"); field("rows", "3"); pause(600); shot("dialog143_parity")
            modifyAndClose("3 rows") { q("T143", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
