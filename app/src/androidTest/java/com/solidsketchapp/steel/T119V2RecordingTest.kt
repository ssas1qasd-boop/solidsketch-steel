package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T119 video 2 (tests/steel/videos/T119/VIDEO_2.txt: zm2QFxS07Xs, Engr Maidul, Tekla 2021, mm), rebuilt through the real dialog: an ISMB400
 * column, an ISMB150 beam on its flange (built-up equivalents with the ISMB dimensions); Stub connection (119) Picture stub 150; Parts plates
 * 12 / 12 / 12, end plate 1 12 x 250 x 250, end plate 2 12 x 200 x 200; Parameters chamfers 10 x 10; Bolts M20, tolerance 2, Middle, 2 x 2
 * at 75. Pick parts, orbit, stills, saved (t119v2/t119_v2.ss); then the parity option: bolts 2 3 deleted (12:37), Modify, orbit again.
 * /sdcard/t119v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T119V2RecordingTest : T142RecordingBase() {
    @Test fun t119v2Recording() {
        dir = "t119v2"; start()
        val j = Vec3(300.0, 0.0, 6900.0); look(j, Vec3(0.9, -1.2, 0.7), 1600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t119v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI400-8.9-140-16","rot":"Top","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"BI150-4.8-80-7.6","p1":[0,0,7000],"p2":[5000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Stub connection")
            tab("Picture"); field("d1", "150"); field("d2", "0"); shot("dialog119_picture")
            tab("Parts"); field("ttp", "12"); field("tbp", "12"); field("tmp", "12"); field("tp", "12"); field("pb1", "250"); field("ph1", "250")
            field("tp2", "12"); field("pb2", "200"); field("ph2", "200"); shot("dialog119_parts")
            tab("Parameters"); pick("cht", "Line chamfer"); field("ch1", "10"); field("ch2", "10"); field("cm1", "10"); field("cm2", "10"); shot("dialog119_parameters")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "2"); pick("refV", "Middle"); field("posV", ""); field("rows", "2"); field("pitch", "75")
            field("gauge", "75"); field("bdel", ""); shot("dialog119_bolts")
            // picks seen from the side: the column above the joint, then the beam's web
            val cam = { look(Vec3(500.0, 0.0, 7000.0), Vec3(0.1, -1.0, 0.25), 6000.0) }
            val pairs = listOf(7800.0 to 1600.0, 8200.0 to 2100.0, 7500.0 to 1300.0, 8600.0 to 2600.0).map { (cz, bx) -> Vec3(0.0, -80.0, cz) to Vec3(bx, -3.0, 6925.0) }
            pickParts("T119", cam, pairs)
            assertTrue("119 t119 ${q("T119", "t119")}", q("T119", "t119")?.toDoubleOrNull() == 1.0)
            val b = boltSt(); assertTrue("bolts ${b["n"]}", (b["n"] as JsonPrimitive).content.toDouble() == 4.0)
            assertTrue("end plates ${count("END PLATE")}, stiffeners ${count("STIFFENER")}", count("END PLATE") == 2 && count("STIFFENER") == 4)
            val c = centre(bodyNamed("END PLATE"))
            views(c, "v2", 900.0)
            save("t119_v2.ss")
            // the parity option: bolts 2 3 deleted (the video's last setting, 12:37), Modify
            reopen144("Bolts", "TOP PLATE"); tab("Bolts"); field("bdel", "2 3"); pause(600); shot("dialog119_bdel")
            modifyAndClose("bolts 2 3 deleted") { q("T119", "bdel") == "2 3" }
            views(c, "bdel", 900.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
