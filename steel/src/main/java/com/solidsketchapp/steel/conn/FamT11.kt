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
 * v70 T11 (web/v70/t11.js): Tekla's Bolted gusset (11) for components saved after v70 (`t11: 1`) with open-section braces: the gusset in the
 * plane of the brace and the main part's face normal, welded to that face; each brace (brace 1, and brace 2 when picked) cut back clear of
 * the main part (Picture: the distance between the main part and the brace) and lapped on the gusset with its flat back (the section side
 * with the longest solid contact), bolted through both: Brace bolts across (number, spacing, Middle / Top / Bottom with the edge distance,
 * offset) x along (number, spacing, the edge distance to the brace end), staggering types 1 / 2 as v69's bolt groups, Delete by bolt number;
 * the gusset outline the hull of the brace laps (Picture: the edge distance beyond the brace) and the welded edge on the face (Picture: the
 * gusset beyond the brace on the face). Hollow braces and older T11s keep v69's gusset.
 */
object FamT11 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T11" && raw(x, "t11") == 1.0 && x.b != null && open(x, x.b!!) && (x.b2 == null || open(x, x.b2!!))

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
    /** v69 stFaceToward: the main part's face the brace meets (outward normal, offset from the axis, the axis point). */
    private class Face(val n: D3, val off: Double, val pc: D3)
    private fun faceToward(m: MemberFrame, p0: D3, d: D3): Face {
        val al = (p0 - m.c1) dot m.a; val pc = m.c1.add(m.a, al); var u = d.add(m.a, -(d dot m.a))
        if (u.length() < 1e-6) { val f = FamCL.faceAt(m, p0); return Face(f.n, f.off, f.pc) }
        u = u.normalize(); val w = p0 - pc; val y0 = w dot m.eh; val z0 = w dot m.es; val uy = u dot m.eh; val uz = u dot m.es; val tube = m.kind == "O" || m.kind == "R"
        val fl = abs(uy) >= abs(uz); fun sg(a: Double, b: Double) = if (a != 0.0) Math.signum(a) else FamCL.sgn1(b)
        val s = if (fl) sg(uy, y0) else sg(uz, z0)
        return Face(if (fl) m.eh * s else m.es * s, if (fl) m.h / 2 else (if (tube) m.b / 2 else m.tw / 2), pc)
    }
    /** The brace's flat back facing ±g (as t11.js lapFace). */
    private class Lap(val sg: Double, val off: Double, val ct: Double, val w: Double, val mid: Double, val tb: Double, val pw: D3)
    private fun lapFace(m: MemberFrame, outer: List<DoubleArray>, g: D3, tDef: Double): Lap {
        val gv0 = g dot m.es; val gv1 = g dot m.eh; val gl = hypot(gv0, gv1).let { if (it == 0.0) 1.0 else it }; val g2 = doubleArrayOf(gv0 / gl, gv1 / gl); val p2 = doubleArrayOf(-g2[1], g2[0])
        var best: DoubleArray? = null   // sg, off, c, w, mid
        for (sg in listOf(1.0, -1.0)) {
            val pr = outer.map { sg * (it[0] * g2[0] + it[1] * g2[1]) }; val mx = pr.max(); val on = outer.filterIndexed { i, _ -> pr[i] >= mx - 0.01 }.map { it[0] * p2[0] + it[1] * p2[1] }
            var c = 0.0; for (i in outer.indices) { val j = (i + 1) % outer.size; if (pr[i] >= mx - 0.01 && pr[j] >= mx - 0.01) c += hypot(outer[j][0] - outer[i][0], outer[j][1] - outer[i][1]) }
            // the turn of the section against g: the edge at the contact whose normal is closest to g (1 = a face square to g)
            var ct = 0.0; for (i in outer.indices) { val j = (i + 1) % outer.size; if (!(pr[i] >= mx - 0.01 || pr[j] >= mx - 0.01)) continue
                val ex = outer[j][0] - outer[i][0]; val ey = outer[j][1] - outer[i][1]; val el = hypot(ex, ey); if (el < 1e-9) continue; ct = max(ct, abs((ey * g2[0] - ex * g2[1]) / el)) }
            if (best == null || c > best[2] + 0.01) best = doubleArrayOf(sg, mx, c, on.max() - on.min(), (on.max() + on.min()) / 2, ct)
        }
        val b = best!!; val o = doubleArrayOf(b[4] * p2[0] + b[0] * b[1] * g2[0], b[4] * p2[1] + b[0] * b[1] * g2[1]); val dir = doubleArrayOf(-b[0] * g2[0], -b[0] * g2[1]); var tb = Double.POSITIVE_INFINITY
        for (i in outer.indices) {
            val a = outer[i]; val bb = outer[(i + 1) % outer.size]; val ex = bb[0] - a[0]; val ey = bb[1] - a[1]; val den = dir[0] * ey - dir[1] * ex; if (abs(den) < 1e-12) continue
            val t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den; val uu = ((a[0] - o[0]) * dir[1] - (a[1] - o[1]) * dir[0]) / den
            if (t > 0.01 && uu >= -1e-9 && uu <= 1 + 1e-9) tb = min(tb, t)
        }
        return Lap(b[0], b[1], b[5], b[3], b[4], if (tb.isFinite()) tb else tDef, (m.es * p2[0]).add(m.eh, p2[1]))
    }

    fun gen(x: FamCtx) {
        val q = x.q; val braces = listOfNotNull(x.b?.let { it to x.bId!! }, x.b2?.let { it to x.b2Id!! })
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val tg = num(q["gt11"], 12.0); val a = num(q["a"], 6.0); val ge = num(q["ge11"], 40.0)
        var gf: Joints.Frame3? = null; var zc = 0.0; val uv = ArrayList<DoubleArray>(); val groups = ArrayList<Triple<BoltGroup, Int, Double>>(); val holes = ArrayList<Mesh>()
        for ((k, br) in braces.withIndex()) {
            val (bst, bId) = br
            val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(bst, x.profiles); val outer = Sections.of(x.profiles.lookup(bst.str("prof") ?: ""))!!.outer
            fun dl(p: D3): Double { val v = p - ma.c1; return v.add(ma.a, -(v dot ma.a)).length() }
            val near = dl(mb.c1) <= dl(mb.c2); val e = if (near) mb.c1 else mb.c2; val d = ((if (near) mb.c2 else mb.c1) - e).normalize()
            val fa = faceToward(ma, e, d); val n = fa.n; val f0 = fa.pc.add(n, fa.off); val dn = d dot n
            val w = e.add(d, ((f0 - e) dot n) / (if (abs(dn) > 1e-9) dn else 1.0))
            if (gf == null) { var g0 = d cross n; if (g0.length() < 1e-6) g0 = ma.a; g0 = g0.normalize(); gf = Joints.Frame3(w, (n cross g0).normalize(), n) }
            val gF = gf!!; val g = gF.z; val pIn = (g cross d).normalize(); val lp = lapFace(mb, outer, g, mb.tw)
            val gv0 = g dot mb.es; val gv1 = g dot mb.eh; val gl = hypot(gv0, gv1).let { if (it == 0.0) 1.0 else it }
            val faceN = (mb.es * (lp.sg * gv0 / gl)).add(mb.eh, lp.sg * gv1 / gl)
            val zDir = if ((faceN dot g) < 0) -1.0 else 1.0; val zFace = (w.add(faceN, lp.off) - gF.o) dot g; val tb = lp.tb
            if (k == 0) zc = zFace + zDir * tg / 2
            val w2 = (abs(pIn dot mb.eh) * mb.h + abs(pIn dot mb.es) * mb.b) / 2; val sinT = max(0.15, abs(dn)); val cosT = sqrt(max(0.0, 1 - sinT * sinT))
            val te = (w2 * cosT + num(q["bd11"], 20.0)) / sinT
            val sfx = if (k == 0) "" else "2"; fun pick(key: String) = if (blank(q[key + sfx + "11"])) q[key + "11"] else q[key + sfx + "11"]
            val nA = max(1, jsInt(num(pick("bn"), 2.0))); val spA = FamT37.list(txt(pick("bsp")), nA, 50.0); val nL = max(1, jsInt(num(pick("ln"), 3.0))); val spL = FamT37.list(txt(pick("lsp")), nL, 100.0)
            val le = num(q["le11"], 45.0); val be = num(q["be11"], 45.0); val pq = if ((lp.pw dot pIn) < 0) -1.0 else 1.0; val qc = lp.mid * pq; val qw = lp.w
            val totA = spA.sum(); val pos = txt(q["bp11"]).ifEmpty { "middle" }; val off = num(q["bo11"], 0.0)
            val r0 = (if (pos == "top") qc + qw / 2 - be else if (pos == "bottom") qc - qw / 2 + be + totA else qc + totA / 2) + off
            val rs = arrayListOf(r0); for (s in spA) rs += rs.last() - s
            val xs = arrayListOf(te + le); for (s in spL) xs += xs.last() + s; val tEnd = xs.last() + le
            val del = txt(q["del" + sfx + "11"]).split(Regex("[\\s,;]+")).filter { it.isNotEmpty() }.mapNotNull { it.toDoubleOrNull() }.toSet(); val stg = jsInt(num(q["st11"], 0.0))
            var keep = ArrayList<Pair<Double, Double>>()
            for ((i, r) in rs.withIndex()) for ((j, xx) in xs.withIndex()) { if ((i * xs.size + j + 1).toDouble() in del) continue; if (stg == 1 && (i + j) % 2 != 0) continue; if (stg == 2 && (i + j) % 2 == 0) continue; keep += r to xx }
            if (keep.isEmpty()) { keep = ArrayList(); for (r in rs) for (xx in xs) keep += r to xx }
            fun at(r: Double, xx: Double, z: Double): D3 { val p = w.add(d, xx).add(pIn, r); return p.add(g, z - ((p - gF.o) dot g)) }
            val zv = g * zDir; val bl = keep.map { (r, xx) -> at(r, xx, zFace - zDir * (tb + 0.1)) }
            // a section turned about its axis against the gusset (TS56's flat bars in a skewed bay: one corner on the gusset): the hole reaches through the whole tilted face
            val cT = lp.ct; val rMax = rs.maxOf { abs(it - qc) }; val ext = if (cT > 0.999999) 0.0 else (rMax + (bolt + tol) / 2) * sqrt(max(0.0, 1 - cT * cT)) / max(cT, 0.2)
            for ((r, xx) in keep) { val h = stCyl(at(r, xx, zFace - zDir * (tb + 1 + ext)), zv, (bolt + tol) / 2, tb + tg + 2 + ext, 24); x.cut(bId, h); holes += h }
            groups += Triple(x.group(bl, zv, bolt, tb + tg), bl.size, tb + tg + 2 * bolt)
            x.cut(bId, Joints.box3(w, d, pIn, -BIG, te, -5000.0, 5000.0, -5000.0, 5000.0))
            for (s in listOf(te - 10, tEnd)) for (r in listOf(qc - qw / 2 - ge, qc + qw / 2 + ge)) { val p = w.add(d, s).add(pIn, r) - gF.o; uv += doubleArrayOf(p dot gF.x, p dot gF.y) }
        }
        val gF = gf ?: return; val gfo = num(q["gf11"], 15.0); val u0 = uv.minOf { it[0] } - gfo; val u1 = uv.maxOf { it[0] } + gfo
        val pts = hull(uv.map { doubleArrayOf(it[0], max(0.0, it[1])) } + listOf(doubleArrayOf(u0, 0.0), doubleArrayOf(u1, 0.0)))
        x.plate("GUSSET", gF.poly(pts, zc - tg / 2, zc + tg / 2), tg, minus = holes)
        for ((gr, nb, len) in groups) x.bolts(gr, nb, len, bolt)
        x.weld("Gusset to main part", a, 2 * (u1 - u0))
    }
}
