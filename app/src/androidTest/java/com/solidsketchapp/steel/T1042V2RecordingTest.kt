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
 * T1042 video 2 (tests/steel/videos/T1042/VIDEO_2.txt: mF6ESX_rJ-A, BIM360.CONSTRUCCIONES, mm): a W8X18 column (built-up BI206.8-5.84-133.4-8.38). Base plate (1042):
 * plate 25; anchor rods ANCLAJE_M12 (4 at the corners), nut and washer; Bolts tolerance 4; Bolt grid 2 along the depth at 250 (edge 35) x
 * 2 across at 160 (edge 30) (read in the 1080p frame at 9:58). Pick the column; orbit, orthographic stills, saved (t1042v2/t1042_v2.ss); then the
 * parity option: plate 30, Modify, orbit again. /sdcard/t1042v2_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T1042V2RecordingTest : T142RecordingBase() {
    @Test fun t1042v2Recording() {
        dir = "t1042v2"; start()
        val c = Vec3(0.0, 0.0, 100.0); look(c, Vec3(0.9, -1.2, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t1042v2_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI206.8-5.84-133.4-8.38","p1":[0,0,0],"p2":[0,0,4000],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("1042")
            tab("Picture"); field("t", "25"); shot("dialog1042_picture")
            tab("Bolts"); pick("bolt", "M12"); field("tol", "4")
            tab("Bolt grid"); field("bnx", "2"); field("bpx", "250"); field("bex", "35"); field("bny", "2"); field("bpy", "160"); field("bey", "30"); shot("dialog1042_grid")
            tab("Anchor rods"); pick("awith", "Anchor rods (parts: rod, nut, washer, as Tekla)"); pick("gorder", "Tekla: grout under the plate, cast plate under the grout"); shot("dialog1042_anchor_rods")
            pickColumn("T1042")
            assertTrue("awith ${q("T1042", "awith")}", q("T1042", "awith") == "rods")
            assertTrue("rods ${count("ANCHOR ROD")}", count("ANCHOR ROD") == 4)
            views(c, "v2", 1300.0)
            save("t1042_v2.ss")
            reopen144("Parts", "BASE PLATE"); tab("Picture"); field("t", "30"); pause(600); shot("dialog1042_parity")
            modifyAndClose("plate 30") { q("T1042", "t")?.toDoubleOrNull() == 30.0 }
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
