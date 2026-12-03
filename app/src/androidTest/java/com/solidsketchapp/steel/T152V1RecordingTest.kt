package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T152 video 1 (tests/steel/videos/T152/VIDEO_1.txt: jAMouaT2uWk, Tritio Darma, "Component 2L Splice (152) dan 2L Splice (63)", mm), rebuilt
 * through the real dialog: two IPE500 beams end to end (the size is not legible); 2L Splice (152): Picture 50 between the angles, edge
 * distance 100; Parts primary side L L100*100*13; Bolts M16 tolerance 5, 5 secondary bolts at 60, primary M16 tolerance 5 at 60. Pick the
 * first beam, then the second; orbit, orthographic stills, saved (t152v1/t152_v1.ss); then the parity option: Parts top flange plate 12,
 * Modify, orbit again. /sdcard/t152v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T152V1RecordingTest : T142RecordingBase() {
    @Test fun t152v1Recording() {
        dir = "t152v1"; start()
        val c = Vec3(3000.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.6), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t152v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"IPE500","p1":[0,0,5000],"p2":[3000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BEAM", """{"prof":"IPE500","p1":[3000,0,5000],"p2":[6000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("2L Splice (152)")
            tab("Picture"); field("gl52", "50"); field("ed52", "100"); shot("dialog152_picture")
            tab("Parts"); field("ppL52", "L100*100*13"); shot("dialog152_parts")
            tab("Bolts"); pick("bolt", "M16"); field("tol", "5"); field("sn52", "5"); field("ssp52", "60"); field("se52", "40")
            field("pb52", "16"); field("pt52", "5"); field("psp52", "60"); shot("dialog152_bolts")
            val cam = { look(Vec3(3000.0, 0.0, 5000.0), Vec3(0.0, -1.0, 0.15), 7000.0) }
            val pairs = listOf(2200.0 to 3800.0, 2500.0 to 3500.0, 1900.0 to 4100.0, 2700.0 to 3300.0).map { (ax, bx) -> Vec3(ax, -100.0, 5000.0) to Vec3(bx, -100.0, 5000.0) }
            pickParts("T152", cam, pairs)
            assertTrue("152 t152 ${q("T152", "t152")}", q("T152", "t152")?.toDoubleOrNull() == 1.0)
            assertTrue("angles ${count("ANGLE")}", count("ANGLE") == 4)
            views(c, "v1", 1500.0)
            save("t152_v1.ss")
            // the parity option: Parts, a top flange plate 12 thick
            reopen144("Parts", "ANGLE"); tab("Parts"); field("tt52", "12"); pause(600); shot("dialog152_parity")
            modifyAndClose("top flange plate 12") { q("T152", "tt52")?.toDoubleOrNull() == 12.0 && count("FLANGE PLATE") == 1 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
