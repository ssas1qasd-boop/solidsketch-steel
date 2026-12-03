package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T103 video 1 (tests/steel/videos/T103/VIDEO_1.txt: HOsDhP9gHtg, mm; one video, no help page): an H-250X250X9X14 column web and beam
 * (built-up BI250-9-250-14); Shear plate (103): Picture gap 10, clearances 20 / 20 to the beam flanges; Plates t 12, near side; Bolts M20,
 * tolerance 2, Middle 0, 3 rows at 60, first bolt 170.5 from the column centre line, 2 columns at 60, edge 40; the beam's flanges are cut
 * back 20 past the column flange tips (720p frames 5:38 / 14:07: the beam frames into the column web). Pick parts, orbit,
 * orthographic stills, saved (t103v1/t103_v1.ss); then the parity option: clearances 10 / 10 (the plate grows to the flanges), Modify,
 * orbit again. /sdcard/t103v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T103V1RecordingTest : T142RecordingBase() {
    @Test fun t103v1Recording() {
        dir = "t103v1"; start()
        val c = Vec3(220.0, 0.0, 6870.0); look(c, Vec3(1.2, 0.9, 0.7), 1500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t103v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"BI250-9-250-14","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"BI250-9-250-14","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Shear plate (103)")
            tab("Picture"); field("gap", "10"); field("ct", "20"); field("cb", "20"); shot("dialog103_picture")
            tab("Plates"); field("t", "12"); pick("side", "Near side"); shot("dialog103_plates")
            tab("Bolts"); pick("bolt", "M20"); field("tol", "2"); pick("refV", "Middle"); field("posV", "0"); field("rows", "3"); field("pitch", "60")
            field("bxc", "170.5"); field("cols", "2"); field("pitchH", "60"); field("eh", "40"); shot("dialog103_bolts")
            // from -y: the column web's edge between its flanges, then the beam's web
            val cam = { look(Vec3(1200.0, 0.0, 6800.0), Vec3(-0.12, -1.0, 0.22), 8000.0) }
            val pairs = listOf(7400.0 to 2200.0, 6200.0 to 2600.0, 7300.0 to 1900.0, 6000.0 to 3000.0).map { (cz, by) -> Vec3(0.0, -5.0, cz) to Vec3(by, -5.0, 6875.0) }
            pickParts("T103", cam, pairs)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            views103(c, "v1", 1000.0)
            save("t103_v1.ss")
            reopen144("Picture", "SHEAR TAB"); tab("Picture"); field("ct", "10"); field("cb", "10"); pause(600); shot("dialog103_parity")
            modifyAndClose("clearances 10 / 10") { q("T103", "ct")?.toDoubleOrNull() == 10.0 && q("T103", "cb")?.toDoubleOrNull() == 10.0 }
            views103(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }

    /** The beam runs along x into the column web and the plate is on +y: the 3D views look from +x / +y. */
    private fun views103(t: Vec3, tag: String, d: Double) {
        val vs = listOf("3d" to Vec3(1.2, 0.9, 0.7), "front" to Vec3(0.02, 1.0, 0.05), "end" to Vec3(1.0, -0.02, 0.05), "top" to Vec3(0.05, 0.08, 1.0), "3d_under" to Vec3(0.8, 1.0, -0.6), "3d" to Vec3(1.2, 0.9, 0.7))
        look(t, vs[0].second, d); pause(600); shot("${tag}_3d")
        for (i in 1 until vs.size) { val a = vs[i - 1].second; val b = vs[i].second
            for (f in 1..60) { val s = f / 60.0; val k = s * s * (3 - 2 * s); look(t, Vec3(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k), d); Thread.sleep(33) }
            pause(600); if (i < vs.size - 1) shot("${tag}_${vs[i].first}") }
        landscape(true)
        orthoShot(t, Vec3(0.0, 1.0, 0.0), d * 0.8, "ortho_front_$tag")    // onto the plate face (+y): the plate between the beam flanges, the 3 x 2 bolts, the flange cut-backs
        orthoShot(t, Vec3(1.0, 0.0, 0.0), d * 0.6, "ortho_end_$tag")      // along the beam from its far end: the plate against the column web between its flanges
        orthoShot(t, Vec3(0.0, 0.0, 1.0), d * 0.8, "ortho_top_$tag")
        landscape(false)
        look(t, Vec3(1.2, 0.9, 0.7), d); pause(600)
    }
}
