package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T186 video 1 (tests/steel/videos/T186/VIDEO_1.txt: lYG_CPzBR40, KTS, inch; one video + Tekla's help page; the two-video check of the
 * R13 C20 fix): a W18X35 beam into a W12X53 column web (built-up equivalents); Column with stiffeners (186) with the video's
 * Stiffeners_NS_only settings: stiffeners created, far side t 0, near side 3/8" (Top NS b 4"); Bolts tolerance 1/16". Pick parts,
 * orbit, orthographic stills, saved (t186v1/t186_v1.ss); then the video's other setting: No stiffeners, Modify, orbit again.
 * /sdcard/t186v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T186V1RecordingTest : T142RecordingBase() {
    @Test fun t186v1Recording() {
        dir = "t186v1"; start()
        val c = Vec3(150.0, 0.0, 6780.0); look(c, Vec3(0.9, -1.2, 0.7), 1700.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t186v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI306.3-8.8-253.9-14.6","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"BI449.6-7.6-152.4-10.8","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Column with stiffeners (186)")
            tab("Stiffeners"); pick("scr", "Stiffeners are created"); field("stt1", "9.525"); field("stb1", "101.6"); field("stt2", "9.525"); field("stt3", "0"); field("stt4", "0"); shot("dialog186_stiffeners")
            tab("Bolts"); field("tol", "1.5875"); shot("dialog186_bolts")
            val cam = { look(Vec3(1200.0, 0.0, 6800.0), Vec3(-0.12, -1.0, 0.22), 8000.0) }
            val pairs = listOf(7400.0 to 2200.0, 6200.0 to 2600.0, 7300.0 to 1900.0, 6000.0 to 3000.0).map { (cz, bx) -> Vec3(0.0, -120.0, cz) to Vec3(bx, -5.0, 6780.0) }
            pickParts("T186", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 2)
            views(c, "v1", 1200.0)
            save("t186_v1.ss")
            reopen144("Stiffeners", "SHEAR TAB"); tab("Stiffeners"); pick("scr", "No stiffeners are created"); pause(600); shot("dialog186_parity")
            modifyAndClose("no stiffeners") { q("T186", "scr") == "none" }
            views(c, "parity", 1200.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
