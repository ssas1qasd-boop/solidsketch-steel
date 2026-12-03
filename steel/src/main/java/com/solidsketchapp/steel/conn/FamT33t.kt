package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign

/**
 * v70 T33t (web/v70/t33t.js): Tekla's Tab plate (33) for components saved after v70 (`t33t: 1`): the plate welded to the main part's web
 * and bolted to the secondary part's web (webs in one plane), the clearance split between the beams, Right / Middle (both) / Left of the
 * secondary part; the Bolts tab vertical from Top / Middle / Below, horizontal from the main part's end; the plate height from the Picture
 * edges, else the bolt edge distances, else clear of the flanges (tf + r + 5).
 */
object FamT33t {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T33t" && raw(x, "t33t") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val yB = (bb0 - o) dot yd; val hB = mb.h / 2; val bolt = num(q["bolt"], 20.0); val tp = num(q["tp"], bolt / 2); val g = num(q["gap"], 10.0)
        x.cut(x.aId, f.box(-g / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); x.cut(bId, f.box(-BIG, g / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        val nr = max(1, num(q["rows"], 2.0).toInt()); val ps = FamT37.list(txt(q["pitches"]), nr, 70.0); val sp = ps.sum(); val pv = num(q["posV"], 0.0)
        val refV = txt(q["refV"]); val top = if (refV == "Top") yB + hB - pv else if (refV == "Below") yB - hB + pv + sp else yB + sp / 2 + pv
        val ys = arrayListOf(top); for (p in ps) ys += ys.last() - p
        val nc = max(1, num(q["cols"], 1.0).toInt()); val hs = FamT37.list(txt(q["pitchH"]), nc, 60.0); val eh = num(q["eh"], 40.0); val x1 = -g / 2 + num(q["posH"], g + eh)
        val xs = arrayListOf(x1); for (p in hs) xs += xs.last() + p
        val xE = xs.last() + eh; val w1 = num(q["w1"], xE + g / 2); val xS = -g / 2 - w1
        val fl = mb.tf + mb.r + 5; val eu = num(q["ext"], Double.NaN); val el = num(q["extb"], num(q["ext"], Double.NaN)); val bu = num(q["e"], Double.NaN); val bdn = num(q["eb"], num(q["e"], Double.NaN))
        val y1 = if (eu.isFinite()) yB + hB - eu else if (bu.isFinite()) ys.first() + bu else yB + hB - fl
        val y0 = if (el.isFinite()) yB - hB + el else if (bdn.isFinite()) ys.last() - bdn else yB - hB + fl
        val tw = max(ma.tw, mb.tw); val side = txt(q["side"]); val sides = if (side == "Middle") listOf(1, -1) else if (side == "Left") listOf(-1) else listOf(1)
        val pls = sides.map { s -> if (s > 0) f.box(xS, xE, y0, y1, tw / 2, tw / 2 + tp) else f.box(xS, xE, y0, y1, -tw / 2 - tp, -tw / 2) }
        val zO = if (1 in sides) tw / 2 + tp else -tw / 2 - tp
        val bl = ArrayList<D3>(); for (y in ys) for (xx in xs) bl += f.p(xx, y, zO + sign(zO) * 0.1)
        val grip = sides.size * tp + tw + 2; val bg = x.group(bl, f.z * (-sign(zO)), bolt, grip)
        for (h in bg.holes) x.cut(bId, h)
        val a = num(q["a"], min(6.0, floor(0.7 * tp)))
        for (p in pls) { x.plate("END PLATE", p, tp, minus = bg.holes); x.weld("End plate to main part web", a, 2 * w1 + (y1 - y0)) }
        x.bolts(bg, bl.size, grip + 2 * bolt)
    }
}
