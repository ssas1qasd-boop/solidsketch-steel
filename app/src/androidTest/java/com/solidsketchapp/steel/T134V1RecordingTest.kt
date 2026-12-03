package com.solidsketchapp.steel

import androidx.test.ext.junit.runners.AndroidJUnit4
import com.solidsketchapp.core.api.Vec3
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith

/**
 * T134 video 1 (tests/steel/videos/T134/VIDEO_1.txt: Jp5LKPvpeoM, Gani sk, "How to Create Bolted Moment Connection in Tekla Structures",
 * imperial), rebuilt through the real dialog: an IPE400 beam into an HEB300 column flange (the column turned); Bolted moment connection
 * (134): Picture cut 1/2"; Flange Pl upper / lower 1/2", the upper deck fill 7/16 x 6 1/2; Stiffeners Top / Bottom NS / FS 1/4"; Shear Blt
 * 3 rows at 3", 2" edges, 1 1/2" horizontal; Flange Blt 2 across at 4", 1 1/2" edges, 3 along at 3" from 2". Pick the column, then the
 * beam; orbit, orthographic stills, saved (t134v1/t134_v1.ss); then the parity option: Stiffener creation "No stiffeners are created",
 * Modify, orbit again. /sdcard/t134v1_rec.mp4.
 */
@RunWith(AndroidJUnit4::class)
class T134V1RecordingTest : T142RecordingBase() {
    @Test fun t134v1Recording() {
        dir = "t134v1"; start()
        val c = Vec3(300.0, 0.0, 5000.0); look(c, Vec3(0.9, -1.2, 0.6), 1800.0); pause(800)
        val rec = ua.executeShellCommand("screenrecord --bit-rate 6000000 --time-limit 170 /sdcard/t134v1_rec.mp4")
        try {
            pause(1200)
            member("COLUMN", """{"prof":"HEB300","p1":[0,0,0],"p2":[0,0,6000],"rot":"Top"}"""); pause(800)
            member("BEAM", """{"prof":"IPE400","p1":[0,0,5000],"p2":[6000,0,5000],"rot":"Top","plane":"Middle","depth":"Middle"}"""); pause(1000)
            shot("members")
            openCatalog("Bolted moment connection (134)")
            tab("Picture"); field("gap", "12.7"); shot("dialog134_picture")
            tab("Flange Pl"); field("tfp", "12.7"); field("tfpl", "12.7"); field("dft", "11.1"); field("dfw", "165.1"); shot("dialog134_flange")
            tab("Stiffeners"); field("stt1", "6.4"); field("stt2", "6.4"); field("stt3", "6.4"); field("stt4", "6.4"); shot("dialog134_stiffeners")
            tab("Shear Blt"); field("rows", "3"); field("pitch", "76.2"); field("e", "50.8"); field("eh", "38.1"); shot("dialog134_shear")
            tab("Flange Blt"); field("fx", "50.8"); field("fnr", "3"); field("fsp", "76.2"); field("fe", "38.1"); field("fng", "2"); field("fg", "101.6"); shot("dialog134_flangebolts")
            val cam = { look(Vec3(1200.0, 0.0, 5000.0), Vec3(-0.12, -1.0, 0.22), 7000.0) }
            val pairs = listOf(5600.0 to 2200.0, 4400.0 to 2600.0, 5700.0 to 1900.0, 4200.0 to 3000.0).map { (cz, bx) -> Vec3(0.0, -120.0, cz) to Vec3(bx, -5.0, 4900.0) }
            pickParts("T134", cam, pairs)
            assertTrue("134 t134 ${q("T134", "t134")}", q("T134", "t134")?.toDoubleOrNull() == 1.0)
            assertTrue("tab ${count("SHEAR TAB")}", count("SHEAR TAB") == 1)
            assertTrue("flange plates ${count("FLANGE PLATE")}", count("FLANGE PLATE") == 2)
            assertTrue("deck fill ${count("SHIM PLATE")}", count("SHIM PLATE") == 1)
            assertTrue("stiffeners ${count("STIFFENER")}", count("STIFFENER") == 4)
            views(c, "v1", 1800.0)
            save("t134_v1.ss")
            // the parity option: Stiffener creation "No stiffeners are created"
            reopen144("Stiffeners", "FLANGE PLATE"); tab("Stiffeners"); pick("scr", "No stiffeners are created"); pause(600); shot("dialog134_parity")
            modifyAndClose("no stiffeners") { q("T134", "scr") == "none" && count("STIFFENER") == 0 }
            views(c, "parity", 1800.0)
            pause(800)
        } finally { stopRec(rec) }
    }
}
