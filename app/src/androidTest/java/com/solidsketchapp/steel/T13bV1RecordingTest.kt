package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T13b video 1 (tests/steel/videos/T13b/VIDEO_1.txt: IvpRSlrMMfU, Tritio Darma, "Tekla Structures 2021 - Component Tensioner Brace (13)"),
 * rebuilt through the real dialog: two HEA300 columns 6000 apart; Tensioner brace (13) with RD30 rods (D30), levels 200, Tensioner (7) at
 * every rod end with 2 bolts. Pick the two columns; orbit, orthographic stills, saved (t13bv1/t13b_v1.ss). Tensioner brace is a generator
 * (no component is kept to Modify), so the parity option (two crosses) is applied to the next bay, then orbit again.
 */
@RunWith(AndroidJUnit4::class)
class T13bV1RecordingTest : T142RecordingBase() {
    private fun t7() = mode().comps!!.conns().count { it.type == "T7t" }
    /** Pick the two columns (another pair if a tap missed) until the generator has added [n] more Tensioner (7) joints. */
    private fun pickCols(cam: () -> Unit, pairs: List<Pair<Vec3, Vec3>>, n: Int) {
        press("Pick parts"); pause(800); cam(); pause(1200)
        val n0 = t7()
        for ((a, b) in pairs) { if (t7() >= n0 + n) break
            act.runOnUiThread { mode().catPick(mode().catK ?: "T13b") }; pause(400); shot("pick_T13b"); tapAt(screen(a)); pause(700); tapAt(screen(b)); pause(2500) }
        waitFor("the bracing", 60_000) { t7() == n0 + n }
        act.runOnUiThread { mode().catDone() }; pause(800)
    }

    @Test fun t13bv1Recording() {
        dir = "t13bv1"; start()
        val c = Vec3(3000.0, 0.0, 3000.0); look(c, Vec3(0.6, -1.2, 0.35), 9000.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 175 /sdcard/t13bv1_rec.mp4")
        try {
            pause(1200)
            for (x in listOf(0, 6000, 12000)) { member("COLUMN", """{"prof":"HEA300","p1":[$x,0,0],"p2":[$x,0,6000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(600) }
            shot("members")
            openCatalog("Tensioner brace")
            tab("Parts"); field("prof", "D30"); shot("dialog13b_parts")
            tab("Joints"); field("nb13b", "2"); shot("dialog13b_joints")
            // portrait: the bay seen nearly along the frame line, so both columns sit in the middle third of the screen
            val cam = { look(Vec3(3000.0, 0.0, 3200.0), Vec3(1.0, -0.42, 0.12), 9000.0) }
            val pairs = listOf(2600.0, 3200.0, 3800.0).map { z -> Vec3(0.0, 0.0, z) to Vec3(6000.0, 0.0, z) }
            pickCols(cam, pairs, 4)
            assertTrue("t13b ${count("BRACING")}", count("BRACING") == 2)
            assertTrue("forked plates ${count("FORKED PLATE")}", count("FORKED PLATE") == 4)
            assertTrue("bolts ${boltSt()["n"]}", boltSt()["n"].toString().toDouble() == 2.0)
            views(c, "v1", 9000.0)
            save("t13b_v1.ss")
            // the parity option: two crosses (levels 2 / 3 at 2900 / 3100), applied to the next bay
            openCatalog("Tensioner brace"); tab("Picture"); pick("nc13b", "2"); field("l213b", "2900"); field("l313b", "3100"); pause(600); shot("dialog13b_parity")
            val cam2 = { look(Vec3(9000.0, 0.0, 3200.0), Vec3(1.0, -0.42, 0.12), 9000.0) }
            pickCols(cam2, listOf(2600.0, 3200.0, 3800.0).map { z -> Vec3(6000.0, 0.0, z + 150.0) to Vec3(12000.0, 0.0, z + 150.0) }, 8)
            assertTrue("two crosses ${count("BRACING")}", count("BRACING") == 6)
            views(Vec3(9000.0, 0.0, 3000.0), "parity", 9000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
