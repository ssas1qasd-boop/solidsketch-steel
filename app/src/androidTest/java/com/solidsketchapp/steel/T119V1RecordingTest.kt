package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T119 video 1 (tests/steel/videos/T119/VIDEO_1.txt: mSadxBSb5kM, Gani sk, inch), rebuilt through the real dialog: a W16X50 column, a
 * W16X50 beam into its web (built-up equivalents with the W16X50 dimensions); Stub connection (119) Picture stub 10" (254); Parts top /
 * bottom / middle plate 1/4", end plates 1/2"; Bolts 5/8" (M16), tolerance 1/16", Middle, 3 at 5", edges 4", 2 across at 4", edge 2".
 * Pick parts (column, beam), orbit, orthographic stills, saved (t119v1/t119_v1.ss); then the parity option: stub 2' (the presenter's
 * try at 03:45), Modify, orbit again. /sdcard/t119v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T119V1RecordingTest : T142RecordingBase() {
    @Test fun t119v1Recording() {
        dir = "t119v1"; start()
        val j = Vec3(150.0, 0.0, 6800.0); look(j, Vec3(0.9, -1.2, 0.7), 2200.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t119v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI413-9.7-179.6-16","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"BI413-9.7-179.6-16","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Stub connection")
            tab("Picture"); field("d1", "254"); field("d2", "0"); shot("dialog119_picture")
            tab("Parts"); field("ttp", "6.35"); field("tbp", "6.35"); field("tmp", "6.35"); field("tp", "12.7"); field("tp2", "12.7"); shot("dialog119_parts")
            tab("Bolts"); pick("bolt", "M16"); field("tol", "1.5875"); pick("refV", "Middle"); field("posV", ""); field("rows", "3"); field("pitch", "127")
            field("e", "101.6"); field("eb", "101.6"); field("gauge", "101.6"); field("side", "50.8"); shot("dialog119_bolts")
            // picks seen from the side: the column above the joint, then the beam's web
            val cam = { look(Vec3(600.0, 0.0, 7000.0), Vec3(0.1, -1.0, 0.25), 7000.0) }
            val pairs = listOf(7800.0 to 1800.0, 8200.0 to 2300.0, 7500.0 to 1500.0, 8600.0 to 2800.0).map { (cz, bx) -> Vec3(0.0, -100.0, cz) to Vec3(bx, -5.0, 6800.0) }
            pickParts("T119", cam, pairs)
            assertTrue("119 t119 ${q("T119", "t119")}", q("T119", "t119")?.toDoubleOrNull() == 1.0)
            val b = boltSt(); assertTrue("bolts ${b["n"]}", (b["n"] as JsonPrimitive).content.toDouble() == 6.0)
            assertTrue("end plates ${count("END PLATE")}, top plates ${count("TOP PLATE")}", count("END PLATE") == 2 && count("TOP PLATE") == 1)
            val c = centre(bodyNamed("END PLATE"))
            views(c, "v1", 1100.0)
            save("t119_v1.ss")
            // the parity option: the stub 2' long (the presenter's try at 03:45), Modify
            reopen144("Picture", "TOP PLATE"); tab("Picture"); field("d1", "609.6"); pause(600); shot("dialog119_stub2ft")
            modifyAndClose("stub 2 ft") { q("T119", "d1")?.toDoubleOrNull() == 609.6 }
            views(c, "stub2ft", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
