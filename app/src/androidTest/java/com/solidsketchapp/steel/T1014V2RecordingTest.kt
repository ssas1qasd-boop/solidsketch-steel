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
 * T1014 video 2 (tests/steel/videos/T1014/VIDEO_2.txt: GTEllBic1K8, Gani sk, inch): a W12X53 column (built-up BI306.3-8.76-253.9-14.6).
 * Stiffened base plate (1014): Parts plate 1/2" (12.7), web plates 1/4", flange plates 1/4"; Bolts 1014: 4 lengthwise at 7" (177.8),
 * 2 widthwise at 7", edges 2"; Stiffeners: web stiffeners + flange (chair) plates, web 6" high, 4" out, chamfer 2" x 2", chair 11" wide,
 * 6" high, chamfer 2". Pick the column; orbit, orthographic stills, saved (t1014v2/t1014_v2.ss); then the parity option: web stiffeners
 * only (the video's state at 8:21, before the flange plates), Modify, orbit again. /sdcard/t1014v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1014V2RecordingTest : T142RecordingBase() {
    @Test fun t1014v2Recording() {
        dir = "t1014v2"; start()
        val c = Vec3(0.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1014v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI306.3-8.76-253.9-14.6","p1":[0,0,0],"p2":[0,0,4000],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Stiffened base plate")
            tab("Parts"); field("t", "12.7"); field("wst", "6.35"); field("fst", "6.35"); shot("dialog1014_parts")
            tab("Bolts"); pick("bolt", "M24"); field("tol", "7.9375")
            tab("Bolts 1014"); field("bnx", "4"); field("bpx", "177.8"); field("bny", "2"); field("bpy", "177.8"); field("bex", "50.8"); field("bey", "50.8"); shot("dialog1014_bolts")
            tab("Stiffeners"); pick("s14", "Web stiffeners + flange (chair) plates"); field("wsh", "152.4"); field("wsw", "101.6"); field("wc1", "50.8"); field("wc2", "50.8")
            field("fsb", "279.4"); field("fsh", "152.4"); field("fsc", "50.8"); shot("dialog1014_stiffeners")
            pickColumn("T1014")
            assertTrue("s14 ${q("T1014", "s14")}", q("T1014", "s14") == "chair")
            assertTrue("plates ${count("WEB STIFFENER")} / ${count("CHAIR PLATE")}", count("WEB STIFFENER") == 2 && count("CHAIR PLATE") == 2)
            views(c, "v2", 1100.0)
            save("t1014_v2.ss")
            reopen144("Parts", "BASE PLATE"); tab("Stiffeners"); pick("s14", "Web stiffeners"); pause(600); shot("dialog1014_parity")
            modifyAndClose("web stiffeners only") { q("T1014", "s14") == "web" }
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
