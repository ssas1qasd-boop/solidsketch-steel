package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T71 · U.S. Base plate connection (71) (web `web/v70/t71.js`, section `// == T71 ==`; docs/steel/PARITY.md "T71"). v69 had the BP
 * family's column-foot base plate (one pick). Tekla's 71 (two videos): main part = the BEAM, secondary = the COLUMN standing on it; the base
 * plate on the beam's top flange under the column (b along the beam, h across), bolted through the flange (cols across at gauge, rows along
 * at the spacing list `pitch`); beam web stiffeners on both sides of the web under the column flanges (chamfer at least the root radius);
 * column stiffeners 3 / 6 on the column web line outside its flanges. The column is cut at the plate's top. Only for `t71 = 1` with two
 * parts; otherwise [FamBP] (v69).
 */
object FamT71 {
    private const val BIG = 60000.0   // v69 v49Big

    fun applies(x: FamCtx): Boolean = x.conn?.type == "T71" && num(x, "t71", 0.0) == 1.0 && x.b != null && x.b2 == null

    private fun raw(x: FamCtx, k: String): String? { val e = x.q[k] as? JsonPrimitive ?: return null; return e.contentOrNull?.takeIf { it.isNotEmpty() } }
    private fun num(x: FamCtx, k: String, d: Double): Double { val s = raw(x, k) ?: return d; val e = x.q[k] as JsonPrimitive
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(s) else (s.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    /** The web's list71: "152.4 177.8 152.4" or "3*60"; n - 1 spacings, padded with the last one, or all = dflt. */
    private fun list71(s: String?, n: Int, dflt: Double): List<Double> {
        val out = ArrayList<Double>()
        for (tok in (s ?: "").trim().split(Regex("[\\s,]+"))) { if (tok.isEmpty()) continue
            val m = Regex("^(\\d+)\\*(-?\\d+(?:\\.\\d+)?)$").find(tok)
            if (m != null) repeat(m.groupValues[1].toInt()) { out += m.groupValues[2].toDouble() } else tok.toDoubleOrNull()?.takeIf { it.isFinite() }?.let { out += it } }
        if (out.isEmpty()) repeat(max(0, n - 1)) { out += dflt }
        while (out.size < n - 1) out += out.last()
        return out.take(max(0, n - 1))
    }

    /** Returns false when the main part is not a level beam or the secondary not a column (then v69's base plate runs). */
    fun gen(x: FamCtx): Boolean {
        val m = Joints.mf(x.a, x.profiles); val r = Joints.mf(x.b!!, x.profiles); val zd = D3.Z
        if (abs(m.a.z) > 0.2 || abs(r.a.z) < 0.8) return false
        val pc = if (r.c1.z <= r.c2.z) r.c1 else r.c2; val xd = D3(m.a.x, m.a.y, 0.0).normalize(); val yd = (zd cross xd).normalize()
        val up = m.eh * (if ((m.eh dot zd) >= 0) 1.0 else -1.0); val s0 = (pc - m.c1) dot m.a; val qq = m.c1.add(m.a, s0).add(up, m.h / 2)
        val o = D3(pc.x, pc.y, qq.z); val f = Joints.Frame3(o, xd, yd); val yW = (qq - o) dot yd
        val e0 = D3(r.eh.x, r.eh.y, 0.0); if (e0.length() < 1e-6) return false; val eh = e0.normalize(); val along = abs(eh dot xd) > 0.5
        val cX = if (along) r.h else r.b; val tfc = if (along) r.tf else 0.0
        val t = num(x, "t", 25.0); val lp = if (num(x, "bp", 0.0) > 0) num(x, "bp", 0.0) else cX + 2 * num(x, "pext", 75.0)
        val wp = if (num(x, "hp", 0.0) > 0) num(x, "hp", 0.0) else m.b
        val bp = f.box(-lp / 2, lp / 2, -wp / 2, wp / 2, 0.0, t)
        // the bolts: through the plate and the beam's top flange, centred on the column
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0
        val n = max(1, num(x, "rows", 2.0).toInt()); val nc = max(1, num(x, "cols", 2.0).toInt()); val e = num(x, "e", 40.0); val edg = max(35.0, 1.5 * d)
        val ps = list71(raw(x, "pitch"), n, if (n > 1) (lp - 2 * e) / (n - 1) else 0.0); val ls = ps.sum()
        val gg = num(x, "gauge", max(0.0, wp - 2 * edg)); val tkL = x.s("blrule") == "tekla"; val grip = t + m.tf + (if (tkL) 0.0 else 2.0)
        val bl = ArrayList<D3>(); var xx = -ls / 2
        for (i in 0 until n) { for (j in 0 until nc) bl += f.p(xx, (j - (nc - 1) / 2.0) * gg, t + (if (tkL) 0.0 else 0.1)); xx += ps.getOrElse(i) { 0.0 } }
        val bb = x.group(bl, D3(0.0, 0.0, -1.0), d, grip)
        for (h in bb.holes) x.cut(x.aId, h)
        x.cut(x.bId!!, f.box(-BIG, BIG, -BIG, BIG, -BIG, t))   // the column ends on the plate
        x.plate("BASE PLATE", bp, t, minus = bb.holes)
        x.bolts(bb, bl.size, if (tkL) Fam.tkBoltLen(d, grip) else grip + 2 * d)
        val tw = m.tw; val zT = -m.tf; val zB = -(m.h - m.tf)
        val aw = min(x.n("a").takeIf { it != 0.0 && !it.isNaN() } ?: 6.0, floor(0.7 * minOf(t, m.tw, m.tf) * 10) / 10)
        x.weld("Column to base plate", aw, perim(x) * 1000)
        // beam stiffeners: both sides of the beam web, under the column flanges (centre lines); chamfer at least the root radius (+0.5)
        val ts = num(x, "bst", 10.0)
        if (ts > 0) {
            val bw = if (num(x, "bsb", 0.0) > 0) num(x, "bsb", 0.0) else max(10.0, (m.b - m.tw) / 2 - 3)
            val hh = if (num(x, "bsh", 0.0) > 0) min(num(x, "bsh", 0.0), zT - zB) else zT - zB
            val c = minOf(max(num(x, "bsc", 15.0), m.r + 0.5), bw / 2, hh / 2)
            for (xs in listOf(-(cX / 2 - tfc / 2), cX / 2 - tfc / 2)) { val fs = Joints.Frame3(f.p(xs, 0.0, 0.0), yd, zd)
                for (sg in listOf(1.0, -1.0)) { val y0 = yW + sg * tw / 2; val y1 = yW + sg * (tw / 2 + bw); val za = zT; val zb = zT - hh
                    x.plate("BEAM STIFFENER", fs.poly(listOf(doubleArrayOf(y0, za - c), doubleArrayOf(y0 + sg * c, za), doubleArrayOf(y1, za), doubleArrayOf(y1, zb),
                        doubleArrayOf(y0 + sg * c, zb), doubleArrayOf(y0, zb + c)), -ts / 2, ts / 2), ts)
                    x.weld("Beam stiffener to beam", min(aw, floor(0.7 * min(ts, m.tw) * 10) / 10), 2 * (hh + 2 * bw)) } }
        }
        // column stiffeners 3 / 6: on the column web line, outside the flanges (towards the plate ends); chamfered at the flange and the plate
        val pos = (raw(x, "spos") ?: "").split(Regex("[\\s,]+")).filter { it.isNotEmpty() }.mapNotNull { it.toDoubleOrNull() }
        val tcs = num(x, "tcs", 6.0); val hc = num(x, "hcs", 100.0)
        for (p in pos.filter { it == 3.0 || it == 6.0 }) {
            val sg = if (p == 3.0) -1.0 else 1.0; val l0 = cX / 2; val l1 = if (num(x, "bcs", 0.0) > 0) l0 + num(x, "bcs", 0.0) else lp / 2
            val c = minOf(num(x, "ccs", 25.0), (l1 - l0) / 2, hc / 2)
            val fc = Joints.Frame3(o, if (along) xd else yd, zd)
            if (l1 - l0 > 1) {
                x.plate("STIFFENER", fc.poly(listOf(doubleArrayOf(sg * l0, t + c), doubleArrayOf(sg * (l0 + c), t), doubleArrayOf(sg * l1, t), doubleArrayOf(sg * l1, t + hc),
                    doubleArrayOf(sg * l0, t + hc)), -tcs / 2, tcs / 2), tcs)
                x.weld("Column stiffener to column and plate", min(aw, floor(0.7 * tcs * 10) / 10), 2 * ((l1 - l0) + hc))
            }
        }
        return true
    }

    private fun perim(x: FamCtx): Double = x.profiles.lookup((x.b!!["prof"] as? JsonPrimitive)?.contentOrNull ?: "")?.P?.takeIf { it != 0.0 && !it.isNaN() } ?: 1.5
}
