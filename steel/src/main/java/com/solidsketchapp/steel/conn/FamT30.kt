package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.Prism
import com.solidsketchapp.steel.geom.Region
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/**
 * v70 T30 · Seating (30) (web `web/v70/t30.js`, section `// == T30 ==`; docs/steel/PARITY.md "T30"). v69 had the CP family's crossing kind
 * (a seating plate the size of both flanges + 10, 4 bolts); Tekla's 30: two beams crossing in parallel planes, the Bolts tab grid through both
 * flanges (horizontal group along the main part, vertical group along the secondary part), stiffeners in the secondary / main part at the
 * crossing (each side of the web, between the flanges less the tolerances, chamfered at the web corners), the connection plate in a gap up to
 * 50 (square or round, its thickness = the gap) and, above 50, the connection plate on the lower beam with a vertical plate and internal
 * stiffeners up to the upper beam. Only for components saved after v70 (`t30 = 1`, two beams); older ones keep v69's plate ([FamCP]).
 */
object FamT30 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T30" && num(x, "t30", 0.0) == 1.0 && x.b != null && x.b2 == null

    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    /** web `list(v, n, d)`: n - 1 spacings from a space / comma list (the last value repeats), or d each. */
    private fun list(x: FamCtx, k: String, n: Int, d: Double): List<Double> {
        val a = x.s(k).trim().split(Regex("[\\s,]+")).mapNotNull { it.toDoubleOrNull() }.filter { it.isFinite() && it > 0 }
        return (0 until n - 1).map { i -> if (a.isNotEmpty()) (a.getOrNull(i) ?: a.last()) else d }
    }

    private fun aw(x: FamCtx): Double = x.n("a").takeIf { it != 0.0 && !it.isNaN() } ?: 5.0

    /** web `out30`: the stiffener outline, [w] out from the web face, [h] up, chamfers cw x ch at the two web corners. */
    fun out30(w: Double, h: Double, cw0: Double, ch0: Double, ty: String): List<DoubleArray> {
        val rect = listOf(doubleArrayOf(0.0, 0.0), doubleArrayOf(w, 0.0), doubleArrayOf(w, h), doubleArrayOf(0.0, h))
        if (ty == "none" || !(cw0 > 0 && ch0 > 0)) return rect
        val cw = min(cw0, w - 1); val ch = min(ch0, h / 2 - 1); if (!(cw > 0 && ch > 0)) return rect
        fun arc(cx: Double, cy: Double, a0: Double, a1: Double) = (0..8).map { i -> val a = a0 + (a1 - a0) * i / 8; doubleArrayOf(cx + cw * cos(a), cy + ch * sin(a)) }
        var lo: List<DoubleArray>; var hi: List<DoubleArray>
        if (ty == "concave") { lo = arc(0.0, 0.0, 0.0, PI / 2); hi = arc(0.0, h, -PI / 2, 0.0) }
        else if (ty == "convex") { lo = arc(cw, ch, -PI / 2, -PI); hi = arc(cw, h - ch, PI, PI / 2) }
        else { lo = listOf(doubleArrayOf(0.0, ch), doubleArrayOf(cw, 0.0)); hi = listOf(doubleArrayOf(cw, h), doubleArrayOf(0.0, h - ch)) }
        if (lo[0][0] > lo.last()[0]) lo = lo.reversed(); if (hi[0][0] < hi.last()[0]) hi = hi.reversed()
        val all = lo.drop(1) + listOf(doubleArrayOf(w, 0.0), doubleArrayOf(w, h)) + hi + listOf(lo[0])
        return all.filterIndexed { i, p -> val q = all[(i + all.size - 1) % all.size]; abs(p[0] - q[0]) + abs(p[1] - q[1]) > 1e-6 }
    }

    private fun flat(v: D3) = D3(v.x, v.y, 0.0).normalize()

    /** Returns false for the v69 plate (a part vertical, parallel beams). */
    fun gen(x: FamCtx): Boolean {
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        if (abs(ma.a.z) > 0.8 || abs(mb.a.z) > 0.8) return false
        if ((ma.a cross mb.a).length() < 1e-6) return false
        val pA = ma.c1; val pB = mb.c1; val w0 = pA - pB; val a1 = ma.a; val a2 = mb.a; val bb = a1 dot a2; val d = a1 dot w0; val e = a2 dot w0; val den = 1 - bb * bb
        val s1 = (bb * e - d) / den; val s2 = (e - bb * d) / den; val PA = pA.add(a1, s1); val PB = pB.add(a2, s2)
        val lowA = PA.z <= PB.z; val lo = if (lowA) ma else mb; val hi = if (lowA) mb else ma; val Plo = if (lowA) PA else PB; val Phi = if (lowA) PB else PA
        val loId = if (lowA) x.aId else x.bId!!; val hiId = if (lowA) x.bId!! else x.aId
        val ztop = Plo.z + lo.h / 2; val zbot = Phi.z - hi.h / 2; val gap = zbot - ztop
        val am = flat(ma.a); val asv = flat(mb.a); val sn = abs(am.x * asv.y - am.y * asv.x); if (sn < 1e-3) return false
        val k0 = D3(Phi.x, Phi.y, ztop)
        val ws = mb.b / sn; val wm = ma.b / sn
        val nh = max(1, num(x, "bnh", 2.0).toInt()); val nv = max(1, num(x, "bnv", 2.0).toInt())
        fun ax(sp: List<Double>, dd: Double, ref: String, ext: Double): List<Double> { val p = arrayListOf(0.0); for (v in sp) p += p.last() + v; val l = p.last()
            val o = if (ref == "left" || ref == "top") -ext / 2 + dd else if (ref == "right" || ref == "below") ext / 2 - dd - l else dd - l / 2; return p.map { it + o } }
        val xs = ax(list(x, "bsh", nh, 70.0), num(x, "bdh", 0.0), x.s("brh"), ws); val ys = ax(list(x, "bsv", nv, 130.0), num(x, "bdv", 0.0), x.s("brv"), wm)
        val tkL = x.s("blrule") == "tekla"; val big = gap > 50
        val bolt = x.n("bolt")
        var pl: Mesh? = null; var ptk = 0.0
        val pY = (D3.Z cross am).normalize()
        if (gap > 0.5 && !big) {
            ptk = gap; val pb = if (num(x, "pb", 0.0) > 0) num(x, "pb", 0.0) else ws + 20; val ph = if (num(x, "ph", 0.0) > 0) num(x, "ph", 0.0) else ma.b + 20
            pl = if (x.s("ptype") == "round") { val r = max(pb, ph) / 2
                Prism.extrude(Region((0 until 32).map { i -> doubleArrayOf(r * cos(i * PI / 16), r * sin(i * PI / 16)) }), gap, Prism.Frame(k0, am, pY, D3.Z)) }
            else Joints.box3(k0, am, pY, -pb / 2, pb / 2, -ph / 2, ph / 2, 0.0, gap)
        }
        var vp: Mesh? = null; val istf = ArrayList<Mesh>(); var vlen = 0.0
        if (big) {
            val t = if (num(x, "pt", 0.0) > 0) num(x, "pt", 0.0) else max(10.0, Math.ceil(bolt / 2)); ptk = t
            val hiA = if (lowA) asv else am; val hiY = (D3.Z cross hiA).normalize(); val hiB = hi.b; val loEx = if (lowA) wm else ws
            val pb = if (num(x, "pb", 0.0) > 0) num(x, "pb", 0.0) else ws + 20; val ph = if (num(x, "ph", 0.0) > 0) num(x, "ph", 0.0) else ma.b + 20
            pl = Joints.box3(k0, am, pY, -pb / 2, pb / 2, -ph / 2, ph / 2, 0.0, ptk)
            val vl = if (lowA) ma.b / sn + 20 else mb.b / sn + 20; val vh = gap - ptk; val vt = t
            val o = D3(k0.x, k0.y, ztop + ptk)
            vp = Joints.box3(o, hiA, hiY, -min(vl, loEx) / 2, min(vl, loEx) / 2, -vt / 2, vt / 2, 0.0, vh)
            val ti = num(x, "ti", 10.0); val wi = hiB / 2 - t / 2
            if (ti > 0 && wi > 0) for (sg in listOf(-1, 1)) istf += Joints.box3(o, hiA, hiY, -ti / 2, ti / 2, if (sg > 0) vt / 2 else -vt / 2 - wi, if (sg > 0) vt / 2 + wi else -vt / 2, 0.0, vh)
            vlen = min(if (lowA) ma.b / sn + 20 else mb.b / sn + 20, if (lowA) wm else ws)
        }
        val z0 = if (big) ztop + ptk else zbot + hi.tf
        val bl = ArrayList<D3>(); for (xx in xs) for (yy in ys) bl += D3(k0.x, k0.y, z0 + (if (tkL) 0.0 else 0.1)).add(am, xx).add(asv, yy)
        val grip = (if (big) ptk + lo.tf else hi.tf + max(0.0, gap) + lo.tf) + (if (tkL) 0.0 else 2.0)
        val g = x.group(bl, D3(0.0, 0.0, -1.0), bolt, grip); val holes = ArrayList<Mesh>()
        for (hc in g.holes) { if (!big) x.cut(hiId, hc); x.cut(loId, hc); if (pl != null) holes += hc }
        if (pl != null) x.plate("SEATING PLATE", pl, ptk, minus = holes)
        if (vp != null) { x.plate("VERTICAL PLATE", vp, ptk); x.weld("Vertical plate to upper beam", min(aw(x), 6.0), 2 * vlen); x.weld("Vertical plate to connection plate", min(aw(x), 6.0), 2 * vlen) }
        for (s in istf) { x.plate("STIFFENER", s, num(x, "ti", 10.0)); x.weld("Internal stiffener", min(aw(x), 6.0), 2 * (hi.b / 2) + 2 * (gap - ptk)) }
        x.bolts(g, bl.size, if (tkL) Fam.tkBoltLen(bolt, grip) else grip + 2 * bolt)
        fun stiff(m: MemberFrame, pc: D3, other: MemberFrame, ts: Double, sb: Double, sh: Double, tol: Double, cw: Double, ch: Double, k: String) {
            if (!(ts > 0) || m.kind != "I") return; val u = flat(m.a); val side = (D3.Z cross u).normalize()
            val hgt = if (sh > 0) sh else m.h - 2 * m.tf - 2 * tol; val w = if (sb > 0) sb else m.b / 2 - m.tw / 2; if (!(hgt > 1 && w > 1)) return
            val zb0 = pc.z - m.h / 2 + (m.tf + tol) + (if (sh > 0) (m.h - 2 * m.tf - 2 * tol - sh) / 2 else 0.0)
            val d1 = num(x, "d1", Double.NaN); val oe = other.b / sn
            val pos = if (d1.isFinite()) listOf(-oe / 2 + d1, oe / 2 - d1) else listOf(0.0)
            val pg = out30(w, hgt, cw, ch, x.s("chty").ifEmpty { "line" })
            for (xx in pos) for (sg in listOf(-1, 1)) {
                val o = D3(pc.x, pc.y, zb0).add(u, xx).add(side, sg * m.tw / 2); val sv = side * sg.toDouble(); val n = sv cross D3.Z
                val mesh = Prism.extrude(Region(pg), ts, Prism.Frame(o.add(n, -ts / 2), sv, D3.Z, n))
                x.plate("STIFFENER", mesh, ts); x.weld(k, min(aw(x), floor(0.7 * ts * 10) / 10), 2 * w + hgt)
            }
        }
        stiff(mb, if (lowA) PB else PA, ma, num(x, "st2", 10.0), num(x, "sb2", 0.0), num(x, "sh2", 0.0), num(x, "tol2", 1.5), num(x, "ch2", 32.0), num(x, "cv2", 32.0), "Sec stiffener to secondary part")
        stiff(ma, if (lowA) PA else PB, mb, num(x, "st1", 0.0), num(x, "sb1", 0.0), num(x, "sh1", 0.0), num(x, "tol1", 0.0), num(x, "ch1", 32.0), num(x, "cv1", 32.0), "Prim stiffener to main part")
        return true
    }
}
