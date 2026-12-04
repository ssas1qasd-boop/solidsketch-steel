package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import com.solidsketchapp.steel.geom.StBuild.Companion.str
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.sqrt

/**
 * v70 T7t (web/v70/t7t.js): Tekla's Tensioner (7) for components saved after v70 (`t7t: 1`) with a round bar brace (D / RD / ROD). Picks:
 * the main part (column or beam), then the brace. One gusset welded to the main part's face in the rod's plane, one forked plate (Part 1
 * with a circular end around the first bolt, Part 2 a simple plate) in the rod's plane beside it, the rod end slotted onto the plate and
 * welded, the plate bolted to the gusset. Older T7ts keep v69's fork.
 */
object FamT7t {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T7t" && raw(x, "t7t") == 1.0 && x.b != null && Regex("^(?:D|RD|ROD)\\s*\\d+(?:\\.\\d+)?$", RegexOption.IGNORE_CASE).matches((x.b!!.str("prof") ?: "").trim())
    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun hull(p: List<DoubleArray>): List<DoubleArray> {
        val s = p.sortedWith { a, b -> val d = a[0] - b[0]; if (d != 0.0) d.compareTo(0.0) else (a[1] - b[1]).compareTo(0.0) }
        fun cr(o: DoubleArray, a: DoubleArray, b: DoubleArray) = (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
        val lo = ArrayList<DoubleArray>(); val up = ArrayList<DoubleArray>()
        for (q in s) { while (lo.size >= 2 && cr(lo[lo.size - 2], lo[lo.size - 1], q) <= 0) lo.removeAt(lo.size - 1); lo += q }
        for (q in s.reversed()) { while (up.size >= 2 && cr(up[up.size - 2], up[up.size - 1], q) <= 0) up.removeAt(up.size - 1); up += q }
        return lo.dropLast(1) + up.dropLast(1)
    }
    private fun clip(p: List<DoubleArray>, f: (DoubleArray) -> Double): List<DoubleArray> {
        val o = ArrayList<DoubleArray>()
        for (i in p.indices) { val a = p[i]; val b = p[(i + 1) % p.size]; val fa = f(a); val fb = f(b); if (fa >= 0) o += a
            if ((fa >= 0) != (fb >= 0)) { val t = fa / (fa - fb); o += doubleArrayOf(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])) } }
        return o
    }
    /** v69 stFaceToward: the part's face the brace meets (outward normal, offset from the axis, the axis point, the wall thickness). */
    private class Face(val n: D3, val off: Double, val pc: D3, val t: Double)
    private fun faceToward(m: MemberFrame, p0: D3, d: D3): Face {
        val al = (p0 - m.c1) dot m.a; val pc = m.c1.add(m.a, al); var u = d.add(m.a, -(d dot m.a))
        if (u.length() < 1e-6) { val f = FamCL.faceAt(m, p0); return Face(f.n, f.off, f.pc, m.tf) }
        u = u.normalize(); val w = p0 - pc; val y0 = w dot m.eh; val z0 = w dot m.es; val uy = u dot m.eh; val uz = u dot m.es; val tube = m.kind == "O" || m.kind == "R"
        val fl = abs(uy) >= abs(uz); fun sg(a: Double, b: Double) = if (a != 0.0) Math.signum(a) else FamCL.sgn1(b)
        val s = if (fl) sg(uy, y0) else sg(uz, z0)
        return Face(if (fl) m.eh * s else m.es * s, if (fl) m.h / 2 else (if (tube) m.b / 2 else m.tw / 2), pc, if (fl) m.tf else m.tw)
    }

    fun gen(x: FamCtx) {
        val q = x.q; val bst = x.b!!; val bId = x.bId!!
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val rh = (bolt + tol) / 2; val a = num(q["a7t"], 6.0)
        val tg = num(q["gt7t"], 12.0); val ge = num(q["ge7t"], 50.0); val bh = num(q["bh7t"], 70.0); val tp = num(q["ft7t"], 12.0); val fw = num(q["fw7t"], 80.0); val fe = num(q["fe7t"], 40.0)
        val fl = num(q["fl7t"], 110.0); val lw = num(q["lw7t"], 80.0); val side = if (num(q["sd7t"], 1.0) < 0) -1.0 else 1.0
        val nb = max(1, jsInt(num(q["nb7t"], 1.0))); val sp = FamT37.list(txt(q["pb7t"]), nb, 60.0)
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(bst, x.profiles)
        fun dl(p: D3): Double { val v = p - ma.c1; return v.add(ma.a, -(v dot ma.a)).length() }
        val near = dl(mb.c1) <= dl(mb.c2); val e = if (near) mb.c1 else mb.c2; val d = ((if (near) mb.c2 else mb.c1) - e).normalize()
        val f = faceToward(ma, e, d); val n = f.n; val pa = f.pc.add(n, f.off)
        val dn = d dot n; val sinT = max(0.15, abs(dn)); val o = e.add(d, ((pa - e) dot n) / (if (abs(dn) > 1e-9) dn else 1.0))
        var g = n cross d; if (g.length() < 1e-6) g = ma.a cross n; g = g.normalize()
        val pIn = (g cross d).normalize()
        val ss = arrayListOf(bh / sinT); for (s in sp) ss += ss.last() + s; val s1 = ss.first(); val sL = ss.last(); val sR = sL + fl
        val zv = g * side; val holes = ArrayList<Mesh>(); val bl = ArrayList<D3>()
        for (s in ss) { val p = o.add(d, s); bl += p.add(zv, -(tp / 2 + 0.1)); holes += stCyl(p.add(zv, -(tp / 2 + 1)), zv, rh, tp + tg + 2, 24) }
        x.cut(bId, Joints.box3(o, d, pIn, -BIG, sR, -5000.0, 5000.0, -5000.0, 5000.0))
        x.cut(bId, Joints.box3(o, d, pIn, sR - 1, sR + lw + 1, -5000.0, 5000.0, -(tp / 2 + 0.5), tp / 2 + 0.5))
        val fpF = Joints.Frame3(o, d, pIn); val fp = ArrayList<DoubleArray>()
        if (txt(q["fs7t"]).ifEmpty { "part1" } == "part2") { fp += doubleArrayOf(s1 - fe, -fw / 2); fp += doubleArrayOf(sR + lw, -fw / 2); fp += doubleArrayOf(sR + lw, fw / 2); fp += doubleArrayOf(s1 - fe, fw / 2) }
        else { fp += doubleArrayOf(sR + lw, -fw / 2); fp += doubleArrayOf(sR + lw, fw / 2); for (i in 0..12) { val t = Math.PI / 2 + Math.PI * i / 12; fp += doubleArrayOf(s1 + fw / 2 * Math.cos(t), fw / 2 * Math.sin(t)) } }
        val yv = (g cross n).normalize(); val gF = Joints.Frame3(o.add(zv, (tp + tg) / 2), n, yv)
        val dX = d dot n; val dY = d dot yv; val gp = ArrayList<DoubleArray>()
        for (s in ss) { val bx = s * dX; val by = s * dY
            for (uv in listOf(doubleArrayOf(-ge, -ge), doubleArrayOf(ge, -ge), doubleArrayOf(ge, ge), doubleArrayOf(-ge, ge))) { gp += doubleArrayOf(bx + uv[0], by + uv[1]); gp += doubleArrayOf(0.0, by + uv[1]) } }
        val pts = clip(clip(hull(gp)) { it[0] }) { sL + ge - (it[0] * dX + it[1] * dY) }
        val foot = pts.filter { abs(it[0]) < 0.01 }.map { it[1] }; val lenF = if (foot.size >= 2) foot.max() - foot.min() else 0.0
        x.plate("GUSSET", gF.poly(pts, -tg / 2, tg / 2), tg, minus = holes)
        x.plate("FORKED PLATE", fpF.poly(fp, -tp / 2, tp / 2), tp, minus = holes)
        x.bolts(x.group(bl, zv, bolt, tp + tg), bl.size, tp + tg + 2 * bolt, bolt)
        x.weld("Gusset to main part", a, 2 * lenF); x.weld("Rod to forked plate", a, 2 * lw)
    }
}
