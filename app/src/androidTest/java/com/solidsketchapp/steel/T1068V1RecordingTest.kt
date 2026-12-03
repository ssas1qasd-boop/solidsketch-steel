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
 * T1068 video 1 (tests/steel/videos/T1068/VIDEO_1.txt: 5snS7pxrrEM, Tekla Learning House, mm): a built-up tapered column (PHI520-900-8-300-16
 * here, one flange straight). Tapered column base plate (1068): end plate 40 x 325; Bolts M36, tolerance 3, 3 along at 140 (edges 130) x 2
 * across at 150; straight anchor rods 1331 long, 200 above the plate, nut and washer; grout 40 with slopes; web stiffeners 8, 140 high, 140
 * apart. Pick the column; orbit, orthographic stills, saved (t1068v1/t1068_v1.ss); then the parity option: the video's stiffeners at 4:47
 * (180 high), Modify, orbit again. /sdcard/t1068v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1068V1RecordingTest : T142RecordingBase() {
    @Test fun t1068v1Recording() {
        dir = "t1068v1"; start()
        val c = Vec3(260.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1700.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1068v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"PHI520-900-8-300-16","p1":[0,0,0],"p2":[0,0,6000],"rot":"Top","plane":"Middle","depth":"Behind"}"""); pause(1000)
            shot("members")
            openCatalog("1068")
            tab("Picture"); field("t", "40"); field("wsd", "140"); shot("dialog1068_picture")
            tab("Parts"); field("pb", "325"); field("wst", "8"); field("wsh", "140"); shot("dialog1068_parts")
            tab("Bolts"); pick("bolt", "M36"); field("tol", "3")
            tab("Bolt grid"); field("bnx", "3"); field("bpx", "140"); field("bex", "130"); field("bny", "2"); field("bpy", "150"); shot("dialog1068_grid")
            tab("Parameters"); field("gt", "40")
            tab("Anchor rods"); field("aL", "1331"); field("aup", "200"); pick("ahdir", "Straight rod"); shot("dialog1068_anchor_rods")
            pickColumn("T1068")
            assertTrue("awith ${q("T1068", "awith")}", q("T1068", "awith") == "rods")
            assertTrue("rods ${count("ANCHOR ROD")}", count("ANCHOR ROD") == 6)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 4)
            views(c, "v1", 1500.0)
            save("t1068_v1.ss")
            reopen144("Parts", "BASE PLATE"); tab("Parts"); field("wsh", "180"); pause(600); shot("dialog1068_parity")
            modifyAndClose("web stiffeners 180 high (4:47)") { q("T1068", "wsh")?.toDoubleOrNull() == 180.0 }
            views(c, "parity", 1500.0)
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
