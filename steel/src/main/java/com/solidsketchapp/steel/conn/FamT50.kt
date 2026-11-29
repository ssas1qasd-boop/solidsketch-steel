package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max

/**
 * v70 T50 · Double plate (50) (web `web/v70/t50.js`, section `// == T50 ==`; docs/steel/PARITY.md "T50"). v69 had an End plate with a
 * front plate on ONE secondary; Tekla's 50 (conn_50_help) joins a column top and two rafters: a lower column end plate on the column, an
 * upper column end plate on it ("Web Bolts" vertical through both, in the column's open quadrants by default), the two rafters' end plates
 * back to back over the column centre ("Flange Blt" horizontal through both). Not built: stiffeners, ear plates. Only for components saved
 * after v70 (`t50 = 1`, three parts); older ones keep v69's end plate ([Fam.ep]).
 */
object FamT50 {
    private const val BIG = 60000.0   // v69 v49Big

    fun applies(x: FamCtx): Boolean = x.conn?.type == "T50" && num(x, "t50", 0.0) == 1.0 && x.b != null && x.b2 != null

    /** web `num(v, d)`: blank / missing / not a number → d. */
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    /** Returns false when the rafters are not on opposite sides of the column (then v69's End plate path runs). */
    fun gen(x: FamCtx): Boolean {
        val m = Joints.mf(x.a, x.profiles); val r1 = Joints.mf(x.b!!, x.profiles); val r2 = Joints.mf(x.b2!!, x.profiles)
        val top = if (m.c1.z >= m.c2.z) m.c1 else m.c2; val low = if (top === m.c1) m.c2 else m.c1; val zd = (top - low).normalize()
        fun far(r: MemberFrame) = if ((r.c1 - top).length() >= (r.c2 - top).length()) r.c1 else r.c2
        var xv = far(r1) - top; xv = xv.add(zd, -(xv dot zd)); if (xv.length() < 1e-6) return false; val xd = xv.normalize()
        if (((far(r2) - top) dot xd) > -1e-6) return false
        val yd = (zd cross xd).normalize(); val f = Joints.Frame3(top, xd, yd)
        fun ext(d: D3) = abs(m.eh dot d) * m.h + abs(m.es dot d) * m.b
        val colX = ext(xd); val colY = ext(yd); val hAlongX = abs(m.eh dot xd) >= abs(m.es dot xd)
        val tc = num(x, "tc", 10.0); val tb = num(x, "tb", 10.0); val p4 = num(x, "p4", 0.0); val p5 = num(x, "p5", 0.0); val p6 = num(x, "p6", 10.0)
        val bw = num(x, "pw", max(r1.b, r2.b)); val lx = num(x, "cph", colX + 2 * p6); val wy = num(x, "cpb", max(colY + 2 * p6, bw))
        val zL = tc; val zU0 = tc + p5; val zU = zU0 + tc; val x1o = p4 / 2 + tb; val x2o = p4 / 2 + tb
        fun topAt(r: MemberFrame, xp: Double): Double { val d = (r.c2 - r.c1).normalize(); var zt = Double.NEGATIVE_INFINITY
            for (sh in listOf(-1, 1)) for (ss in listOf(-1, 1)) { val c = r.c1.add(r.eh, sh * r.h / 2).add(r.es, ss * r.b / 2)
                val dx = d dot xd; if (abs(dx) < 1e-9) continue; val s = (xp - ((c - top) dot xd)) / dx; zt = max(zt, (c.add(d, s) - top) dot zd) }
            return zt }
        val p2 = num(x, "p2", -20.0); val zt1 = topAt(r1, x1o) + p2; val zt2 = topAt(r2, -x2o) + p2
        // the flange bolts: horizontal through end plate 1 and end plate 2 (heads on end plate 1's outer face)
        val zt = minOf(zt1, zt2); val e = num(x, "e", 35.0); val side = num(x, "side", 30.0); var n = num(x, "rows", 0.0).toInt()
        if (n < 1) { val pv = num(x, "pitch", 0.0); n = if (pv > 0) max(1, floor((zt - zU - 2 * e) / pv + 1e-9).toInt() + 1) else max(2, Fam.tkRows(zt - zU)) }
        val ps = Fam.pitches(x, n); if (x.s("pitches").trim().isNotEmpty()) n = ps.size + 1
        val ys = ArrayList<Double>(); ys += zt - e
        for (i in 1 until n) ys += ys[i - 1] - (ps.getOrNull(i - 1)?.takeIf { it != 0.0 } ?: ps.lastOrNull()?.takeIf { it != 0.0 } ?: 70.0)
        val g = num(x, "gauge", bw - 2 * side); val tkL = x.s("blrule") == "tekla"
        val gripF = 2 * tb + p4 + (if (tkL) 0.0 else 2.0)
        val blF = ArrayList<D3>(); for (z in ys) for (y in listOf(-g / 2, g / 2)) blF += f.p(x1o + (if (tkL) 0.0 else 0.1), y, z)
        val bF = x.group(blF, -xd, x.n("bolt"), gripF)
        // the web bolts: vertical through the upper and lower column end plates, in the column's open quadrants by default
        val wd = num(x, "wbolt", x.n("bolt")); val nx = max(1, num(x, "wnx", 2.0).toInt()); val ny = max(1, num(x, "wny", 2.0).toInt())
        val dH = max(60.0, m.h - 2 * (m.tf + 35)); val dB = max(m.tw + 60, m.b / 2)
        val sx = num(x, "wsx", if (hAlongX) dH else dB); val sy = num(x, "wsy", if (hAlongX) dB else dH)
        val gripW = 2 * tc + p5 + (if (tkL) 0.0 else 2.0)
        val blW = ArrayList<D3>(); for (i in 0 until nx) for (jj in 0 until ny) blW += f.p((i - (nx - 1) / 2.0) * sx, (jj - (ny - 1) / 2.0) * sy, zU + (if (tkL) 0.0 else 0.1))
        val bW = x.group(blW, -zd, wd, gripW)
        // the rafters end on their end plates' outer faces
        x.cut(x.bId!!, f.box(-BIG, x1o, -BIG, BIG, -BIG, BIG)); x.cut(x.b2Id!!, f.box(-x2o, BIG, -BIG, BIG, -BIG, BIG))
        x.plate("COLUMN END PLATE", f.box(-lx / 2, lx / 2, -wy / 2, wy / 2, 0.0, zL), tc, minus = bW.holes)
        x.plate("COLUMN END PLATE", f.box(-lx / 2, lx / 2, -wy / 2, wy / 2, zU0, zU), tc, minus = bW.holes)
        x.plate("END PLATE", f.box(p4 / 2, x1o, -bw / 2, bw / 2, zU, zt1), tb, minus = bF.holes)
        x.plate("END PLATE", f.box(-x2o, -p4 / 2, -bw / 2, bw / 2, zU, zt2), tb, minus = bF.holes)
        x.bolts(bF, blF.size, if (tkL) Fam.tkBoltLen(x.n("bolt"), gripF) else gripF + 2 * x.n("bolt"))
        x.bolts(bW, blW.size, if (tkL) Fam.tkBoltLen(wd, gripW) else gripW + 2 * wd, d = wd)
        x.weld("Column end plate to column", x.n("a"), 2 * (colX + colY), listOf(f.p(-colX / 2, -colY / 2, 0.0), f.p(colX / 2, -colY / 2, 0.0), f.p(colX / 2, colY / 2, 0.0), f.p(-colX / 2, colY / 2, 0.0)))
        for ((xo, r, zz) in listOf(Triple(x1o, r1, zt1), Triple(-x2o, r2, zt2))) {
            x.weld("Beam to end plate", x.n("a"), 2 * r.h + 4 * r.b, listOf(f.p(xo, -r.b / 2, zU), f.p(xo, r.b / 2, zU), f.p(xo, r.b / 2, zz), f.p(xo, -r.b / 2, zz)))
            x.weld("End plate to column end plate", x.n("a"), 2 * bw, listOf(f.p(xo, -bw / 2, zU), f.p(xo, bw / 2, zU)))
        }
        return true
    }
}
