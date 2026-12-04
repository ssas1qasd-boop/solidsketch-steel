package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T1c video 1 (tests/steel/videos/T1c/VIDEO_1.txt: CbOBUXL_4EI, "Cold rolled overlap (1)", Z20020 purlins), rebuilt through the real
 * dialog: an IPE360 rafter, two Z200-2.5 purlins drawn 1000 past it; Cold rolled overlap (1): overlap 600 each side, a cleat welded to the
 * rafter, 2 x 2 M12 50 from the centre, overlap bolts. Pick the rafter, the first purlin, the second purlin; orbit, orthographic stills,
 * saved (t1cv1/t1c_v1.ss); then the parity option: overlap 900, Modify, orbit again.
 */
@RunWith(AndroidJUnit4::class)
class T1cV1RecordingTest : T142RecordingBase() {
    @Test fun t1cv1Recording() {
        dir = "t1cv1"; start()
        val c = Vec3(4000.0, 0.0, 6100.0); look(c, Vec3(1.0, -0.9, 0.6), 2600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t1cv1_rec.mp4")
        try {
            pause(1200)
            member("RAFTER", """{"prof":"IPE360","p1":[0,0,6000],"p2":[8000,0,6000]}"""); pause(800)
            member("PURLIN", """{"prof":"Z200-2.5-20-70","p1":[4000,-6000,6000],"p2":[4000,1000,6000]}"""); pause(800)
            member("PURLIN", """{"prof":"Z200-2.5-20-70","p1":[4000,-1000,6000],"p2":[4000,6000,6000],"pOff":2.5}"""); pause(1000)
            shot("members")
            openCatalog("Cold rolled overlap")
            tab("Picture"); field("ol1c", "600"); shot("dialog1c_picture")
            tab("Bolts"); pick("bolt", "M12"); field("ph1c", "100"); shot("dialog1c_bolts")
            // the purlins across the screen (y horizontal), the rafter coming toward the camera
            val cam = { look(Vec3(4000.0, 0.0, 6050.0), Vec3(1.0, 0.0, 0.35), 6000.0) }
            val triples = listOf(0.0, 150.0, -150.0).map { d -> Triple(Vec3(5600.0 + d, 0.0, 5830.0), Vec3(4000.0, -1250.0 + d, 6150.0), Vec3(4000.0, 1250.0 + d, 6150.0)) }
            pickParts3("T1c", cam, triples)
            assertTrue("1c t1c ${q("T1c", "t1c")}", q("T1c", "t1c")?.toDoubleOrNull() == 1.0)
            assertTrue("cleat ${count("CLEAT")}", count("CLEAT") == 1)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 2)
            views(c, "v1", 2600.0)
            save("t1c_v1.ss")
            // the parity option: overlap 900
            reopen144("Picture", "CLEAT"); tab("Picture"); field("ol1c", "900"); pause(600); shot("dialog1c_parity")
            modifyAndClose("900") { q("T1c", "ol1c") == "900" }
            views(c, "parity", 2600.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
