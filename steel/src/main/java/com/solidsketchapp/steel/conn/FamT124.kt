package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Prism
import com.solidsketchapp.steel.geom.Region
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * v70 T124 (web/v70/t124.js): Tekla's Round joining plates (124) for components saved after v70 (`t124: 1`): a base plate on each part end,
 * back to back at the joint (round or square; square to the main part, the secondary part or the bisector), each part through its plate's
 * hole (or stopping on the plate when it is at an angle to it or the hole is smaller), tube stiffeners around each part with three chamfers,
 * one bolt between every two stiffeners on the bolt circle.
 */
object FamT124 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T124" && raw(x, "t124") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba0 = ma.c1; var bb0 = mb.c1; var aIs1 = true; var bIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for ((bi, b) in listOf(mb.c1, mb.c2).withIndex()) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba0 = a; bb0 = b; aIs1 = ai == 0; bIs1 = bi == 0 } }
        val o = (ba0 + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val bFar = if (bIs1) mb.c2 else mb.c1
        val dA = (ba0 - aFar).normalize(); val dB = (bFar - bb0).normalize()
        val bpd = txt(q["bpd"])
        val nP = if (bpd == "sec") dB else if (bpd == "bisect") (dA + dB).normalize() else dA
        val yd = ma.eh.add(nP, -(ma.eh dot nP)).normalize(); val f = Joints.Frame3(o, nP, yd)
        val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0); val tp = num(q["tp"], 20.0); val wg = num(q["wg"], 0.0)
        val n = max(1, num(q["ns"], 4.0).toInt()); val ba = num(q["ba"], 0.0) * PI / 180
        val dAd = max(ma.h, ma.b); val dBd = max(mb.h, mb.b); val dm = max(dAd, dBd)
        val bc = num(q["bcd"], dm + 4 * bolt); val dp = num(q["bpw"], bc + 4 * bolt); val sq = txt(q["bps"]) == "square"
        val ch1 = num(q["ch1"], 10.0); val ch2 = num(q["ch2"], 10.0); val ch3 = num(q["ch3"], 10.0); val a = num(q["a"], 6.0)
        fun dir(th: Double) = (yd * cos(th)).add(f.z, sin(th))
        fun disk(x0: Double, x1: Double): Mesh = if (sq) f.box(x0, x1, -dp / 2, dp / 2, -dp / 2, dp / 2)
            else Prism.extrude(Region(List(40) { i -> doubleArrayOf(dp / 2 * cos(i * PI / 20), dp / 2 * sin(i * PI / 20)) }), x1 - x0, Prism.Frame(f.p(x0, 0.0, 0.0), yd, f.z, nP))
        val bl = ArrayList<D3>(); for (i in 0 until n) { val u = dir(ba + (i + 0.5) * 2 * PI / n); bl += f.p(-tp - 0.1, 0.0, 0.0).add(u, bc / 2) }
        val bg = x.group(bl, nP, bolt, 2 * tp + 2)
        for (side in 0..1) {
            val s = if (side == 0) -1.0 else 1.0; val pid = if (side == 0) x.aId else bId; val d = if (side == 0) dAd else dBd; val k = if (side == 0) "1" else "2"
            val r = d / 2; val id = num(q["id$k"], d + tol); val dP = if (side == 0) -dA else dB; val cA = abs(dP dot nP)
            val tilt = sqrt(max(0.0, 1 - cA * cA)) > 1e-6 * cA
            val through = id >= d - 0.01 && !tilt
            val pn = if (side == 0) ba0 else bb0; val ck = pn.add(dP, ((o - pn) dot nP) / (dP dot nP)); fun fk(x0: Double) = ck.add(nP, x0)
            val xe = if (through) wg else tp + wg
            if (side == 0) x.cut(pid, f.box(-xe, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)) else x.cut(pid, f.box(-BIG, xe, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
            val minus = ArrayList<Mesh>(); if (id > 0) minus += stCyl(fk(-tp - 1), nP, id / 2, 2 * tp + 2, 40); minus += bg.holes
            x.plate("BASE PLATE", disk(if (side == 0) -tp else 0.0, if (side == 0) 0.0 else tp), tp, minus = minus)
            x.weld("Part to base plate", a, PI * d)
            val ts = num(q["ts$k"], if (k == "2") num(q["ts1"], 10.0) else 10.0); if (ts <= 0) continue
            val sb = num(q["sb$k"], if (k == "2" && !blank(q["sb1"])) StBuild.jsNum(q["sb1"]!!) else dp / 2 - d / 2)
            val sh = num(q["sh$k"], if (k == "2" && !blank(q["sh1"])) StBuild.jsNum(q["sh1"]!!) else 2 * sb)
            val c1 = min(ch1, sb); val c2 = min(ch2, sh); val c3 = min(min(ch3, sb), sh)
            for (i in 0 until n) {
                val u = dir(ba + i * 2 * PI / n)
                val l = ((u cross nP) * s).normalize()
                fun out(rr: Double, t: Double): Boolean {
                    for (y in listOf(-ts / 2, 0.0, ts / 2)) { val p = fk(s * (tp + t)).add(u, rr).add(l, y) - pn; if (p.add(dP, -(p dot dP)).length() < r) return false }
                    return true
                }
                fun edge(t: Double): Double {
                    if (!tilt) return r
                    var lo = 0.0; var hi = 4 * r; repeat(40) { val m = (lo + hi) / 2; if (out(m, t)) hi = m else lo = m }
                    return hi + 0.3
                }
                val r0 = edge(0.0)
                val inner = if (tilt) List(13) { j -> sh - j * (sh - c3) / 12 }.map { t -> doubleArrayOf(edge(t), t) } else listOf(doubleArrayOf(r, sh), doubleArrayOf(r, c3))
                val rawPts = listOf(inner.last(), doubleArrayOf(r0 + c3, 0.0), doubleArrayOf(r0 + sb, 0.0), doubleArrayOf(r0 + sb, c2), doubleArrayOf(edge(sh) + c1, sh)) + inner.dropLast(1)
                val pts = ArrayList<DoubleArray>()
                for (p in rawPts) { val lp = pts.lastOrNull(); if (lp == null || hypot(lp[0] - p[0], lp[1] - p[1]) > 1e-6) pts += p }
                if (hypot(pts[0][0] - pts.last()[0], pts[0][1] - pts.last()[1]) < 1e-6) pts.removeAt(pts.size - 1)
                val fs = Joints.Frame3(fk(s * tp), u, nP * s)
                x.plate("STIFFENER", fs.poly(pts, -ts / 2, ts / 2), ts)
            }
            x.weld("Stiffeners to part and plate", a, 2 * n * ((sh - c3) + (sb - c3)))
        }
        x.bolts(bg, bl.size, 2 * tp + 2 * bolt)
    }
}
