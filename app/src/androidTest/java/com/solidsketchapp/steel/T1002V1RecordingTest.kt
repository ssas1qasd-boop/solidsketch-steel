package com.solidsketchapp.steel

import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T1002 video 1 (tests/steel/videos/T1002/VIDEO_1.txt: YHynbqogKD4, Tritio Darma, Tekla 2021, mm): a UC254*254*73 column 5000 long
 * (built-up equivalent), End plate detail (1002) with its standard settings on its base (picked near the base). Orbit, orthographic stills,
 * saved (t1002v1/t1002_v1.ss): the 12 plate inside the column's outline (10 from the flange edges), the column 4988 long; then the parity
 * option: thickness 20, Modify, orbit again. /sdcard/t1002v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1002V1RecordingTest : T142RecordingBase() {
    @Test fun t1002v1Recording() {
        dir = "t1002v1"; start()
        val c = Vec3(0.0, 0.0, 150.0); look(c, Vec3(0.9, -1.2, 0.7), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t1002v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI254.1-8.6-254.6-14.2","p1":[0,0,5000],"p2":[0,0,0]}"""); pause(1000)
            shot("members")
            openCatalog("End plate detail")
            tab("Picture"); shot("dialog1002_picture"); tab("Parts"); shot("dialog1002_parts")
            press("Pick parts"); pause(800); look(Vec3(0.0, 0.0, 900.0), Vec3(0.6, -1.0, 0.3), 3500.0); pause(1200)
            for (z in listOf(600.0, 900.0, 400.0)) { if (mode().comps!!.conns().any { it.type == "T1002" }) break
                act.runOnUiThread { mode().catPick(mode().catK ?: "T1002") }; pause(400); shot("pick_T1002"); tapAt(screen(Vec3(0.0, -6.0, z))); pause(1500) }
            waitFor("the T1002") { mode().comps!!.conns().count { it.type == "T1002" } == 1 }
            act.runOnUiThread { mode().catDone() }; pause(800)
            compose.onAllNodes(hasText("Cancel") and hasClickAction()).fetchSemanticsNodes().takeIf { it.isNotEmpty() }?.let { compose.onAllNodes(hasText("Cancel") and hasClickAction())[0].performClick() }
            assertTrue("1002 t1002 ${q("T1002", "t1002")}", q("T1002", "t1002")?.toDoubleOrNull() == 1.0)
            assertTrue("plate ${count("END PLATE")}", count("END PLATE") == 1)
            views(c, "v1", 1000.0)
            save("t1002_v1.ss")
            // the parity option: thickness 20
            reopen144("Parts", "END PLATE"); tab("Parts"); field("ept", "20"); pause(600); shot("dialog1002_parity")
            modifyAndClose("thickness 20") { q("T1002", "ept")?.toDoubleOrNull() == 20.0 }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
