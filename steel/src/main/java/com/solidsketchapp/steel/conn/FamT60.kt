package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.JsNumber
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Prism
import com.solidsketchapp.steel.geom.Region
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T60 · Seat type 5 (60) (web `web/v70/t60.js`, section `// == T60 ==`; docs/steel/PARITY.md "T60"). v69 had the SE family's seat
 * angle on a column face ([FamSE]); Tekla's 60 on a main beam: the seat angle on the main's top flange, its vertical leg down past the
 * flange tip, the secondary's web standing on it (its lower part cut back past the vertical leg), bolts down through the seat and the
 * main flange; the Bolts tab's seat Z offset if no bolts, edge tolerance for deleting bolts and bolts eliminated by number. Only for
 * components saved after v70 (`t60 = 1`) on a horizontal main beam with the secondary's end over its top flange and its top above it.
 */
object FamT60 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T60" && num(x, "t60", 0.0) == 1.0 && x.b != null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] as? JsonPrimitive ?: return true; return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }
    private const val BIG = 60000.0

    fun gen(x: FamCtx): Boolean {
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        if (abs(ma.a.z) > 0.2 || abs(mb.a.z) > 0.2 || abs(ma.eh.z) < 0.9 || abs(mb.eh.z) < 0.9 || ma.kind != "I") return false
        val ah = D3(ma.a.x, ma.a.y, 0.0).normalize()
        val near = if (((mb.c1 - ma.c1) cross ma.a).length() <= ((mb.c2 - ma.c1) cross ma.a).length()) mb.c1 else mb.c2; val far = if (near === mb.c1) mb.c2 else mb.c1
        val sA = (near - ma.c1) dot ma.a; val pa = ma.c1.add(ma.a, sA); val dpl = D3(near.x - pa.x, near.y - pa.y, 0.0)
        val ztop = pa.z + ma.h / 2; val zBt = near.z + mb.h / 2
        if (dpl.length() > ma.b / 2 + 50 || !(zBt > ztop + 1)) return false
        val zd = D3.Z; var xd = zd cross ah; val fd = D3(far.x - near.x, far.y - near.y, 0.0)
        if (fd.length() < 1e-6 || abs(fd dot xd) < 1e-6 * fd.length()) return false; if ((fd dot xd) < 0) xd = xd * -1.0; val yd = (zd cross xd).normalize()
        val o = D3(pa.x, pa.y, ztop); val f = Joints.Frame3(o, xd, yd)
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0
        val nl = near - o; val bx = nl dot xd; val by = nl dot yd; val kx = (fd dot yd) / (fd dot xd); fun yB(xx: Double) = by + (xx - bx) * kx
        val zBb = (near.z - o.z) - mb.h / 2
        val t = if (num(x, "pt", 0.0) > 0) num(x, "pt", 0.0) else 10.0; val hb = if (num(x, "pb", 0.0) > 0) num(x, "pb", 0.0) else 100.0; val hh = if (num(x, "ph", 0.0) > 0) num(x, "ph", 0.0) else 100.0
        val xt = ma.b / 2; val xh = xt + t; val x0 = xh - hh
        val nh = max(0, num(x, "bnh", 1.0).toInt()); val nv = max(0, num(x, "bnv", 2.0).toInt())
        val sh = FamT37.list(x.s("bsh"), max(nh, 1), 70.0); val sv = FamT37.list(x.s("bsv"), max(nv, 1), 100.0); val et = num(x, "bet", 50.0); val eb = num(x, "beb", 50.0)
        val l = if (nh > 0 && nv > 0) et + sv.sum() + eb else if (num(x, "sl", 0.0) > 0) num(x, "sl", 0.0) else mb.b
        val xs = ArrayList<Double>(); if (nh > 0) { var xx = xh - num(x, "be1", 50.0); xs += xx; for (s in sh) { xx -= s; xs += xx } }
        val yc = yB(xh - hh / 2); val ys = ArrayList<Double>(); if (nv > 0) { var yy = yc - l / 2 + et + num(x, "bdv", 0.0); ys += yy; for (s in sv) { yy += s; ys += yy } }
        val elim = (if (blank(x, "elim")) "" else x.s("elim")).trim().split(Regex("[\\s,]+")).mapNotNull { it.toDoubleOrNull() }.filter { it > 0 }.map { floor(it).toInt() }.toSet()
        val tol = num(x, "etol", 0.0)
        val pts = ArrayList<Pair<Double, Double>>(); var i = 0
        for (xx in xs) for (yy in ys) { i++; if (i in elim) continue
            if (tol > 0 && minOf(minOf(xt - xx, xx - x0), minOf(yy - (yc - l / 2), yc + l / 2 - yy)) < tol) continue; pts += xx to yy }
        val zs = num(x, "sz", 0.0) + (if (pts.isEmpty()) num(x, "szn", 0.0) else 0.0)
        val outer = listOf(doubleArrayOf(x0, zs), doubleArrayOf(xt, zs), doubleArrayOf(xt, zs + t - hb), doubleArrayOf(xh, zs + t - hb), doubleArrayOf(xh, zs + t), doubleArrayOf(x0, zs + t))
        val n = xd cross zd
        val seat = Prism.extrude(Region(outer), l, Prism.Frame(f.p(0.0, yc + l / 2, 0.0), xd, zd, n))
        val xe = x0 + num(x, "g1", 0.0); val xc = if (num(x, "c3", 0.0) > 0) num(x, "c3", 0.0) else xh
        x.cut(x.bId!!, f.box(-BIG, xe, -BIG, BIG, -BIG, BIG))
        if (zBb < zs + t) x.cut(x.bId!!, f.box(-BIG, xc, -BIG, BIG, -BIG, zs + t))
        val grip = t + ma.tf + zs + 2; val tkL = x.s("blrule") == "tekla"; val aw = x.n("a").takeIf { it != 0.0 && !it.isNaN() }
        val label = "L${JsNumber.format(hh)}*${JsNumber.format(hb)}*${JsNumber.format(t)}"; val ws = min(aw ?: 6.0, floor(0.7 * floor(t) * 10) / 10)
        if (pts.isNotEmpty()) {
            val bl = pts.map { (xx, yy) -> f.p(xx, yy, zs + t + 0.1) }; val bb = x.group(bl, D3(0.0, 0.0, -1.0), d, grip)
            for (hc in bb.holes) x.cut(x.aId, hc)
            x.plate("SEAT ANGLE", seat, t, label, minus = bb.holes); x.bolts(bb, bl.size, if (tkL) Fam.tkBoltLen(d, grip) else grip + 2 * d)
        } else { x.plate("SEAT ANGLE", seat, t, label); x.weld("Seat to main part", ws, 2 * l) }
        x.weld("Seat to secondary", ws, 2 * hh)
        return true
    }
}
