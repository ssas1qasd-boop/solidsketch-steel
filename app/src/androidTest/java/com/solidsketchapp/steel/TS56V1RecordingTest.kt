package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * TS56 video 1 (tests/steel/videos/TS56/VIDEO_1.txt: aO1bhghbPRg, Lucián Lesňák, "Tekla structures - wind bracing easy"), rebuilt through the
 * real dialog: two HEA300 columns 6000 apart; Vertical bracing (S56): X of ROD50 (D50), offset 40 from the frame plane, Tube gusset (20) at
 * every end. Pick the two columns (the taps are the bay's opposite corners); orbit, orthographic stills, saved (ts56v1/ts56_v1.ss). A
 * generator keeps no component to Modify, so the parity option (a single diagonal) is applied to the next bay, then orbit again.
 */
@RunWith(AndroidJUnit4::class)
class TS56V1RecordingTest : T142RecordingBase() {
    private fun t20() = mode().comps!!.conns().count { it.type == "T20" }
    private fun pickCols(cam: () -> Unit, pairs: List<Pair<Vec3, Vec3>>, n: Int) {
        press("Pick parts"); pause(800); cam(); pause(1200)
        val n0 = t20()
        for ((a, b) in pairs) { if (t20() >= n0 + n) break
            act.runOnUiThread { mode().catPick(mode().catK ?: "TS56") }; pause(400); shot("pick_TS56"); tapAt(screen(a)); pause(700); tapAt(screen(b)); pause(2500) }
        waitFor("the bracing", 60_000) { t20() == n0 + n }
        act.runOnUiThread { mode().catDone() }; pause(800)
    }

    @Test fun ts56v1Recording() {
        dir = "ts56v1"; start()
        val c = Vec3(3000.0, 0.0, 3000.0); look(c, Vec3(0.6, -1.2, 0.35), 9000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/ts56v1_rec.mp4")
        try {
            pause(1200)
            for (x in listOf(0, 6000, 12000)) { member("COLUMN", """{"prof":"HEA300","p1":[$x,0,0],"p2":[$x,0,6000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(600) }
            shot("members")
            openCatalog("Vertical bracing")
            tab("Parts"); field("prof", "D50"); shot("dialog56_parts")
            tab("Parameters"); field("of56", "40"); shot("dialog56_parameters")
            val cam = { look(Vec3(3000.0, 0.0, 3000.0), Vec3(1.0, -0.42, 0.12), 9000.0) }
            val pairs = listOf(1200.0, 1500.0, 1800.0).map { z -> Vec3(0.0, 0.0, z) to Vec3(6000.0, 0.0, 6000.0 - z) }
            pickCols(cam, pairs, 4)
            assertTrue("ts56 ${count("BRACING")}", count("BRACING") == 2)
            assertTrue("gussets ${count("GUSSET")}", count("GUSSET") == 4)
            views(c, "v1", 9000.0)
            save("ts56_v1.ss")
            // the parity option: a single diagonal, applied to the next bay
            openCatalog("Vertical bracing"); tab("Parameters"); pick("ty56", "Single diagonal"); pause(600); shot("dialog56_parity")
            val cam2 = { look(Vec3(9000.0, 0.0, 3000.0), Vec3(1.0, -0.42, 0.12), 9000.0) }
            pickCols(cam2, listOf(1200.0, 1500.0, 1800.0).map { z -> Vec3(6000.0, 0.0, z) to Vec3(12000.0, 0.0, 6000.0 - z) }, 2)
            assertTrue("single ${count("BRACING")}", count("BRACING") == 3)
            views(Vec3(9000.0, 0.0, 3000.0), "parity", 9000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
