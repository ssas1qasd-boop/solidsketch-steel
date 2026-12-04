package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Sections
import com.solidsketchapp.steel.geom.StBuild
import com.solidsketchapp.steel.geom.StBuild.Companion.str
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * v70 T57 (web/v70/t57.js): Tekla's Corner bolted gusset (57) for components saved after v70 (`t57: 1`) with an open-section brace. Pick
 * order as Tekla: the main part, the brace, the secondary part that forms the corner. One gusset in the corner plane, its edges on both
 * corner faces (gaps), welded to the secondary part / the main part / both; the brace cut clear of both parts and lapped on the gusset,
 * bolted through both (across x along, position, staggering); the gusset around the lap and along each face, clipped to the faces.
 * Older T57s keep v69's gusset.
 */
object FamT57 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T57" && raw(x, "t57") == 1.0 && x.b != null && x.b2 != null && open(x, x.b!!)
    private fun open(x: FamCtx, st: JsonObject): Boolean { val p = x.profiles.lookup(st.str("prof") ?: "") ?: return false; val k = Joints.mf(st, x.profiles).kind; return k != "O" && k != "R" && Sections.of(p) != null }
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
    /** The polygon on the side f >= 0 of a line (t57.js clip). */
    private fun clip(p: List<DoubleArray>, f: (DoubleArray) -> Double): List<DoubleArray> {
        val o = ArrayList<DoubleArray>()
        for (i in p.indices) { val a = p[i]; val b = p[(i + 1) % p.size]; val fa = f(a); val fb = f(b); if (fa >= 0) o += a
            if ((fa >= 0) != (fb >= 0)) { val t = fa / (fa - fb); o += doubleArrayOf(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])) } }
        return o
    }
    /** v69 stFaceToward: the part's face the brace meets (outward normal, offset from the axis, the axis point). */
    private class Face(val n: D3, val off: Double, val pc: D3)
    private fun faceToward(m: MemberFrame, p0: D3, d: D3): Face {
        val al = (p0 - m.c1) dot m.a; val pc = m.c1.add(m.a, al); var u = d.add(m.a, -(d dot m.a))
        if (u.length() < 1e-6) { val f = FamCL.faceAt(m, p0); return Face(f.n, f.off, f.pc) }
        u = u.normalize(); val w = p0 - pc; val y0 = w dot m.eh; val z0 = w dot m.es; val uy = u dot m.eh; val uz = u dot m.es; val tube = m.kind == "O" || m.kind == "R"
        val fl = abs(uy) >= abs(uz); fun sg(a: Double, b: Double) = if (a != 0.0) Math.signum(a) else FamCL.sgn1(b)
        val s = if (fl) sg(uy, y0) else sg(uz, z0)
        return Face(if (fl) m.eh * s else m.es * s, if (fl) m.h / 2 else (if (tube) m.b / 2 else m.tw / 2), pc)
    }
    /** The brace's flat back facing ±g (as t57.js lapFace). */
    private class Lap(val off: Double, val ct: Double, val w: Double, val mid: Double, val tb: Double, val faceN: D3, val pw: D3)
    private fun lapFace(m: MemberFrame, outer: List<DoubleArray>, g: D3, tDef: Double): Lap {
        val gv0 = g dot m.es; val gv1 = g dot m.eh; val gl = hypot(gv0, gv1).let { if (it == 0.0) 1.0 else it }; val g2 = doubleArrayOf(gv0 / gl, gv1 / gl); val p2 = doubleArrayOf(-g2[1], g2[0])
        var best: DoubleArray? = null   // sg, off, c, w, mid, ct
        for (sg in listOf(1.0, -1.0)) {
            val pr = outer.map { sg * (it[0] * g2[0] + it[1] * g2[1]) }; val mx = pr.max(); val on = outer.filterIndexed { i, _ -> pr[i] >= mx - 0.01 }.map { it[0] * p2[0] + it[1] * p2[1] }
            var c = 0.0; var ct = 0.0
            for (i in outer.indices) { val j = (i + 1) % outer.size; val ex = outer[j][0] - outer[i][0]; val ey = outer[j][1] - outer[i][1]; val el = hypot(ex, ey)
                if (pr[i] >= mx - 0.01 && pr[j] >= mx - 0.01) c += el
                if ((pr[i] >= mx - 0.01 || pr[j] >= mx - 0.01) && el > 1e-9) ct = max(ct, abs((ey * g2[0] - ex * g2[1]) / el)) }
            if (best == null || c > best[2] + 0.01) best = doubleArrayOf(sg, mx, c, on.max() - on.min(), (on.max() + on.min()) / 2, ct)
        }
        val b = best!!; val o = doubleArrayOf(b[4] * p2[0] + b[0] * b[1] * g2[0], b[4] * p2[1] + b[0] * b[1] * g2[1]); val dir = doubleArrayOf(-b[0] * g2[0], -b[0] * g2[1]); var tb = Double.POSITIVE_INFINITY
        for (i in outer.indices) {
            val a = outer[i]; val bb = outer[(i + 1) % outer.size]; val ex = bb[0] - a[0]; val ey = bb[1] - a[1]; val den = dir[0] * ey - dir[1] * ex; if (abs(den) < 1e-12) continue
            val t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den; val uu = ((a[0] - o[0]) * dir[1] - (a[1] - o[1]) * dir[0]) / den
            if (t > 0.01 && uu >= -1e-9 && uu <= 1 + 1e-9) tb = min(tb, t)
        }
        return Lap(b[1], b[5], b[3], b[4], if (tb.isFinite()) tb else tDef, (m.es * (b[0] * g2[0])).add(m.eh, b[0] * g2[1]), (m.es * p2[0]).add(m.eh, p2[1]))
    }

    fun gen(x: FamCtx) {
        val q = x.q; val bst = x.b!!; val bId = x.bId!!; val cst = x.b2!!
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val tg = num(q["gt57"], 12.0); val a = num(q["a"], 6.0)
        val ma = Joints.mf(x.a, x.profiles); val mc = Joints.mf(cst, x.profiles); val mb = Joints.mf(bst, x.profiles); val outer = Sections.of(x.profiles.lookup(bst.str("prof") ?: ""))!!.outer
        fun dl(p: D3): Double { val v = p - ma.c1; return v.add(ma.a, -(v dot ma.a)).length() }
        val near = dl(mb.c1) <= dl(mb.c2); val e = if (near) mb.c1 else mb.c2; val d = ((if (near) mb.c2 else mb.c1) - e).normalize()
        val fa = faceToward(ma, e, d); val fc = faceToward(mc, e, d); val nA = fa.n; val nC = fc.n; val pA0 = fa.pc.add(nA, fa.off); val pC0 = fc.pc.add(nC, fc.off)
        var g = nA cross nC; if (g.length() < 1e-6) g = d cross nA; g = g.normalize()
        val k = nA dot nC; val ra = -((e - pA0) dot nA); val rc = -((e - pC0) dot nC); val det = (1 - k * k).let { if (it == 0.0) 1.0 else it }
        val al = (ra - k * rc) / det; val be = (rc - k * ra) / det; val o = e.add(nA, al).add(nC, be)
        var yv = g cross nA; if ((yv dot nC) < 0) { g = g * -1.0; yv = yv * -1.0 }
        val gF = Joints.Frame3(o, nA, yv.normalize()); val pIn = (g cross d).normalize(); val lp = lapFace(mb, outer, g, mb.tw)
        val zDir = if ((lp.faceN dot g) < 0) -1.0 else 1.0; val zFace = (e.add(lp.faceN, lp.off) - gF.o) dot g; val tb = lp.tb; val zc = zFace + zDir * tg / 2
        val w2 = (abs(pIn dot mb.eh) * mb.h + abs(pIn dot mb.es) * mb.b) / 2
        fun clear(n: D3, p: D3, bd: Double): Double { val dn = d dot n; val sinT = max(0.15, abs(dn)); val cosT = sqrt(max(0.0, 1 - sinT * sinT)); return ((p - e) dot n) / (if (abs(dn) > 1e-9) dn else 1.0) + (w2 * cosT + bd) / sinT }
        val te = max(clear(nA, pA0, num(q["bd57"], 10.0)), clear(nC, pC0, num(q["bd257"], 10.0)))
        val nX = max(1, jsInt(num(q["bn57"], 1.0))); val spX = FamT37.list(txt(q["bsp57"]), nX, 50.0); val nL = max(1, jsInt(num(q["ln57"], 2.0))); val spL = FamT37.list(txt(q["lsp57"]), nL, 70.0)
        val le = num(q["le57"], 40.0); val bE = num(q["be57"], 30.0); val pq = if ((lp.pw dot pIn) < 0) -1.0 else 1.0; val qc = lp.mid * pq; val qw = lp.w; val ge = num(q["ge57"], 10.0)
        val totX = spX.sum(); val pos = txt(q["bp57"]).ifEmpty { "middle" }; val off = num(q["bo57"], 0.0)
        val r0 = (if (pos == "top") qc + qw / 2 - bE else if (pos == "bottom") qc - qw / 2 + bE + totX else qc + totX / 2) + off
        val rs = arrayListOf(r0); for (s in spX) rs += rs.last() - s
        val xs = arrayListOf(te + le); for (s in spL) xs += xs.last() + s; val tEnd = xs.last() + le; val stg = jsInt(num(q["st57"], 0.0))
        var keep = ArrayList<Pair<Double, Double>>()
        rs.forEachIndexed { i, r -> xs.forEachIndexed { j, xx -> if (stg == 1 && (i + j) % 2 != 0) return@forEachIndexed; if (stg == 2 && (i + j) % 2 == 0) return@forEachIndexed; keep += r to xx } }
        if (keep.isEmpty()) { keep = ArrayList(); for (r in rs) for (xx in xs) keep += r to xx }
        fun at(r: Double, xx: Double, z: Double): D3 { val p = e.add(d, xx).add(pIn, r); return p.add(g, z - ((p - gF.o) dot g)) }
        val zv = g * zDir; val bl = keep.map { (r, xx) -> at(r, xx, zFace - zDir * (tb + 0.1)) }; val holes = ArrayList<Mesh>()
        val cT = lp.ct; val rMax = rs.maxOf { abs(it - qc) }; val ext = if (cT > 0.999999) 0.0 else (rMax + (bolt + tol) / 2) * sqrt(max(0.0, 1 - cT * cT)) / max(cT, 0.2)
        for ((r, xx) in keep) { val h = stCyl(at(r, xx, zFace - zDir * (tb + 1 + ext)), zv, (bolt + tol) / 2, tb + tg + 2 + ext, 24); x.cut(bId, h); holes += h }
        x.cut(bId, Joints.box3(e, d, pIn, -BIG, te, -5000.0, 5000.0, -5000.0, 5000.0))
        // the gusset outline (corner frame): the lap with its edge distance, its footprints on both faces (beyond by gf), the corner point
        val ga = num(q["ga57"], 0.0); val gcp = num(q["gc57"], 0.0); val gf = num(q["gf57"], 10.0)
        val c2 = doubleArrayOf(nC dot gF.x, nC dot gF.y).let { val l = hypot(it[0], it[1]).let { v -> if (v == 0.0) 1.0 else v }; doubleArrayOf(it[0] / l, it[1] / l) }
        val lap = ArrayList<DoubleArray>(); for (s in listOf(te - 10, tEnd)) for (r in listOf(qc - qw / 2 - ge, qc + qw / 2 + ge)) { val p = e.add(d, s).add(pIn, r) - gF.o; lap += doubleArrayOf(p dot gF.x, p dot gF.y) }
        val c0 = doubleArrayOf(ga, (gcp - ga * c2[0]) / c2[1]); val tC = doubleArrayOf(c2[1], -c2[0]); val tCs = if (tC[0] < 0) doubleArrayOf(-tC[0], -tC[1]) else tC
        fun onC(p: DoubleArray): DoubleArray { val ee = p[0] * c2[0] + p[1] * c2[1] - gcp; return doubleArrayOf(p[0] - c2[0] * ee, p[1] - c2[1] * ee) }
        val yA = lap.maxOf { it[1] } + gf; val sC = lap.maxOf { val pc = onC(it); (pc[0] - c0[0]) * tCs[0] + (pc[1] - c0[1]) * tCs[1] } + gf
        val pA = doubleArrayOf(ga, yA); val pC = doubleArrayOf(c0[0] + tCs[0] * sC, c0[1] + tCs[1] * sC)
        val pts = clip(clip(hull(listOf(c0, pA, pC) + lap)) { it[0] - ga }) { it[0] * c2[0] + it[1] * c2[1] - gcp }
        x.plate("GUSSET", gF.poly(pts, zc - tg / 2, zc + tg / 2), tg, minus = holes)
        x.bolts(x.group(bl, zv, bolt, tb + tg), bl.size, tb + tg + 2 * bolt, bolt)
        val lenA = yA - c0[1]; val lenC = sC; val gw = txt(q["gw57"]).ifEmpty { "secondary" }
        if (gw == "secondary" || gw == "both") x.weld("Gusset to secondary part", a, 2 * lenC)
        if (gw == "main" || gw == "both") x.weld("Gusset to main part", a, 2 * lenA)
    }
}
