package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.JsNumber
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
import kotlin.math.sin

/**
 * v70 T126 (web/v70/t126.js): Tekla's Turnbuckle connection (126) for components saved after v70 (`t126: 1`): a turnbuckle centred between
 * two parallel rods (a sleeve open across its middle), the rods cut back to the distance between the thread cuts, their thread zones cut
 * down (threads cut: 2 mm; not cut: 1 mm when "1 mm smaller", else none); the sleeve threaded on the thread zones where they run through it.
 */
object FamT126 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T126" && raw(x, "t126") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun circ(r: Double, n: Int) = List(n) { i -> doubleArrayOf(r * cos(i * 2 * PI / n), r * sin(i * 2 * PI / n)) }
    private fun r1(v: Double) = floor(v * 10 + 0.5) / 10

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val d = max(ma.h, ma.b); val t = num(q["tbt"], 10.0); val len = num(q["tbl"], 50.0); val lo = num(q["tbo"], len - 20); val dd = num(q["tbd"], d + 2 * t); val w = num(q["tbw"], d - 1)
        val tl = num(q["tcl"], 100.0); val ds = num(q["tcd"], len / 2)
        x.cut(x.aId, f.box(-ds / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); x.cut(bId, f.box(-BIG, ds / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        val red = if (txt(q["tcut"]) == "no") (if (txt(q["tsz"]) == "smaller") 1.0 else 0.0) else 2.0
        if (red > 0) for ((id, x0) in listOf(x.aId to -ds / 2 - tl, bId to ds / 2 - 1)) {
            x.cut(id, Prism.extrude(Region(circ(d / 2 + 1, 40), listOf(circ((d - red) / 2, 40).reversed())), tl + 1, Prism.Frame(f.p(x0, 0.0, 0.0), yd, f.z, xd)))
        }
        val rb = if (red > 0 && ds / 2 + tl >= len / 2 - 0.01) (d - red) / 2 else d / 2 + 0.5
        val body = Prism.extrude(Region(circ(dd / 2, 40), listOf(circ(rb, 40).reversed())), len, Prism.Frame(f.p(-len / 2, 0.0, 0.0), yd, f.z, xd))
        val minus = if (lo > 0 && w > 0) listOf(f.box(-lo / 2, lo / 2, -w / 2, w / 2, -dd, dd)) else emptyList()
        x.plate("TURNBUCKLE", body, dd, prof = "TB" + JsNumber.format(r1(dd)) + "*" + JsNumber.format(r1(len)), minus = minus)
    }
}
