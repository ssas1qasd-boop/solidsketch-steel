package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Prism
import com.solidsketchapp.steel.geom.Region
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign
import kotlin.math.sin

/**
 * v70 T137 (web/v70/t137.js): Tekla's Column site weld splice (137) for components saved after v70 (`t137: 1`): on two opposite column
 * faces (Splice orientation), two gusset plates per face in line with the side walls, split at the joint into an upper and a lower gusset
 * welded to their column, splice plates either side of each gusset bolted through it; the inner diaphragms (Middle / Below / Up, clearance,
 * corner and centre holes, line / convex / concave chamfers); the clearance between the columns, the upper backing plate and the lower
 * support plate (rings inside the hollow, corner radius blank = the hollow's inner corner).
 */
object FamT137 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T137" && raw(x, "t137") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun pos(e: JsonElement?): Boolean { if (blank(e)) return false; return StBuild.jsNum(e) > 0 }
    private fun ccw(pts: List<DoubleArray>): List<DoubleArray> { var s = 0.0; for (i in pts.indices) { val p = pts[i]; val r = pts[(i + 1) % pts.size]; s += p[0] * r[1] - r[0] * p[1] }; return if (s < 0) pts.reversed() else pts }
    private fun rrect(w: Double, h: Double, r0: Double): List<DoubleArray> {
        if (!(r0 > 0)) return listOf(doubleArrayOf(-w / 2, -h / 2), doubleArrayOf(w / 2, -h / 2), doubleArrayOf(w / 2, h / 2), doubleArrayOf(-w / 2, h / 2))
        val r = min(r0, min(w / 2 - 1e-3, h / 2 - 1e-3)); val out = ArrayList<DoubleArray>()
        for ((cx, cy, a0) in listOf(Triple(w / 2 - r, -h / 2 + r, -90.0), Triple(w / 2 - r, h / 2 - r, 0.0), Triple(-w / 2 + r, h / 2 - r, 90.0), Triple(-w / 2 + r, -h / 2 + r, 180.0)))
            for (i in 0..8) { val t = (a0 + i * 90.0 / 8) * PI / 180; out += doubleArrayOf(cx + r * cos(t), cy + r * sin(t)) }
        return out
    }
    private fun circ(cx: Double, cy: Double, r: Double, n: Int) = List(n) { i -> doubleArrayOf(cx + r * cos(i * 2 * PI / n), cy + r * sin(i * 2 * PI / n)) }

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val a = num(q["a"], 6.0); val xJ = (ba - o) dot xd
        val tw = if (ma.tw == 0.0) 8.0 else ma.tw; val hH = ma.h; val bW = ma.b; val sw = txt(q["so7"]) == "b"
        val fH = if (sw) bW else hH; val fW = if (sw) hH else bW
        val tg = num(q["gt7"], 12.0); val ts = num(q["st7"], 6.0); val gw = num(q["gw7"], 100.0); val gc = num(q["gc7"], 10.0); val gp = xJ + num(q["gp7"], 0.0)
        val sd = num(q["sd7"], fW - tw); val be = num(q["be7"], 40.0); val n = max(1, jsInt(num(q["bn7"], 3.0))); val sp = FamT37.list(txt(q["bsp7"]), n, 70.0)
        val xs = arrayListOf(be); for (v in sp) xs += xs.last() + v; val gh = xs.last() + be
        val sb = if (pos(q["sb7"])) StBuild.jsNum(q["sb7"]!!) else gw; val shh = if (pos(q["sh7"])) (StBuild.jsNum(q["sh7"]!!) - gc) / 2 else gh
        val uB = gw - min(be, gw / 2)
        fun pp(xx: Double, u: Double, w: Double): D3 = if (sw) f.p(xx, w, u) else f.p(xx, u, w)
        fun box(x0: Double, x1: Double, u0: Double, u1: Double, w0: Double, w1: Double): Mesh =
            if (sw) f.box(x0, x1, min(w0, w1), max(w0, w1), min(u0, u1), max(u0, u1)) else f.box(x0, x1, min(u0, u1), max(u0, u1), min(w0, w1), max(w0, w1))
        val wax = if (sw) yd else f.z
        val groups = ArrayList<Triple<BoltGroup, Int, Double>>(); val gus = ArrayList<Triple<Mesh, List<Mesh>, Double>>(); val spl = ArrayList<Pair<Mesh, List<Mesh>>>()
        val chamf = if (txt(q["gch7"]) == "arc") min(num(q["gcr7"], 20.0), min(gw - 1, gh - 1)) else 0.0
        for (fs in listOf(1.0, -1.0)) for (s in listOf(1.0, -1.0)) {
            val u0 = fs * fH / 2; val w = s * sd / 2
            fun u1(u: Double) = u0 + fs * u
            for ((x0, dir) in listOf(gp + gc / 2 to 1.0, gp - gc / 2 to -1.0)) {
                val g = box(min(x0, x0 + dir * gh), max(x0, x0 + dir * gh), u1(0.0), u1(gw), w - tg / 2, w + tg / 2); val minus = ArrayList<Mesh>()
                if (chamf > 0) {
                    val xc = x0 + dir * (gh - chamf); val uc = gw - chamf
                    val pts = arrayListOf(doubleArrayOf(x0 + dir * gh + dir * 1, u1(gw + 1)), doubleArrayOf(x0 + dir * gh + dir * 1, u1(uc)))
                    for (i in 8 downTo 0) { val t = i * PI / 16; pts += doubleArrayOf(xc + dir * chamf * sin(t), u1(uc + chamf * cos(t))) }
                    pts += doubleArrayOf(xc, u1(gw + 1)); val poly = ccw(pts)
                    minus += if (!sw) f.poly(poly, w - tg, w + tg) else Joints.Frame3(o, xd, f.z).poly(poly, -(w + tg), -(w - tg))
                }
                for (xb in xs) minus += stCyl(pp(x0 + dir * xb, u1(uB), w - tg / 2 - ts - 1), wax, (bolt + tol) / 2, tg + 2 * ts + 2, 24)
                gus += Triple(g, minus, gh)
            }
            for (k in listOf(1.0, -1.0)) {
                val sP = box(gp - gc / 2 - shh, gp + gc / 2 + shh, u1(gw - sb), u1(gw), w + k * tg / 2, w + k * (tg / 2 + ts)); val minus = ArrayList<Mesh>()
                for (x0 in listOf(gp + gc / 2, gp - gc / 2)) for (xb in xs) { val d = if (x0 > gp) 1.0 else -1.0; minus += stCyl(pp(x0 + d * xb, u1(uB), w - tg / 2 - ts - 1), wax, (bolt + tol) / 2, tg + 2 * ts + 2, 24) }
                spl += sP to minus
            }
            for ((x0, d) in listOf(gp + gc / 2 to 1.0, gp - gc / 2 to -1.0)) {
                val bl = xs.map { xb -> pp(x0 + d * xb, u1(uB), w + tg / 2 + ts + 0.1) }; val bg = x.group(bl, wax * (-1.0), bolt, tg + 2 * ts)
                groups += Triple(bg, bl.size, tg + 2 * ts + 2 * bolt)
            }
        }
        for ((g, mm) in gus.map { it.first to it.second }) x.plate("GUSSET PLATE", g, tg, minus = mm)
        for ((sP, mm) in spl) x.plate("SPLICE PLATE", sP, ts, minus = mm)
        val cg = num(q["cg7"], 0.0)
        if (cg > 0) { x.cut(x.aId, f.box(xJ - cg / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); x.cut(bId, f.box(-BIG, xJ + cg / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)) }
        val hi = ma.h - 2 * tw; val bi = ma.b - 2 * tw; val rings = ArrayList<String>(); val ri = max(0.0, ma.r - tw)
        fun ring(t: Double, x0: Double, x1: Double, cl: Double, r: Double): Mesh? {
            val ow = hi - 2 * cl; val ob = bi - 2 * cl; if (!(t > 0) || ow - 2 * t <= 0 || ob - 2 * t <= 0) return null
            val outer = rrect(ow, ob, r); val inner = rrect(ow - 2 * t, ob - 2 * t, if (r > 0) max(0.0, r - t) else 0.0).reversed()
            return Prism.extrude(Region(outer, listOf(inner)), x1 - x0, Prism.Frame(f.p(x0, 0.0, 0.0), yd, f.z, xd))
        }
        val bT = num(q["bt7"], 0.0); val bWd = num(q["bw7"], 60.0); val cT = num(q["ct7"], 0.0); val cW = num(q["cw7"], 40.0)
        fun rad(e: JsonElement?, cl: Double) = if (pos(e)) StBuild.jsNum(e!!) else max(0.0, ri - cl)
        ring(bT, xJ - bWd / 2, xJ + bWd / 2, num(q["cb7"], 0.0), rad(q["br7"], num(q["cb7"], 0.0)))?.let { x.plate("BACKING PLATE", it, bT); rings += "Backing plate to upper column" }
        ring(cT, xJ - bWd / 2 - cW, xJ - bWd / 2, num(q["cs7"], 0.0), rad(q["cr7"], num(q["cs7"], 0.0)))?.let { x.plate("SUPPORT PLATE", it, cT); rings += "Support plate to lower column" }
        val dcl = num(q["dcl7"], 0.0); val dw = hi - 2 * dcl; val db = bi - 2 * dcl; val dhd = num(q["dhd7"], 0.0); val dcd = num(q["dcd7"], 0.0); val dhe = num(q["dhe7"], dhd)
        val dch = txt(q["dch7"]).ifEmpty { "none" }; val dcs = num(q["dcs7"], 20.0); val dpos = txt(q["dpos7"])
        for ((t0, loc, sgn) in listOf(Triple(num(q["dt17"], 0.0), num(q["dl17"], 100.0), 1.0), Triple(num(q["dt27"], 0.0), num(q["dl27"], 100.0), -1.0))) {
            if (!(t0 > 0) || dw <= 0 || db <= 0) continue
            val xL = xJ + sgn * loc; val x0 = if (dpos == "below") xL else if (dpos == "up") xL - t0 else xL - t0 / 2
            val outer: List<DoubleArray>
            if (dch == "none" || !(dcs > 0)) outer = rrect(dw, db, max(0.0, ri - dcl))
            else {
                val c = min(dcs, min(dw / 2 - 1e-3, db / 2 - 1e-3)); val out = ArrayList<DoubleArray>()
                for ((cx, cy) in listOf(dw / 2 to -db / 2, dw / 2 to db / 2, -dw / 2 to db / 2, -dw / 2 to -db / 2)) {
                    val sx = sign(cx); val sy = sign(cy); val p0 = doubleArrayOf(cx, cy - sy * c); val p1 = doubleArrayOf(cx - sx * c, cy)
                    val (a0, a1) = if (sx * sy < 0) p1 to p0 else p0 to p1
                    if (dch == "line") { out += a0; out += a1; continue }
                    val ctr = if (dch == "concave") doubleArrayOf(cx, cy) else doubleArrayOf(cx - sx * c, cy - sy * c)
                    for (i in 0..8) {
                        val t = i / 8.0; val ang0 = atan2(a0[1] - ctr[1], a0[0] - ctr[0]); val ang1 = atan2(a1[1] - ctr[1], a1[0] - ctr[0])
                        var da = ang1 - ang0; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; val an = ang0 + da * t
                        out += doubleArrayOf(ctr[0] + c * cos(an), ctr[1] + c * sin(an))
                    }
                }
                outer = out
            }
            val holes = ArrayList<List<DoubleArray>>()
            if (dhd > 0) for ((sx, sy) in listOf(1.0 to 1.0, -1.0 to 1.0, -1.0 to -1.0, 1.0 to -1.0)) holes += circ(sx * (dw / 2 - dhe), sy * (db / 2 - dhe), dhd / 2, 24).reversed()
            if (dcd > 0) holes += circ(0.0, 0.0, dcd / 2, 32).reversed()
            val dm = Prism.extrude(Region(outer, holes), t0, Prism.Frame(f.p(x0, 0.0, 0.0), yd, f.z, xd))
            x.plate("DIAPHRAGM", dm, t0); x.weld(if (sgn > 0) "Upper diaphragm to column" else "Lower diaphragm to column", a, 2 * (dw + db))
        }
        for ((bg, nb, len) in groups) x.bolts(bg, nb, len)
        x.weld("Gusset plates to columns", a, gus.sumOf { 2 * it.third })
        for (nm in rings) x.weld(nm, a, 2 * (hi + bi))
    }
}
