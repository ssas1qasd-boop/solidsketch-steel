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
 * v70 T59 (web/v70/t59.js): Tekla's Hollow brace wraparound gusset (59) for components saved after v70 (`t59: 1`) with a hollow brace. Pick
 * order as Tekla: the main part, the brace, the secondary part that forms the corner. One gusset in the corner plane through the brace axis,
 * clear of both parts (gaps), held to each by a pair of clip angles (one each side of the gusset) bolted through both angles and the gusset
 * and through each angle's other leg and the part; the brace cut clear of the clip angles, slotted onto the gusset and welded along the slot.
 * Older T59s keep v69's gusset.
 */
object FamT59 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T59" && raw(x, "t59") == 1.0 && x.b != null && x.b2 != null && hollow(x)
    private fun hollow(x: FamCtx): Boolean { val st = x.b!!; x.profiles.lookup(st.str("prof") ?: "") ?: return false; val k = Joints.mf(st, x.profiles).kind; return k == "O" || k == "R" }
    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun lsz(s: String): DoubleArray { val m = Regex("^L(\\d+(?:\\.\\d+)?)\\*(\\d+(?:\\.\\d+)?)\\*(\\d+(?:\\.\\d+)?)$").find(s) ?: return doubleArrayOf(100.0, 100.0, 10.0)
        return doubleArrayOf(m.groupValues[1].toDouble(), m.groupValues[2].toDouble(), m.groupValues[3].toDouble()) }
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
    private class Conn(val off: List<Double>, val la: Double)

    fun gen(x: FamCtx) {
        val q = x.q; val bst = x.b!!; val bId = x.bId!!; val cst = x.b2!!; val cId = x.b2Id!!
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val tg = num(q["gt59"], 10.0); val rh = (bolt + tol) / 2
        val ma = Joints.mf(x.a, x.profiles); val mc = Joints.mf(cst, x.profiles); val mb = Joints.mf(bst, x.profiles)
        fun dl(p: D3): Double { val v = p - ma.c1; return v.add(ma.a, -(v dot ma.a)).length() }
        val near = dl(mb.c1) <= dl(mb.c2); val e = if (near) mb.c1 else mb.c2; val d = ((if (near) mb.c2 else mb.c1) - e).normalize()
        val fa = faceToward(ma, e, d); val fc = faceToward(mc, e, d); val nA = fa.n; val nC = fc.n; val pA0 = fa.pc.add(nA, fa.off); val pC0 = fc.pc.add(nC, fc.off)
        var g = nA cross nC; if (g.length() < 1e-6) g = d cross nA; g = g.normalize()
        val k = nA dot nC; val ra = -((e - pA0) dot nA); val rc = -((e - pC0) dot nC); val det = (1 - k * k).let { if (it == 0.0) 1.0 else it }
        val o = e.add(nA, (ra - k * rc) / det).add(nC, (rc - k * ra) / det)
        var yv = g cross nA; if ((yv dot nC) < 0) { g = g * -1.0; yv = yv * -1.0 }
        val gF = Joints.Frame3(o, nA, yv.normalize()); val pIn = (g cross d).normalize()
        val zc = (e - gF.o) dot g; fun atZ(p: D3, z: Double) = p.add(g, z - ((p - gF.o) dot g))
        val w2 = (abs(pIn dot mb.eh) * mb.h + abs(pIn dot mb.es) * mb.b) / 2
        fun clear(n: D3, p: D3, bd: Double): Double { val dn = d dot n; val sinT = max(0.15, abs(dn)); val cosT = sqrt(max(0.0, 1 - sinT * sinT)); return ((p - e) dot n) / (if (abs(dn) > 1e-9) dn else 1.0) + (w2 * cosT + bd) / sinT }
        val ap = txt(q["ap59"]).ifEmpty { "L100*100*10" }; val lz = lsz(ap); val la1 = lz[0]; val la2 = lz[1]; val ta = lz[2]
        val te = max(clear(nA, pA0, la1 + num(q["bd59"], 10.0)), clear(nC, pC0, la1 + num(q["bd259"], 10.0))); val ls = num(q["ls59"], 150.0); val ge = num(q["ge59"], 15.0)
        x.cut(bId, Joints.box3(e, d, pIn, -BIG, te, -5000.0, 5000.0, -5000.0, 5000.0))
        x.cut(bId, Joints.box3(atZ(e, zc), d, pIn, te - 1, te + ls + 2, -5000.0, 5000.0, -(tg / 2 + 1), tg / 2 + 1))
        val ae = num(q["ae59"], 38.0)
        fun conn(c: Int): Conn {
            val n = max(1, jsInt(num(if (c == 2 && !blank(q["an259"])) q["an259"] else q["an59"], 2.0))); val sp = FamT37.list(txt(if (c == 2 && !blank(q["as259"])) q["as259"] else q["as59"]), n, 64.0)
            val tot = sp.sum(); val off = arrayListOf(-tot / 2); for (s in sp) off += off.last() + s; return Conn(off, tot + 2 * ae)
        }
        val k1 = conn(1); val k2 = conn(2)
        val ga = num(q["ga59"], 10.0); val gcp = num(q["gc59"], 10.0)
        val c2 = doubleArrayOf(nC dot gF.x, nC dot gF.y).let { val l = hypot(it[0], it[1]).let { v -> if (v == 0.0) 1.0 else v }; doubleArrayOf(it[0] / l, it[1] / l) }
        val lap = ArrayList<DoubleArray>(); for (s in listOf(te - 10, te + ls)) for (r in listOf(-(w2 + ge), w2 + ge)) { val p = e.add(d, s).add(pIn, r) - gF.o; lap += doubleArrayOf(p dot gF.x, p dot gF.y) }
        val c0 = doubleArrayOf(ga, (gcp - ga * c2[0]) / c2[1]); val tC = doubleArrayOf(c2[1], -c2[0]); val tCs = if (tC[0] < 0) doubleArrayOf(-tC[0], -tC[1]) else tC
        fun onC(p: DoubleArray): DoubleArray { val ee = p[0] * c2[0] + p[1] * c2[1] - gcp; return doubleArrayOf(p[0] - c2[0] * ee, p[1] - c2[1] * ee) }
        val yA = max(lap.maxOf { it[1] }, c0[1] + la1 + k1.la + 20); val sC = max(lap.maxOf { val pc = onC(it); (pc[0] - c0[0]) * tCs[0] + (pc[1] - c0[1]) * tCs[1] }, la1 + k2.la + 20)
        val pA = doubleArrayOf(ga, yA); val pC = doubleArrayOf(c0[0] + tCs[0] * sC, c0[1] + tCs[1] * sC)
        val pts = clip(clip(hull(listOf(c0, pA, pC) + lap)) { it[0] - ga }) { it[0] * c2[0] + it[1] * c2[1] - gcp }
        val ag = num(q["ag59"], 55.0); val af = num(q["af59"], 55.0); val gHoles = ArrayList<Mesh>(); val groups = ArrayList<Triple<BoltGroup, Int, Double>>(); val angles = ArrayList<Triple<Mesh, Mesh, List<Mesh>>>()
        fun face(isA: Boolean, n: D3, t3: D3, s0: Double, s1: Double, kk: Conn, partId: String) {
            val mid = (s0 + s1) / 2; val base = atZ(o.add(t3, mid), zc); val tf = if (isA) fa.t else fc.t
            fun p(u: Double, v: Double, w: Double) = base.add(t3, u).add(n, v).add(g, w)
            val gb = kk.off.map { p(it, ag, -(tg / 2 + ta + 0.1)) }
            val gh = kk.off.map { stCyl(p(it, ag, -(tg / 2 + ta + 1)), g, rh, tg + 2 * ta + 2, 24) }; gHoles += gh
            groups += Triple(x.group(gb, g, bolt, tg + 2 * ta), gb.size, tg + 2 * ta + 2 * bolt)
            for (s in listOf(-1.0, 1.0)) {
                val lg = la1; val lf = la2
                val o1 = p(0.0, 0.0, s * (tg / 2 + ta / 2)); val o2 = p(0.0, ta / 2, s * (tg / 2 + lf / 2))
                val m1 = Joints.box3(o1, t3, n, -kk.la / 2, kk.la / 2, 0.0, lg, -ta / 2, ta / 2); val m2 = Joints.box3(o2, t3, n, -kk.la / 2, kk.la / 2, -ta / 2, ta / 2, -lf / 2, lf / 2)
                val nn = n * -1.0
                val fb = kk.off.map { p(it, ta + 0.1, s * (tg / 2 + af)) }
                val fh = kk.off.map { stCyl(p(it, ta + 1, s * (tg / 2 + af)), nn, rh, ta + tf + 2, 24) }
                for (h in fh) x.cut(partId, h)
                groups += Triple(x.group(fb, nn, bolt, ta + tf), fb.size, ta + tf + 2 * bolt)
                angles += Triple(m1, m2, gh + fh)
            }
        }
        face(true, nA, gF.y, c0[1] + la1 + 10, yA, k1, x.aId)
        val t3C = (gF.x * tCs[0]).add(gF.y, tCs[1])
        face(false, nC, t3C, la1 + 10, sC, k2, cId)
        x.plate("GUSSET", gF.poly(pts, zc - tg / 2, zc + tg / 2), tg, minus = gHoles)
        for ((m1, m2, hs) in angles) x.parts += ConnPart("CLIP ANGLE", listOf(m1, m2), prof = ap, minus = hs)
        for ((gr, nb, len) in groups) x.bolts(gr, nb, len, bolt)
        x.weld("Brace to gusset", num(q["aw59"], 5.0), 4 * ls)
    }
}
