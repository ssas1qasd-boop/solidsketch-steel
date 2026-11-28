package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T29 video 1 (tests/steel/videos/T29/VIDEO_1.txt: -rjRW7J65oA, Mohamed Magdi), its last states rebuilt through the real dialog: HEA360
 * column, IPE400 beam on its flange (stand-ins, not from the video); End plate (29) Picture 1 / 2 blank, gap 0; Parts End plate 20 x 180 x 560,
 * Stiffeners t 12, Upper / Lower horiz stiff t 10 / 10; Bolts M20, tolerance 2, vertical Top -40, 5 at 120; horizontal edges 40, spacing blank;
 * Tekla bolt length. Pick parts, orbit, orthographic stills, saved (t29v1/t29_v1.ss); then Lower horiz stiff cleared, Modify, orbit again.
 * /sdcard/t29v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T29V1RecordingTest : T142RecordingBase() {
    @Test fun t29v1Recording() {
        dir = "t29v1"; start()
        val j = Vec3(200.0, 0.0, 5800.0); look(j, Vec3(0.9, -1.2, 0.7), 3500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t29v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA360","rot":"Top","p1":[0,0,0],"p2":[0,0,9000]}"""); pause(800)
            member("BEAM", """{"prof":"IPE400","p1":[0,0,6000],"p2":[6000,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("End plate (29)")
            tab("Picture"); field("gap", "0"); field("ext", ""); field("extb", ""); shot("dialog29_picture")
            tab("Parts"); field("tp", "20"); field("epb", "180"); field("eph", "560"); field("stt1", "12"); field("hst1", "10"); field("hst2", "10"); shot("dialog29_parts")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "2"); pick("refV", "Top"); field("posV", "-40"); field("e", "40"); field("rows", "5"); field("pitches", "120")
            field("side", "40"); field("gauge", ""); pick("blrule", "Tekla (grip + nut + washer + 5, up to 5 mm)"); shot("dialog29_bolts")
            val cam = { look(Vec3(1200.0, 0.0, 6600.0), Vec3(-0.12, -1.0, 0.22), 9000.0) }
            val pairs = listOf(7800.0 to 2200.0, 8200.0 to 2600.0, 7400.0 to 1900.0, 8500.0 to 2400.0).map { (cz, bx) -> Vec3(0.0, -12.0, cz) to Vec3(bx, -12.0, 5800.0) }
            pickParts("T29", cam, pairs)
            assertTrue("29 h ${q("T29", "eph")}", q("T29", "eph")?.toDoubleOrNull() == 560.0)
            assertTrue("29 hst2 ${q("T29", "hst2")}", q("T29", "hst2")?.toDoubleOrNull() == 10.0)
            val b = boltSt(); assertTrue("bolts ${b["n"]}", (b["n"] as JsonPrimitive).content.toDouble() == 10.0)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 8)   // 4 column stiffeners + 2 x 2 beam horizontal stiffeners
            val c = endPlateCentre()
            views(c, "v1", 1500.0)
            save("t29_v1.ss")
            reopen144("Parts"); tab("Parts"); field("hst2", ""); pause(600); shot("dialog29_nolower")
            modifyAndClose("no lower horiz stiff") { count("STIFFENER") == 6 }
            views(c, "nolower", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
