package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T137 video 1 (tests/steel/videos/T137/VIDEO_1.txt: AKEsGHn1eR0, MJQ Machinery, "How To Create RHS Column With Splice(137) Connection",
 * mm), rebuilt through the real dialog: RHS250x150x8 columns 0-3000 and 3000-6000, rotation Front; Column site weld splice (137): Gussets
 * tab gusset plate 12, splice plates 6. Pick the lower column, then the upper; orbit, orthographic stills, saved (t137v1/t137_v1.ss); then
 * the parity option: Gussets "Arc chamfer", Modify, orbit again. /sdcard/t137v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T137V1RecordingTest : T142RecordingBase() {
    @Test fun t137v1Recording() {
        dir = "t137v1"; start()
        val c = Vec3(0.0, 0.0, 3000.0); look(c, Vec3(0.9, -1.2, 0.4), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t137v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"RHS250x150x8","p1":[0,0,0],"p2":[0,0,3000],"rot":"Front"}"""); pause(800)
            member("COLUMN", """{"prof":"RHS250x150x8","p1":[0,0,3000],"p2":[0,0,6000],"rot":"Front"}"""); pause(1000)
            shot("members")
            openCatalog("Column site weld splice (137)")
            tab("Gussets"); field("gt7", "12"); field("st7", "6"); shot("dialog137_gussets")
            val cam = { look(Vec3(0.0, 0.0, 3000.0), Vec3(0.15, -1.0, 0.1), 7000.0) }
            val pairs = listOf(2200.0 to 3800.0, 2500.0 to 3500.0, 1900.0 to 4100.0, 2700.0 to 3300.0).map { (az, bz) -> Vec3(0.0, 0.0, az) to Vec3(0.0, 0.0, bz) }
            pickParts("T137", cam, pairs)
            assertTrue("137 t137 ${q("T137", "t137")}", q("T137", "t137")?.toDoubleOrNull() == 1.0)
            assertTrue("gussets ${count("GUSSET PLATE")}", count("GUSSET PLATE") == 8)
            assertTrue("splice plates ${count("SPLICE PLATE")}", count("SPLICE PLATE") == 8)
            views(c, "v1", 1500.0)
            save("t137_v1.ss")
            // the parity option: Gussets, arc chamfer
            reopen144("Gussets", "GUSSET PLATE"); tab("Gussets"); pick("gch7", "Arc chamfer"); pause(600); shot("dialog137_parity")
            modifyAndClose("arc chamfer") { q("T137", "gch7") == "arc" && count("GUSSET PLATE") == 8 }
            views(c, "parity", 1500.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
