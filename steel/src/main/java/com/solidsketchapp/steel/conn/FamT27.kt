package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T27 · Bolted cap plate (27) (web `web/v70/t27.js`, section `// == T27 ==`; docs/steel/PARITY.md "T27"). v69 had the CP family's cap
 * plate with stiffeners on one beam; Tekla's 27: ONE base plate on the column top under the beams (two meeting end to end in the video), a bolt
 * grid through the plate and the beams' bottom flanges; a bolt with no flange over it (within the edge tolerance) is deleted. Not built:
 * stiffeners, corner cuts, condensation holes. Only for components saved after v70 (`t27 = 1`, three parts, one of them vertical); older
 * ones keep v69's plate ([FamCP]).
 */
object FamT27 {
    private const val BIG = 60000.0   // v69 v49Big

    fun applies(x: FamCtx): Boolean = x.conn?.type == "T27" && num(x, "t27", 0.0) == 1.0 && x.b != null && x.b2 != null

    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    /** web `list(v, n, d)`: n - 1 spacings from a space / comma list (the last value repeats), or d each. */
    private fun list(x: FamCtx, k: String, n: Int, d: Double): List<Double> {
        val a = x.s(k).trim().split(Regex("[\\s,]+")).mapNotNull { it.toDoubleOrNull() }.filter { it.isFinite() && it > 0 }
        return (0 until n - 1).map { i -> if (a.isNotEmpty()) (a.getOrNull(i) ?: a.last()) else d }
    }

    private class Bm(val r: MemberFrame, val d: D3, val p: D3, val zb: Double, val hb: Double)

    /** Returns false when no part is vertical (then v69's plate runs). */
    fun gen(x: FamCtx): Boolean {
        val all = listOf(x.a to x.aId, x.b!! to x.bId!!, x.b2!! to x.b2Id!!); val ms = all.map { Joints.mf(it.first, x.profiles) }
        val ci = ms.indexOfFirst { abs(it.a.z) > 0.8 }; if (ci < 0) return false
        val m = ms[ci]; val cId = all[ci].second; val beams = all.filterIndexed { i, _ -> i != ci }; val bms = ms.filterIndexed { i, _ -> i != ci }
        val top = if (m.c1.z >= m.c2.z) m.c1 else m.c2; val low = if (top === m.c1) m.c2 else m.c1; val zd = (top - low).normalize()
        fun far(r: MemberFrame) = if ((r.c1 - top).length() >= (r.c2 - top).length()) r.c1 else r.c2
        var xv = far(bms[0]) - top; xv = xv.add(zd, -(xv dot zd)); if (xv.length() < 1e-6) return false; val xd = xv.normalize()
        val yd = (zd cross xd).normalize(); val f = Joints.Frame3(top, xd, yd)
        fun ext(d: D3) = abs(m.eh dot d) * m.h + abs(m.es dot d) * m.b
        val cX = ext(xd); val cY = ext(yd)
        val bm = bms.map { r -> val up = r.eh * (if ((r.eh dot zd) >= 0) 1.0 else -1.0); val d = (r.c2 - r.c1).normalize()
            val bot = r.c1.add(up, -r.h / 2); val s = ((top - bot) dot d) / max(1e-9, d dot d); val p = bot.add(d, s)
            Bm(r, d, p, (p - top) dot zd, r.b / 2) }
        val zt = bm.minOf { it.zb }; val tp = num(x, "bpt", 20.0); val o3 = num(x, "o3", 0.0); val o4 = num(x, "o4", 0.0)
        val l = if (num(x, "bph", 0.0) > 0) num(x, "bph", 0.0) else cX + 2 * o4
        val w = if (num(x, "bpb", 0.0) > 0) num(x, "bpb", 0.0) else max(cY + 2 * o4, bm.maxOf { 2 * it.hb } + 2 * o3)
        val bp = f.box(-l / 2, l / 2, -w / 2, w / 2, zt - tp, zt)
        // the bolt grid (Middle / Middle): across the beams (Y) and along them (X)
        val nv = max(1, num(x, "nv", 2.0).toInt()); val nh = max(1, num(x, "nh", 4.0).toInt()); val edg = max(35.0, 1.5 * x.n("bolt"))
        val sv = list(x, "sv", nv, max(0.0, bm.minOf { 2 * it.hb } - 2 * edg)); val sh = list(x, "sh", nh, max(0.0, (l - 80) / max(1, nh - 1)))
        fun ax(sp: List<Double>): List<Double> { val p = arrayListOf(0.0); for (v in sp) p += p.last() + v; val mm = p.last() / 2; return p.map { it - mm } }
        val ys = ax(sv); val xs = ax(sh); val etol = num(x, "etol", 25.0); val tkL = x.s("blrule") == "tekla"
        val per = beams.map { ArrayList<D3>() }
        for (xx in xs) for (yy in ys) {
            val pp = f.p(xx, yy, 0.0); var k = -1
            for (i in bm.indices) { val b = bm[i]; val v = pp - b.p; val s = v dot b.d; var wv = v.add(b.d, -s); wv = wv.add(zd, -(wv dot zd))
                val sMin = (b.r.c1 - b.p) dot b.d; val sMax = (b.r.c2 - b.p) dot b.d
                if (wv.length() <= b.hb - etol + 1e-6 && s >= min(sMin, sMax) + etol - 1e-6 && s <= max(sMin, sMax) - etol + 1e-6) { k = i; break } }
            if (k >= 0) per[k] += f.p(xx, yy, zt - tp - (if (tkL) 0.0 else 0.1))
        }
        x.cut(cId, f.box(-BIG, BIG, -BIG, BIG, zt - tp, BIG))
        val groups = ArrayList<Triple<BoltGroup, Int, Double>>(); val holes = ArrayList<com.solidsketchapp.core.api.Mesh>()
        for (i in beams.indices) { if (per[i].isEmpty()) continue
            val grip = tp + bm[i].r.tf + (if (tkL) 0.0 else 2.0); val bb = x.group(per[i], zd, x.n("bolt"), grip)
            for (hc in bb.holes) { holes += hc; x.cut(beams[i].second, hc) }; groups += Triple(bb, per[i].size, grip) }
        x.plate("BASE PLATE", bp, tp, minus = holes)
        for ((bb, n, grip) in groups) x.bolts(bb, n, if (tkL) Fam.tkBoltLen(x.n("bolt"), grip) else grip + 2 * x.n("bolt"))
        val aw = min(x.n("a").takeIf { it != 0.0 && !it.isNaN() } ?: 6.0, Math.floor(0.7 * (Math.round(tp * 10) / 10.0) * 10) / 10)
        x.weld("Base plate to column", aw, 2 * (cX + cY), listOf(f.p(-cX / 2, -cY / 2, zt - tp), f.p(cX / 2, -cY / 2, zt - tp), f.p(cX / 2, cY / 2, zt - tp), f.p(-cX / 2, cY / 2, zt - tp)))
        return true
    }
}
