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
 * v70 T169 (web/v70/t169.js): Tekla's Central gusset (169) for components saved after v70 (`t169: 1`) with open-section parts: one gusset
 * (thickness, width, height, cut corners) centred on the main axis where brace 1 starts, in the plane of the main part and brace 1, its
 * edges level / plumb; the main part lapped on it and bolted on both sides of the centre (Connection type Bolted) or welded; each brace ending
 * clear of the main part (Picture: the distance between the braces) and lapped on the gusset, bolted (number, spacing, edge distance to the
 * brace end; brace 2 with its own). Older T169s keep v69's gusset.
 */
object FamT169 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T169" && raw(x, "t169") == 1.0 && x.b != null && open(x, x.a) && open(x, x.b!!) && (x.b2 == null || open(x, x.b2!!))
    private fun open(x: FamCtx, st: JsonObject): Boolean { val p = x.profiles.lookup(st.str("prof") ?: "") ?: return false; val k = Joints.mf(st, x.profiles).kind; return k != "O" && k != "R" && Sections.of(p) != null }
    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private class Lap(val off: Double, val mid: Double, val tb: Double, val faceN: D3, val pw: D3)
    private fun lapFace(m: MemberFrame, outer: List<DoubleArray>, g: D3, tDef: Double): Lap {
        val gv0 = g dot m.es; val gv1 = g dot m.eh; val gl = hypot(gv0, gv1).let { if (it == 0.0) 1.0 else it }; val g2 = doubleArrayOf(gv0 / gl, gv1 / gl); val p2 = doubleArrayOf(-g2[1], g2[0])
        var best: DoubleArray? = null   // sg, off, c, mid
        for (sg in listOf(1.0, -1.0)) {
            val pr = outer.map { sg * (it[0] * g2[0] + it[1] * g2[1]) }; val mx = pr.max()
            var c = 0.0; for (i in outer.indices) { val j = (i + 1) % outer.size; if (pr[i] >= mx - 0.01 && pr[j] >= mx - 0.01) c += hypot(outer[j][0] - outer[i][0], outer[j][1] - outer[i][1]) }
            val on = outer.filterIndexed { i, _ -> pr[i] >= mx - 0.01 }.map { it[0] * p2[0] + it[1] * p2[1] }
            if (best == null || c > best[2] + 0.01) best = doubleArrayOf(sg, mx, c, (on.max() + on.min()) / 2)
        }
        val b = best!!; val o = doubleArrayOf(b[3] * p2[0] + b[0] * b[1] * g2[0], b[3] * p2[1] + b[0] * b[1] * g2[1]); val dir = doubleArrayOf(-b[0] * g2[0], -b[0] * g2[1]); var tb = Double.POSITIVE_INFINITY
        for (i in outer.indices) {
            val a = outer[i]; val bb = outer[(i + 1) % outer.size]; val ex = bb[0] - a[0]; val ey = bb[1] - a[1]; val den = dir[0] * ey - dir[1] * ex; if (abs(den) < 1e-12) continue
            val t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den; val uu = ((a[0] - o[0]) * dir[1] - (a[1] - o[1]) * dir[0]) / den
            if (t > 0.01 && uu >= -1e-9 && uu <= 1 + 1e-9) tb = min(tb, t)
        }
        return Lap(b[1], b[3], if (tb.isFinite()) tb else tDef, (m.es * (b[0] * g2[0])).add(m.eh, b[0] * g2[1]), (m.es * p2[0]).add(m.eh, p2[1]))
    }

    fun gen(x: FamCtx) {
        val q = x.q; val braces = listOfNotNull(x.b?.let { it to x.bId!! }, x.b2?.let { it to x.b2Id!! })
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val a = num(q["a"], 6.0); val tg = num(q["gt169"], 16.0)
        val ma = Joints.mf(x.a, x.profiles); val m1 = Joints.mf(x.b!!, x.profiles)
        fun dl(m: MemberFrame, p: D3): Double { val v = p - m.c1; return v.add(m.a, -(v dot m.a)).length() }
        fun outer(st: JsonObject) = Sections.of(x.profiles.lookup(st.str("prof") ?: ""))!!.outer
        val e1First = dl(ma, m1.c1) <= dl(ma, m1.c2); val e1 = if (e1First) m1.c1 else m1.c2
        val o = ma.c1.add(ma.a, (e1 - ma.c1) dot ma.a); val d1 = ((if (e1First) m1.c2 else m1.c1) - e1).normalize()
        var g = ma.a cross d1; if (g.length() < 1e-6) g = ma.eh; g = g.normalize()
        var xg = g cross D3.Z; if (xg.length() < 1e-6) xg = ma.a; xg = xg.normalize()
        val gF = Joints.Frame3(o, xg, (g cross xg).normalize())
        val la = lapFace(ma, outer(x.a), g, ma.tw); val zDir = if ((la.faceN dot g) < 0) -1.0 else 1.0; val zFace = (o.add(la.faceN, la.off) - gF.o) dot g; val zc = zFace + zDir * tg / 2
        val pa = (g cross ma.a).normalize(); val wA = (abs(pa dot ma.eh) * ma.h + abs(pa dot ma.es) * ma.b) / 2
        val holes = ArrayList<Mesh>(); val groups = ArrayList<Triple<BoltGroup, Int, Double>>(); val le = num(q["le169"], 40.0); val gap = num(q["gap169"], 20.0); var te1: Double? = null
        val zv = g * zDir; fun atZ(p: D3, z: Double) = p.add(g, z - ((p - gF.o) dot g))
        fun group(pts: List<D3>, tb: Double, cutId: String) {
            for (p in pts) { val h = stCyl(atZ(p, zFace - zDir * (tb + 1)), zv, (bolt + tol) / 2, tb + tg + 2, 24); x.cut(cutId, h); holes += h }
            val bl = pts.map { atZ(it, zFace - zDir * (tb + 0.1)) }; groups += Triple(x.group(bl, zv, bolt, tb + tg), bl.size, tb + tg + 2 * bolt)
        }
        for ((k, br) in braces.withIndex()) {
            val (bst, bId) = br
            val mb = Joints.mf(bst, x.profiles); val near = dl(ma, mb.c1) <= dl(ma, mb.c2); val e = if (near) mb.c1 else mb.c2; val d = ((if (near) mb.c2 else mb.c1) - e).normalize()
            val w = o.add(ma.a, (e - o) dot ma.a); val nIn = (g cross ma.a).normalize(); val dn = d dot nIn; val pIn = (g cross d).normalize()
            val lb = lapFace(mb, outer(bst), g, mb.tw); val w2 = (abs(pIn dot mb.eh) * mb.h + abs(pIn dot mb.es) * mb.b) / 2; val sinT = max(0.15, abs(dn)); val cosT = sqrt(max(0.0, 1 - sinT * sinT))
            val te = (w2 * cosT + wA + gap) / sinT; if (te1 == null) te1 = te
            val sfx = if (k == 0) "" else "2"; fun pick(key: String) = if (blank(q[key + sfx + "169"])) q[key + "169"] else q[key + sfx + "169"]
            val nb = max(1, jsInt(num(pick("n"), 2.0))); val sp = FamT37.list(txt(pick("sp")), nb, 70.0)
            val pq = if ((lb.pw dot pIn) < 0) -1.0 else 1.0; val rc = lb.mid * pq; val xs = arrayListOf(te + le); for (s in sp) xs += xs.last() + s
            x.cut(bId, Joints.box3(w, d, pIn, -BIG, te, -5000.0, 5000.0, -5000.0, 5000.0))
            group(xs.map { w.add(d, it).add(pIn, rc) }, lb.tb, bId)
        }
        if (txt(q["ct169"]) != "welded") {
            val nm = max(1, jsInt(num(if (blank(q["nm169"])) q["n169"] else q["nm169"], 2.0))); val spm = FamT37.list(txt(if (blank(q["spm169"])) q["sp169"] else q["spm169"]), nm, 70.0)
            val rcA = la.mid * (if ((la.pw dot pa) < 0) -1.0 else 1.0); val xs = arrayListOf(te1!! + le); for (s in spm) xs += xs.last() + s
            group(listOf(-1.0, 1.0).flatMap { sd -> xs.map { xx -> o.add(ma.a, sd * xx).add(pa, rcA) } }, la.tb, x.aId)
        }
        val gw = num(q["gw169"], 450.0) / 2; val gh = num(q["gh169"], 450.0) / 2; val gc = min(min(num(q["gc169"], 100.0), gw), gh)
        val pts = listOf(doubleArrayOf(-gw + gc, -gh), doubleArrayOf(gw - gc, -gh), doubleArrayOf(gw, -gh + gc), doubleArrayOf(gw, gh - gc), doubleArrayOf(gw - gc, gh), doubleArrayOf(-gw + gc, gh), doubleArrayOf(-gw, gh - gc), doubleArrayOf(-gw, -gh + gc))
        x.plate("GUSSET", gF.poly(pts, zc - tg / 2, zc + tg / 2), tg, minus = holes)
        for ((gr, nb, len) in groups) x.bolts(gr, nb, len, bolt)
        if (txt(q["ct169"]) == "welded") x.weld("Gusset to main part", a, 4 * min(gw, gh))
    }
}
