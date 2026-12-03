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
 * T1014 video 1 (tests/steel/videos/T1014/VIDEO_1.txt: qaf63qsjFuU, mm): an HEB450 column. Stiffened base plate (1014): Parts plate 20,
 * web plates 10, flange plates 4 pcs 10; Bolts M24, tolerance 4; Bolts 1014: 3 lengthwise at 300, 3 widthwise at 225, bolt 5 deleted;
 * Stiffeners: flange plates 4 pcs (at the flange tips) and web plates closing the H, both 300 high. Pick the column; orbit, orthographic
 * stills, saved (t1014v1/t1014_v1.ss); then the parity option: both 200 high, Modify, orbit again. /sdcard/t1014v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1014V1RecordingTest : T142RecordingBase() {
    @Test fun t1014v1Recording() {
        dir = "t1014v1"; start()
        val c = Vec3(0.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1014v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEB450","p1":[0,0,0],"p2":[0,0,4000],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Stiffened base plate")
            tab("Parts"); field("t", "20"); field("wst", "10"); field("fst", "10"); shot("dialog1014_parts")
            tab("Bolts"); pick("bolt", "M24"); field("tol", "4"); field("bdel", "5")
            tab("Bolts 1014"); field("bnx", "3"); field("bpx", "300"); field("bny", "3"); field("bpy", "225"); shot("dialog1014_bolts")
            tab("Stiffeners"); pick("s14", "Web stiffeners + flange plates 4 pcs (at the flange tips)"); field("wsh", "300"); field("fsh", "300"); shot("dialog1014_stiffeners")
            pickColumn("T1014")
            assertTrue("s14 ${q("T1014", "s14")}", q("T1014", "s14") == "tips")
            assertTrue("plates ${count("WEB STIFFENER")} / ${count("FLANGE PLATE")}", count("WEB STIFFENER") == 2 && count("FLANGE PLATE") == 4)
            views(c, "v1", 1400.0)
            save("t1014_v1.ss")
            reopen144("Parts", "BASE PLATE"); tab("Stiffeners"); field("wsh", "200"); field("fsh", "200"); pause(600); shot("dialog1014_parity")
            modifyAndClose("heights 200") { q("T1014", "fsh")?.toDoubleOrNull() == 200.0 }
            views(c, "parity", 1400.0)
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
