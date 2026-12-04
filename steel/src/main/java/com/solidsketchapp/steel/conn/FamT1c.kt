package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import com.solidsketchapp.steel.geom.StBuild.Companion.str
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.max

/**
 * v70 T1c (web/v70/t1c.js): Tekla's Cold rolled overlap (1) for components saved after v70 (`t1c: 1`) with cold-formed C / Z purlins.
 * Picks: the rafter (or stanchion), one or two purlins. A plate cleat welded to the rafter's top face on the front of the purlin web(s)
 * (the side without the bottom flange), bolts through the cleat and the web(s); with two purlins each purlin is trimmed to the overlap
 * length past the cleat centre and overlap bolts go through both webs near the purlin ends. Older T1cs keep v69's overlap (FamPU).
 */
object FamT1c {
    private const val BIG = 60000.0
    private fun cold(x: FamCtx, st: JsonObject?): Boolean { val k = st?.let { x.profiles.lookup(it.str("prof") ?: "")?.kind }; return k == "C" || k == "Z" }
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T1c" && raw(x, "t1c") == 1.0 && x.b != null && cold(x, x.b) && (x.b2 == null || cold(x, x.b2))
    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content

    fun gen(x: FamCtx) {
        val q = x.q; val list = listOfNotNull(x.b?.let { it to x.bId!! }, x.b2?.let { it to x.b2Id!! })
        val ma = Joints.mf(x.a, x.profiles); val ms = list.map { Joints.mf(it.first, x.profiles) }; val ps = list.map { x.profiles.lookup(it.first.str("prof") ?: "")!! }; val m1 = ms[0]
        fun ppOf(mp: MemberFrame): D3 { val w0 = ma.c1 - mp.c1; val b = ma.a dot mp.a; val dd = ma.a dot w0; val ee = mp.a dot w0; var den = 1 - b * b; if (den == 0.0) den = 1e-9; return mp.c1.add(mp.a, (ee - b * dd) / den) }
        val pp1 = ppOf(m1); val fa = FamCL.faceAt(ma, pp1); val up = fa.n; val o = fa.pc.add(up, fa.off)
        val a1 = m1.a.add(up, -(m1.a dot up)).normalize()
        var f = if (ps[0].kind == "C") -m1.es else m1.es; f = f.add(up, -(f dot up)); f = f.add(a1, -(f dot a1)).normalize()
        val webs = list.indices.map { i -> val m = ms[i]; val p = ps[i]; val t = p.t ?: p.tw ?: 2.0; val s = (ppOf(m) - o) dot f; val sg = if ((m.es dot f) >= 0) 1.0 else -1.0
            val w0 = if (p.kind == "C") -(p.b ?: 0.0) / 2 else -t / 2; val w1 = if (p.kind == "C") -(p.b ?: 0.0) / 2 + t else t / 2
            val x0 = s + sg * w0; val x1 = s + sg * w1; doubleArrayOf(minOf(x0, x1), maxOf(x0, x1)) }
        val lo = webs.minOf { it[0] }; val hi = webs.maxOf { it[1] }; val sgn = if (txt(q["cl1c"]) == "back") -1.0 else 1.0
        val ct = num(q["ct1c"], 6.0); val ch = num(q["ch1c"], 150.0); val ce = num(q["ce1c"], 40.0); val nh = max(1, jsInt(num(q["nh1c"], 2.0))); val ph = num(q["ph1c"], 100.0)
        val nv = max(1, jsInt(num(q["nv1c"], 2.0))); val pv = num(q["pv1c"], 75.0); val bv = num(q["bv1c"], 40.0); val bolt = num(q["bolt"], 12.0); val cw = (nh - 1) * ph + 2 * ce
        val fr = Joints.Frame3(o, a1, up); val zf = if ((fr.z dot f) >= 0) 1.0 else -1.0; val zc = if (sgn > 0) listOf(hi, hi + ct) else listOf(lo - ct, lo); val zr = zc.map { it * zf }.sorted()
        val out = if (sgn > 0) hi + ct else lo - ct; val bl = ArrayList<D3>()
        for (j in 0 until nh) for (k in 0 until nv) bl += o.add(a1, (j - (nh - 1) / 2.0) * ph).add(up, bv + k * pv).add(f, out + sgn * 0.1)
        val grip = ct + (hi - lo) + 2; val bc = x.group(bl, f * (-sgn), bolt, grip); for (hc in bc.holes) for ((_, id) in list) x.cut(id, hc)
        x.plate("CLEAT", fr.box(-cw / 2, cw / 2, 0.0, ch, zr[0], zr[1]), ct, minus = bc.holes); x.bolts(bc, bl.size, grip + 2 * bolt, bolt); x.weld("Cleat to rafter", num(q["a"], 3.0), 2 * cw)
        if (list.size < 2) return
        val ol = num(q["ol1c"], 600.0)
        if (txt(q["oc1c"]) != "no") list.forEachIndexed { i, (_, id) -> val m = ms[i]; val far = if (m.c1.distanceTo(o) >= m.c2.distanceTo(o)) m.c1 else m.c2; var d = far - o; d = d.add(up, -(d dot up)).normalize()
            x.cut(id, Joints.box3(o.add(up, m.h / 2), d, up, -BIG, -ol, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)) }
        if (num(q["ob1c"], 1.0) != 1.0) return
        val oe = num(q["oe1c"], 40.0); val ob = ArrayList<D3>()
        for (s in listOf(-(ol - oe), ol - oe)) for (k in 0 until nv) ob += o.add(a1, s).add(up, bv + k * pv).add(f, hi + 0.1)
        val g2 = (hi - lo) + 2; val bo = x.group(ob, -f, bolt, g2); for (hc in bo.holes) for ((_, id) in list) x.cut(id, hc)
        x.bolts(bo, ob.size, g2 + 2 * bolt, bolt)
    }
}
