package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T125 video 1 (tests/steel/videos/T125/VIDEO_1.txt: Y8xp-cYg0AI, Gani sk, "Tekla 2021 Tutorial 20 | Connection with Example", mm), rebuilt
 * through the real dialog: an IPE400 column spliced at +4000 (the column size is not legible); Moose splice (125): Picture clearance between
 * the plates 80; Parts moose and tab plates 10 x 180; Bolts M16, horizontal edge 40, vertical edge 30, 2 bolts at 70, moose plate length 250,
 * cope 100, lifting hole tolerance 14 at 100; Parameters bolt group 64 above the joint. Pick the lower column, then the upper; orbit,
 * orthographic stills, saved (t125v1/t125_v1.ss); then the parity option: Rat holes "Both", Modify, orbit again. /sdcard/t125v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T125V1RecordingTest : T142RecordingBase() {
    @Test fun t125v1Recording() {
        dir = "t125v1"; start()
        val c = Vec3(0.0, 0.0, 4000.0); look(c, Vec3(0.9, -1.2, 0.4), 1600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t125v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"IPE400","p1":[0,0,0],"p2":[0,0,4000]}"""); pause(800)
            member("COLUMN", """{"prof":"IPE400","p1":[0,0,4000],"p2":[0,0,8000]}"""); pause(1000)
            shot("members")
            openCatalog("Moose splice (125)")
            tab("Picture"); field("cl1", "0"); field("cl2", "80"); shot("dialog125_picture")
            tab("Parts"); field("tt", "10"); field("tb", "180"); field("mt", "10"); field("mb", "180"); shot("dialog125_parts")
            tab("Bolts"); pick("bolt", "M16"); field("beh", "40"); field("bev", "30"); field("bn", "2"); field("bsp", "70"); field("bce", "100"); field("bml", "250")
            field("mlt", "14"); field("mlv", "100"); shot("dialog125_bolts")
            tab("Parameters"); field("pv", "64"); shot("dialog125_parameters")
            val cam = { look(Vec3(0.0, 0.0, 4000.0), Vec3(0.15, -1.0, 0.1), 9000.0) }
            val pairs = listOf(1500.0 to 6500.0, 2200.0 to 5800.0, 1000.0 to 7000.0, 2800.0 to 5200.0).map { (az, bz) -> Vec3(0.0, -200.0, az) to Vec3(0.0, -200.0, bz) }
            pickParts("T125", cam, pairs)
            assertTrue("125 t125 ${q("T125", "t125")}", q("T125", "t125")?.toDoubleOrNull() == 1.0)
            assertTrue("moose plates ${count("MOOSE PLATE")}", count("MOOSE PLATE") == 4)
            assertTrue("tab plates ${count("TAB PLATE")}", count("TAB PLATE") == 4)
            views(c, "v1", 1600.0)
            save("t125_v1.ss")
            // the parity option: Rat holes, Both (Standard)
            reopen144("Rat holes", "MOOSE PLATE"); tab("Rat holes"); pick("rh", "Both"); pause(600); shot("dialog125_parity")
            modifyAndClose("rat holes both") { q("T125", "rh") == "both" && count("MOOSE PLATE") == 4 }
            views(c, "parity", 1600.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
