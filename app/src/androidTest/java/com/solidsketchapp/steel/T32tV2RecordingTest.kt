package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T32t: Welded tee (32) placed from the Shear tabs catalog (built by T32's generator); T32 video 2 (tests/steel/videos/T32/VIDEO_2.txt: Jel5ROnXVHs, Gani sk, inch), rebuilt through the real dialog: W16X40 main beam, W12X40
 * secondary into its web, tops flush (built-up equivalents BI406.4-7.7-177.8-12.8 / BI302.3-7.5-203.5-13.1, no root radius); Welded tee
 * (32): tee WT4X9 (half of a W8X18: BI207-5.8-133.4-8.4); Secondary bolts 3/4" (M20), tolerance 1/16" (1.6), vertical Top 4" (101.6),
 * 3 rows at 2 1/2" (63.5), edge 1 1/2" (38.1), 2" (50.8) from the tee flange, 2 columns at 2 1/2"; Tekla bolt length. Pick parts, orbit,
 * orthographic stills, saved (t32tv2/t32t_v2.ss); then the parity option: vertical Middle, Modify, orbit again. /sdcard/t32tv2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T32tV2RecordingTest : T142RecordingBase() {
    @Test fun t32tv2Recording() {
        dir = "t32tv2"; start()
        val j = Vec3(150.0, 0.0, 5850.0); look(j, Vec3(0.9, -1.2, 0.7), 2000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t32tv2_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI406.4-7.7-177.8-12.8","p1":[0,-3000,6000],"p2":[0,3000,6000]}"""); pause(800)
            member("BEAM", """{"prof":"BI302.3-7.5-203.5-13.1","p1":[0,0,6000],"p2":[5000,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("Welded tee (32)", last = true)   // T32t: the Shear tabs entry (after T32 in End plates)
            tab("Picture"); field("gap", "10"); field("ext", ""); field("extb", ""); shot("dialog32_picture")
            tab("Parts"); field("tprof", "BI207-5.8-133.4-8.4"); shot("dialog32_parts")
            tab("Secondary bolts"); pick("bolt", "M20"); field("tol", "1.6"); pick("refV", "Top"); field("posV", "101.6"); field("rows", "3"); field("pitches", "63.5")
            field("e", "38.1"); field("hx", "50.8"); field("cols", "2"); field("gauge", "63.5"); pick("blrule", "Tekla (grip + nut + washer + 5, up to 5 mm)"); shot("dialog32_bolts")
            // picks on the top flanges, seen from above: the main beam away from the joint, then the secondary
            val cam = { look(Vec3(900.0, 0.0, 6000.0), Vec3(0.15, -0.35, 1.0), 6500.0) }
            val pairs = listOf(-900.0 to 1500.0, -1300.0 to 1900.0, -600.0 to 1200.0, 900.0 to 2300.0).map { (my, bx) -> Vec3(0.0, my, 6000.0) to Vec3(bx, 40.0, 6000.0) }
            pickParts("T32t", cam, pairs)
            assertTrue("32 t32 ${q("T32t", "t32")}", q("T32t", "t32")?.toDoubleOrNull() == 1.0)
            assertTrue("32 tprof ${q("T32t", "tprof")}", q("T32t", "tprof") == "BI207-5.8-133.4-8.4")
            val b = boltSt(); assertTrue("bolts ${b["n"]} L ${b["L"]}", (b["n"] as JsonPrimitive).content.toDouble() == 6.0)
            assertTrue("tees ${count("TEE")}", count("TEE") == 1)
            val c = centre(bodyNamed("TEE"))
            views(c, "v2", 1000.0)
            save("t32t_v2.ss")
            // the parity option: vertical reference Middle (the bolts centred on the secondary), Modify
            reopen144("Secondary bolts", "TEE"); tab("Secondary bolts"); pick("refV", "Middle"); field("posV", ""); pause(600); shot("dialog32_middle")
            modifyAndClose("refV Middle") { q("T32t", "refV") == "Middle" }
            views(c, "middle", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
