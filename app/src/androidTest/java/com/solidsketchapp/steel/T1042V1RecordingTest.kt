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
 * T1042 video 1 (tests/steel/videos/T1042/VIDEO_1.txt: sOIIUmpj7Mo, Gani sk, inch): a W16X40 column (built-up BI406.4-7.75-177.8-12.83).
 * Base plate (1042): plate 1/2"; anchor rods (ROD1 -> 24) with nut and washer; Bolts tolerance 5/16"; Bolt grid lengthwise 3 at 5" (127),
 * edge 5", widthwise 2 at 5", edges 2". Pick the column; orbit, orthographic stills, saved (t1042v1/t1042_v1.ss); then the parity option:
 * the video's next layout, lengthwise 5 at 6" (152.4) with 2" edges (7:17-9:08), Modify, orbit again. /sdcard/t1042v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1042V1RecordingTest : T142RecordingBase() {
    @Test fun t1042v1Recording() {
        dir = "t1042v1"; start()
        val c = Vec3(0.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1042v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI406.4-7.75-177.8-12.83","p1":[0,0,0],"p2":[0,0,4000],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("1042")
            tab("Picture"); field("t", "12.7"); shot("dialog1042_picture")
            tab("Bolts"); pick("bolt", "M24"); field("tol", "7.9375")
            tab("Bolt grid"); field("bnx", "3"); field("bpx", "127"); field("bex", "127"); field("bny", "2"); field("bpy", "127"); field("bey", "50.8"); shot("dialog1042_grid")
            tab("Anchor rods"); pick("awith", "Anchor rods (parts: rod, nut, washer, as Tekla)"); pick("gorder", "Tekla: grout under the plate, cast plate under the grout"); shot("dialog1042_anchor_rods")
            pickColumn("T1042")
            assertTrue("awith ${q("T1042", "awith")}", q("T1042", "awith") == "rods")
            assertTrue("rods ${count("ANCHOR ROD")}", count("ANCHOR ROD") == 6)
            views(c, "v1", 1300.0)
            save("t1042_v1.ss")
            reopen144("Parts", "BASE PLATE"); tab("Bolt grid"); field("bnx", "5"); field("bpx", "152.4"); field("bex", "50.8"); pause(600); shot("dialog1042_parity")
            modifyAndClose("lengthwise 5 at 152.4") { q("T1042", "bnx")?.toDoubleOrNull() == 5.0 }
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
