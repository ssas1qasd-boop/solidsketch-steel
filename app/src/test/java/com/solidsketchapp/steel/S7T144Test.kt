package com.solidsketchapp.steel

import com.solidsketchapp.core.api.BodyId
import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.core.io.MemoryDocument
import com.solidsketchapp.core.view.ManifoldBooleanEngine
import com.solidsketchapp.steel.conn.StRegen
import com.solidsketchapp.steel.data.SteelData
import com.solidsketchapp.steel.geom.StBuild
import com.solidsketchapp.steel.model.StParts
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.double
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertTrue
import org.junit.Assume.assumeTrue
import org.junit.Before
import org.junit.Test
import java.io.File
import kotlin.math.abs
import kotlin.math.max

/**
 * S7 acceptance: End plate 144 through the component framework equals the S1 golden cases (tests/steel/golden/cases/t144_*:
 * standard, odd profile with 3 rows and stiffeners, sloped rafter): every body's volume and box, the bolt group (points in
 * v69's order, n, L, d), the welds, and the plates' part fields. Manifold on the build machine: -PhostJni.
 */
class S7T144Test {
    private val root = generateSequence(File("").absoluteFile) { it.parentFile }.first { File(it, "settings.gradle.kts").exists() }
    private val data by lazy { SteelData.load { File(root, "steel/src/main/assets/steel/$it").readText() } }
    private val engine by lazy { ManifoldBooleanEngine() }
    @Before fun needsHostLib() = assumeTrue("host JNI not built (use -PhostJni)", System.getProperty("sscore.hostJni") == "1")

    private fun box(m: Mesh): List<Double> { val lo = DoubleArray(3) { Double.MAX_VALUE }; val hi = DoubleArray(3) { -Double.MAX_VALUE }
        for (i in 0 until m.vertexCount) for (k in 0..2) { val v = m.positions[i * 3 + k].toDouble(); lo[k] = minOf(lo[k], v); hi[k] = maxOf(hi[k], v) }; return lo.toList() + hi.toList() }

