package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.JsNumber
import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Prism
import com.solidsketchapp.steel.geom.Region
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T152 (web/v70/t152.js): Tekla's 2L Splice (152) for components saved after v70 (`t152: 1`): at each beam end an angle pair, one
 * either side of the web (or near / far side only), the web legs bolted through the web (primary bolts on the main part, secondary bolts on
 * the secondary part), the outstanding legs facing each other across the gap (Picture 1) and bolted through both on the secondary rows; the
 * angles end the edge distance (Picture 2, blank flange + root radius + 5) from the beam edges; top / bottom flange plates welded over the
 * flanges when a thickness is entered; the beams cut back square to the backs of the outstanding legs.
 */
object FamT152 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T152" && raw(x, "t152") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun pos(e: JsonElement?): Boolean { if (blank(e)) return false; return StBuild.jsNum(e) > 0 }
    private fun ccw(pts: List<DoubleArray>): List<DoubleArray> { var s = 0.0; for (i in pts.indices) { val p = pts[i]; val r = pts[(i + 1) % pts.size]; s += p[0] * r[1] - r[0] * p[1] }; return if (s < 0) pts.reversed() else pts }
    private data class Ang(val a: Double, val b: Double, val t: Double)
    private fun angle(s: String): Ang? {
        val m = Regex("^L\\s*([\\d.]+)\\s*[*xX]\\s*([\\d.]+)\\s*[*xX]\\s*([\\d.]+)$", RegexOption.IGNORE_CASE).find(s.trim()) ?: return null
        return Ang(m.groupValues[1].toDouble(), m.groupValues[2].toDouble(), m.groupValues[3].toDouble())
    }
    private fun orTen(v: Double) = if (v == 0.0 || v.isNaN()) 10.0 else v
    private fun orEight(v: Double) = if (v == 0.0 || v.isNaN()) 8.0 else v

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd0 = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd0) { bd0 = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val yA = (ba - o) dot yd; val yB = (bb0 - o) dot yd
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val pbolt = num(q["pb52"], bolt)
        val ptol = num(q["pt52"], if (pbolt == bolt) tol else if (pbolt <= 24) 2.0 else 3.0); val a = num(q["a"], 6.0)
        val g = num(q["gl52"], 50.0); val prP = angle(txt(q["ppL52"])) ?: Ang(100.0, 100.0, 10.0); val prS = angle(txt(q["psL52"])) ?: prP
        val al = txt(q["al52"]); val sides = if (al == "near") listOf(1.0) else if (al == "far") listOf(-1.0) else listOf(1.0, -1.0)
        x.cut(x.aId, f.box(-g / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); x.cut(bId, f.box(-BIG, g / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        val sN = max(1, jsInt(num(q["sn52"], 3.0))); val sSp = FamT37.list(txt(q["ssp52"]), sN, 70.0); val sE = num(q["se52"], 40.0)
        val pN = max(1, jsInt(num(q["pn52"], sN.toDouble()))); val pSp = if (blank(q["psp52"])) FamT37.list(txt(q["ssp52"]), pN, 70.0) else FamT37.list(txt(q["psp52"]), pN, 70.0); val pE = num(q["pe52"], sE)
        val groups = ArrayList<Pair<Triple<BoltGroup, Int, Double>, Double>>(); val angs = ArrayList<Triple<Mesh, List<Mesh>, Ang>>()
        fun loOf(pr: Ang, lk: String) = if (lk == "par") min(pr.a, pr.b) else max(pr.a, pr.b)
        val edS = num(q["ed52"], orTen(mb.tf) + mb.r + 5); val laS = max(10.0, mb.h - 2 * edS); val totS = sSp.sum()
        val ysG = arrayListOf(yB + (if (blank(q["sv52"])) totS / 2 else laS / 2 - num(q["sv52"], 0.0))); for (v in sSp) ysG += ysG.last() - v
        val wG = orEight(mb.tw) / 2 + min(loOf(prP, txt(q["ma52"])), loOf(prS, txt(q["sa52"]))) - sE
        for (side in listOf(Side(x.aId, ma, prP, -1.0, yA, txt(q["ma52"]), true), Side(bId, mb, prS, 1.0, yB, txt(q["sa52"]), false))) {
            val (pid, m0, pr, d, y0, lk, isMain) = side
            val t = pr.t; val lo = max(pr.a, pr.b); val sh = min(pr.a, pr.b); val lO = if (lk == "par") sh else lo; val lW = if (lk == "par") lo else sh
            val ed = num(q["ed52"], orTen(m0.tf) + m0.r + 5); val la = max(10.0, m0.h - 2 * ed); val tw = orEight(m0.tw); val xb = d * g / 2; val w0 = tw / 2
            val sp = if (isMain) pSp else sSp; val tot = sp.sum()
            val ys = arrayListOf(y0 + (if (blank(q["sv52"])) tot / 2 else la / 2 - num(q["sv52"], 0.0))); for (v in sp) ys += ys.last() - v
            val e = if (isMain) pE else sE; val xw = if (isMain && !blank(q["pv52"])) xb + d * num(q["pv52"], 0.0) else xb + d * (lW - e)
            val bdi = if (isMain) pbolt else bolt; val bti = if (isMain) ptol else tol
            for (s in sides) {
                val pts = ccw(listOf(doubleArrayOf(xb, s * w0), doubleArrayOf(xb, s * (w0 + lO)), doubleArrayOf(xb + d * t, s * (w0 + lO)), doubleArrayOf(xb + d * t, s * (w0 + t)), doubleArrayOf(xb + d * lW, s * (w0 + t)), doubleArrayOf(xb + d * lW, s * w0)))
                val outer = pts.map { doubleArrayOf(it[0], -it[1]) }.reversed()
                val m = Prism.extrude(Region(outer), la, Prism.Frame(f.p(0.0, y0 - la / 2, 0.0), xd, f.z * (-1.0), yd)); val minus = ArrayList<Mesh>()
                for (yy in ys) minus += stCyl(f.p(xw, yy, -(w0 + t + 1)), f.z, (bdi + bti) / 2, tw + 2 * t + 2, 24)
                for (yy in ysG) minus += stCyl(f.p(xb + d * (t + 1), yy, s * wG), xd * (-d), (bolt + tol) / 2, t + 2, 24)
                angs += Triple(m, minus, pr)
            }
            val s0 = sides[0]; val grip = tw + sides.size * t; val zh = s0 * (w0 + t) + s0 * 0.1
            val bl = ys.map { yy -> f.p(xw, yy, if (sides.size == 2) zh else (if (s0 > 0) w0 + t + 0.1 else -(w0 + t) - 0.1)) }
            for (yy in ys) x.cut(pid, stCyl(f.p(xw, yy, -(w0 + 1)), f.z, (bdi + bti) / 2, tw + 2, 24))
            groups += Triple(x.group(bl, f.z * (-s0), bdi, grip), bl.size, grip + 2 * bdi) to bdi
        }
        run {
            val tP = prP.t; val tS = prS.t
            for (s in sides) { val bl = ysG.map { yy -> f.p(-g / 2 - tP - 0.1, yy, s * wG) }; groups += Triple(x.group(bl, xd, bolt, tP + tS), bl.size, tP + tS + g + 2 * bolt) to bolt }
        }
        for ((m, mm, pr) in angs) x.plate("ANGLE", m, pr.t, prof = "L" + JsNumber.format(pr.a) + "*" + JsNumber.format(pr.b) + "*" + JsNumber.format(pr.t), minus = mm)
        val fl = ArrayList<Pair<String, Double>>()
        for ((tk, bk, oM, oS, fs) in listOf(FP(q["tt52"], q["tb52"], q["o152"], q["o252"], 1.0), FP(q["bt52"], q["bb52"], q["o352"], q["o452"], -1.0))) {
            if (!pos(tk)) continue; val tf = StBuild.jsNum(tk!!); val bw = num(bk, ma.b); val x0 = -g / 2 - num(oM, 100.0); val x1 = g / 2 + num(oS, 100.0); val yf = yA + fs * ma.h / 2
            x.plate("FLANGE PLATE", f.box(x0, x1, min(yf, yf + fs * tf), max(yf, yf + fs * tf), -bw / 2, bw / 2), tf)
            fl += (if (fs > 0) "Top flange plate to beams" else "Bottom flange plate to beams") to 2 * ((x1 - x0) - g)
        }
        for ((gr, d) in groups) x.bolts(gr.first, gr.second, gr.third, d)
        for ((nm, len) in fl) x.weld(nm, a, len)
    }
    private data class Side(val id: String, val m: MemberFrame, val pr: Ang, val d: Double, val y0: Double, val lk: String, val isMain: Boolean)
    private data class FP(val t: JsonElement?, val b: JsonElement?, val oM: JsonElement?, val oS: JsonElement?, val f: Double)
}
