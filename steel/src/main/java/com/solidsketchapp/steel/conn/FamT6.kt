package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.JsNumber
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
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/**
 * v70 T6 (web/v70/t6.js): Tekla's Tube splice (6) for components saved after v70 (`t6: 1`): each tube ends in an end plate, a connection
 * plate runs through it (the end plate cut around it, or the plate stopping on it) into a slot in the tube (rectangular or with a round end),
 * the two connection plates stop at the joint, and splice plates on both faces are bolted through both connection plates (the plates as
 * wide as the bolts across plus their edges, at least the tube).
 */
object FamT6 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T6" && raw(x, "t6") == 1.0 && x.b != null

    /** The component's own saved q (v69 X.c.q), not the merged one: a T6 saved before v70 has no `t6`. */
    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun pl(t: Double) = "PL" + JsNumber.format(floor(t * 10 + 0.5) / 10)

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val hh = ma.h / 2; val bb = ma.b / 2; val round = ma.kind == "O"; val bolt = num(q["bolt"], 20.0)
        val tp = num(q["tp"], 20.0); val ts = num(q["tsp"], 10.0); val tc = num(q["tcp"], 10.0); val cg = num(q["cg"], 20.0); val cd = num(q["cd"], 150.0); val sd = num(q["sd"], 10.0)
        val nX = max(1, num(q["bnx"], 2.0).toInt()); val sX = FamT37.list(txt(q["bsx"]), nX, 70.0); val nZ = max(1, num(q["bnz"], 2.0).toInt()); val sZ = FamT37.list(txt(q["bsz"]), nZ, 100.0); val ez = num(q["bez"], 40.0)
        val xs = arrayListOf(num(q["bx"], 50.0)); for (s in sX) xs += xs.last() + s
        val zs = arrayListOf(0.0); for (s in sZ) zs += zs.last() + s; val zc = zs.last() / 2; for (i in zs.indices) zs[i] -= zc
        val w = max(zc + ez, bb); val xS = xs.last() + num(q["bex"], 40.0); val xE = xS + sd; val xT = xE + tp; val xC = xT + cd
        x.cut(x.aId, f.box(-xT, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); x.cut(bId, f.box(-BIG, xT, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        val eps = txt(q["eps"]); val shp = if (eps == "square") false else if (eps == "round") true else round
        val r = max(ma.h, ma.b) / 2 + num(q["epr"], 15.0); val ex = num(q["epx"], 15.0); val ey = num(q["epy"], 15.0)
        fun epl(x0: Double, x1: Double): Mesh = if (shp) Prism.extrude(Region(List(40) { i -> doubleArrayOf(r * cos(i * PI / 20), r * sin(i * PI / 20)) }), x1 - x0, Prism.Frame(f.p(x0, 0.0, 0.0), yd, f.z, xd))
            else f.box(x0, x1, -hh - ey, hh + ey, -bb - ex, bb + ex)
        val cutEp = txt(q["epc"]) != "none"; val yS = tc / 2 + ts; val holes = ArrayList<Mesh>(); val a = num(q["a"], 6.0)
        for (s in listOf(-1.0, 1.0)) {
            val id = if (s < 0) x.aId else bId
            fun lo(p: Double, r2: Double) = min(s * p, s * r2)
            fun hi(p: Double, r2: Double) = max(s * p, s * r2)
            x.cut(id, f.box(lo(xT - 1, xC), hi(xT - 1, xC), -tc / 2, tc / 2, -w - 5, w + 5))
            if (txt(q["ccut"]) == "round") x.cut(id, stCyl(f.p(s * xC, 0.0, -w - 10), f.z, max(tc / 2, num(q["ccr"], 20.0)), 2 * w + 20, 24))
            val cp = if (cutEp) listOf(f.box(lo(cg / 2, xC), hi(cg / 2, xC), -tc / 2, tc / 2, -w, w))
                else listOf(f.box(lo(cg / 2, xE), hi(cg / 2, xE), -tc / 2, tc / 2, -w, w), f.box(lo(xT, xC), hi(xT, xC), -tc / 2, tc / 2, -w, w))
            val ep = if (s < 0) epl(-xT, -xE) else epl(xE, xT)
            val epMinus = if (cutEp) listOf(f.box(lo(xE - 1, xT + 1), hi(xE - 1, xT + 1), -tc / 2, tc / 2, -w, w)) else emptyList()
            val bl = ArrayList<D3>(); for (xx in xs) for (zz in zs) bl += f.p(s * xx, yS + 0.1, zz)
            val bg = x.group(bl, -yd, bolt, 2 * ts + tc + 2)
            x.parts += ConnPart("CONNECTION PLATE", cp, prof = pl(tc), minus = bg.holes)
            x.plate("END PLATE", ep, tp, minus = epMinus)
            holes += bg.holes; x.bolts(bg, bl.size, 2 * ts + tc + 2 * bolt)
            x.weld("End plate to tube", a, 2 * (ma.h + ma.b) * (if (round) PI / 4 else 1.0))
            x.weld("Connection plate to tube", a, 4 * (xC - xT)); x.weld("Connection plate to end plate", a, 4 * w)
        }
        for (s in listOf(1, -1)) x.plate("SPLICE PLATE", f.box(-xS, xS, if (s > 0) tc / 2 else -yS, if (s > 0) yS else -tc / 2, -w, w), ts, minus = holes)
    }
}
