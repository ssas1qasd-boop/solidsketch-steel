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
 * v70 T39 · Seating (39) (web `web/v70/t39.js`, section `// == T39 ==`; docs/steel/PARITY.md "T39"). v69 had the CP family's cap plate (the
 * Lp / Wp / xsAt plate size of R12 / R13's MBC2001); Tekla's 39: the end plate (cap) on the column head, bolted through the lower flanges of
 * one or two beams (the Bolts tab grid; one group under each beam), stiffeners each side of the beam web in both column flange planes (only
 * with a thickness), washer plates, two beams' ends cut square a gap apart. Only for components saved after v70 (`t39 = 1`, no Lp, not the
 * crossing kind); v69's cap stays for older ones ([FamCP]).
 */
object FamT39 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T39" && num(x, "t39", 0.0) == 1.0 && !(num(x, "Lp", 0.0) > 0) && num(x, "cross", 0.0) == 0.0 && x.b != null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] as? JsonPrimitive ?: return true; return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }
    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }
    private fun rnd(v: Double, r: Double) = if (r > 0) ceil(v / r - 1e-9) * r else v
    private const val BIG = 60000.0

    fun gen(x: FamCtx): Boolean {
        val m = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        if (abs(m.a.z) < 0.8 || abs(mb.a.z) > 0.8) return false
        val m2 = x.b2?.let { Joints.mf(it, x.profiles) }; if (m2 != null && abs(m2.a.z) > 0.8) return false
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0
        val top = if (m.c1.z >= m.c2.z) m.c1 else m.c2
        val far = if (mb.c1.distanceTo(top) >= mb.c2.distanceTo(top)) mb.c1 else mb.c2
        val xr = far - top; val xd0 = D3(xr.x, xr.y, 0.0); if (xd0.length() < 1e-6) return false
        val xd = xd0.normalize(); val zd = D3.Z; val yd = (zd cross xd).normalize()
        val s0 = (top - mb.c1) dot mb.a; val p = mb.c1.add(mb.a, s0); val zb = p.z - mb.h / 2
        val f = Joints.Frame3(D3(top.x, top.y, zb), xd, yd)
        fun ext(v: D3) = abs(m.eh dot v) * m.h + abs(m.es dot v) * m.b
        val cX = ext(xd); val cY = ext(yd); val ctf = if (abs(m.eh dot xd) >= abs(m.es dot xd)) m.tf else m.tw
        val r = num(x, "rnd", 0.0); val aw = x.n("a").takeIf { it != 0.0 && !it.isNaN() }
        val tp = if (num(x, "te", 0.0) > 0) num(x, "te", 0.0) else ceil(d / 2)   // te / st: v70 keys (v69's tp / ts stay for the Lp path)
        var x0 = -cX / 2 + num(x, "c1", 0.0); var x1 = cX / 2 - num(x, "c1", 0.0); var yw = cY / 2 - num(x, "c2", 0.0)
        if (num(x, "hp", 0.0) > 0) { val c = (x0 + x1) / 2; x0 = c - num(x, "hp", 0.0) / 2; x1 = c + num(x, "hp", 0.0) / 2 }; if (num(x, "bp", 0.0) > 0) yw = num(x, "bp", 0.0) / 2
        if (r > 0) { val l = rnd(x1 - x0, r); val c = (x0 + x1) / 2; x0 = c - l / 2; x1 = c + l / 2; yw = rnd(2 * yw, r) / 2 }
        val cap = f.box(x0, x1, -yw, yw, -tp, 0.0)
        x.cut(x.aId, f.box(-BIG, BIG, -BIG, BIG, -tp, BIG))
        val g2 = num(x, "g2", 10.0)
        if (m2 != null) { x.cut(x.bId!!, f.box(-BIG, g2 / 2, -BIG, BIG, -BIG, BIG)); x.cut(x.b2Id!!, f.box(-g2 / 2, BIG, -BIG, BIG, -BIG, BIG)) }
        val nh = max(1, num(x, "bnh", 2.0).toInt()); val nv = max(1, num(x, "bnv", 2.0).toInt()); val edg = max(35.0, 1.5 * d)
        fun ax(sp: List<Double>, dd: Double, ref: String, lo: Double, hi: Double): List<Double> { val pp = arrayListOf(0.0); for (v in sp) pp += pp.last() + v; val l = pp.last()
            val o = if (ref == "left" || ref == "top") lo + dd else if (ref == "right" || ref == "below") hi - dd - l else (lo + hi) / 2 + dd - l / 2; return pp.map { it + o } }
        val sh = FamT37.list(x.s("bsh"), nh, 70.0); val gq = if (blank(x, "bsv")) max(0.0, mb.b - 2 * edg) / max(1, nv - 1) else 0.0; val sv = FamT37.list(x.s("bsv"), nv, gq)
        val ys = ax(sv, num(x, "bdv", 0.0), x.s("brv"), -yw, yw)
        val halves = if (m2 != null) listOf(Triple(g2 / 2, x1, x.bId!!), Triple(x0, -g2 / 2, x.b2Id!!)) else listOf(Triple(x0, x1, x.bId!!))
        val wt = num(x, "wt", 0.0); val wb = if (num(x, "wb", 0.0) > 0) num(x, "wb", 0.0) else 3 * d
        val tkL = x.s("blrule") == "tekla"; val z0 = mb.tf + wt; val grip = wt + mb.tf + tp + (if (tkL) 0.0 else 2.0)
        val groups = ArrayList<Pair<BoltGroup, Int>>(); val ws = ArrayList<Mesh>(); val holes = ArrayList<Mesh>()
        for ((h0, h1, bid) in halves) {
            val xs = ax(sh, num(x, "bdh", 0.0), x.s("brh"), h0, h1); val bl = ArrayList<D3>(); for (xx in xs) for (yy in ys) bl += f.p(xx, yy, z0 + (if (tkL) 0.0 else 0.1))
            val bb = x.group(bl, D3(0.0, 0.0, -1.0), d, grip); groups += bb to bl.size
            val wh = if (num(x, "wh", 0.0) > 0) num(x, "wh", 0.0) else max(2 * d, min(3 * d, if (nv > 1) 2 * (ys.minOf { abs(it) } - mb.tw / 2 - mb.r) else 3 * d))
            if (wt > 0) for (xx in xs) for (yy in ys) ws += f.box(xx - wb / 2, xx + wb / 2, yy - wh / 2, yy + wh / 2, mb.tf, mb.tf + wt)
            for (hc in bb.holes) { holes += hc; x.cut(bid, hc) }
        }
        x.plate("END PLATE", cap, tp, minus = holes); x.weld("End plate to column", min(aw ?: 6.0, floor(0.7 * tp * 10) / 10), 2 * (cX + cY))
        for (w in ws) x.plate("WASHER PLATE", w, wt, minus = holes)
        for ((bb, n) in groups) x.bolts(bb, n, if (tkL) Fam.tkBoltLen(d, grip) else grip + 2 * d)
        val ts = if (num(x, "st", 0.0) > 0) num(x, "st", 0.0) else if (num(x, "stiff", 0.0) != 0.0) num(x, "ts", 0.0) else 0.0   // v69's stiff 1 + ts
        if (ts > 0) for ((s, mbb) in if (m2 != null) listOf(1 to mb, -1 to m2) else listOf(1 to mb, -1 to mb)) {
            if (mbb.kind != "I") continue
            val sgp = num(x, "sg", 0.0); val hgt = if (num(x, "hs", 0.0) > 0) num(x, "hs", 0.0) else mbb.h - 2 * mbb.tf - 2 * sgp
            val w = if (num(x, "bs", 0.0) > 0) num(x, "bs", 0.0) else mbb.b / 2 - mbb.tw / 2; val ch = if (blank(x, "chs")) ceil(mbb.r) + 5 else num(x, "chs", 0.0)
            if (!(hgt > 1 && w > 1)) continue
            val xs0 = s * (cX / 2 - ctf / 2 + num(x, "so", 0.0)); val pg = FamT30.out30(w, hgt, ch, ch, x.s("chty").ifEmpty { "line" })
            val zb0 = mbb.tf + sgp + (if (num(x, "hs", 0.0) > 0) (mbb.h - 2 * mbb.tf - 2 * sgp - hgt) / 2 else 0.0)
            for (sg in listOf(-1, 1)) {
                val svv = yd * sg.toDouble(); val n = svv cross zd
                val og = f.p(xs0, sg * mbb.tw / 2, zb0).add(n, -ts / 2)
                x.plate("STIFFENER", Prism.extrude(Region(pg), ts, Prism.Frame(og, svv, zd, n)), ts); x.weld("Stiffener to beam", min(aw ?: 5.0, floor(0.7 * ts * 10) / 10), 2 * w + hgt)
            }
        }
        return true
    }
}
