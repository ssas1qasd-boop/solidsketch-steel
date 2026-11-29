package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T14 video 1 (tests/steel/videos/T14/VIDEO_1.txt: 4M8R0fyfyAY, Gani sk, Tutorial 51, inch), rebuilt through the real dialog: a W16X50
 * column (built-up equivalent, web along the beams) with two W16X40 beams falling 17 deg away from its top (an apex); Column - 2 beams (14)
 * Picture plates 1 / 2 5/16", plates 3 / 4 9/16", 2 plates, end plate bottoms 1/16" below the beams, cap plates 1/8" inside the column edges
 * and 1/16" from its centre; Bolts 1-2 3/4" (M20), 4 rows at 3" from 2", 2 across at 3 1/2"; Bolts 3 / 4 2 across at 4", 2 along at 3 1/2"
 * from 2". Pick parts (column, beam, beam), orbit, orthographic stills, saved (t14v1/t14_v1.ss); then the parity option: Bolts 1-2 3 rows,
 * Modify, orbit again. /sdcard/t14v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T14V1RecordingTest : T142RecordingBase() {
    @Test fun t14v1Recording() {
        dir = "t14v1"; start()
        val c = Vec3(0.0, 0.0, 7250.0); look(c, Vec3(0.9, -1.2, 0.7), 2400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t14v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI413-9.7-179.6-16","p1":[0,0,0],"p2":[0,0,7000],"rAng":90}"""); pause(800)
            member("RAFTER", """{"prof":"BI406.4-7.7-177.8-12.8","p1":[0,0,7439.909],"p2":[5737.829,0,5685.679]}"""); pause(600)
            member("RAFTER", """{"prof":"BI406.4-7.7-177.8-12.8","p1":[0,0,7439.909],"p2":[-5737.829,0,5685.679]}"""); pause(1000)
            shot("members")
            openCatalog("Column - 2 beams")
            tab("Picture"); field("t1", "7.9375"); field("t2", "7.9375"); field("t3", "14.2875"); field("t4", "14.2875"); pick("cpt", "2 plates")
            field("eb1", "1.5875"); field("eb2", "1.5875"); field("co3", "-3.175"); field("co4", "-3.175"); field("ci3", "1.5875"); field("ci4", "1.5875"); shot("dialog14_picture")
            tab("Bolts 1-2"); pick("bolt", "M20"); field("tol", "1.5875"); field("rows", "4"); field("pitch", "76.2"); field("e", "50.8"); field("cols", "2"); field("gauge", "88.9"); shot("dialog14_bolts12")
            tab("Bolts 3"); field("b3c", "2"); field("b3g", "101.6"); field("b3n", "2"); field("b3p", "88.9"); field("b3e", "50.8"); shot("dialog14_bolts3")
            tab("Bolts 4"); field("b4c", "2"); field("b4g", "101.6"); field("b4n", "2"); field("b4p", "88.9"); field("b4e", "50.8"); shot("dialog14_bolts4")
            // picks seen from the side: the column below its top, then each beam's web
            val cam = { look(Vec3(0.0, 0.0, 7100.0), Vec3(-0.05, -1.0, 0.2), 8000.0) }
            val zw = { x: Double -> 7439.909 - kotlin.math.abs(x) * 0.305731 - 230.0 }
            val triples = listOf(Triple(6400.0, 1500.0, -1500.0), Triple(6000.0, 1800.0, -1800.0), Triple(6700.0, 1200.0, -1200.0), Triple(5600.0, 2100.0, -2100.0))
                .map { (cz, b1, b2) -> Triple(Vec3(0.0, -6.0, cz), Vec3(b1, -4.0, zw(b1)), Vec3(b2, -4.0, zw(b2))) }
            pickParts3("T14", cam, triples)
            assertTrue("14 t14 ${q("T14", "t14")}", q("T14", "t14")?.toDoubleOrNull() == 1.0)
            assertTrue("plates ${count("END PLATE")} / ${count("CAP PLATE")}", count("END PLATE") == 2 && count("CAP PLATE") == 2)
            views(c, "v1", 1400.0)
            save("t14_v1.ss")
            // the parity option
            reopen144("Bolts 1-2", "CAP PLATE"); tab("Bolts 1-2"); field("rows", "3"); pause(600); shot("dialog14_parity")
            modifyAndClose("Bolts 1-2 3 rows") { q("T14", "rows")?.toDoubleOrNull() == 3.0 }
            views(c, "parity", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