    @Test
    fun t144EqualsGolden() {
        val bad = mutableListOf<String>()
        for (case in listOf("t144_standard", "t144_odd_profile", "t144_sloped", "t144_c09_r12", "t144_c09_hea160_ipe300_5deg", "t144_c09_ipe200_ipe360_10deg_auto_convex", "t144_c09_concave_level", "t144_c02_r12", "teh_r12", "teh_hea300_ipe360_10deg", "teh_hea240_ipe300_15deg_tp25", "teh_ipe400_5deg_no144", "t144_c13_r12", "t144_c13_hea300_ipe360_stiff", "t144_c13_hem300_ipe450_sloped_gaps", "t144_c13_heb400_ipe500_perp_concave", "t186_r12_c2020", "t186_r13_c2021_eb4007", "t186_r12_egc2002", "t186_hea300_ipe300", "t186_heb240_ipe240_tekla_defaults", "t186_hea260_ipe270_skew15", "t20_r12_node_r3019", "t20_r12_single_strut", "t20_hea200_shs80_45deg", "t20_ipe300_v_node_shs120", "t20g_r12_node_r3019", "t20g_r12_single_r3019", "t20g_hea240_two_braces_middle", "t20g_ipe360_v_node_gwb55", "t20x_r12_hz6004", "t20x_r12_vl_gable", "t20x_shs80_x_60deg", "t20x_shs120_x_90deg_side2", "t1042_r12_c2020", "t1042_r12_egc2001", "t1004_r12_str9001", "t1042_hea300_defaults_y_2nuts", "t1042_ipe360_skew30_inward_6", "t18_r12_flight1", "t18_r12_flight2", "t18_upn200_defaults", "t18_skew40_upn240", "t106_r12_r3008", "t106_ipe400_10deg_defaults", "t106_hea300_5deg_no_stiff", "t106_r12_r3008_catalog", "t146h_r12_r3002_egc2001", "t146h_r12_r3008_downhill", "t146h_r12_eg3502", "t146h_ipe300_hea200_15deg", "t20g_r13_gable_vl_lead", "t20g_r13_gable_strut_lead", "t20g_hea200_skew2deg_perp", "t144_v1", "t144_v2", "t142_std_hea300_ipe360", "t142_odd_heb300_ipe270_ipe300", "t142_sloped_hea300_ipe360_10deg", "t142_beam_web_ipe500_ipe300", "t142_skew_hea300_ipe300_10deg", "t142_v1", "t142_v2", "t101_std_hea300_ipe360", "t101_odd_heb200_ipe270", "t101_sloped_hea300_ipe360_10deg", "t101_beam_web_ipe500_ipe300", "t101_skew_hea300_ipe300_10deg", "t101_gap5_hea300_ipe360", "t101_v1", "t29_std_hea300_ipe360", "t29_odd_heb200_ipe270_stiff", "t29_sloped_hea300_ipe360_10deg", "t29_beam_web_ipe500_ipe300", "t29_skew_hea300_ipe300_10deg", "t29_v1", "t29_v2", "t32_std_hea300_ipe360", "t32_odd_heb200_ipe270_hea200tee", "t32_sloped_hea300_ipe360_10deg", "t32_beam_web_ipe500_ipe300", "t32_skew_hea300_ipe300_10deg", "t32_v1", "t32_v2", "t34_std_hea300_ipe300", "t34_odd_heb300_ipe240_ipe270", "t34_sloped_hea300_ipe270_10deg", "t34_beam_web_ipe500_ipe300", "t34_skew_hea300_ipe270_10deg", "t34_v1", "t119_std_hea300_ipe360", "t119_odd_heb200_ipe270", "t119_sloped_hea300_ipe360_10deg", "t119_beam_web_ipe500_ipe300", "t119_skew_hea300_ipe300_10deg", "t119_v1", "t119_v2", "t50_std_hea300_ipe300_10deg", "t50_odd_heb240_ipe360_ipe330_5deg", "t50_flat_hea300_ipe300", "t50_unequal_hea300_ipe300_8_12deg", "t50_colturned_hea300_ipe300_10deg", "t50_v1", "t50_v2", "t14_std_hea300_ipe300", "t14_odd_heb240_ipe360_ipe330", "t14_ridge_hea300_ipe300_10deg", "t14_oneplate_hea300_ipe300", "t14_unequal_hea300_ipe300_5_12deg", "t14_v1", "t14_v2", "t2_std_hea300_ipe300", "t2_odd_heb240_ipe360", "t2_sloped_hea300_ipe300_10deg", "t2_noend_hea300_ipe300", "t2_rising_hea240_ipe270_5deg", "t2_v1", "t2_v2", "t27_std_hea300_ipe300", "t27_odd_heb240_ipe360", "t27_mainbeam_hea300_ipe300", "t27_size_hea240_ipe270", "t27_v1", "t1002_std_ipe300", "t1002_colbase_hea300", "t1002_shs200", "t1002_chs273", "t1002_size_heb240", "t1002_v1", "tcap_std_hea300", "tcap_beam_ipe300", "tcap_chs273", "tcap_size_heb240", "tcap_v1", "t146_v1", "t146_v2", "t35_std_hea300_ipe360", "t35_odd_ipe500_hea260", "t35_skew30_ipe500_ipe300", "t35_skew45_ipe500_ipe400_bx", "t35_v1", "t35_v2", "t32t_std_hea300_ipe360", "t32t_odd_heb200_ipe270_hea200tee", "t32t_sloped_hea300_ipe360_10deg", "t32t_beam_web_ipe500_ipe300", "t32t_skew_hea300_ipe300_10deg", "t32t_v1", "t32t_v2", "t141_std_hea300_ipe360", "t141_beam_web_ipe500_ipe300_l100x75", "t141_switched_hea300_ipe400", "t141_nearside_hea300_ipe330", "t141_sloped_hea300_ipe360_8deg", "t141_v1", "t141_v2", "t143_std_hea300_ipe360", "t143_beam_web_ipe500_ipe300_l100x75", "t143_two_profiles_ipe500_ipe360_ipe300", "t143_sloped_hea300_ipe360_6deg", "t143_v1", "t129_std_ipe500_ipe300", "t129_deep_ipe450_ipe400", "t129_stiff_ipe600_ipe330", "t129_top_hea400_ipe270", "t129_skew30_ipe500_ipe300", "t129_v1", "t129_v2", "t184_std_ipe500_ipe300", "t184_deep_ipe450_ipe400", "t184_stiff_ipe600_ipe330", "t184_skew30_ipe500_ipe300", "t184_v1", "t187_std_hea300_ipe360", "t187_stiff_heb300_ipe300", "t187_notch25_hea400_ipe400", "t187_v1", "t147_std_ipe500_ipe300", "t147_deep_ipe600_ipe400", "t147_chamfer30_hea400_ipe270", "t147_v1", "t186_v1", "t103_std_hea300_ipe300", "t103_odd_heb240_hea200", "t103_sloped_hea300_ipe270_10deg", "t103_skew_hea300_ipe300_10deg", "t103_v1", "t71_std_ipe400_hea200", "t71_odd_hea300_heb160", "t71_turned_ipe400_hea200", "t71_skew_ipe400_hea200_20deg", "t71_v1", "t71_v2", "t1014_std_hea300_web", "t1014_odd_heb160_chair", "t1014_turned_ipe400_chair_30deg", "t1014_v69layout_hea200_web", "t1014_tips_heb300_8anchors", "t1014_v2", "t1014_v1", "t1042_grid_hea300_2x3_rods", "t1042_grid_heb240_4x2_bolts", "t1042_grid_ipe360_skew30_3x3_del5", "t1042_v1", "t1042_v2", "t1047_std_hea200_defaults", "t1047_odd_heb240_3x2_nolev", "t1047_turned_ipe400_3x3_del5", "t1047_stiff_heb300_3678", "t1047_v1", "t1047_v2", "t1047_help_stiff1245", "t1047_help_stiff_chamfer_offset", "t1047_help_shear_key", "t1047_help_leveling_plate", "t1047_help_shims_holes", "t1047_help_shims_finger", "t1047_help_slotted_holes", "t1047_help_oversized_holes", "t1047_help_chamfers_grout_hole", "t1068_std_phi400_defaults", "t1068_odd_mid_unequal_3x2_stiff", "t1068_turned_phi500_25deg", "t1068_v1", "t1068_v2", "t30_std_hea300_ipe300", "t30_odd_heb240_hea200_m16", "t30_skew_ipe400_ipe270_60deg", "t30_help_gap_plate", "t30_help_gap_round", "t30_help_gap_over50", "t30_help_prim_stiff_d1", "t30_help_chamfer_convex", "t30_help_chamfer_concave", "t30_help_chamfer_none", "t30_help_bolt_refs", "t30_v1", "t37_std_hea300_ipe300", "t37_odd_heb240_ipe360_m16", "t37_skew_hea300_ipe300_30deg", "t37_help_washers", "t37_help_no_end_plate", "t37_help_plate_size", "t37_help_rounding", "t37_help_stiff_offset", "t37_help_chamfer_concave", "t37_help_chamfer_none", "t37_help_bolt_refs", "t37_v1", "t39_std_hea300_ipe400", "t39_odd_heb240_ipe360_m16", "t39_skew_hea300_ipe400_30deg", "t39_help_two_beams", "t39_help_two_beams_gap", "t39_help_washers", "t39_help_plate_edges", "t39_help_rounding", "t39_help_stiff_gap_offset", "t39_help_chamfer_convex", "t39_help_chamfer_concave", "t39_help_chamfer_none", "t39_help_bolt_refs", "t39_v1", "t60_std_ipe400_ipe360", "t60_odd_hea300_ipe300_m16", "t60_skew_ipe400_ipe360_30deg", "t60_help_gap", "t60_help_cut_length", "t60_help_no_bolts", "t60_help_eliminate", "t60_help_edge_tolerance", "t60_help_offset", "t60_v1", "t40_std_hea300_ipe360", "t40_odd_heb300_ipe450_middle", "t40_sloped_hea300_ipe360_15deg", "t40_help_diagonal", "t40_help_no_cap", "t40_help_bolt_groups", "t40_help_plate_width", "t40_v1", "t40_v2", "t41_std_hea300_ipe360", "t41_odd_heb400_ipe450_haunch", "t41_sloped_ipe400_crank", "t41_help_stiffeners", "t41_help_haunch_prof", "t41_help_bolt_rows", "t41_v1", "t41_v2", "t102_std_hea300_ipe360", "t102_odd_heb300_ipe450_plates", "t102_sloped_hea300_ipe360_15deg", "t102_help_top_stiffener", "t102_help_haunch_profile", "t102_help_bolt_groups", "t102_v1", "t102_v2", "t106_std_ipe360_10pct", "t106_odd_hea300_plates", "t106_sloped_ipe400_15deg", "t106_help_haunch_square", "t106_help_stiffeners", "t106_help_rows_list", "t106_v1", "t106_v2", "t134_std_heb300_ipe400", "t134_odd_hea360_web_hea240", "t134_sloped_ipe360_10deg", "t134_help_no_stiffeners", "t134_help_shear_top", "t134_help_stiffener_sizes", "t134_v1", "t6_std_shs200", "t6_odd_chs219_column", "t6_sloped_rhs250x150_10deg", "t6_help_round_cut", "t6_help_end_plate_not_cut", "t6_help_end_plate_round_sizes", "t6_v1", "t14j_std_ipe400", "t14j_odd_heb300_column", "t14j_sloped_ipe360_10deg", "t14j_help_fitting_plates", "t14j_help_stiffeners_extended", "t14j_help_different_depths", "t14j_v1", "t33t_std_ipe300", "t33t_odd_heb300_column", "t33t_sloped_ipe360_10deg", "t33t_help_middle_both_sides", "t33t_help_left_picture", "t33t_help_different_depths", "t33t_v1", "t42_std_heb300_column", "t42_odd_ipe360_beam", "t42_sloped_ipe400_10deg", "t42_help_shims_different_depths", "t42_help_lifting_hole_right", "t42_help_picture_lengths_shim", "t42_v1", "t77_std_ipe400", "t77_odd_heb300_column", "t77_sloped_ipe360_10deg", "t77_help_offset_fit_welded_web", "t77_help_welded_flanges_lifting_hole", "t77_help_spacers_different_parts", "t77_v1", "t124_std_chs219", "t124_odd_chs273_column", "t124_sloped_chs168_10deg", "t124_help_square_no_hole_gap", "t124_help_bisect_kinked", "t124_help_secondary_direction_sizes", "t124_v1", "t125_std_hea400_column", "t125_odd_heb300_rotated", "t125_sloped_ipe400_5deg", "t125_help_ratholes_both_standard", "t125_help_ratholes_top_quarter", "t125_help_bottom_drilled_web_lifting", "t125_v1", "t126_std_d20", "t126_odd_d24_vertical", "t126_sloped_d16_diagonal", "t126_help_no_thread_cut_smaller", "t126_help_no_cut_lhrh_single", "t126_v1")) {
            val gold = Json.parseToJsonElement(File(root, "tests/steel/golden/cases/$case/dump.json").readText()).jsonObject
            val input = Json.parseToJsonElement(File(root, "tests/steel/golden/cases/$case/case.json").readText()).jsonObject
            val doc = MemoryDocument(); val build = StBuild(data.profiles, union = { engine.union(it) })
            val parts = StParts(data, doc, null, build)
            for (m in input.getValue("members").jsonArray) { val o = m.jsonObject
                parts.add(JsonObject(LinkedHashMap<String, kotlinx.serialization.json.JsonElement>().apply { put("kind", JsonPrimitive("member")); putAll(data.propertySet(o.getValue("set").jsonPrimitive.content)!!.raw); putAll(o.getValue("extra").jsonObject) }), "m") }
            val gc = gold.getValue("conns").jsonArray[0].jsonObject
            // every component of the case (C02h cases: End plate 144 + Eaves haunch 102), as the golden has them
            doc.setField("stConns", JsonArray(gold.getValue("conns").jsonArray.map { it.jsonObject }.map { g -> JsonObject(linkedMapOf("id" to g.getValue("id"), "type" to g.getValue("type"), "parts" to g.getValue("parts"), "q" to g.getValue("q"))) }).toString())
            StRegen(build, engine, data.profiles, data.tk).also { it.ui = com.solidsketchapp.steel.comp.TkUi.parse(File(root, "steel/src/main/assets/steel/tk_ui.json").readText()) }.regen(doc, (1..input.getValue("members").jsonArray.size).map { BodyId("$it") })   // every member (C18: end plates on the 3rd..8th)
            // Bodies (members, plates): volume and box.
            for (gp in gold.getValue("parts").jsonArray) { val g = gp.jsonObject; val id = BodyId(g.getValue("id").jsonPrimitive.content)
                val m = doc.bodyMesh(id); if (m == null) { bad += "$case: body ${id.value} missing"; continue }
                val gv = g.getValue("volume").jsonPrimitive.double; val v = engine.volume(m)
                val gb = g.getValue("bbox").jsonObject.let { b -> b.getValue("min").jsonArray.map { it.jsonPrimitive.double } + b.getValue("max").jsonArray.map { it.jsonPrimitive.double } }
                if (abs(v - gv) > max(1.0, gv * 1e-3)) bad += "$case: body ${id.value} volume $v vs $gv"
                if ((0..5).any { abs(box(m)[it] - gb[it]) > 0.1 }) bad += "$case: body ${id.value} box ${box(m)} vs $gb"
                if (g["kind"]?.jsonPrimitive?.content == "conn") { val st = Json.parseToJsonElement(doc.bodyJson(id)!!).jsonObject.getValue("st").jsonObject
                    for (f in listOf("name", "prof", "mat", "cls", "asm")) if (st[f]?.jsonPrimitive?.content != g[f]?.jsonPrimitive?.content) bad += "$case: plate ${id.value} $f ${st[f]} vs ${g[f]}" } }
            // Bolt group: points in v69's order, n, L, d.
            for (gb0 in gold.getValue("bolts").jsonArray) { val gb = gb0.jsonObject; val id = BodyId(gb.getValue("id").jsonPrimitive.content)
                val st = doc.bodyJson(id)?.let { Json.parseToJsonElement(it).jsonObject["st"]?.jsonObject }; if (st == null) { bad += "$case: bolts ${id.value} missing"; continue }
                for (f in listOf("n", "L", "d")) if (abs(st.getValue(f).jsonPrimitive.double - gb.getValue(f).jsonPrimitive.double) > 1e-9) bad += "$case: bolts $f ${st[f]} vs ${gb[f]}"
                val op = st.getValue("pts").jsonArray.map { p -> p.jsonArray.map { it.jsonPrimitive.double } }; val gpts = gb.getValue("pts").jsonArray.map { p -> p.jsonArray.map { it.jsonPrimitive.double } }
                if (op.size != gpts.size || op.indices.any { i -> (0..2).any { abs(op[i][it] - gpts[i][it]) > 0.1 } }) bad += "$case: bolt points $op vs $gpts" }
            // Welds.
            val ocs = Json.parseToJsonElement(doc.field("stConns")!!).jsonArray; val gcs = gold.getValue("conns").jsonArray
            for (i in 0 until gcs.size) {
                val ow = (ocs[i].jsonObject["welds"]?.jsonArray ?: JsonArray(emptyList())).map { it.jsonObject.let { w -> Triple(w.getValue("name").jsonPrimitive.content, w.getValue("a").jsonPrimitive.double, Math.round(w.getValue("len").jsonPrimitive.double * 10) / 10.0) } }
                val gw = (gcs[i].jsonObject["welds"]?.jsonArray ?: JsonArray(emptyList())).map { it.jsonObject.let { w -> Triple(w.getValue("name").jsonPrimitive.content, w.getValue("a").jsonPrimitive.double, Math.round(w.getValue("len").jsonPrimitive.double * 10) / 10.0) } }
                if (ow != gw) bad += "$case: welds ${gcs[i].jsonObject["type"]} $ow vs $gw" }
        }
        assertTrue(bad.joinToString("\n"), bad.isEmpty())
    }
}
