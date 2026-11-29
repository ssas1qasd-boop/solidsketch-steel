package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild.Companion.str
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T32 · Welded tee (32) (web `web/v70/t32.js`, section `// == T32 ==`; docs/steel/PARITY.md "T32"): v69 had 32 as "Simple end plate";
 * Tekla's 32 is a welded tee (conn_32_help): a tee cut from an I-profile (Parts: the tee profile, blank = the secondary's own), its flange
 * welded to the main part's face, its stem bolted beside the secondary web (Parameters: left / right). Picture 1 / 2: the tee's edge distance
 * from the secondary's top / bottom (blank = the bolts + the edge distance 3); 3: the gap (default 10). Secondary bolts: vertical reference
 * Top / Middle / Below, rows, spacing, edge 3; horizontal distance from the face to the first column, columns, spacing, far edge (blank = 3).
 * A beam skewed in plan: the flange on the face, the stem along the beam's own horizontal direction (owner 2026-11-28).
 * Only for components saved after v70 (`t32: 1`); older ones keep v69's end plate ([Fam.ep]).
 */
object FamT32 {
    private const val BIG = 60000.0   // v69 v49Big

    /** T32, and T32t (the same Tekla component 32 in the Shear tabs catalog, web/v70/t32t.js) when saved after v70. */
    fun applies(x: FamCtx): Boolean = (x.conn?.type == "T32" || x.conn?.type == "T32t") && optOne(x) && x.b != null && x.b2 == null

