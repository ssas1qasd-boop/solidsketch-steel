package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T27 video 1 (tests/steel/videos/T27/VIDEO_1.txt: sgBzqi2n2Yg, Gani sk, Tutorial 47, inch), rebuilt through the real dialog: two beams
 * meeting end to end over a column (HEA300 / IPE400 stand in: the video's profiles are not readable); Bolted cap plate (27) Parts base plate
 * 1/2" x 8" x 1'-5"; Bolts 3/4" (M20), tolerance 1/16", 2 across at 4", 4 along at 3" 6" 3", edge tolerance 1". Pick parts as the video (right
 * beam, column, left beam), orbit, orthographic stills, saved (t27v1/t27_v1.ss); then the parity option: base plate 3/4" (19.05), Modify,
 * orbit again. /sdcard/t27v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T27V1RecordingTest : T142RecordingBase() {
    @Test fun t27v1Recording() {
        dir = "t27v1"; start()
        val c = Vec3(0.0, 0.0, 7050.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t27v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7000]}"""); pause(800)
            member("BEAM", """{"prof":"IPE400","p1":[0,0,7412.7],"p2":[6000,0,7412.7]}"""); pause(600)
            member("BEAM", """{"prof":"IPE400","p1":[0,0,7412.7],"p2":[-6000,0,7412.7]}"""); pause(1000)
            shot("members")
            openCatalog("Bolted cap plate")
            tab("Parts"); field("bpt", "12.7"); field("bpb", "203.2"); field("bph", "431.8"); shot("dialog27_parts")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "1.5875"); field("nv", "2"); field("sv", "101.6"); field("nh", "4"); field("sh", "76.2 152.4 76.2"); field("etol", "25.4"); shot("dialog27_bolts")
            // picks seen from the side, as the video: the right beam's web, the column below its top, the left beam's web
            val cam = { look(Vec3(0.0, 0.0, 7100.0), Vec3(-0.05, -1.0, 0.2), 8000.0) }
            val triples = listOf(Triple(1500.0, 6400.0, -1500.0), Triple(1800.0, 6000.0, -1800.0), Triple(1200.0, 6700.0, -1200.0), Triple(2100.0, 5600.0, -2100.0))
                .map { (b1, cz, b2) -> Triple(Vec3(b1, -4.0, 7212.7), Vec3(0.0, -150.0, cz), Vec3(b2, -4.0, 7212.7)) }
            pickParts3("T27", cam, triples)
            assertTrue("27 t27 ${q("T27", "t27")}", q("T27", "t27")?.toDoubleOrNull() == 1.0)
            assertTrue("plate ${count("BASE PLATE")}", count("BASE PLATE") == 1)
            views(c, "v1", 1400.0)
            save("t27_v1.ss")
            // the parity option: the base plate 3/4"
            reopen144("Parts", "BASE PLATE"); tab("Parts"); field("bpt", "19.05"); pause(600); shot("dialog27_parity")
            modifyAndClose("base plate 19.05") { q("T27", "bpt")?.toDoubleOrNull() == 19.05 }
            views(c, "parity", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
