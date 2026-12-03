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
 * T1047 video 1 (tests/steel/videos/T1047/VIDEO_1.txt: hFtiwdb3eVs, Detailio, inch): a W10X39 column (built-up BI252-8-202.8-13.5).
 * U.S. Base plate (1047): plate 1" (25.4) x 16" x 16"; Bolts tolerance 9/16", grid 2 x 2 at 12" with 2" edges; anchor rods ROD3/4 (M20
 * here) 1'-9 1/4" long, 2" above the plate, hook b 3", nut and washer on the plate, levelling nut and washer under it, grout 1 1/2" with
 * slopes. Pick the column; orbit, orthographic stills, saved (t1047v1/t1047_v1.ss); then the parity option: the video's earlier rods
 * (8:43: 1'-6" long, 2 1/2" above the plate, hook b 4"), Modify, orbit again. /sdcard/t1047v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1047V1RecordingTest : T142RecordingBase() {
    @Test fun t1047v1Recording() {
        dir = "t1047v1"; start()
        val c = Vec3(0.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1047v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI252-8-202.8-13.5","p1":[0,0,0],"p2":[0,0,4000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("1047")
            tab("Picture"); field("t", "25.4"); shot("dialog1047_picture")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "14.2875")
            tab("Bolt grid"); field("bnx", "2"); field("bpx", "304.8"); field("bex", "50.8"); field("bny", "2"); field("bpy", "304.8"); field("bey", "50.8"); shot("dialog1047_grid")
            tab("Anchor rods"); field("aL", "539.75"); field("aup", "50.8"); field("ahw", "76.2"); pick("alev", "Created (under the base plate)"); shot("dialog1047_anchor_rods")
            pickColumn("T1047")
            assertTrue("awith ${q("T1047", "awith")}", q("T1047", "awith") == "rods")
            assertTrue("rods ${count("ANCHOR ROD")}", count("ANCHOR ROD") == 4)
            assertTrue("nuts ${count("NUT")}", count("NUT") == 8)
            views(c, "v1", 1300.0)
            save("t1047_v1.ss")
            reopen144("Parts", "BASE PLATE"); tab("Anchor rods"); field("aL", "457.2"); field("aup", "63.5"); field("ahw", "101.6"); pause(600); shot("dialog1047_parity")
            modifyAndClose("rods 1'-6\" (457.2), 2 1/2\" above, hook 4\"") { q("T1047", "aL")?.toDoubleOrNull() == 457.2 }
            views(c, "parity", 1300.0)
            pause(800)
        } finally { stopRec(rec) }
    }

    /** One pick (the column), as T1002V1RecordingTest. */
    private fun pickColumn(type: String) {
        press("Pick parts"); pause(800); look(Vec3(0.0, 0.0, 900.0), Vec3(0.6, -1.0, 0.3), 3500.0); pause(1200)
        for (z in listOf(600.0, 900.0, 400.0)) { if (mode().comps!!.conns().any { it.type == type }) break
            act.runOnUiThread { mode().catPick(mode().catK ?: type) }; pause(400); shot("pick_$type"); tapAt(screen(Vec3(0.0, -6.0, z))); pause(1500) }
        waitFor("the $type") { mode().comps!!.conns().count { it.type == type } == 1 }
        act.runOnUiThread { mode().catDone() }; pause(800)
        compose.onAllNodes(hasText("Cancel") and hasClickAction()).fetchSemanticsNodes().takeIf { it.isNotEmpty() }?.let { compose.onAllNodes(hasText("Cancel") and hasClickAction())[0].performClick() }
    }
}
