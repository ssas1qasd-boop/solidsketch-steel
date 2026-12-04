package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T7t video 1 (tests/steel/videos/T7t/VIDEO_1.txt: En0dtRVaPmE, Tritio Darma, "TUTORIAL TEKLA STRUCTURE - COMPONENT TENSIONER 7"), rebuilt
 * through the real dialog: a D20 rod into the flange of an HEA300 column; Tensioner (7): the gusset welded to the flange, the forked plate
 * Part 1 (70 wide) on the rod, 2 M16 at 50 along the rod. Pick the column, then the rod; orbit, orthographic stills, saved (t7tv1/t7t_v1.ss);
 * then the parity option: the forked plate Part 2 (a simple plate), Modify, orbit again.
 */
@RunWith(AndroidJUnit4::class)
class T7tV1RecordingTest : T142RecordingBase() {
    @Test fun t7tv1Recording() {
        dir = "t7tv1"; start()
        val c = Vec3(250.0, 0.0, 4300.0); look(c, Vec3(0.9, -1.2, 0.4), 1100.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t7tv1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,6000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(800)
            member("BRACING", """{"prof":"D20","p1":[150,0,4500],"p2":[3500,0,500],"plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Tensioner (7)")
            tab("Fork"); field("fw7t", "70"); shot("dialog7t_fork")
            tab("Bolts"); pick("bolt", "M16"); field("nb7t", "2"); field("pb7t", "50"); shot("dialog7t_bolts")
            val cam = { look(Vec3(600.0, 0.0, 3600.0), Vec3(0.0, -1.0, 0.15), 4000.0) }   // portrait shows about +-0.75 m across at 4 m: every tap within it, the rod 14 px wide
            val zr = { x: Double -> 4500.0 - 4000.0 * (x - 150.0) / 3350.0 }
            val pairs = listOf(800.0, 900.0, 1000.0).mapIndexed { i, xr -> Vec3(0.0, -150.0, 3000.0 + 300.0 * i) to Vec3(xr, 0.0, zr(xr)) }
            pickParts("T7t", cam, pairs)
            assertTrue("7t t7t ${q("T7t", "t7t")}", q("T7t", "t7t")?.toDoubleOrNull() == 1.0)
            assertTrue("bolt groups ${count("BOLTS")}", count("BOLTS") == 1)
            assertTrue("forked plate ${count("FORKED PLATE")}", count("FORKED PLATE") == 1)
            assertTrue("gusset ${count("GUSSET")}", count("GUSSET") == 1)
            views(c, "v1", 1100.0)
            save("t7t_v1.ss")
            // the parity option: the forked plate Part 2 (a simple plate)
            reopen144("Fork", "FORKED PLATE"); tab("Fork"); pick("fs7t", "Part 2 (simple plate)"); pause(600); shot("dialog7t_parity")
            modifyAndClose("Part 2") { q("T7t", "fs7t") == "part2" }
            views(c, "parity", 1100.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
