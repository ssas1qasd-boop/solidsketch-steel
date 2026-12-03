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
 * T1047 video 2 (tests/steel/videos/T1047/VIDEO_2.txt: evPQnGWCmUc, Engr Maidul, mm): a W-shape column (IPE300 here, size not shown).
 * U.S. Base plate (1047): plate 20; stiffeners 3 6 7 8, 5 x 100 x 100; anchor rods D25 (M24 here) 500 long, 80 above the plate, hook b 150
 * across the column, nut 25, washer 3, no grout; Bolts 4 lengthwise at 120 (edge 70) x 2 widthwise at 220 (edge 65). Pick the column;
 * orbit, orthographic stills, saved (t1047v2/t1047_v2.ss); then the parity option: the video's first stiffener positions "3 6", Modify,
 * orbit again. /sdcard/t1047v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1047V2RecordingTest : T142RecordingBase() {
    @Test fun t1047v2Recording() {
        dir = "t1047v2"; start()
        val c = Vec3(0.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1400.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1047v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"IPE300","p1":[0,0,0],"p2":[0,0,4000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("1047")
            tab("Picture"); field("t", "20")
            tab("Parts"); field("st3", "5"); field("sb3", "100"); field("sh3", "100"); shot("dialog1047_parts")
            tab("Stiffeners"); field("spos", "3 6 7 8"); shot("dialog1047_stiffeners")
            tab("Parameters"); field("gt", "0")
            tab("Bolts"); pick("bolt", "M24")
            tab("Bolt grid"); field("bnx", "4"); field("bpx", "120"); field("bex", "70"); field("bny", "2"); field("bpy", "220"); field("bey", "65"); shot("dialog1047_grid")
            tab("Anchor rods"); field("aL", "500"); field("aup", "80"); field("ahw", "150"); field("nutL", "25"); field("washT", "3")
            pick("ahdir", "Outward along the plate Y"); shot("dialog1047_anchor_rods")
            pickColumn("T1047")
            assertTrue("rods ${count("ANCHOR ROD")}", count("ANCHOR ROD") == 8)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 4)
            views(c, "v2", 1200.0)
            save("t1047_v2.ss")
            reopen144("Parts", "BASE PLATE"); tab("Stiffeners"); field("spos", "3 6"); pause(600); shot("dialog1047_parity")
            modifyAndClose("stiffeners 3 6") { q("T1047", "spos")?.trim() == "3 6" }
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 2)
            views(c, "parity", 1200.0)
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
