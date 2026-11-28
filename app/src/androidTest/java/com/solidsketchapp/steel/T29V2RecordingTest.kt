package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T29 video 2 (tests/steel/videos/T29/VIDEO_2.txt: G7ILRDoE0GU, YounghoSsam), rebuilt through the real dialog: UC305*305*118 column and
 * UB203*102*23 beam on its flange (built-up equivalents BI314.5-12-307.4-18.7 / BI203.2-5.4-101.8-9.3, no root radius); End plate (29)
 * Picture gap 1, 1 / 2 blank; Parts End plate t 10, b 120, h 230, Stiffeners t 10; Bolts M16, tolerance 2, vertical Default (centred),
 * 3 at 55, edge 60; horizontal 2 at 60, edge 30; Tekla bolt length. Pick parts, orbit, orthographic stills, saved (t29v2/t29_v2.ss);
 * then Stiffeners t cleared (no stiffeners), Modify, orbit again. /sdcard/t29v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T29V2RecordingTest : T142RecordingBase() {
    @Test fun t29v2Recording() {
        dir = "t29v2"; start()
        val j = Vec3(160.0, 0.0, 5900.0); look(j, Vec3(0.9, -1.2, 0.7), 2500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t29v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI314.5-12-307.4-18.7","rot":"Top","p1":[0,0,0],"p2":[0,0,7000]}"""); pause(800)
            member("BEAM", """{"prof":"BI203.2-5.4-101.8-9.3","p1":[0,0,6000],"p2":[6000,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("End plate (29)")
            tab("Picture"); field("gap", "1"); field("ext", ""); field("extb", ""); shot("dialog29_picture")
            tab("Parts"); field("tp", "10"); field("epb", "120"); field("eph", "230"); field("stt1", "10"); shot("dialog29_parts")
            tab("Bolts"); pick("bolt", "M16"); field("tol", "2"); pick("refV", "Default"); field("posV", ""); field("e", "60"); field("rows", "3"); field("pitches", "55")
            field("side", "30"); field("gauge", "60"); pick("blrule", "Tekla (grip + nut + washer + 5, up to 5 mm)"); shot("dialog29_bolts")
            // picks on the web faces, square to the camera: the column's web above the joint, the beam's web near it
            val cam = { look(Vec3(1200.0, 0.0, 6300.0), Vec3(-0.12, -1.0, 0.22), 8000.0) }
            val pairs = listOf(7000.0 to 2200.0, 7400.0 to 2600.0, 6700.0 to 1900.0, 7600.0 to 2400.0).map { (cz, bx) -> Vec3(0.0, -8.0, cz) to Vec3(bx, -5.0, 5900.0) }
            pickParts("T29", cam, pairs)
            assertTrue("29 t29 ${q("T29", "t29")}", q("T29", "t29")?.toDoubleOrNull() == 1.0)
            assertTrue("29 refV ${q("T29", "refV")}", q("T29", "refV") == "Default")
            assertTrue("29 h ${q("T29", "eph")}", q("T29", "eph")?.toDoubleOrNull() == 230.0)
            val b = boltSt(); assertTrue("bolts ${b["n"]} L ${b["L"]}", (b["n"] as JsonPrimitive).content.toDouble() == 6.0)
            assertTrue("end plates ${count("END PLATE")}, stiffeners ${count("STIFFENER")}", count("END PLATE") == 1 && count("STIFFENER") == 4)
            val c = endPlateCentre()
            views(c, "v2", 1100.0)
            save("t29_v2.ss")
            // the parity option: Stiffeners t cleared (Tekla: no stiffeners when no dimension is given), Modify
            reopen144("Parts"); tab("Parts"); field("stt1", ""); pause(600); shot("dialog29_nostiff")
            modifyAndClose("no stiffeners") { count("STIFFENER") == 0 }
            views(c, "nostiff", 1100.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
