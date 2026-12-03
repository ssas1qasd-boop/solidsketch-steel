package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Prism
import com.solidsketchapp.steel.geom.Region
import com.solidsketchapp.steel.geom.StBuild.Companion.str
import com.solidsketchapp.steel.geom.StBuild.Companion.vec
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.atan
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * v70 T40 · Haunch (40) (web `web/v70/t40.js`, section `// == T40 ==`; docs/steel/PARITY.md "T40"). v69 built T40 as the v34 eaves knee with
 * CONN.knee's fixed defaults ([FamHA]); Tekla's 40: the end plate on the column flange with its top / bottom extensions, the haunch cut from
 * the haunch profile (L2 horizontal from the end plate, H2 plumb under the rafter), column stiffeners at the rafter top flange (Add.) and at the
 * haunch flange (Compr.) chamfered clear of the root radius, the diagonal stiffener, the beam stiffener square to the rafter at the haunch tip,
 * bolt groups from the plate ends, the column cut under a cap plate only where it ends at the joint. Only for components saved after v70
 * (`t40 = 1`) on a vertical I column whose flange faces a rafter that is not vertical.
 */
object FamT40 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T40" && num(x, "t40", 0.0) == 1.0 && x.b != null
    /** v70 T102 · Eaves haunch (102) (web `web/v70/t102.js`): the same generator with T102's dialog and defaults. */
    fun applies102(x: FamCtx): Boolean = x.conn?.type == "T102" && num(x, "t102", 0.0) == 1.0 && x.b != null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] as? JsonPrimitive ?: return true; return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }
    private fun or(v: Double?, d: Double) = if (v == null || v == 0.0 || v.isNaN()) d else v
    private fun dd(a: Double, b: Double) = doubleArrayOf(a, b)

    /** Clip a convex polygon by the half-plane n · p ≤ c. */
    private fun clip(p: List<DoubleArray>, n: DoubleArray, c: Double): List<DoubleArray> { val o = ArrayList<DoubleArray>()
        for (i in p.indices) { val a = p[i]; val b = p[(i + 1) % p.size]; val da = n[0] * a[0] + n[1] * a[1] - c; val db = n[0] * b[0] + n[1] * b[1] - c
            if (da <= 0) o += a; if ((da < 0 && db > 0) || (da > 0 && db < 0)) { val t = da / (da - db); o += dd(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) } }
        return o }

    fun gen(x: FamCtx): Boolean {
        val cs = x.a; val rs = x.b!!; val bId = x.bId!!
        val ca = cs.vec("p2") - cs.vec("p1"); val ra = rs.vec("p2") - rs.vec("p1"); if (ca.length() < 1e-6 || ra.length() < 1e-6) return false
        if (abs(ca.normalize().z) < 0.995 || abs(ra.normalize().z) > 0.7) return false
        val ma = Joints.mf(cs, x.profiles); if (ma.kind != "I") return false; val top = if (ma.c1.z >= ma.c2.z) ma.c1 else ma.c2
        val rp1 = rs.vec("p1"); val rp2 = rs.vec("p2"); val near = rp1.distanceTo(top) <= rp2.distanceTo(top); val r0 = if (near) rp1 else rp2; val r1 = if (near) rp2 else rp1
        val f = LF.of(D3(top.x, top.y, 0.0), D3(r1.x - r0.x, r1.y - r0.y, 0.0)); val run = hypot(r1.x - r0.x, r1.y - r0.y).let { if (it == 0.0) 1.0 else it }
        val tanp = (r1.z - r0.z) / run; val cosp = cos(atan(tanp)); val sinp = tanp * cosp
        if (abs(ma.eh dot f.h) < 0.999) return false
        val rp = x.profiles.lookup(rs.str("prof") ?: ""); val ch = ma.h; val cb = ma.b; val ctf = ma.tf; val ctw = ma.tw; val cr = ma.r
        val rh = or(rp?.h, 400.0); val rb = or(rp?.b, 180.0); val rtf = or(rp?.tf, 13.0); val rtw = or(rp?.tw, 8.6); val rhv = rh / cosp
        val sOff = (r0 - D3(top.x, top.y, 0.0)) dot f.h; val dOff = when (rs.str("depth")) { "Front" -> rhv; "Middle" -> rhv / 2; else -> 0.0 }
        fun zTop(s: Double) = r0.z + (s - sOff) * tanp + dOff
        fun zBot(s: Double) = zTop(s) - rhv
        val tp = num(x, "ept", 20.0); val sf = ch / 2; val se = sf + tp; val e1 = num(x, "ext1", 10.0); val e2 = num(x, "ext2", 15.0); val pw = num(x, "epb", rb + 20)
        val hp = if (blank(x, "hprof")) rp else (x.profiles.lookup(x.s("hprof").trim()) ?: rp)
        val hpl = blank(x, "hprof") && num(x, "hvt", 0.0) > 0   // v70 T102: vertical / horizontal haunch plates
        val hw = if (hpl) num(x, "hvt", 0.0) else or(hp?.tw, or(rp?.tw, 9.0)); val hf0 = or(hp?.tf, or(rp?.tf, 13.0)); val hf = if (hpl) num(x, "hht", hf0) else hf0; val hb = or(hp?.b, or(rp?.b, 180.0))
        val h2 = num(x, "hH2", or(rp?.h, 400.0)); val l2 = num(x, "hL2", floor(ClassicV34.genSpan(x) / 20 + 0.5)); val hx = se + l2
        if (!(h2 > 0 && l2 > 0)) return false
        val zb0 = zBot(se); val m = (zBot(hx) - (zb0 - h2)) / (hx - se); val hfv = hf * sqrt(1 + m * m); val xi = se + (h2 - hfv) * (hx - se) / h2
        val zPt = max(zTop(sf), zTop(se)) + e1; val zPb = zb0 - h2 - e2
        x.cut(bId, f.box(-50000.0, se, -50000.0, 50000.0, -2000.0, 2000.0))
        val zc = zTop(sf); val ends = top.z <= zc + rhv / 2; val capT = num(x, "cpt", 15.0)
        if (ends) { x.cut(x.aId, f.box(-2000.0, 2000.0, zc - capT, zc + 20000, -2000.0, 2000.0)); if (capT > 0) x.plate("CAP PLATE", f.box(-ch / 2 - 10, ch / 2, zc - capT, zc, -cb / 2 - 10, cb / 2 + 10), capT) }
        val ep = f.box(sf, se, zPb, zPt, -pw / 2, pw / 2)
        val nu = max(0, num(x, "nu", 2.0).toInt()); val nl = max(0, num(x, "nl", 2.0).toInt()); val g = min(num(x, "bg", 100.0), cb - 50) / 2
        val zs = ArrayList<Double>()
        run { var z = zPt - num(x, "du", e1 + rtf + 50); val su = FamT37.list(x.s("su"), max(nu, 1), 90.0); if (nu > 0) { zs += z; for (s in su) { z -= s; zs += z } } }
        run { var z = zPb + num(x, "dl", e2 + hf + 50); val sl = FamT37.list(x.s("sl"), max(nl, 1), 90.0); if (nl > 0) { zs += z; for (s in sl) { z += s; zs += z } } }
        val bl = ArrayList<D3>(); for (z in zs) for (y in listOf(-g, g)) bl += f.lp(se + 0.1, z, y)
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0
        if (bl.isNotEmpty()) { val grip = tp + ctf + 2; val bb = x.group(bl, f.h * -1.0, d, grip); for (hc in bb.holes) x.cut(x.aId, hc)
            x.plate("END PLATE", ep, tp, minus = bb.holes); x.bolts(bb, bl.size, if (x.s("blrule") == "tekla") Fam.tkBoltLen(d, grip) else tp + ctf + 2 * d) }
        else x.plate("END PLATE", ep, tp)
        x.plate("HAUNCH WEB", f.prism(listOf(dd(se, zb0), dd(xi, zBot(xi)), dd(se, zb0 - h2 + hfv)), -hw / 2, hw / 2), hw)
        x.plate("HAUNCH FLANGE", f.prism(listOf(dd(se, zb0 - h2), dd(hx, zBot(hx)), dd(xi, zBot(xi)), dd(se, zb0 - h2 + hfv)), -hb / 2, hb / 2), hf)
        // column stiffeners, the web-side corners chamfered b × c (at least the root radius)
        val a = ch / 2 - ctf; val w0 = ctw / 2; val w1 = cb / 2 - 5; val cb2 = max(num(x, "chb", 0.0), cr); val cc2 = max(num(x, "chc", 0.0), cr); val chm = cc2 > 0 || cb2 > 0
        fun side(sy: Int): List<DoubleArray> = if (sy > 0) (if (chm) listOf(dd(-a, w0 + cc2), dd(-a + cb2, w0), dd(a - cb2, w0), dd(a, w0 + cc2), dd(a, w1), dd(-a, w1)) else listOf(dd(-a, w0), dd(a, w0), dd(a, w1), dd(-a, w1)))
            else (if (chm) listOf(dd(-a, -w1), dd(a, -w1), dd(a, -w0 - cc2), dd(a - cb2, -w0), dd(-a + cb2, -w0), dd(-a, -w0 - cc2)) else listOf(dd(-a, -w1), dd(a, -w1), dd(a, -w0), dd(-a, -w0)))
        fun hz(poly: List<DoubleArray>, z0: Double, z1: Double): Mesh = Prism.extrude(Region(poly), z1 - z0, Prism.Frame(f.lp(0.0, z0, 0.0), f.h, f.y, f.Z))
        val ta = num(x, "ast", 12.0); val tc = num(x, "cst", 12.0)
        val zu = if (ends) min(zTop(sf) - rtf / 2, zc - capT - ta / 2) else zTop(sf) - rtf / 2; val zl = zb0 - h2 + hfv / 2
        var nts = 0
        for ((zz, t) in listOf(zu to ta, zl to tc)) if (t > 0) for (sy in listOf(-1, 1)) { x.plate("STIFFENER", hz(side(sy), zz - t / 2, zz + t / 2), t); nts++ }
        val td = num(x, "dst", 0.0); var nd = 0
        if (td > 0) { val z1 = zu - ta / 2; val z2 = zl + tc / 2
            if (z1 - z2 > td) { val len = hypot(2 * a, z2 - z1); val dv = dd(2 * a / len, (z2 - z1) / len); val n = dd(-dv[1], dv[0]); val c0 = n[0] * -a + n[1] * z1
                var p: List<DoubleArray> = listOf(dd(-a, z2), dd(a, z2), dd(a, z1), dd(-a, z1)); p = clip(p, n, c0 + td / 2); p = clip(p, dd(-n[0], -n[1]), -(c0 - td / 2))
                if (p.size >= 3) for (sy in listOf(-1, 1)) { val mm = f.prism(p, if (sy > 0) w0 else -w1, if (sy > 0) w1 else -w0)
                    val sn = listOf(-1, 1).map { e -> f.box(if (e > 0) a - cb2 else -a - 1, if (e > 0) a + 1 else -a + cb2, z2 - 1, z1 + 1, if (sy > 0) w0 - 1 else -w0 - cc2, if (sy > 0) w0 + cc2 else -w0 + 1) }
                    x.plate("DIAGONAL STIFFENER", mm, td, minus = sn); nd++ } } }
        val tb = num(x, "bst", 0.0); var nbs = 0
        if (tb > 0) { val c0 = dd(hx, zBot(hx)); val dv = dd(cosp, sinp); val nv = dd(-sinp, cosp)
            fun at(k: Double, sg: Double) = dd(c0[0] + nv[0] * k + dv[0] * sg * tb / 2, c0[1] + nv[1] * k + dv[1] * sg * tb / 2)
            val p = listOf(at(rtf, -1.0), at(rtf, 1.0), at(rh - rtf, 1.0), at(rh - rtf, -1.0)); val rr = or(rp?.r, 0.0)
            fun band(k0: Double, k1: Double) = listOf(at(k0, -2.0), at(k0, 2.0), at(k1, 2.0), at(k1, -2.0))
            for (sy in listOf(-1, 1)) { val mm = f.prism(p, if (sy > 0) rtw / 2 else -rb / 2 + 5, if (sy > 0) rb / 2 - 5 else -rtw / 2)
                val sn = if (rr > 0) listOf(rtf - 1 to rtf + rr, rh - rtf - rr to rh - rtf + 1).map { (k0, k1) -> f.prism(band(k0, k1), if (sy > 0) rtw / 2 - 1 else -rtw / 2 - rr, if (sy > 0) rtw / 2 + rr else -rtw / 2 + 1) } else emptyList()
                x.plate("BEAM STIFFENER", mm, tb, minus = sn); nbs++ } }
        val aq = x.n("a").takeIf { it != 0.0 && !it.isNaN() }; val a5 = min(5.0, aq ?: 5.0)
        val loop = listOf(dd(se, zTop(se)) to -rb / 2, dd(se, zTop(se)) to rb / 2, dd(se, zb0 - h2) to hb / 2, dd(se, zb0 - h2) to -hb / 2).map { (p, y) -> f.lp(p[0], p[1], y) }
        x.weld("Rafter + haunch to end plate", aq ?: 6.0, or(rp?.P, 1.4) * 1000 + 2 * h2 + hb, loop); x.weld("Haunch to rafter", a5, 2 * l2)
        if (ends && capT > 0) x.weld("Cap plate to column", a5, or(x.profiles.lookup(cs.str("prof") ?: "")?.P, 1.5) * 1000)
        if (nts > 0) x.weld("Stiffeners", a5, nts * 2 * ((ch - 2 * ctf) + (cb - ctw) / 2))
        if (nd > 0) x.weld("Diagonal stiffeners", a5, nd * 2 * hypot(2 * a, zu - zl))
        if (nbs > 0) x.weld("Beam stiffeners", a5, nbs * 2 * ((rh - 2 * rtf) + (rb - rtw) / 2))
        return true
    }
}
