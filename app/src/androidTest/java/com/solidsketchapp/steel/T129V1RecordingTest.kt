package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T129 video 1 (tests/steel/videos/T129/VIDEO_1.txt): KdLpbvZPCx8, Gani sk, inch: W16X40 main beam, W10X33 secondary (built-up equivalents); Beam with stiffener (129) cut 1", tab 1/2" with 1/2" chamfers, web stiffener 1/4"; Bolts 3/4", 1/16", Top 3", 3 rows at 2 1/2", 1 column.
 * Pick parts (main beam, secondary) from above, orbit, orthographic stills, saved (t129v1/t129_v1.ss); then the parity option, Modify,
 * orbit again. /sdcard/t129v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T129V1RecordingTest : T142RecordingBase() {
    @Test fun t129v1Recording() {
        dir = "t129v1"; start()
        val c = Vec3(150.0, 0.0, 6850.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t129v1_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI406.4-7.75-177.8-12.83","p1":[0,-3000,7000],"p2":[0,3000,7000]}"""); pause(800)
            member("BEAM", """{"prof":"BI247.1-7.37-202.2-11.05","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Beam with stiffener (129)")
            tab("Picture"); field("gap", "25.4"); tab("Plates"); field("t", "12.7"); field("tc", "12.7"); shot("dialog129_plates")
            tab("Stiffeners"); field("stt", "6.35"); shot("dialog129_stiffeners")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "1.5875"); pick("refV", "Top"); pause(500); field("posV", "76.2"); field("rows", "3"); field("pitch", "63.5"); field("e", "31.75"); field("cols", "1"); shot("dialog129_bolts")
            // from above: the main beam's top flange (+y side; -y runs off the screen towards the camera), the secondary's top flange
            val cam = { look(Vec3(800.0, 0.0, 7000.0), Vec3(0.25, -0.45, 1.0), 6000.0) }
            val pairs = listOf(700.0 to 1500.0, 1000.0 to 2000.0, 500.0 to 1200.0, 1300.0 to 2500.0).map { (my, bx) -> Vec3(0.0, my, 7000.0) to Vec3(bx, 0.0, 7000.0) }
            pickParts("T129", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v1", 1000.0)
            save("t129_v1.ss")
            reopen144("Bolts", "SHEAR TAB"); tab("Bolts"); field("rows", "2"); pause(600); shot("dialog129_parity")
            modifyAndClose("2 rows") { q("T129", "rows")?.toDoubleOrNull() == 2.0 }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
