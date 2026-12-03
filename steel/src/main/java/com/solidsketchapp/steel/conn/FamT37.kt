package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Prism
import com.solidsketchapp.steel.geom.Region
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T37 · Seating cap (37) (web `web/v70/t37.js`, section `// == T37 ==`; docs/steel/PARITY.md "T37"). v69 had the CP family's cap plate;
 * Tekla's 37: the prim end plate (cap) on the column head under the beam, bolted through the beam's bottom flange (the Bolts tab horizontal
 * group along the beam x the gauge across), the sec end plate on the beam end at the column's outer face, from Picture 2 above the beam top
 * to Picture 5 below the beam bottom, bolted to the column flange (rows from the beam bottom), sec stiffeners in the beam web over the
 * column's inner flange, optional washer plates. Only for components saved after v70 (`t37 = 1`, a vertical main part and one beam).
 */
object FamT37 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T37" && num(x, "t37", 0.0) == 1.0 && x.b != null && x.b2 == null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] as? JsonPrimitive ?: return true; return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    /** web `list(v, n, d)` with Tekla's n*s shorthand: n - 1 spacings (the last value repeats), or d each. */
    fun list(v: String, n: Int, d: Double): List<Double> {
        val a = ArrayList<Double>()
        for (t in v.trim().split(Regex("[\\s,]+"))) { val m = Regex("^(\\d+)\\*([\\d.]+)$").find(t)
            if (m != null) { val k = m.groupValues[1].toInt(); val s = m.groupValues[2].toDouble(); repeat(k) { a += s } }
            else { val f = t.toDoubleOrNull(); if (f != null && f.isFinite() && f > 0) a += f } }
        return (0 until n - 1).map { i -> if (a.isNotEmpty()) (a.getOrNull(i) ?: a.last()) else d }
    }
    private val SER = listOf(8.0, 10.0, 12.0, 16.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 55.0, 60.0, 70.0, 80.0)
    private fun up(v: Double): Double { for (s in SER) if (s >= v - 1e-9) return s; return ceil(v / 5) * 5 }
    private fun rnd(v: Double, r: Double) = if (r > 0) ceil(v / r - 1e-9) * r else v
    private const val BIG = 60000.0

    /** Returns false for v69's cap (the main part not vertical, the beam vertical, no direction along the beam). */
    fun gen(x: FamCtx): Boolean {
        val m = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        if (abs(m.a.z) < 0.8 || abs(mb.a.z) > 0.8) return false
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0
        val top = if (m.c1.z >= m.c2.z) m.c1 else m.c2
        val far = if (mb.c1.distanceTo(top) >= mb.c2.distanceTo(top)) mb.c1 else mb.c2
        val xr = far - top; val xd0 = D3(xr.x, xr.y, 0.0); if (xd0.length() < 1e-6) return false
        val xd = xd0.normalize(); val zd = D3.Z; val yd = (zd cross xd).normalize()
        val s0 = (top - mb.c1) dot mb.a; val p = mb.c1.add(mb.a, s0); val zb = p.z - mb.h / 2
        val f = Joints.Frame3(D3(top.x, top.y, zb), xd, yd)
        fun ext(v: D3) = abs(m.eh dot v) * m.h + abs(m.es dot v) * m.b
        val cX = ext(xd); val cY = ext(yd); val ctf = m.tf
        val r = num(x, "rnd", 0.0)
        val aw = x.n("a").takeIf { it != 0.0 && !it.isNaN() }
        // prim end plate (cap) on the column head
        val tp = rnd(if (num(x, "tp", 0.0) > 0) num(x, "tp", 0.0) else ceil(d / 2), 0.0)
        var x0 = -cX / 2 + num(x, "c1", 0.0); var x1 = cX / 2 - num(x, "c4", 0.0); var yw = cY / 2 - num(x, "c3", 0.0)
        // a given length or the rounding keeps the outer edge (against the sec end plate) and moves the inner edge
        if (num(x, "hp", 0.0) > 0) x1 = x0 + num(x, "hp", 0.0); if (num(x, "bp", 0.0) > 0) yw = num(x, "bp", 0.0) / 2
        if (r > 0) { x1 = x0 + rnd(x1 - x0, r); yw = rnd(2 * yw, r) / 2 }
        val cap = f.box(x0, x1, -yw, yw, -tp, 0.0)
        x.cut(x.aId, f.box(-BIG, BIG, -BIG, BIG, -tp, BIG))
        // sec end plate on the beam end
        val te0 = if (blank(x, "te")) up(1.5 * mb.tw) else num(x, "te", 0.0); val xe = -cX / 2 - num(x, "g4", 0.0)
        val nv0 = max(0, num(x, "bnv", 2.0).toInt()); val sv0 = list(x.s("bsv"), nv0, 75.0); val rowsLo = if (nv0 > 0) num(x, "bdv", 75.0) + sv0.sum() else 0.0
        val ezt = mb.h - num(x, "e2", -10.0); val ezb = if (blank(x, "e5")) -(if (rowsLo > 0) rowsLo + max(35.0, 1.5 * d) else 0.0) else num(x, "e5", 0.0)
        val bew = if (num(x, "be", 0.0) > 0) num(x, "be", 0.0) else mb.b
        x.cut(x.bId!!, f.box(-BIG, xe, -BIG, BIG, -BIG, BIG))
        val ep: Mesh? = if (te0 > 0) f.box(xe - te0, xe, -bew / 2, bew / 2, ezb, ezt) else null
        // washer plates
        val wt = num(x, "wt", 0.0); val wb = if (num(x, "wb", 0.0) > 0) num(x, "wb", 0.0) else 3 * d
        // cap bolts
        val nh = max(1, num(x, "bnh", 2.0).toInt()); val ng = max(1, num(x, "bng", 2.0).toInt()); val edg = max(35.0, 1.5 * d)
        val sh = list(x.s("bsh"), nh, max(0.0, (x1 - x0 - 80) / max(1, nh - 1)))
        val pX = arrayListOf(0.0); for (v in sh) pX += pX.last() + v; val lb = pX.last()
        val brh = x.s("brh")
        val o = if (brh == "left") x0 + num(x, "bdh", 0.0) else if (brh == "right") x1 - num(x, "bdh", 0.0) - lb else (x0 + x1) / 2 + num(x, "bdh", 0.0) - lb / 2
        val xs = pX.map { it + o }; val gq = if (num(x, "bsg", 0.0) > 0) num(x, "bsg", 0.0) else max(0.0, mb.b - 2 * edg)
        val ys = if (ng > 1) (0 until ng).map { i -> -gq / 2 + gq * i / (ng - 1) } else listOf(0.0)
        val wh = if (num(x, "wh", 0.0) > 0) num(x, "wh", 0.0) else max(2 * d, min(3 * d, if (ng > 1) 2 * (gq / 2 - mb.tw / 2 - mb.r) else 3 * d))
        val tkL = x.s("blrule") == "tekla"; val z0 = mb.tf + wt
        val bl = ArrayList<D3>(); for (xx in xs) for (yy in ys) bl += f.p(xx, yy, z0 + (if (tkL) 0.0 else 0.1))
        val grip = wt + mb.tf + tp + (if (tkL) 0.0 else 2.0); val bb = x.group(bl, D3(0.0, 0.0, -1.0), d, grip)
        val ws = ArrayList<Mesh>(); if (wt > 0) for (xx in xs) for (yy in ys) ws += f.box(xx - wb / 2, xx + wb / 2, yy - wh / 2, yy + wh / 2, mb.tf, mb.tf + wt)
        for (hc in bb.holes) x.cut(x.bId, hc)
        // sec end plate bolts
        val nv = max(0, num(x, "bnv", 2.0).toInt()); var eb: BoltGroup? = null; var nE = 0; var gripE = 0.0
        if (ep != null && nv > 0) { val sv = list(x.s("bsv"), nv, 75.0); val zr = arrayListOf(-num(x, "bdv", 75.0)); for (v in sv) zr += zr.last() - v
            val el = ArrayList<D3>(); for (z in zr) for (yy in ys) el += f.p(xe - te0 - (if (tkL) 0.0 else 0.1), yy, z)
            gripE = te0 + num(x, "g4", 0.0) + ctf + (if (tkL) 0.0 else 2.0); eb = x.group(el, xd, d, gripE); nE = el.size
            for (hc in eb.holes) x.cut(x.aId, hc) }
        x.plate("CAP PLATE", cap, tp, minus = bb.holes); x.weld("Cap plate to column", min(aw ?: 6.0, floor(0.7 * tp * 10) / 10), 2 * (cX + cY))
        for (w in ws) x.plate("WASHER PLATE", w, wt, minus = bb.holes)
        x.bolts(bb, bl.size, if (tkL) Fam.tkBoltLen(d, grip) else grip + 2 * d)
        if (ep != null) { x.plate("END PLATE", ep, te0, minus = eb?.holes ?: emptyList()); x.weld("End plate to beam", min(aw ?: 6.0, floor(0.7 * te0 * 10) / 10), 2 * mb.b + 2 * (mb.h - mb.tf)) }
        if (eb != null) x.bolts(eb, nE, if (tkL) Fam.tkBoltLen(d, gripE) else gripE + 2 * d)
        // sec stiffeners over the column's inner flange
        val ts = if (blank(x, "ts")) up(1.5 * mb.tw) else num(x, "ts", 0.0)
        if (ts > 0 && mb.kind == "I") {
            val hgt = if (num(x, "hs", 0.0) > 0) num(x, "hs", 0.0) else mb.h - 2 * mb.tf; val w = if (num(x, "bs", 0.0) > 0) num(x, "bs", 0.0) else mb.b / 2 - mb.tw / 2
            val ch = if (blank(x, "chs")) ceil(mb.r) + 5 else num(x, "chs", 0.0)
            val xs0 = cX / 2 - ctf / 2 + num(x, "so", 0.0); val pg = FamT30.out30(w, hgt, ch, ch, x.s("chty").ifEmpty { "line" })
            for (sg in listOf(-1, 1)) {
                val sv = yd * sg.toDouble(); val n = sv cross zd
                val og = f.p(xs0, sg * mb.tw / 2, mb.tf).add(n, -ts / 2)
                x.plate("STIFFENER", Prism.extrude(Region(pg), ts, Prism.Frame(og, sv, zd, n)), ts); x.weld("Stiffener to beam", min(aw ?: 5.0, floor(0.7 * ts * 10) / 10), 2 * w + hgt)
            }
        }
        return true
    }
}
