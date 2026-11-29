package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T14 · Column - 2 beams (14) (web `web/v70/t14.js`, section `// == T14 ==`; docs/steel/PARITY.md "T14"). v69 had the CP family's single
 * cap plate; Tekla's 14 (conn_14_help_steel) rests two beams on a column top: plates 1 / 2 = the beams' end plates back to back over the
 * column centre ("Bolts 1-2" horizontal through both), plates 3 / 4 = cap plates between the column and each beam ("Bolts 3" / "Bolts 4"
 * through the cap plate and the beam's bottom flange). "Plate 3 + 4": 2 plates (each on its beam's slope, the column chamfered twice) or
 * 1 plate (horizontal). The plates are outlines in the beams' vertical plane extruded across, exactly as the web. Only for components saved
 * after v70 (`t14 = 1`, three parts); older ones keep v69's cap plate ([FamCP]).
 */
object FamT14 {
    private const val BIG = 60000.0   // v69 v49Big

    fun applies(x: FamCtx): Boolean = x.conn?.type == "T14" && num(x, "t14", 0.0) == 1.0 && x.b != null && x.b2 != null

    /** web `num(v, d)`: blank / missing / not a number → d. */
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    private class G(val r: MemberFrame, val d: D3, val up: D3, val bot: D3, val topP: D3)
    private class Cap(val fi: Joints.Frame3, val sIn: Double, val sOut: Double, val t: Double, val k: Double, val one: Boolean, val plate: com.solidsketchapp.core.api.Mesh, val w: Double)