    private fun optOne(x: FamCtx): Boolean { val e = x.q["t32"] as? JsonPrimitive ?: return false
        return (if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else e.content.toDoubleOrNull()) == 1.0 }

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] ?: return true; if (e !is JsonPrimitive) return e.toString() == "null"
        return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }

    /** web `num(v, d)`: blank / missing / not a number → d. */
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    fun gen(x: FamCtx): Boolean {
        val bm = x.b!!; val bmId = x.bId!!
        val j = Joints.joint(x.a, bm, x.profiles); val bp = j.b; val (u, o) = Fam.epFace(j); val skew = u !== j.uDir
        val xu = (j.x dot u).let { if (it == 0.0) 1.0 else it }
        var fy = bp.eh.add(u, -(bp.eh dot u)); if (fy.length() < 1e-6) fy = j.y.add(u, -(j.y dot u)); fy = fy.normalize()
        val fz = (u cross fy).normalize(); val ff = Joints.Frame3(o, u, fy)
        fun onFace(p: D3): D3 { val s = ((p - o) dot u) / xu; return p.add(j.x, -s) }
        val cs = ArrayList<Pair<Double, Double>>()
        for (sy in listOf(-1, 1)) for (sz in listOf(-1, 1)) { val p = onFace(o.add(bp.eh, sy * bp.h / 2).add(bp.es, sz * bp.b / 2)); cs += ((p - o) dot fy) to ((p - o) dot fz) }
        val yT = cs.maxOf { it.first }; val yB = cs.minOf { it.first }; val zC = (cs.maxOf { it.second } + cs.minOf { it.second }) / 2; val k = max(0.2, abs(j.y dot fy))
        // the tee: Parts profile (an I-profile; blank or not an I = the secondary's own profile)
        val p0 = if (blank(x, "tprof")) null else x.profiles.lookup(x.s("tprof"))
        val own = p0 != null && p0.kind == "I"
        val bt = if (own) p0!!.b ?: bp.b else bp.b; val tft = if (own) p0!!.tf ?: bp.tf else bp.tf; val tws = if (own) p0!!.tw ?: bp.tw else bp.tw
        val sg = if (x.s("tside") == "right") -1.0 else 1.0; val gap = num(x, "gap", 10.0); val e = num(x, "e", 35.0)
        // the secondary bolts
        val n = max(1, num(x, "rows", 2.0).toInt()); val ps = Fam.pitches(x, n); val sp = Fam.span(ps, n, x); val pv = num(x, "posV", Double.NaN)
        val top = when (x.s("refV")) {
            "Middle" -> (yT + yB) / 2 + sp / 2 - (if (pv.isFinite()) pv else 0.0)
            "Below" -> yB + (if (pv.isFinite()) pv else e) + sp
            else -> yT - (if (pv.isFinite()) pv else e) }
        val ys = ArrayList<Double>(); ys += top
        for (i in 1 until n) ys += ys[i - 1] - (ps.getOrNull(i - 1)?.takeIf { it != 0.0 } ?: ps.lastOrNull()?.takeIf { it != 0.0 } ?: 70.0)
        val nc = max(1, num(x, "cols", 1.0).toInt()); val g = num(x, "gauge", 60.0); val hx = num(x, "hx", 50.0); val he = num(x, "he", e)
        val xs = List(nc) { hx + it * g }
        // the tee's height: Picture 1 / 2 or the bolts + e; inside the secondary's clear depth; into a beam web: clear of the main part's flanges
        var y1 = if (blank(x, "ext")) ys.max() + e else yT - num(x, "ext", 0.0); var y0 = if (blank(x, "extb")) ys.min() - e else yB + num(x, "extb", 0.0)
        val rS = bp.tf + bp.r; y1 = min(y1, yT - rS / k); y0 = max(y0, yB + rS / k)
        if (j.cope) { val cg = max(10.0, j.m.r + 1); y1 = min(y1, (j.yTop - cg) / k); y0 = max(y0, (j.yBot + cg) / k) }
        // the stem against the secondary web: the face frame, or the beam's horizontal direction when skewed in plan; it starts half-way into the flange
        var sf = ff; var zc0 = zC
        if (skew) { val xh = j.x.add(fy, -(j.x dot fy)).normalize(); sf = Joints.Frame3(o, xh, fy); zc0 = 0.0 }
        val zw0 = zc0 + sg * bp.tw / 2; val zw1 = zw0 + sg * tws; val zm = (zw0 + zw1) / 2; val sxu = (sf.x dot u).let { if (it == 0.0) 1.0 else it }
        val xs0 = listOf(zw0, zw1).maxOf { z -> (tft / 2 - z * (sf.z dot u)) / sxu }; val xEnd = xs.last() + he
        val zs = (sf.p(xs0, 0.0, zm) - o) dot fz
        val flange = ff.box(0.0, tft, y0, y1, zs - bt / 2, zs + bt / 2); val stem = sf.box(xs0, xEnd, y0, y1, min(zw0, zw1), max(zw0, zw1))
        // bolts: heads on the stem's outer face, through the stem and the secondary web (Tekla grip = the stack)
        val tkL = x.s("blrule") == "tekla"; val grip = tws + bp.tw + (if (tkL) 0.0 else 2.0); val bax = sf.z * (-sg)
        val bl = ArrayList<D3>(); for (y in ys) for (xx in xs) bl += sf.p(xx, y, zw1 + sg * (if (tkL) 0.0 else 0.1))
        val bb = x.group(bl, bax, x.n("bolt"), grip); for (hc in bb.holes) x.cut(bmId, hc)
        // the secondary ends at the gap (or behind the tee flange when thicker), parallel to the face; coped into a beam web
        x.cut(bmId, ff.box(-BIG, max(gap, tft), -BIG, BIG, -BIG, BIG))
        if (j.cope) { val hb = bp.h / 2
            if (hb > j.yTop - 10) x.cut(bmId, j.box(-BIG, j.xFace + j.copeL, j.yTop - 10, BIG / 10, -BIG / 10, BIG / 10))
            if (-hb < j.yBot + 10) x.cut(bmId, j.box(-BIG, j.xFace + j.copeL, -BIG / 10, j.yBot + 10, -BIG / 10, BIG / 10)) }
        val prof = "T" + (if (own) x.s("tprof") else bm.str("prof") ?: "")
        x.parts += ConnPart("TEE", listOf(flange, stem), prof = prof, minus = bb.holes)
        x.bolts(bb, bl.size, if (tkL) Fam.tkBoltLen(x.n("bolt"), grip) else grip + 2 * x.n("bolt"))
        x.weld("Tee to main part", x.n("a"), 2 * ((y1 - y0) + bt),
            listOf(doubleArrayOf(0.0, y0, zs - bt / 2), doubleArrayOf(0.0, y1, zs - bt / 2), doubleArrayOf(0.0, y1, zs + bt / 2), doubleArrayOf(0.0, y0, zs + bt / 2)).map { ff.p(it[0], it[1], it[2]) })
        return true
    }
}
