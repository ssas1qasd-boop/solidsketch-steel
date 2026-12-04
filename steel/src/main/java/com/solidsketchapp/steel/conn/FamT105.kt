package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sqrt

/**
 * v70 T105 (web/v70/t105.js): Tekla's Portal bracing (105) for components saved after v70 (`t105: 1`) with hollow braces: the gusset welded
 * to the main part's face in the plane of the braces; each brace cut square behind the tee flange (a plate across the brace end, welded round
 * it), the tee web in the gusset plane on the brace axis, lapped on the gusset (left / right) and bolted through both: bolts across the web
 * (centred, edge distance, number, spacing) x along it (edge distance from the web end, number, spacing), staggering types 1 / 2; the tee
 * length / depth (blank = from the bolts); the gusset kept short of the tee flange (Picture 1); brace 2 with Bolts 2. Open braces and older
 * T105s keep v69's gusset.
 */
object FamT105 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T105" && raw(x, "t105") == 1.0 && x.b != null && hollow(x, x.b!!) && (x.b2 == null || hollow(x, x.b2!!))
    private fun hollow(x: FamCtx, st: JsonObject): Boolean { val k = Joints.mf(st, x.profiles).kind; return k == "O" || k == "R" }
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

    fun gen(x: FamCtx) {
        val q = x.q; val braces = listOfNotNull(x.b?.let { it to x.bId!! }, x.b2?.let { it to x.b2Id!! })
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val a = num(q["a"], 6.0)
        val tg = num(q["gt105"], 10.0); val tw = num(q["tw105"], 10.0); val tf = num(q["tf105"], 10.0); val fo = num(q["fo105"], 10.0)
        val zs = if (txt(q["tp105"]) == "right") -1.0 else 1.0; val zg = zs * (tw + tg) / 2; val ge = num(q["ge105"], 30.0); val gp = num(q["gp105"], 10.0)
        var gf: Joints.Frame3? = null; val uv = ArrayList<DoubleArray>(); val groups = ArrayList<Triple<BoltGroup, Int, Double>>(); val holes = ArrayList<Mesh>()
        class Web(val b: Joints.Frame3, val te: Double, val s1: Double, val dep: Double, val z0: Double); val webs = ArrayList<Web>()
        for ((k, br) in braces.withIndex()) {
            val (bst, bId) = br
            val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(bst, x.profiles)
            fun dl(p: D3): Double { val v = p - ma.c1; return v.add(ma.a, -(v dot ma.a)).length() }
            val near = dl(mb.c1) <= dl(mb.c2); val e = if (near) mb.c1 else mb.c2; val d = ((if (near) mb.c2 else mb.c1) - e).normalize()
            val fa = faceToward(ma, e, d); val n = fa.n; val f0 = fa.pc.add(n, fa.off); val dn = d dot n
            val w = e.add(d, ((f0 - e) dot n) / (if (abs(dn) > 1e-9) dn else 1.0))
            if (gf == null) { var g0 = d cross n; if (g0.length() < 1e-6) g0 = ma.a; g0 = g0.normalize(); gf = Joints.Frame3(w, (n cross g0).normalize(), n) }
            val gF = gf!!; val g = gF.z; val pIn = (g cross d).normalize(); val bf = Joints.Frame3(w, d, pIn); val z0 = (w - gF.o) dot g
            val sfx = if (k == 0) "" else "2"; fun pick(key: String) = if (blank(q[key + sfx + "105"])) q[key + "105"] else q[key + sfx + "105"]
            val nA = max(1, jsInt(num(pick("bn"), 2.0))); val spA = FamT37.list(txt(pick("bsp")), nA, 60.0); val nL = max(1, jsInt(num(pick("ln"), 2.0))); val spL = FamT37.list(txt(pick("lsp")), nL, 100.0)
            val be = num(q["be105"], 40.0); val le = num(q["le105"], 40.0); val totA = spA.sum(); val totL = spL.sum()
            val dep = if (num(q["td105"], 0.0) > 0) num(q["td105"], 0.0) else totA + 2 * be; val lt = if (num(q["tl105"], 0.0) > 0) num(q["tl105"], 0.0) else totL + 2 * le
            val sinT = max(0.15, abs(dn)); val cosT = sqrt(max(0.0, 1 - sinT * sinT)); val te = (dep / 2 * cosT + num(q["bd105"], 20.0)) / sinT; val s1 = te + lt
            fun half(dir: D3): Double = (abs(dir dot mb.eh) * mb.h + abs(dir dot mb.es) * mb.b) / 2
            val fy = half(pIn) + fo; val fz = half(g) + fo
            x.cut(bId, Joints.box3(w, d, pIn, -BIG, s1 + tf, -5000.0, 5000.0, -5000.0, 5000.0))
            x.plate("TEE", bf.box(s1, s1 + tf, -fy, fy, z0 - fz, z0 + fz), tf)
            webs += Web(bf, te, s1, dep, z0)
            x.weld("Tee flange to brace", a, if (mb.kind == "O") PI * mb.h else 2 * (mb.h + mb.b))
            x.weld("Tee web to tee flange", a, 2 * dep)
            val rs = arrayListOf(totA / 2); for (s in spA) rs += rs.last() - s
            val xs = arrayListOf(te + le); for (s in spL) xs += xs.last() + s
            val stg = jsInt(num(q["st105"], 0.0)); var keep = ArrayList<Pair<Double, Double>>()
            for ((i, r) in rs.withIndex()) for ((j, xx) in xs.withIndex()) { if (stg == 1 && (i + j) % 2 != 0) continue; if (stg == 2 && (i + j) % 2 == 0) continue; keep += r to xx }
            if (keep.isEmpty()) { keep = ArrayList(); for (r in rs) for (xx in xs) keep += r to xx }
            val zv = g * zs; val bl = keep.map { (r, xx) -> bf.p(xx, r, z0 - zs * (tw / 2 + 0.1)) }
            for ((r, xx) in keep) holes += stCyl(bf.p(xx, r, z0 - zs * (tw / 2 + 1)), zv, (bolt + tol) / 2, tw + tg + 2, 24)
            groups += Triple(x.group(bl, zv, bolt, tw + tg), bl.size, tw + tg + 2 * bolt)
            for (s in listOf(te - 10, s1 - gp)) for (r in listOf(-dep / 2 - ge, dep / 2 + ge)) { val p = w.add(d, s).add(pIn, r) - gF.o; uv += doubleArrayOf(p dot gF.x, p dot gF.y) }
        }
        val gF = gf ?: return
        for (wb in webs) x.plate("TEE", wb.b.box(wb.te, wb.s1, -wb.dep / 2, wb.dep / 2, wb.z0 - tw / 2, wb.z0 + tw / 2), tw, minus = holes)
        val gfo = num(q["gf105"], 15.0); val u0 = uv.minOf { it[0] } - gfo; val u1 = uv.maxOf { it[0] } + gfo
        val pts = hull(uv.map { doubleArrayOf(it[0], max(0.0, it[1])) } + listOf(doubleArrayOf(u0, 0.0), doubleArrayOf(u1, 0.0)))
        x.plate("GUSSET", gF.poly(pts, zg - tg / 2, zg + tg / 2), tg, minus = holes)
        for ((gr, nb, len) in groups) x.bolts(gr, nb, len, bolt)
        x.weld("Gusset to main part", a, 2 * (u1 - u0))
    }
}
