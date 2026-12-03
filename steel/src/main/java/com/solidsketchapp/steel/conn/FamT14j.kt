package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign

/**
 * v70 T14j (web/v70/t14j.js): Tekla's Joining plates (14) for components saved after v70 (`t14j: 1`): the main / secondary end plates by
 * their edge distances from each beam's upper / lower edge (main blank: the secondary's; a typed height from the upper edge), one bolt group
 * through both (Bolts tab: Top / Middle / Below, Left / Middle / Right, spacing lists), fitting plates 1-3 between them, and stiffeners in
 * the web plane where an end plate reaches past a flange.
 */
object FamT14j {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T14j" && raw(x, "t14j") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val yA = (ba - o) dot yd; val yB = (bb0 - o) dot yd; val hA = ma.h / 2; val hB = mb.h / 2; val bolt = num(q["bolt"], 20.0)
        val tpB = num(q["tp"], 20.0); val tpA = num(q["tpm"], num(q["tp"], 20.0))
        val fits = ArrayList<Double>(); for (k in 1..3) { val t = num(q["ft$k"], 0.0); if (t > 0) repeat(max(1, num(q["nf$k"], 1.0).toInt())) { fits += t } }
        val sh = fits.sum(); val x0 = -sh / 2
        x.cut(x.aId, f.box(x0 - tpA, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); x.cut(bId, f.box(-BIG, -x0 + tpB, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        val nr = max(1, if (blank(q["rows"])) Fam.tkRows(mb.h) else num(q["rows"], 2.0).toInt()); val ps = FamT37.list(txt(q["pitches"]), nr, 70.0); val sp = ps.sum(); val pv = num(q["posV"], 0.0)
        val refV = txt(q["refV"]); val top = if (refV == "Top") yB + hB - pv else if (refV == "Below") yB - hB + pv + sp else yB + sp / 2 + pv
        val ys = arrayListOf(top); for (p in ps) ys += ys.last() - p
        val bB = num(q["epb"], mb.b); val bA = num(q["epbm"], num(q["epb"], ma.b)); val nc = max(1, num(q["cols"], 2.0).toInt())
        val hs = FamT37.list(txt(q["pitchH"]), nc, max(10.0, min(90.0, min(bA, bB) - 40))); val wsp = hs.sum(); val ph = num(q["posH"], 0.0)
        val refH = txt(q["refH"]); val z0 = if (refH == "Left") -mb.b / 2 + ph else if (refH == "Right") mb.b / 2 - ph - wsp else -wsp / 2 + ph
        val zs = arrayListOf(z0); for (p in hs) zs += zs.last() + p
        val e = num(q["e"], 40.0); val yTop = ys.first(); val yBot = ys.last()
        fun span(main: Boolean): Pair<Double, Double> {
            val yc = if (main) yA else yB; val hh = if (main) hA else hB
            val eu = if (main) num(q["extm"], num(q["ext"], Double.NaN)) else num(q["ext"], Double.NaN)
            val el = if (main) num(q["extbm"], num(q["extb"], Double.NaN)) else num(q["extb"], Double.NaN)
            val h = if (main) num(q["ephm"], num(q["eph"], Double.NaN)) else num(q["eph"], Double.NaN)
            var y1 = if (eu.isFinite()) yc + hh + eu else yTop + e; var y0 = if (el.isFinite()) yc - hh - el else yBot - e
            if (h.isFinite() && h > 0) { if (eu.isFinite() || !el.isFinite()) y0 = y1 - h else y1 = y0 + h }
            return y0 to y1
        }
        val (a0, a1) = span(true); val (b0, b1) = span(false)
        val epA = f.box(x0 - tpA, x0, a0, a1, -bA / 2, bA / 2); val epB = f.box(-x0, -x0 + tpB, b0, b1, -bB / 2, bB / 2)
        val bl = ArrayList<D3>(); for (y in ys) for (z in zs) bl += f.p(-x0 + tpB + 0.1, y, z)
        val bg = x.group(bl, -xd, bolt, tpA + sh + tpB + 2)
        val tMin = (listOf(tpA, tpB) + fits).min(); val a = num(q["a"], min(6.0, floor(0.7 * tMin)))
        x.plate("END PLATE", epA, tpA, minus = bg.holes); x.plate("END PLATE", epB, tpB, minus = bg.holes)
        val sev = num(q["sev"], 1.5 * bolt); val wf = min(bA, bB) / 2; var xf = x0
        for (t in fits) { x.plate("FITTING PLATE", f.box(xf, xf + t, yBot - sev, yTop + sev, -wf, wf), t, minus = bg.holes); xf += t }
        x.bolts(bg, bl.size, tpA + sh + tpB + 2 * bolt)
        x.weld("End plate to main part", a, 2 * (ma.h + ma.b)); x.weld("End plate to secondary part", a, 2 * (mb.h + mb.b))
        val ts = num(q["tst"], 0.0)
        if (ts > 0) {
            val l = num(q["bst"], 100.0); val inc = min(l, max(0.0, num(q["sinc"], 25.0)))
            data class Side(val s: Double, val xo: Double, val yc: Double, val hh: Double, val y0: Double, val y1: Double)
            for (sd in listOf(Side(-1.0, x0 - tpA, yA, hA, a0, a1), Side(1.0, -x0 + tpB, yB, hB, b0, b1))) for ((yF, yP) in listOf(sd.yc + sd.hh to sd.y1, sd.yc - sd.hh to sd.y0)) {
                if (abs(yP - yF) < 1 || sign(yP - yF) != sign(yF - sd.yc)) continue
                val raw = listOf(doubleArrayOf(sd.xo, yF), doubleArrayOf(sd.xo, yP), doubleArrayOf(sd.xo + sd.s * (l - inc), yP), doubleArrayOf(sd.xo + sd.s * l, yF))
                val pts = raw.filterIndexed { i, p -> i == 0 || abs(p[0] - raw[i - 1][0]) + abs(p[1] - raw[i - 1][1]) > 1e-6 }
                x.plate("STIFFENER", f.poly(if (sd.s > 0) pts else pts.reversed(), -ts / 2, ts / 2), ts)
                x.weld("Stiffener to end plate and flange", a, 2 * (l + abs(yP - yF)))
            }
        }
    }
}