    /** Returns false when the beams are not on opposite sides of the column (then v69's cap plate runs). */
    fun gen(x: FamCtx): Boolean {
        val m = Joints.mf(x.a, x.profiles); val r1 = Joints.mf(x.b!!, x.profiles); val r2 = Joints.mf(x.b2!!, x.profiles)
        val top = if (m.c1.z >= m.c2.z) m.c1 else m.c2; val low = if (top === m.c1) m.c2 else m.c1; val zd = (top - low).normalize()
        fun far(r: MemberFrame) = if ((r.c1 - top).length() >= (r.c2 - top).length()) r.c1 else r.c2
        fun near(r: MemberFrame) = if ((r.c1 - top).length() < (r.c2 - top).length()) r.c1 else r.c2
        var xv = far(r1) - top; xv = xv.add(zd, -(xv dot zd)); if (xv.length() < 1e-6) return false; val xd = xv.normalize()
        if (((far(r2) - top) dot xd) > -1e-6) return false
        val yd = (zd cross xd).normalize(); val f = Joints.Frame3(top, xd, yd)
        fun ext(d: D3) = abs(m.eh dot d) * m.h + abs(m.es dot d) * m.b
        val cX = ext(xd); val cY = ext(yd)
        fun geo(r: MemberFrame): G { val d = (far(r) - near(r)).normalize(); val up = r.eh * (if ((r.eh dot zd) >= 0) 1.0 else -1.0)
            return G(r, d, up, r.c1.add(up, -r.h / 2), r.c1.add(up, r.h / 2)) }
        val g1 = geo(r1); val g2 = geo(r2)
        fun zAt(g: G, p0: D3, xp: Double): Double { val dx = g.d dot xd; if (abs(dx) < 1e-9) return (p0 - top) dot zd
            val s = (xp - ((p0 - top) dot xd)) / dx; return (p0.add(g.d, s) - top) dot zd }
        val gep = num(x, "gep", 0.0); val t1 = num(x, "t1", 10.0); val t2 = num(x, "t2", 10.0); val t3 = num(x, "t3", 15.0); val t4 = num(x, "t4", 15.0)
        val x1i = gep / 2; val x1o = x1i + t1; val x2i = -gep / 2; val x2o = x2i - t2
        val one = x.s("cpt") == "1 plate"
        val fv = Joints.Frame3(top, xd, zd)
        fun kz(g: G) = 1 / max(1e-6, abs(g.up dot zd))
        fun quad(xa: Double, xb: Double, za0: Double, zb0: Double, za1: Double, zb1: Double, w: Double) =
            fv.poly(listOf(doubleArrayOf(xa, za0), doubleArrayOf(xb, zb0), doubleArrayOf(xb, zb1), doubleArrayOf(xa, za1)), -w / 2, w / 2)
        // ---- plates 3 / 4: the cap plates
        fun side(g: G, sg: Int, t: Double, co: Double, ci: Double, bw: Double): Cap {
            val xIn = sg * ci; val xOut = sg * (cX / 2 + co); val w = if (bw > 0) bw else cY + 2 * co; val xa = min(xIn, xOut); val xb = max(xIn, xOut); val k = t * kz(g)
            val yi = (zd cross g.d).normalize()
            fun s(xp: Double) = (xp - ((g.bot - top) dot xd)) / (g.d dot xd)
            val fi = Joints.Frame3(g.bot.add(g.d, s(0.0)), g.d, yi)
            val za = zAt(g, g.bot, xa); val zb = zAt(g, g.bot, xb)
            return Cap(fi, s(xIn) - s(0.0), s(xOut) - s(0.0), t, k, false, quad(xa, xb, za - k, zb - k, za, zb, w), w)
        }
        val s3: Cap; val s4: Cap?; var zCap = 0.0
        if (!one) { s3 = side(g1, 1, t3, num(x, "co3", 0.0), num(x, "ci3", 0.0), num(x, "b3", 0.0)); s4 = side(g2, -1, t4, num(x, "co4", 0.0), num(x, "ci4", 0.0), num(x, "b4", 0.0)) }
        else {   // 1 plate: horizontal, under the lower of the two beams' bottoms over the column
            val co = num(x, "co3", 0.0); val w = if (num(x, "b3", 0.0) > 0) num(x, "b3", 0.0) else cY + 2 * co
            zCap = minOf(zAt(g1, g1.bot, 0.0), zAt(g1, g1.bot, cX / 2 + co), zAt(g2, g2.bot, 0.0), zAt(g2, g2.bot, -cX / 2 - co))
            s3 = Cap(f, 0.0, 0.0, t3, 0.0, true, f.box(-cX / 2 - co, cX / 2 + co, -w / 2, w / 2, zCap - t3, zCap), w); s4 = null
        }
        // ---- plates 1 / 2: the end plates between the beam's bottom face - eb and top face + et (h given: from the top down)
        val bw1 = num(x, "b1", r1.b); val bw2 = num(x, "b2", r2.b); val h1 = num(x, "h1", 0.0); val h2 = num(x, "h2", 0.0)
        fun epq(g: G, xa: Double, xb: Double, et: Double, eb: Double, h: Double, bw: Double): Pair<DoubleArray, com.solidsketchapp.core.api.Mesh> {
            val k = kz(g)
            fun zt(xx: Double) = zAt(g, g.topP, xx) + et * k
            fun zb(xx: Double) = if (h > 0) zt(xx) - h * k else zAt(g, g.bot, xx) - eb * k
            return doubleArrayOf(zb(xa), zb(xb), zt(xa), zt(xb)) to quad(xa, xb, zb(xa), zb(xb), zt(xa), zt(xb), bw) }
        val e1 = epq(g1, x1i, x1o, num(x, "et1", 0.0), num(x, "eb1", 0.0), h1, bw1); val e2 = epq(g2, x2o, x2i, num(x, "et2", 0.0), num(x, "eb2", 0.0), h2, bw2)
        val z1b = e1.first[1]; val z1t = e1.first[3]; val z2b = e2.first[0]; val z2t = e2.first[2]
        // ---- Bolts 1-2: horizontal through both end plates (heads on plate 1's outer face)
        val tkL = x.s("blrule") == "tekla"; val bTop = min(zAt(g1, g1.topP, x1o), zAt(g2, g2.topP, x2o))
        var n = max(1, num(x, "rows", 2.0).toInt()); val ps = Fam.pitches(x, n); if (x.s("pitches").trim().isNotEmpty()) n = ps.size + 1
        val ys = ArrayList<Double>(); ys += bTop - num(x, "e", 50.0)
        for (i in 1 until n) ys += ys[i - 1] - (ps.getOrNull(i - 1)?.takeIf { it != 0.0 } ?: ps.lastOrNull()?.takeIf { it != 0.0 } ?: 70.0)
        val edg = max(35.0, 1.5 * x.n("bolt")); val nc = max(1, num(x, "cols", 2.0).toInt()); val gg = num(x, "gauge", max(0.0, min(bw1, bw2) - 2 * edg))
        val grip12 = t1 + t2 + gep + (if (tkL) 0.0 else 2.0)
        val bl12 = ArrayList<D3>(); for (z in ys) for (j in 0 until nc) bl12 += f.p(x1o + (if (tkL) 0.0 else 0.1), (j - (nc - 1) / 2.0) * gg, z)
        val b12 = x.group(bl12, -xd, x.n("bolt"), grip12)
        // ---- Bolts 3 / 4: through the cap plate and the beam's bottom flange (heads under the cap plate)
        fun capBolts(s: Cap, g: G, k: String, bid: String): BoltGroup {
            val nb = max(1, num(x, k + "n", 2.0).toInt()); val pb = num(x, k + "p", 70.0); val eb = num(x, k + "e", 40.0); val cb = max(1, num(x, k + "c", 2.0).toInt()); val gb = num(x, k + "g", max(0.0, min(g.r.b, s.w) - 2 * edg))
            val grip = s.t + g.r.tf + (if (tkL) 0.0 else 2.0); val bl = ArrayList<D3>(); val dir: D3
            if (s.one) { val sg = if (g === g1) 1 else -1; val xo = sg * (cX / 2 + num(x, "co3", 0.0))
                for (i in 0 until nb) for (j in 0 until cb) bl += f.p(xo - sg * (eb + i * pb), (j - (cb - 1) / 2.0) * gb, zCap - s.t - (if (tkL) 0.0 else 0.1)); dir = zd }
            else { val sO = max(s.sIn, s.sOut)
                for (i in 0 until nb) for (j in 0 until cb) bl += s.fi.p(sO - eb - i * pb, (j - (cb - 1) / 2.0) * gb, -s.t - (if (tkL) 0.0 else 0.1)); dir = g.up }
            val bb = x.group(bl, dir, x.n("bolt"), grip); for (hc in bb.holes) x.cut(bid, hc)
            x.bolts(bb, bl.size, if (tkL) Fam.tkBoltLen(x.n("bolt"), grip) else grip + 2 * x.n("bolt")); return bb
        }
        val b3 = capBolts(s3, g1, "b3", x.bId!!); val b4 = capBolts(s4 ?: s3, g2, "b4", x.b2Id!!)
        // ---- cuts: the beams end on their end plates' outer faces; the column under the cap plate(s)
        x.cut(x.bId!!, f.box(-BIG, x1o, -BIG, BIG, -BIG, BIG)); x.cut(x.b2Id!!, f.box(x2o, BIG, -BIG, BIG, -BIG, BIG))
        if (one) { x.cut(x.bId!!, f.box(-BIG, BIG, -BIG, BIG, -BIG, zCap)); x.cut(x.b2Id!!, f.box(-BIG, BIG, -BIG, BIG, -BIG, zCap)); x.cut(x.aId, f.box(-BIG, BIG, -BIG, BIG, zCap - t3, BIG)) }
        else {   // the column chamfered twice: above plate 3's underside on the +X side, above plate 4's underside on the -X side
            val hh = 1e5
            fun zu(s: Cap, g: G, xx: Double) = zAt(g, g.bot, xx) - s.k
            x.cut(x.aId, fv.poly(listOf(doubleArrayOf(0.0, zu(s3, g1, 0.0)), doubleArrayOf(cX, zu(s3, g1, cX)), doubleArrayOf(cX, hh), doubleArrayOf(0.0, hh)), -BIG, BIG))
            x.cut(x.aId, fv.poly(listOf(doubleArrayOf(-cX, zu(s4!!, g2, -cX)), doubleArrayOf(0.0, zu(s4, g2, 0.0)), doubleArrayOf(0.0, hh), doubleArrayOf(-cX, hh)), -BIG, BIG))
        }
        x.plate("END PLATE", e1.second, t1, minus = b12.holes); x.plate("END PLATE", e2.second, t2, minus = b12.holes)
        if (s4 != null) { x.plate("CAP PLATE", s3.plate, t3, minus = b3.holes); x.plate("CAP PLATE", s4.plate, t4, minus = b4.holes) }
        else x.plate("CAP PLATE", s3.plate, t3, minus = b3.holes + b4.holes)
        x.bolts(b12, bl12.size, if (tkL) Fam.tkBoltLen(x.n("bolt"), grip12) else grip12 + 2 * x.n("bolt"))
        val tmn = (listOf(t1, t2, t3) + (if (s4 != null) listOf(t4) else emptyList())).minOf { Math.round(it * 10) / 10.0 }
        val aw = min(x.n("a").takeIf { it != 0.0 && !it.isNaN() } ?: 6.0, Math.floor(0.7 * tmn * 10) / 10)   // web: no bigger than the rule check allows on the thinnest plate
        x.weld("Cap plate to column", aw, 2 * (cX + cY), listOf(f.p(-cX / 2, -cY / 2, 0.0), f.p(cX / 2, -cY / 2, 0.0), f.p(cX / 2, cY / 2, 0.0), f.p(-cX / 2, cY / 2, 0.0)))
        for ((xo, r, zz) in listOf(Triple(x1o, r1, z1b to z1t), Triple(x2o, r2, z2b to z2t)))
            x.weld("Beam to end plate", aw, 2 * r.h + 4 * r.b, listOf(f.p(xo, -r.b / 2, zz.first), f.p(xo, r.b / 2, zz.first), f.p(xo, r.b / 2, zz.second), f.p(xo, -r.b / 2, zz.second)))
        return true
    }
}
