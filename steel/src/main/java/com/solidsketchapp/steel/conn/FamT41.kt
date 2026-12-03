package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild.Companion.str
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign

/**
 * v70 T41 · Cranked beam (41) (web `web/v70/t41.js`, section `// == T41 ==`; docs/steel/PARITY.md "T41"). v69 built T41 as the WF mitre
 * ([FamWF], both members cut on the knee's bisector, no plates or bolts). Tekla's 41: both members cut on the knee plane with an end plate on
 * each, bolted through both (rows between the flanges' inner faces, Middle across), plated haunches on the secondary (1) and on the main part
 * (2) (a web triangle and a flange plate inside its hypotenuse, or from a haunch profile), a stiffener square to each member at its haunch
 * tip, sniped clear of the root radius. Only for components saved after v70 (`t41 = 1`) on two I members whose webs lie in the knee's plane.
 */
object FamT41 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T41" && num(x, "t41", 0.0) == 1.0 && x.b != null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] as? JsonPrimitive ?: return true; return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }
    private fun or(v: Double?, d: Double) = if (v == null || v == 0.0 || v.isNaN()) d else v
    private fun dd(a: Double, b: Double) = doubleArrayOf(a, b)
    private fun paint(x: FamCtx, st: JsonObject) = x.profiles.lookup(st.str("prof") ?: "")?.P?.takeIf { it != 0.0 && !it.isNaN() } ?: 1.4

    /** 2D: where the line p + t d meets the line q + s e. */
    private fun meet(p: DoubleArray, d: DoubleArray, q: DoubleArray, e: DoubleArray): DoubleArray? { val den = d[0] * e[1] - d[1] * e[0]; if (abs(den) < 1e-12) return null
        val t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den; return dd(p[0] + d[0] * t, p[1] + d[1] * t) }

    private data class Quad(val q: DoubleArray, val d: DoubleArray, val p: DoubleArray, val side: Char)
    private class Haunch(val l: Double, val d: Double, val q: DoubleArray, val dir: DoubleArray, val p: DoubleArray, val side: Char)

    fun gen(x: FamCtx): Boolean {
        val b = x.b!!; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(b, x.profiles); if (ma.kind != "I" || mb.kind != "I") return false
        var n = ma.a cross mb.a; if (n.length() < 0.05) return false; n = n.normalize()
        if (abs(ma.eh dot n) > 0.01 || abs(mb.eh dot n) > 0.01) return false
        val w0 = ma.c1 - mb.c1; val bb = ma.a dot mb.a; val ddd = ma.a dot w0; val ee = mb.a dot w0; val den = (1 - bb * bb).let { if (it == 0.0) 1e-9 else it }
        val pa = ma.c1.add(ma.a, (bb * ee - ddd) / den); val pb = mb.c1.add(mb.a, (ee - bb * ddd) / den); if (pa.distanceTo(pb) > 1.0) return false; val j0 = (pa + pb) * 0.5
        val dA = ((if (ma.c1.distanceTo(j0) > ma.c2.distanceTo(j0)) ma.c1 else ma.c2) - j0).normalize()
        val dB = ((if (mb.c1.distanceTo(j0) > mb.c2.distanceTo(j0)) mb.c1 else mb.c2) - j0).normalize()
        val nb = (dA - dB).normalize(); val wv = (n cross nb).normalize(); val f = Joints.Frame3(j0, nb, wv)
        fun v2(v: D3) = dd(v dot nb, v dot wv)
        val a2 = v2(dA); val b2 = v2(dB)
        fun perp(d: DoubleArray, o: DoubleArray): DoubleArray { val k = o[0] * d[0] + o[1] * d[1]; val p = dd(o[0] - k * d[0], o[1] - k * d[1]); val l = hypot(p[0], p[1]); return dd(p[0] / l, p[1] / l) }
        val pA = perp(a2, b2); val pB = perp(b2, a2)
        fun face(p: DoubleArray, d: DoubleArray, k: Double): DoubleArray { val px = p[0] * k; val py = p[1] * k; return dd(0.0, py - px * d[1] / d[0]) }
        val hA = ma.h; val hB = mb.h; val tfA = ma.tf; val tfB = mb.tf
        val qAi = face(pA, a2, hA / 2); val qAo = face(pA, a2, -hA / 2); val qBi = face(pB, b2, hB / 2); val qBo = face(pB, b2, -hB / 2)
        val sIn = sign(qAi[1] - qAo[1]).let { if (it == 0.0) 1.0 else it }
        val yOut = if (sIn > 0) min(qAo[1], qBo[1]) else max(qAo[1], qBo[1]); val yIn = if (sIn > 0) max(qAi[1], qBi[1]) else min(qAi[1], qBi[1])
        val oA = face(pA, a2, -hA / 2 + tfA)[1]; val oB = face(pB, b2, -hB / 2 + tfB)[1]; val iA = face(pA, a2, hA / 2 - tfA)[1]; val iB = face(pB, b2, hB / 2 - tfB)[1]
        val cOut = if (sIn > 0) max(oA, oB) else min(oA, oB); val cIn = if (sIn > 0) min(iA, iB) else max(iA, iB)
        val hp = if (blank(x, "hprof")) null else x.profiles.lookup(x.s("hprof").trim())
        val vt = hp?.tw ?: num(x, "hvt", 10.0); val ht = hp?.tf ?: num(x, "hht", 10.0); val hbw = hp?.b ?: min(ma.b, mb.b)
        val hs = listOf(Haunch(num(x, "hL1", 0.0), num(x, "hD1", 0.0), qBi, b2, pB, 'B'), Haunch(num(x, "hL2", 0.0), num(x, "hD2", 0.0), qAi, a2, pA, 'A')).filter { it.l > 0 && it.d > 0 && vt > 0 }
        val t1 = num(x, "tp1", 20.0); val t2 = num(x, "tp2", 20.0)
        var yHi = yIn; for (h in hs) { val x0 = if (h.side == 'A') t1 else -t2; val y = h.q[1] + x0 * h.dir[1] / h.dir[0] + sIn * h.d; yHi = if (sIn > 0) max(yHi, y) else min(yHi, y) }
        val eo = num(x, "eo", 10.0); val ei = num(x, "ei", 10.0); val pw = num(x, "pwb", max(ma.b, mb.b) + 20)
        var y0 = yOut - sIn * eo; var y1 = yHi + sIn * ei
        if (!blank(x, "plb") && num(x, "plb", 0.0) > 0) { val ym = (y0 + y1) / 2; val l = num(x, "plb", 0.0); y0 = ym - sIn * l / 2; y1 = ym + sIn * l / 2 }
        x.cut(x.aId, f.box(-BIG, t1, -BIG, BIG, -BIG, BIG)); x.cut(bId, f.box(-t2, BIG, -BIG, BIG, -BIG, BIG))
        val e1 = f.box(0.0, t1, y0, y1, -pw / 2, pw / 2); val e2 = f.box(-t2, 0.0, y0, y1, -pw / 2, pw / 2)
        val nr = max(0, num(x, "nr", 4.0).toInt()); val nc = max(0, num(x, "nc", 2.0).toInt()); val cl = num(x, "cl", 40.0); val g = min(num(x, "gg", 100.0), min(ma.b, mb.b) - 50)
        val z0 = cOut + sIn * cl; val zEnd = cIn - sIn * cl; val ys = ArrayList<Double>()
        if (nr > 0) { if (blank(x, "rs")) for (i in 0 until nr) ys += if (nr > 1) z0 + (zEnd - z0) * i / (nr - 1) else (z0 + zEnd) / 2
            else { val sp = FamT37.list(x.s("rs"), nr, 90.0); var y = (z0 + zEnd) / 2 - sIn * sp.sum() / 2; ys += y; for (s in sp) { y += sIn * s; ys += y } } }
        val zs = List(nc) { i -> if (nc > 1) -g / 2 + g * i / (nc - 1) else 0.0 }
        val bl = ArrayList<D3>(); for (y in ys) for (z in zs) bl += f.p(t1 + 0.1, y, z)
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0
        if (bl.isNotEmpty()) { val grip = t1 + t2 + 2; val bg = x.group(bl, nb * -1.0, d, grip)
            x.plate("END PLATE", e1, t1, minus = bg.holes); x.plate("SEC END PLATE", e2, t2, minus = bg.holes)
            x.bolts(bg, bl.size, if (x.s("blrule") == "tekla") Fam.tkBoltLen(d, grip) else t1 + t2 + 2 * d) }
        else { x.plate("END PLATE", e1, t1); x.plate("SEC END PLATE", e2, t2) }
        class Tip(val t: DoubleArray, val d: DoubleArray, val p: DoubleArray, val side: Char)
        val tips = ArrayList<Tip>()
        for (h in hs) { val x0 = if (h.side == 'A') t1 else -t2; val dv = h.dir
            val qx = dd(x0, h.q[1] + x0 * dv[1] / dv[0]); val tt = dd(qx[0] + dv[0] * h.l, qx[1] + dv[1] * h.l); val pd = dd(x0, qx[1] + sIn * h.d)
            val hyp = dd(tt[0] - pd[0], tt[1] - pd[1]); val hl = hypot(hyp[0], hyp[1]); var m = dd(-hyp[1] / hl, hyp[0] / hl)
            if ((qx[0] - pd[0]) * m[0] + (qx[1] - pd[1]) * m[1] < 0) m = dd(-m[0], -m[1])
            val pi = dd(pd[0] + m[0] * ht, pd[1] + m[1] * ht); val pdi = meet(pi, hyp, pd, dd(0.0, 1.0)) ?: continue; val ti = meet(pi, hyp, qx, dv) ?: continue
            x.plate("HAUNCH WEB", f.poly(listOf(qx, ti, pdi), -vt / 2, vt / 2), vt)
            x.plate("HAUNCH FLANGE", f.poly(listOf(pd, tt, ti, pdi), -hbw / 2, hbw / 2), ht); tips += Tip(tt, dv, h.p, h.side) }
        for ((q, dv, p, side) in listOf(Quad(qBi, b2, pB, 'B'), Quad(qAi, a2, pA, 'A'))) { if (tips.any { it.side == side }) continue
            val x0 = if (side == 'A') t1 else -t2; val tS = num(x, if (side == 'A') "cst" else "bst", 0.0); if (!(tS > 0)) continue
            val qx = dd(x0, q[1] + x0 * dv[1] / dv[0]); tips += Tip(dd(qx[0] + dv[0] * tS / 2, qx[1] + dv[1] * tS / 2), dv, p, side) }
        var nA = 0; var nB = 0
        for (tp in tips) { val mm = if (tp.side == 'A') ma else mb; val t = if (tp.side == 'A') num(x, "cst", 0.0) else num(x, "bst", 0.0); if (!(t > 0)) continue
            val h = mm.h; val tf = mm.tf; val tw = mm.tw; val bw = mm.b; val r = mm.r; val p = tp.p; val dv = tp.d; val c = dd(tp.t[0] - p[0] * h / 2, tp.t[1] - p[1] * h / 2)
            fun at(k: Double, sg: Double) = dd(c[0] + p[0] * k + dv[0] * sg * t / 2, c[1] + p[1] * k + dv[1] * sg * t / 2)
            val poly = listOf(at(-h / 2 + tf, -1.0), at(-h / 2 + tf, 1.0), at(h / 2 - tf, 1.0), at(h / 2 - tf, -1.0))
            for (sz in listOf(-1, 1)) { val body = f.poly(poly, if (sz > 0) tw / 2 else -bw / 2 + 5, if (sz > 0) bw / 2 - 5 else -tw / 2)
                val sn = if (r > 0) listOf(-h / 2 + tf - 1 to -h / 2 + tf + r, h / 2 - tf - r to h / 2 - tf + 1).map { (k0, k1) ->
                    f.poly(listOf(at(k0, -2.0), at(k0, 2.0), at(k1, 2.0), at(k1, -2.0)), if (sz > 0) tw / 2 - 1 else -tw / 2 - r, if (sz > 0) tw / 2 + r else -tw / 2 + 1) } else emptyList()
                x.plate(if (tp.side == 'A') "COLUMN STIFFENER" else "BEAM STIFFENER", body, t, minus = sn); if (tp.side == 'A') nA++ else nB++ } }
        val aq = x.n("a").takeIf { it != 0.0 && !it.isNaN() }; val a5 = min(5.0, aq ?: 5.0)
        x.weld("Main part to plate", aq ?: 6.0, paint(x, x.a) * 1000); x.weld("Secondary to sec plate", aq ?: 6.0, paint(x, b) * 1000)
        for (h in hs) x.weld("Haunch", a5, 2 * (h.l + h.d))
        if (nA > 0) x.weld("Column stiffeners", a5, nA * 2 * ((ma.h - 2 * ma.tf) + (ma.b - ma.tw) / 2))
        if (nB > 0) x.weld("Beam stiffeners", a5, nB * 2 * ((mb.h - 2 * mb.tf) + (mb.b - mb.tw) / 2))
        return true
    }
}
