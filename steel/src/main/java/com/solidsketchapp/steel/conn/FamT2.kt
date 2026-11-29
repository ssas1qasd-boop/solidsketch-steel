package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T2 · Seating cap plate (2) (web `web/v70/t2.js`, section `// == T2 ==`; docs/steel/PARITY.md "T2"). v69 had the CP family's single
 * cap plate; Tekla's 2 (conn_2_help): a lower cap plate on the column head and an upper cap plate under the beam, both parallel to the beam's
 * bottom (the column cut under them), bolted together; an end plate on the beam end (none when its thickness is blank, none and no cut when
 * the beam runs on over the column). Outlines in the beam's vertical plane extruded across, exactly as the web. Only for components saved
 * after v70 (`t2 = 1`, a vertical main part); older ones keep v69's cap plate ([FamCP]).
 */
object FamT2 {
    private const val BIG = 60000.0   // v69 v49Big

    fun applies(x: FamCtx): Boolean = x.conn?.type == "T2" && num(x, "t2", 0.0) == 1.0 && x.b != null && x.b2 == null

    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    /** Returns false when the main part is not a column (then v69's cap plate runs). */
    fun gen(x: FamCtx): Boolean {
        val m = Joints.mf(x.a, x.profiles); val r = Joints.mf(x.b!!, x.profiles)
        val top = if (m.c1.z >= m.c2.z) m.c1 else m.c2; val low = if (top === m.c1) m.c2 else m.c1; val zd = (top - low).normalize()
        if (abs(zd.z) < 0.8) return false
        val far = if ((r.c1 - top).length() >= (r.c2 - top).length()) r.c1 else r.c2; val near = if (far === r.c1) r.c2 else r.c1
        var xv = far - top; xv = xv.add(zd, -(xv dot zd)); if (xv.length() < 1e-6) return false; val xd = xv.normalize()
        val yd = (zd cross xd).normalize(); val f = Joints.Frame3(top, xd, yd); val fv = Joints.Frame3(top, xd, zd)
        fun ext(d: D3) = abs(m.eh dot d) * m.h + abs(m.es dot d) * m.b
        val cX = ext(xd); val cY = ext(yd)
        val d = (far - near).normalize(); val up = r.eh * (if ((r.eh dot zd) >= 0) 1.0 else -1.0)
        val bot = r.c1.add(up, -r.h / 2); val topP = r.c1.add(up, r.h / 2); val kz = 1 / max(1e-6, abs(up dot zd))
        fun zAt(p0: D3, xp: Double): Double { val dx = d dot xd; if (abs(dx) < 1e-9) return (p0 - top) dot zd
            val s = (xp - ((p0 - top) dot xd)) / dx; return (p0.add(d, s) - top) dot zd }
        fun quad(xa: Double, xb: Double, za0: Double, zb0: Double, za1: Double, zb1: Double, w: Double) =
            fv.poly(listOf(doubleArrayOf(xa, za0), doubleArrayOf(xb, zb0), doubleArrayOf(xb, zb1), doubleArrayOf(xa, za1)), -w / 2, w / 2)
        // a beam running on over the column (its near end more than a column depth beyond the far edge): no end plate, no cut
        val thru = ((near - top) dot xd) < -1.5 * cX
        val tl = num(x, "tl", 20.0); val tu = num(x, "tu", 15.0); val teV = if (thru) 0.0 else num(x, "te", 0.0); val hasE = teV > 0; val p3 = num(x, "p3", 0.0)
        val xeo = -cX / 2 + num(x, "d2", -10.0); val xb = if (thru) -BIG else if (hasE) xeo + teV else -cX / 2 + num(x, "d1", 0.0)
        val hl = num(x, "hl", 0.0); val hu = num(x, "hu", 0.0)
        val xl0 = if (hl > 0) -hl / 2 else -cX / 2 - p3; val xl1 = if (hl > 0) hl / 2 else cX / 2 + p3
        val xu0 = if (hu > 0) -hu / 2 else max(xb, xl0); val xu1 = if (hu > 0) hu / 2 else cX / 2 + p3   // a given length: centred, as the lower one
        val wl = if (num(x, "bl", 0.0) > 0) num(x, "bl", 0.0) else cY + 2 * p3; val wu = if (num(x, "bu", 0.0) > 0) num(x, "bu", 0.0) else wl
        fun zb(xx: Double) = zAt(bot, xx)
        val ku = tu * kz; val kl = tl * kz
        val pu = quad(xu0, xu1, zb(xu0) - ku, zb(xu1) - ku, zb(xu0), zb(xu1), wu)
        val pl = quad(xl0, xl1, zb(xl0) - ku - kl, zb(xl1) - ku - kl, zb(xl0) - ku, zb(xl1) - ku, wl)
        // the bolts: through both cap plates, square to them, centred on the upper cap plate (heads under the lower plate)
        val tkL = x.s("blrule") == "tekla"; val e = num(x, "e", 40.0); val yi = (zd cross d).normalize()
        fun s(xp: Double) = (xp - ((bot - top) dot xd)) / (d dot xd)
        val fi = Joints.Frame3(bot.add(d, s(0.0)), d, yi)
        val sU0 = s(xu0) - s(0.0); val sU1 = s(xu1) - s(0.0); val sc = (sU0 + sU1) / 2; val lu = abs(sU1 - sU0)
        val n = max(1, num(x, "rows", 2.0).toInt()); val pv = num(x, "pitch", max(0.0, (lu - 2 * e) / max(1, n - 1)))
        val nc = max(1, num(x, "cols", 2.0).toInt()); val edg = max(35.0, 1.5 * x.n("bolt")); val gg = num(x, "gauge", max(0.0, min(wu, wl) - 2 * edg))
        val grip = tu + tl + (if (tkL) 0.0 else 2.0)
        val bl = ArrayList<D3>(); for (i in 0 until n) for (j in 0 until nc) bl += fi.p(sc + (i - (n - 1) / 2.0) * pv, (j - (nc - 1) / 2.0) * gg, -tu - tl - (if (tkL) 0.0 else 0.1))
        val bb = x.group(bl, up, x.n("bolt"), grip)
        // the column cut under the lower cap plate; the beam ends at its end plate (or at Picture 1)
        val hh = 1e5
        fun zlb(xx: Double) = zb(xx) - ku - kl
        x.cut(x.aId, fv.poly(listOf(doubleArrayOf(-cX, zlb(-cX)), doubleArrayOf(cX, zlb(cX)), doubleArrayOf(cX, hh), doubleArrayOf(-cX, hh)), -BIG, BIG))
        if (!thru) x.cut(x.bId!!, f.box(-BIG, xb, -BIG, BIG, -BIG, BIG))
        x.plate("CAP PLATE", pl, tl, minus = bb.holes); x.plate("UPPER CAP PLATE", pu, tu, minus = bb.holes)
        var ze: Pair<Double, Double>? = null
        if (hasE) {
            val be = num(x, "be", r.b)
            fun zlo(xx: Double) = zb(xx) - ku + num(x, "p2", 0.0) * kz
            fun zhi(xx: Double) = zAt(topP, xx) - num(x, "p1", 0.0) * kz
            ze = zlo(xeo) to zhi(xeo)
            x.plate("END PLATE", quad(xeo, xb, zlo(xeo), zlo(xb), zhi(xeo), zhi(xb), be), teV)
        }
        x.bolts(bb, bl.size, if (tkL) Fam.tkBoltLen(x.n("bolt"), grip) else grip + 2 * x.n("bolt"))
        val tmn = (listOf(tl, tu) + (if (hasE) listOf(teV) else emptyList())).minOf { Math.round(it * 10) / 10.0 }
        val aw = min(x.n("a").takeIf { it != 0.0 && !it.isNaN() } ?: 6.0, Math.floor(0.7 * tmn * 10) / 10)
        x.weld("Lower cap plate to column", aw, 2 * (cX + cY), listOf(f.p(-cX / 2, -cY / 2, 0.0), f.p(cX / 2, -cY / 2, 0.0), f.p(cX / 2, cY / 2, 0.0), f.p(-cX / 2, cY / 2, 0.0)))
        x.weld("Upper cap plate to beam", aw, 2 * r.b, listOf(f.p(xu0, -r.b / 2, zb(xu0)), f.p(xu1, -r.b / 2, zb(xu1)), f.p(xu1, r.b / 2, zb(xu1)), f.p(xu0, r.b / 2, zb(xu0))))
        if (ze != null) x.weld("Beam to end plate", aw, 2 * r.h + 4 * r.b, listOf(f.p(xb, -r.b / 2, ze.first), f.p(xb, r.b / 2, ze.first), f.p(xb, r.b / 2, ze.second), f.p(xb, -r.b / 2, ze.second)))
        return true
    }
}
