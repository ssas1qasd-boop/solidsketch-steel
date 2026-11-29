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
 * Tcap video 1 (tests/steel/videos/Tcap/VIDEO_1.txt: PCsGOmzmrhU, Structural Arena, Tekla 2025, mm), rebuilt through the real dialog: an
 * ISMB400-sized I column (built-up equivalent), Cap plate detail on its top: Parts t 8, edge distances 15 / 15 (the presenter's PDF:
 * 430 x 170, 15 typ.). Picked near the top, orbit, orthographic stills, saved (tcapv1/tcap_v1.ss); then the parity option: the defaults'
 * edge distances (10 / 0), Modify, orbit again. /sdcard/tcapv1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class TcapV1RecordingTest : T142RecordingBase() {
    @Test fun tcapv1Recording() {
        dir = "tcapv1"; start()
        val c = Vec3(0.0, 0.0, 5900.0); look(c, Vec3(0.9, -1.2, 0.7), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/tcapv1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI400-8.9-140-16","p1":[0,0,0],"p2":[0,0,6000]}"""); pause(1000)
            shot("members")
            openCatalog("Cap plate detail")
            tab("Picture"); field("ev", "15"); field("eh", "15"); shot("dialogcap_picture")
            tab("Parts"); field("cpt", "8"); shot("dialogcap_parts")
            press("Pick parts"); pause(800); look(Vec3(0.0, 0.0, 5200.0), Vec3(0.6, -1.0, 0.3), 3500.0); pause(1200)
            for (z in listOf(5400.0, 5100.0, 5600.0)) { if (mode().comps!!.conns().any { it.type == "Tcap" }) break
                act.runOnUiThread { mode().catPick(mode().catK ?: "Tcap") }; pause(400); shot("pick_Tcap"); tapAt(screen(Vec3(0.0, -6.0, z))); pause(1500) }
            waitFor("the Tcap") { mode().comps!!.conns().count { it.type == "Tcap" } == 1 }
            act.runOnUiThread { mode().catDone() }; pause(800)
            compose.onAllNodes(hasText("Cancel") and hasClickAction()).fetchSemanticsNodes().takeIf { it.isNotEmpty() }?.let { compose.onAllNodes(hasText("Cancel") and hasClickAction())[0].performClick() }
            assertTrue("cap tcap ${q("Tcap", "tcap")}", q("Tcap", "tcap")?.toDoubleOrNull() == 1.0)
            assertTrue("plate ${count("CAP PLATE")}", count("CAP PLATE") == 1)
            views(c, "v1", 1000.0)
            save("tcap_v1.ss")
            // the parity option: Tekla's default edge distances
            reopen144("Picture", "CAP PLATE"); tab("Picture"); field("ev", ""); field("eh", ""); pause(600); shot("dialogcap_parity")
            modifyAndClose("default edges") { q("Tcap", "ev").isNullOrEmpty() }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
