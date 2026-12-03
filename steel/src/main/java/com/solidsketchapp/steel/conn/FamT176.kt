package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T176 (web/v70/t176.js): Tekla's Parallel L profiles (176) for components saved after v70 (`t176: 1`): the two angles fitted to an
 * overlap (Picture 1; blank = the upper bolts' edge distances plus their spacings along the profile) and bolted with two bolt groups, the
 * upper one through the legs whose thickness runs along the main angle's section side (its vertical leg), the lower one through the other
 * legs; rows from the main angle's leg toe, columns from the secondary end, Delete by bolt number (left to right, top to bottom), staggering
 * types 1 / 2 as v69's bolt groups; the leg toes chamfered at the part ends (Picture: horizontal / vertical chamfer). Bolts only, no plates.
 */
object FamT176 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T176" && raw(x, "t176") == 1.0 && x.b != null &&
        Joints.mf(x.a, x.profiles).kind == "L" && Joints.mf(x.b!!, x.profiles).kind == "L"

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun ccw(pts: List<DoubleArray>): List<DoubleArray> { var s = 0.0; for (i in pts.indices) { val p = pts[i]; val r = pts[(i + 1) % pts.size]; s += p[0] * r[1] - r[0] * p[1] }; return if (s < 0) pts.reversed() else pts }
    private class Leg(val ax: Int, val th: DoubleArray, val lg: DoubleArray, val toe: Double, val dir: Double)
    private class Grp(val e: Double, val n: Int, val sp: String, val h1: Double, val h2: Double, val hn: Int, val hsp: String, val del: String)

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd0 = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd0) { bd0 = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (ba - aFar).normalize(); val o = ba.add(xd, ((bb0 - ba) dot xd) / 2)
        val f = Joints.Frame3(o, ma.es, ma.eh); val sg = if ((xd dot f.z) < 0) -1.0 else 1.0
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0)
        fun legsOf(m: MemberFrame, c: D3): List<Leg> {
            val h = m.h; val bw = m.b; val t = m.tw; val oc = c - o
            fun map(q0: Double, q1: Double): DoubleArray { val w = oc.add(m.es, q0).add(m.eh, q1); return doubleArrayOf(w dot f.x, w dot f.y) }
            val heel = map(-bw / 2, -h / 2); val out = ArrayList<Leg>()
            for (r in listOf(doubleArrayOf(-bw / 2, -bw / 2 + t, -h / 2, h / 2), doubleArrayOf(-bw / 2, bw / 2, -h / 2, -h / 2 + t))) {
                val c4 = listOf(map(r[0], r[2]), map(r[1], r[2]), map(r[1], r[3]), map(r[0], r[3]))
                val s0 = c4.minOf { it[0] }; val s1 = c4.maxOf { it[0] }; val h0 = c4.minOf { it[1] }; val h1 = c4.maxOf { it[1] }
                val ax = if (s1 - s0 < h1 - h0) 0 else 1; val th = if (ax == 0) doubleArrayOf(s0, s1) else doubleArrayOf(h0, h1); val lg = if (ax == 0) doubleArrayOf(h0, h1) else doubleArrayOf(s0, s1); val hk = heel[1 - ax]
                val far1 = abs(lg[1] - hk) > abs(lg[0] - hk)
                out += Leg(ax, th, lg, if (far1) lg[1] else lg[0], if (far1) 1.0 else -1.0)
            }
            return out
        }
        val la = legsOf(ma, ba); val lb = legsOf(mb, bb0)
        fun legA(ax: Int) = la.firstOrNull { it.ax == ax } ?: la[ax]
        fun legB(ax: Int) = lb.firstOrNull { it.ax == ax } ?: lb[ax]
        val gU = Grp(num(q["ue76"], 35.0), max(1, jsInt(num(q["un76"], 1.0))), txt(q["usp76"]), num(q["uh176"], 40.0), num(q["uh276"], 40.0), max(1, jsInt(num(q["uhn76"], 2.0))), txt(q["uhsp76"]), txt(q["udel76"]))
        fun lv(k: String, d: Double) = if (blank(q["l$k"])) d else num(q["l$k"], d)
        fun ls(k: String, d: String) = if (blank(q["l$k"])) d else txt(q["l$k"])
        val gL = Grp(lv("e76", gU.e), max(1, jsInt(lv("n76", gU.n.toDouble()))), ls("sp76", gU.sp), lv("h176", gU.h1), lv("h276", gU.h2), max(1, jsInt(lv("hn76", gU.hn.toDouble()))), ls("hsp76", gU.hsp), txt(q["ldel76"]))
        val colsU = FamT37.list(gU.hsp, gU.hn, 70.0); val ov = num(q["ov76"], gU.h1 + colsU.sum() + gU.h2)
        fun xbox(x0: Double, x1: Double) = f.box(-BIG / 10, BIG / 10, -BIG / 10, BIG / 10, sg * x0, sg * x1)
        x.cut(x.aId, xbox(ov / 2, BIG)); x.cut(bId, xbox(-BIG, -ov / 2))
        val chh = num(q["chh76"], 0.0); val chv = num(q["chv76"], 0.0)
        if (chh > 0 && chv > 0) for ((pid, ll, xE, dx) in listOf(Ch(x.aId, la, ov / 2, -1.0), Ch(bId, lb, -ov / 2, 1.0))) for (l in ll) {
            val p1 = doubleArrayOf(xE + dx * chh, l.toe); val p2 = doubleArrayOf(xE, l.toe - l.dir * chv); val ln = hypot(p1[0] - p2[0], p1[1] - p2[1])
            val ex = doubleArrayOf((p1[0] - p2[0]) / ln, (p1[1] - p2[1]) / ln)
            val tri = ccw(listOf(doubleArrayOf(xE - dx, l.toe + l.dir), doubleArrayOf(p1[0] + ex[0], p1[1] + ex[1]), doubleArrayOf(p2[0] - ex[0], p2[1] - ex[1])))
            val lvec = if (l.ax == 0) f.y else f.x; val tf = Joints.Frame3(o, xd, lvec); val tv = tf.z dot (if (l.ax == 0) f.x else f.y)
            x.cut(pid, tf.poly(tri, tv * (l.th[0] - 1), tv * (l.th[1] + 1)))
        }
        val groups = ArrayList<Triple<BoltGroup, Int, Double>>()
        for ((g, ax) in listOf(gU to 0, gL to 1)) {
            val a = legA(ax); val b = legB(ax); val lo = min(a.th[0], b.th[0]); val hi = max(a.th[1], b.th[1]); val grip = hi - lo; val headLo = (a.th[0] + a.th[1]) <= (b.th[0] + b.th[1])
            val rs = arrayListOf(a.toe - a.dir * g.e); for (s in FamT37.list(g.sp, g.n, 50.0)) rs += rs.last() - a.dir * s
            val xs = arrayListOf(-ov / 2 + g.h1); for (s in FamT37.list(g.hsp, g.hn, 70.0)) xs += xs.last() + s
            val del = g.del.trim().split(Regex("[\\s,;]+")).filter { it.isNotEmpty() }.mapNotNull { it.toDoubleOrNull() }.toSet(); val stg = jsInt(num(q["st76"], 0.0))
            var keep = ArrayList<Pair<Double, Double>>()
            for ((i, r) in rs.withIndex()) for ((j, xx) in xs.withIndex()) { val k = i * xs.size + j; if ((k + 1).toDouble() in del) continue; if (stg == 1 && (i + j) % 2 != 0) continue; if (stg == 2 && (i + j) % 2 == 0) continue; keep += r to xx }
            if (keep.isEmpty()) { keep = ArrayList(); for (r in rs) for (xx in xs) keep += r to xx }
            val av = if (ax == 0) f.x else f.y; val dirv = av * (if (headLo) 1.0 else -1.0); val c0 = if (headLo) lo - 0.1 else hi + 0.1
            fun at(r: Double, xx: Double, c: Double) = if (ax == 0) f.p(c, r, sg * xx) else f.p(r, c, sg * xx)
            val bl = keep.map { (r, xx) -> at(r, xx, c0) }
            for ((r, xx) in keep) { x.cut(x.aId, stCyl(at(r, xx, lo - 1), av, (bolt + tol) / 2, grip + 2, 24)); x.cut(bId, stCyl(at(r, xx, lo - 1), av, (bolt + tol) / 2, grip + 2, 24)) }
            groups += Triple(x.group(bl, dirv, bolt, grip), bl.size, grip + 2 * bolt)
        }
        for ((gr, n, len) in groups) x.bolts(gr, n, len, bolt)
    }
    private data class Ch(val id: String, val legs: List<Leg>, val xE: Double, val dx: Double)
}
