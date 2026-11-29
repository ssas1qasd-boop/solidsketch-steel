package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T32t: Welded tee (32) placed from the Shear tabs catalog (built by T32's generator); T32 video 1 (tests/steel/videos/T32/VIDEO_1.txt: YQsLNA3kXNM, Tritio Darma, mm), rebuilt through the real dialog: UB406*140*39 main beam,
 * UB178*102*19 secondary into its web, tops flush (built-up equivalents BI398-6.4-141.8-8.6 / BI177.8-4.8-101.2-7.9, no root radius);
 * Welded tee (32): Picture gap 10, 1 / 2 blank; tee profile blank (the secondary's own); Secondary bolts M16, tolerance 5, vertical
 * Middle, 2 rows at 50, 2 columns at 50; Tekla bolt length. Pick parts, orbit, orthographic stills, saved (t32tv1/t32t_v1.ss); then the
 * parity option: the tee on the right side of the web, Modify, orbit again. /sdcard/t32tv1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T32tV1RecordingTest : T142RecordingBase() {
    @Test fun t32tv1Recording() {
        dir = "t32tv1"; start()
        val j = Vec3(120.0, 0.0, 5900.0); look(j, Vec3(0.9, -1.2, 0.7), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t32tv1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI398-6.4-141.8-8.6","p1":[0,-3000,6000],"p2":[0,3000,6000]}"""); pause(800)
            member("BEAM", """{"prof":"BI177.8-4.8-101.2-7.9","p1":[0,0,6000],"p2":[5000,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("Welded tee (32)", last = true)   // T32t: the Shear tabs entry (after T32 in End plates)
            tab("Picture"); field("gap", "10"); field("ext", ""); field("extb", ""); shot("dialog32_picture")
            tab("Parts"); field("tprof", ""); shot("dialog32_parts")
            tab("Parameters"); pick("tside", "Tee part is on the left side"); shot("dialog32_parameters")
            tab("Secondary bolts"); pick("bolt", "M16"); field("tol", "5"); pick("refV", "Middle"); field("posV", ""); field("rows", "2"); field("pitches", "50")
            field("cols", "2"); field("gauge", "50"); pick("blrule", "Tekla (grip + nut + washer + 5, up to 5 mm)"); shot("dialog32_bolts")
            // picks on the top flanges, seen from above: the main beam away from the joint, then the secondary
            val cam = { look(Vec3(900.0, 0.0, 6000.0), Vec3(0.15, -0.35, 1.0), 6500.0) }
            val pairs = listOf(-900.0 to 1500.0, -1300.0 to 1900.0, -600.0 to 1200.0, 900.0 to 2300.0).map { (my, bx) -> Vec3(0.0, my, 6000.0) to Vec3(bx, 25.0, 6000.0) }
            pickParts("T32t", cam, pairs)
            assertTrue("32 t32 ${q("T32t", "t32")}", q("T32t", "t32")?.toDoubleOrNull() == 1.0)
            assertTrue("32 refV ${q("T32t", "refV")}", q("T32t", "refV") == "Middle")
            val b = boltSt(); assertTrue("bolts ${b["n"]} L ${b["L"]}", (b["n"] as JsonPrimitive).content.toDouble() == 4.0)
            assertTrue("tees ${count("TEE")}", count("TEE") == 1)
            val c = centre(bodyNamed("TEE"))
            views(c, "v1", 900.0)
            save("t32t_v1.ss")
            // the parity option: the tee on the right side of the web (Parameters), Modify
            reopen144("Parameters", "TEE"); tab("Parameters"); pick("tside", "Tee part is on the right side"); pause(600); shot("dialog32_right")
            modifyAndClose("tee right") { q("T32t", "tside") == "right" }
            views(c, "right", 900.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
