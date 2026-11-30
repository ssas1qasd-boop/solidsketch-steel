package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T129 video 2 (tests/steel/videos/T129/VIDEO_2.txt): UB406*140*39 main beam, UB254*102*28 secondary (built-up equivalents); Beam with stiffener (129) gap 50, corner 30, tab 10, stiffener 10; Bolts M12, tolerance 3, Top, 2 x 2 at 50.
 * Pick parts (main beam, secondary) from above, orbit, orthographic stills, saved (t129v2/t129_v2.ss); then the parity option, Modify,
 * orbit again. /sdcard/t129v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T129V2RecordingTest : T142RecordingBase() {
    @Test fun t129v2Recording() {
        dir = "t129v2"; start()
        val c = Vec3(150.0, 0.0, 6850.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t129v2_rec.mp4")
        try {
            pause(1200)
            member("BEAM", """{"prof":"BI398-6.4-141.8-8.6","p1":[0,-3000,7000],"p2":[0,3000,7000]}"""); pause(800)
            member("BEAM", """{"prof":"BI260.4-6.3-102.2-10","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Beam with stiffener (129)")
            tab("Picture"); field("gap", "50"); field("d3", "30"); tab("Plates"); field("t", "10"); shot("dialog129_plates")
            tab("Stiffeners"); field("stt", "10"); shot("dialog129_stiffeners")
            tab("Bolts"); pick("bolt", "M12"); field("tol", "3"); pick("refV", "Top"); pause(500); field("posV", "50"); field("rows", "2"); field("pitch", "50"); field("cols", "2"); field("pitchH", "50"); shot("dialog129_bolts")
            // from above: the main beam's top flange (+y side; -y runs off the screen towards the camera), the secondary's top flange
            val cam = { look(Vec3(800.0, 0.0, 7000.0), Vec3(0.25, -0.45, 1.0), 6000.0) }
            val pairs = listOf(700.0 to 1500.0, 1000.0 to 2000.0, 500.0 to 1200.0, 1300.0 to 2500.0).map { (my, bx) -> Vec3(0.0, my, 7000.0) to Vec3(bx, 0.0, 7000.0) }
            pickParts("T129", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views(c, "v2", 1000.0)
            save("t129_v2.ss")
            reopen144("Stiffeners", "SHEAR TAB"); tab("Stiffeners"); field("stt", ""); pause(600); shot("dialog129_parity")
            modifyAndClose("no stiffener") { q("T129", "stt").isNullOrEmpty() }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
