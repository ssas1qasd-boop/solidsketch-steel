package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T34 video 1 (tests/steel/videos/T34/VIDEO_1.txt: 837yJ6xiNrQ, Builder's Code MM, Tekla 2020; the only video, no help page: Tekla 2023+
 * reuses 34 for the shear plate), rebuilt through the real dialog: a column with a main beam into its web on each side (HEB200 / IPE270
 * stand in: the video never names its profiles); Two side end plate (34) Picture: uppermost bolt 50 below each beam top, end plate top 45
 * above it; Bolts M16 (the video's 5/8" A325N), 2 rows at 65, horizontal spacing 50. Pick parts (column, beam, beam), orbit, orthographic
 * stills, saved (t34v1/t34_v1.ss); then the parity option: the end plates' top edge 40 (the video's first value, 2:20), Modify, orbit again.
 * /sdcard/t34v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T34V1RecordingTest : T142RecordingBase() {
    @Test fun t34v1Recording() {
        dir = "t34v1"; start()
        val c = Vec3(0.0, 0.0, 6850.0); look(c, Vec3(0.9, -1.2, 0.7), 3500.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t34v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEB200","p1":[0,0,0],"p2":[0,0,7500]}"""); pause(800)
            member("BEAM", """{"prof":"IPE270","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(600)
            member("BEAM", """{"prof":"IPE270","p1":[0,0,7000],"p2":[-6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Two side end plate")
            tab("Picture"); field("posV", "50"); field("etop", "45"); field("etop2", "45"); shot("dialog34_picture")
            tab("Bolts"); pick("bolt", "M16"); field("rows", "2"); field("pitch", "65"); field("gauge", "50"); shot("dialog34_bolts")
            val cam = { look(Vec3(0.0, 0.0, 7000.0), Vec3(-0.05, -1.0, 0.2), 8000.0) }
            val triples = listOf(Triple(7700.0, 1800.0, -1800.0), Triple(8000.0, 2100.0, -2100.0), Triple(7400.0, 1500.0, -1500.0), Triple(8200.0, 1700.0, -1700.0))
                .map { (cz, b1, b2) -> Triple(Vec3(0.0, -110.0, cz), Vec3(b1, -12.0, 6865.0), Vec3(b2, -12.0, 6865.0)) }
            pickParts3("T34", cam, triples)
            assertTrue("34 t34 ${q("T34", "t34")}", q("T34", "t34") == "1")
            assertTrue("34 etop ${q("T34", "etop")}", q("T34", "etop")?.toDoubleOrNull() == 45.0)
            val b = boltSt(); assertTrue("bolts ${b["n"]}", (b["n"] as JsonPrimitive).content.toDouble() == 4.0)   // one group of 2 x 2 through both end plates
            assertTrue("end plates ${count("END PLATE")}", count("END PLATE") == 2)
            views(c, "v1", 1400.0)
            save("t34_v1.ss")
            // the parity option: the end plates' top edge 40 (the video's first value), Modify
            reopen144("Picture"); tab("Picture"); field("etop", "40"); field("etop2", "40"); pause(600); shot("dialog34_etop40")
            modifyAndClose("etop 40") { q("T34", "etop")?.toDoubleOrNull() == 40.0 && count("END PLATE") == 2 }
            views(c, "etop40", 1400.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
