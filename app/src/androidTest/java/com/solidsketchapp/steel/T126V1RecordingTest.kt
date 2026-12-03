package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T126 video 1 (tests/steel/videos/T126/VIDEO_1.txt: 3CgJ6LdlP0w, HANNA TV1, "TEKLA TURNBUCKLE", mm), rebuilt through the real dialog: a D20
 * bracing rod split at its middle (the rod size is not legible); Turnbuckle connection (126) Picture: length 300, opening 120, outer
 * diameter 50, opening width 30, thread cut 100, 100 between the thread cuts. Pick the first rod, then the second; orbit, orthographic
 * stills, saved (t126v1/t126_v1.ss); then the parity option: Parameters "Threads are not cut", Modify, orbit again. /sdcard/t126v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T126V1RecordingTest : T142RecordingBase() {
    @Test fun t126v1Recording() {
        dir = "t126v1"; start()
        val c = Vec3(2600.0, 2600.0, 5000.0); look(c, Vec3(0.9, -0.9, 0.5), 700.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t126v1_rec.mp4")
        try {
            pause(1200)
            member("BRACING", """{"prof":"D20","p1":[0,0,5000],"p2":[2600,2600,5000]}"""); pause(800)
            member("BRACING", """{"prof":"D20","p1":[2600,2600,5000],"p2":[5200,5200,5000]}"""); pause(1000)
            shot("members")
            openCatalog("Turnbuckle connection (126)")
            tab("Picture"); field("tbl", "300"); field("tbo", "120"); field("tbd", "50"); field("tbw", "30"); field("tcl", "100"); field("tcd", "100"); shot("dialog126_picture")
            tab("Parameters"); shot("dialog126_parameters")
            val cam = { look(Vec3(2600.0, 2600.0, 5000.0), Vec3(0.7, -0.7, 0.05), 4000.0) }
            val off = 7.0
            val pairs = listOf(1500.0 to 3700.0, 1900.0 to 3300.0, 1200.0 to 4000.0, 2100.0 to 3100.0).map { (a, b) -> Vec3(a + off, a - off, 5000.0) to Vec3(b + off, b - off, 5000.0) }
            pickParts("T126", cam, pairs)
            assertTrue("126 t126 ${q("T126", "t126")}", q("T126", "t126")?.toDoubleOrNull() == 1.0)
            assertTrue("turnbuckles ${count("TURNBUCKLE")}", count("TURNBUCKLE") == 1)
            views(c, "v1", 700.0)
            save("t126_v1.ss")
            // the parity option: Parameters, threads not cut
            reopen144("Parameters", "TURNBUCKLE"); tab("Parameters"); pick("tcut", "Threads are not cut"); pause(600); shot("dialog126_parity")
            modifyAndClose("threads not cut") { q("T126", "tcut") == "no" && count("TURNBUCKLE") == 1 }
            views(c, "parity", 700.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
