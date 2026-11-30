package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T141 video 1 (tests/steel/videos/T141/VIDEO_1.txt: OqDUxVPyBg0, The How's of Tekla Structures, mm): a beam into a column flange
 * (HEA300 turned / IPE400 stand in); Clip angle (141) Parts Profile NS / FS L100*75*8, orientation Switched on both sides; Bolts 4 rows at
 * 70, primary bolts edge distance 45. Pick parts (column, beam), orbit, orthographic stills, saved (t141v1/t141_v1.ss); then the parity
 * option: orientation Not switched, Modify, orbit again. /sdcard/t141v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T141V1RecordingTest : T142RecordingBase() {
    @Test fun t141v1Recording() {
        dir = "t141v1"; start()
        val c = Vec3(200.0, 0.0, 6850.0); look(c, Vec3(0.9, -1.2, 0.7), 1600.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t141v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEA300","p1":[0,0,0],"p2":[0,0,7500],"rot":"Top"}"""); pause(800)
            member("BEAM", """{"prof":"IPE400","p1":[0,0,7000],"p2":[6000,0,7000]}"""); pause(1000)
            shot("members")
            openCatalog("Clip angle (141)")
            tab("Parts"); field("pNS", "L100*75*8"); field("pFS", "L100*75*8"); pick("oNS", "Switched: the longer leg on the main part"); pick("oFS", "Switched: the longer leg on the main part"); shot("dialog141_parts")
            tab("Bolts"); field("rows", "4"); field("pitch", "70"); field("e2", "45"); shot("dialog141_bolts")
            val cam = { look(Vec3(1200.0, 0.0, 6900.0), Vec3(-0.12, -1.0, 0.22), 7000.0) }
            val pairs = listOf(7350.0 to 2200.0, 6300.0 to 2600.0, 7250.0 to 1900.0, 6100.0 to 3000.0).map { (cz, bx) -> Vec3(0.0, -4.0, cz) to Vec3(bx, -5.0, 6800.0) }
            pickParts("T141", cam, pairs)
            assertTrue("angles ${count("CLIP ANGLE")}", count("CLIP ANGLE") == 2)
            views(c, "v1", 1000.0)
            save("t141_v1.ss")
            reopen144("Parts", "CLIP ANGLE"); tab("Parts"); pick("oNS", "Not switched: the longer leg on the secondary part"); pick("oFS", "Not switched: the longer leg on the secondary part"); pause(600); shot("dialog141_parity")
            modifyAndClose("not switched") { q("T141", "oNS") == "" }
            views(c, "parity", 1000.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
