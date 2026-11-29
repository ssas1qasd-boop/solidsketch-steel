package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T119 · Stub connection (119) (web `web/v70/t119.js`, section `// == T119 ==`; docs/steel/PARITY.md "T119"). v69 had an End plate
 * with one "STUB PLATE" in front of it; Tekla's 119 (conn_119_help) is a STUB: top / bottom / middle plates welded to the main part
 * (the secondary's flanges / web by default), ending in end plate 1; end plate 2 welded to the secondary and bolted to end plate 1;
 * column stiffeners at the stub's flange levels (Parameters "Full" = End plate 144's C13 stiffeners, [Fam.stiffeners]).
 * Picture 1 distance from the main part to the first end plate (100), 2 between the end plates (0), 4 the top / bottom plates' offset
 * from the main part web (blank: 0 on a column flange; into a beam web past the flange tips + 10, the middle plate clear of the flanges
 * there), 5 the stub's size from the main part centre line, 6 the top / bottom plate width. Only for components saved after v70
 * (`t119 = 1`); older ones keep v69's end plate ([Fam.ep]).
 */
object FamT119 {
    private const val BIG = 60000.0   // v69 v49Big

    fun applies(x: FamCtx): Boolean = x.conn?.type == "T119" && num(x, "t119", 0.0) == 1.0 && x.b != null && x.b2 == null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] ?: return true; if (e !is JsonPrimitive) return e.toString() == "null"
        return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }

    /** web `num(v, d)`: blank / missing / not a number → d. */
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    fun gen(x: FamCtx): Boolean {
        val bm = x.b!!; val bmId = x.bId!!
        val j = Joints.joint(x.a, bm, x.profiles); val bp = j.b; val m = j.m; val (u, o) = Fam.epFace(j)
        val xu = (j.x dot u).let { if (it == 0.0) 1.0 else it }
        var fy = bp.eh.add(u, -(bp.eh dot u)); if (fy.length() < 1e-6) fy = j.y.add(u, -(j.y dot u)); fy = fy.normalize()
        val ff = Joints.Frame3(o, u, fy)
        val fz = (u cross fy).normalize()
        fun onFace(p: D3): D3 { val s = ((p - o) dot u) / xu; return p.add(j.x, -s) }
        val cs = ArrayList<Pair<Double, Double>>()
        for (sy in listOf(-1, 1)) for (sz in listOf(-1, 1)) { val p = onFace(o.add(bp.eh, sy * bp.h / 2).add(bp.es, sz * bp.b / 2)); cs += ((p - o) dot fy) to ((p - o) dot fz) }
        val yT = cs.maxOf { it.first }; val yB = cs.minOf { it.first }; val zC = (cs.maxOf { it.second } + cs.minOf { it.second }) / 2
        // the stub: top / bottom plate (the secondary's flanges by default), middle plate (its web), from the main part's face to end plate 1
        val tT = num(x, "ttp", bp.tf); val tB = num(x, "tbp", bp.tf); val tM = num(x, "tmp", bp.tw); val bw = num(x, "pw", bp.b)
        val tp1 = num(x, "tp", 20.0); val tp2 = num(x, "tp2", tp1); val d2 = num(x, "d2", 0.0)
        val face = if (j.flange) m.h / 2 else m.tw / 2
        var d1 = num(x, "d1", 100.0); if (!blank(x, "p5") && num(x, "p5", Double.NaN).isFinite()) d1 = max(tT, num(x, "p5", 0.0) - face - tp1)
        // Picture 4: the top / bottom plates' offset from the main part web; into a beam web past the flange tips + 10
        val k = max(0.2, abs(j.y dot fy)); val cg = max(10.0, m.r + 1)
        val xo = if (!blank(x, "off") && num(x, "off", Double.NaN).isFinite()) num(x, "off", 0.0) else if (j.cope) (m.b - m.tw) / 2 + 10 else 0.0
        if (j.cope) d1 = max(d1, xo + 50)
        val x1 = d1 + tp1; val x2 = x1 + d2; val x3 = x2 + tp2
        val yc = (yT + yB) / 2
        // bolts: through end plate 2 and end plate 1 (heads on end plate 2's back face)
        val e = num(x, "e", 35.0); val eb = num(x, "eb", e); var n = num(x, "rows", 0.0).toInt()
        if (n < 1) n = max(2, Fam.tkRows(yT - yB))
        val ps = Fam.pitches(x, n); if (x.s("pitches").trim().isNotEmpty()) n = ps.size + 1
        val sp = Fam.span(ps, n, x); val pv = num(x, "posV", Double.NaN)
        val top = when (x.s("refV")) {
            "Top" -> yT - (if (pv.isFinite()) pv else e)
            "Below" -> yB + (if (pv.isFinite()) pv else e) + sp
            else -> yc + sp / 2 - (if (pv.isFinite()) pv else 0.0) }
        val ys = ArrayList<Double>(); ys += top
        for (i in 1 until n) ys += ys[i - 1] - (ps.getOrNull(i - 1)?.takeIf { it != 0.0 } ?: ps.lastOrNull()?.takeIf { it != 0.0 } ?: 70.0)
        val nc = if (num(x, "cols", 2.0).toInt() == 4) 4 else 2; val g = num(x, "gauge", 90.0); val g2 = num(x, "gauge2", 0.0).takeIf { it != 0.0 } ?: g
        val zs = if (nc == 4) listOf(-g / 2 - g2, -g / 2, g / 2, g / 2 + g2) else listOf(-g / 2, g / 2)
        val tkL = x.s("blrule") == "tekla"; val grip = tp1 + d2 + tp2 + (if (tkL) 0.0 else 2.0)
        // end plates: b / h blank = the larger of the secondary's width / depth and the bolt group + its edge distances (video 1), centred on the
        // bolts vertically when they are larger, else on the secondary
        val sd = num(x, "side", 30.0); val yHi = ys.first() + e; val yLo = ys.last() - eb; val wB = zs.last() - zs.first() + 2 * sd
        val hh = max(yT - yB, yHi - yLo); val ycp = if (hh == yT - yB) yc else (yHi + yLo) / 2
        val b1 = num(x, "pb1", max(bp.b, wB)); val b2 = num(x, "pb2", b1); val h1 = num(x, "ph1", hh); val h2 = num(x, "ph2", h1)
        val yc1 = if (blank(x, "ph1")) ycp else yc; val yc2 = if (blank(x, "ph2") && blank(x, "ph1")) ycp else yc
        val bl = ArrayList<D3>(); for (y in ys) for (z in zs) bl += ff.p(x3 + (if (tkL) 0.0 else 0.1), y, zC + z)
        val bb = x.group(bl, -u, x.n("bolt"), grip)
        // on a main part's web with flanges either side (video 1): the top / bottom plates fill the clear width between the flanges at the web
        // and taper to their own width, straight for 'tsl' before end plate 1
        val onWeb = !j.flange && !j.cope; val w0 = if (onWeb) max(bw, m.h - 2 * (m.tf + m.r)) else bw; val xt = max(xo, d1 - num(x, "tsl", 88.9))
        val pf = Joints.Frame3(o, u, fz)
        val outline = if (w0 > bw + 1e-6) listOf(doubleArrayOf(xo, zC - w0 / 2), doubleArrayOf(xt, zC - bw / 2), doubleArrayOf(d1, zC - bw / 2), doubleArrayOf(d1, zC + bw / 2), doubleArrayOf(xt, zC + bw / 2), doubleArrayOf(xo, zC + w0 / 2))
            else listOf(doubleArrayOf(xo, zC - bw / 2), doubleArrayOf(d1, zC - bw / 2), doubleArrayOf(d1, zC + bw / 2), doubleArrayOf(xo, zC + bw / 2))
        // Parameters chamfers (line chamfer; blank = none): the top / bottom plates' corners at the main part (1 along the stub, 2 across), the
        // middle plate's corners at the main part (1 along the stub, 2 up / down)
        fun chm(poly: List<DoubleArray>, i: Int, a: Double, b: Double): List<DoubleArray> { val n = poly.size; val p = poly[i]; val nx = poly[(i + 1) % n]; val pv = poly[(i + n - 1) % n]
            fun to(r: DoubleArray, d: Double): DoubleArray { val dx = r[0] - p[0]; val dy = r[1] - p[1]; val l = Math.hypot(dx, dy).let { if (it == 0.0) 1.0 else it }; val dd = min(d, l / 2); return doubleArrayOf(p[0] + dx / l * dd, p[1] + dy / l * dd) }
            return poly.subList(0, i) + listOf(to(pv, b), to(nx, a)) + poly.subList(i + 1, n) }
        val lc = x.s("cht") != "none"; val c1 = if (lc) num(x, "ch1", 0.0) else 0.0; val c2 = if (lc) num(x, "ch2", 0.0) else 0.0
        val m1 = if (lc) num(x, "cm1", 0.0) else 0.0; val m2 = if (lc) num(x, "cm2", 0.0) else 0.0
        var out2 = outline; if (c1 > 0 && c2 > 0) { out2 = chm(out2, out2.size - 1, c2, c1); out2 = chm(out2, 0, c1, c2) }
        val top1 = pf.poly(out2, -yT, -(yT - tT)); val bot1 = pf.poly(out2, -(yB + tB), -yB)   // pf: z = -fy
        val mf = Joints.Frame3(o, u, fy)
        var mo = listOf(doubleArrayOf(xo, yB + tB), doubleArrayOf(d1, yB + tB), doubleArrayOf(d1, yT - tT), doubleArrayOf(xo, yT - tT))
        if (m1 > 0 && m2 > 0 && xo == 0.0) { mo = chm(mo, 3, m2, m1); mo = chm(mo, 0, m1, m2) }
        val mids = ArrayList(listOf(mf.poly(mo, zC - tM / 2, zC + tM / 2)))   // mf: z = fz
        if (xo > 0) { val m0 = if (j.cope) max(yB + tB, (j.yBot + cg) / k) else yB + tB; val m1 = if (j.cope) min(yT - tT, (j.yTop - cg) / k) else yT - tT
            if (m1 > m0) mids += ff.box(0.0, xo, m0, m1, zC - tM / 2, zC + tM / 2) }
        // the secondary ends on end plate 2's back face; coped into a beam web
        x.cut(bmId, ff.box(-BIG, x3, -BIG, BIG, -BIG, BIG))
        if (j.cope) { val hb = bp.h / 2
            if (hb > j.yTop - 10) x.cut(bmId, j.box(-BIG, j.xFace + j.copeL, j.yTop - 10, BIG / 10, -BIG / 10, BIG / 10))
            if (-hb < j.yBot + 10) x.cut(bmId, j.box(-BIG, j.xFace + j.copeL, -BIG / 10, j.yBot + 10, -BIG / 10, BIG / 10)) }
        x.plate("TOP PLATE", top1, tT); x.plate("BOTTOM PLATE", bot1, tB)
        x.parts += ConnPart("MIDDLE PLATE", mids, prof = "PL" + com.solidsketchapp.core.api.JsNumber.format(Math.floor(tM * 10 + 0.5) / 10))
        x.plate("END PLATE", ff.box(d1, x1, yc1 - h1 / 2, yc1 + h1 / 2, zC - b1 / 2, zC + b1 / 2), tp1, minus = bb.holes)
        x.plate("END PLATE", ff.box(x2, x3, yc2 - h2 / 2, yc2 + h2 / 2, zC - b2 / 2, zC + b2 / 2), tp2, minus = bb.holes)
        x.bolts(bb, bl.size, if (tkL) Fam.tkBoltLen(x.n("bolt"), grip) else grip + 2 * x.n("bolt"))
        fun pts(xx: Double, half: Double) = listOf(ff.p(xx, yB, zC - half), ff.p(xx, yT, zC - half), ff.p(xx, yT, zC + half), ff.p(xx, yB, zC + half))
        x.weld("Stub to main part", x.n("a"), 2 * w0 + 2 * (yT - yB - tT - tB), pts(0.0, w0 / 2))
        x.weld("Stub to end plate", x.n("a"), 2 * bw + 2 * (yT - yB - tT - tB), pts(d1, bw / 2))
        x.weld("Beam to end plate", x.n("a"), 2 * (yT - yB) + 4 * bp.b, pts(x3, bp.b / 2))
        // Parameters "Full": the column stiffeners at the stub's flange levels (End plate 144's C13 stiffeners)
        val scr = x.s("scr"); if (scr == "auto" || scr == "both") Fam.stiffeners(x, bm, scr)
        return true
    }
}
