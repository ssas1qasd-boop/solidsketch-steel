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
 * T1068 video 2 (tests/steel/videos/T1068/VIDEO_2.txt: 4FP8oDzLAKw, DW, PEB, mm): a PEB tapered column (PHI320-600-6-165-10 here). Tapered
 * column base plate (1068): end plate 16 x 185; Bolts M20, tolerance 6, 2 along at 100 (edges 120) x 2 across at 100 (edges 42.5); straight
 * anchor rods; grout 50 with slopes; no stiffeners. Pick the column; orbit, orthographic stills, saved (t1068v2/t1068_v2.ss); then the parity
 * option: the dialog's web stiffeners (180 apart, b 100, 3:28 / 4:41) given a thickness of 8, Modify, orbit again. /sdcard/t1068v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1068V2RecordingTest : T142RecordingBase() {
    @Test fun t1068v2Recording() {
        dir = "t1068v2"; start()
        val c = Vec3(160.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1300.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1068v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"PHI320-600-6-165-10","p1":[0,0,0],"p2":[0,0,6000],"rot":"Top","plane":"Middle","depth":"Behind"}"""); pause(1000)
            shot("members")
            openCatalog("1068")
            tab("Picture"); field("t", "16"); shot("dialog1068_picture")
            tab("Parts"); field("pb", "185"); shot("dialog1068_parts")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "6")
            tab("Bolt grid"); field("bnx", "2"); field("bpx", "100"); field("bex", "120"); field("bny", "2"); field("bpy", "100"); field("bey", "42.5"); shot("dialog1068_grid")
            tab("Anchor rods"); pick("ahdir", "Straight rod"); shot("dialog1068_anchor_rods")
            pickColumn("T1068")
            assertTrue("awith ${q("T1068", "awith")}", q("T1068", "awith") == "rods")
            assertTrue("rods ${count("ANCHOR ROD")}", count("ANCHOR ROD") == 4)
            views(c, "v2", 1100.0)
            save("t1068_v2.ss")
            reopen144("Parts", "BASE PLATE"); tab("Picture"); field("wsd", "180"); tab("Parts"); field("wst", "8"); field("wsb", "100"); pause(600); shot("dialog1068_parity")
            modifyAndClose("web stiffeners 8 thick, 180 apart, b 100") { q("T1068", "wst")?.toDoubleOrNull() == 8.0 }
            views(c, "parity", 1100.0)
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
