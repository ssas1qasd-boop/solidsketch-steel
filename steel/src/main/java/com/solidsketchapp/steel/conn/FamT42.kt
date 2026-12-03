package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign

/**
 * v70 T42 (web/v70/t42.js): Tekla's Column splice (42) for components saved after v70 (`t42: 1`): web plates on both sides of the webs (or
 * one) and flange plates on the outer faces, bolted to both parts (Web bolts / Flange bolts: across, and along each part from the joint),
 * shim plates where the depths differ (Picture 2, blank: the difference), the lifting hole through the web plates.
 */
object FamT42 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T42" && raw(x, "t42") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content

    private class Along(val xs: List<Double>, val len: Double)
    private class Shim(val t: Double, val m: Mesh, val minus: ArrayList<Mesh> = ArrayList())

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val yA = (ba - o) dot yd; val yB = (bb0 - o) dot yd; val g = num(q["gap"], 0.0); val wb = num(q["bolt"], 20.0); val fb = num(q["fbolt"], wb)
        if (g > 0) { x.cut(x.aId, f.box(-g / 2, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)); x.cut(bId, f.box(-BIG, g / 2, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10)) }
        fun alongs(p: String, s: Int): Along {
            val sfx = if (s > 0) "S" else "M"; val n = max(1, num(q[p + "n" + sfx], num(q[p + "nM"], 2.0)).toInt())
            val ps = FamT37.list(txt(if (blank(q[p + "p" + sfx])) q[p + "pM"] else q[p + "p" + sfx]), n, 70.0)
            val e = num(q[p + "e" + sfx], num(q[p + "eM"], 50.0)); val eo = num(q[p + "o" + sfx], num(q[p + "oM"], e))
            val xs = arrayListOf(g / 2 + e); for (v in ps) xs += xs.last() + v
            return Along(xs.map { s * it }, xs.last() + eo - g / 2)
        }
        fun across(n: Int, v: JsonElement?, d: Double): List<Double> { val ps = FamT37.list(txt(v), n, d); val sp = ps.sum(); val out = arrayListOf(-sp / 2); for (p in ps) out += out.last() + p; return out }
        fun clr(m: MemberFrame) = m.h - 2 * m.tf - 2 * m.r
        val tw = max(ma.tw, mb.tw); val twp = num(q["twp"], 10.0); val bwp = num(q["bwp"], max(50.0, floor((min(clr(ma), clr(mb)) - 10) / 10) * 10))
        val wM = alongs("w", -1); val wS = alongs("w", 1); val lM = num(q["lw1"], wM.len); val lS = num(q["lw2"], wS.len)
        var x0 = -g / 2 - lM; var x1 = g / 2 + lS
        if (!blank(q["hwp"]) && num(q["hwp"], 0.0) > 0) { val h = num(q["hwp"], 0.0); val c = (x0 + x1) / 2; x0 = c - h / 2; x1 = c + h / 2 }
        val yc = (yA + yB) / 2; val ws = txt(q["wside"]); val wsd = if (ws == "Right") listOf(1) else if (ws == "Left") listOf(-1) else listOf(1, -1)
        val wps = wsd.map { s -> if (s > 0) f.box(x0, x1, yc - bwp / 2, yc + bwp / 2, tw / 2, tw / 2 + twp) else f.box(x0, x1, yc - bwp / 2, yc + bwp / 2, -tw / 2 - twp, -tw / 2) }
        val wy = across(max(1, num(q["wnc"], 2.0).toInt()), q["wph"], max(30.0, floor((bwp - 2 * 40) / 10) * 10)); val zO = if (1 in wsd) tw / 2 + twp else -tw / 2 - twp
        val wgrip = wsd.size * twp + tw + 2; val webMinus = ArrayList<Mesh>(); val groups = ArrayList<Triple<BoltGroup, Int, Double>>()
        for ((w, id) in listOf(wM to x.aId, wS to bId)) {
            val bl = ArrayList<D3>(); for (xx in w.xs) for (y in wy) bl += f.p(xx, yc + y, zO + sign(zO) * 0.1)
            val bg = x.group(bl, f.z * (-sign(zO)), wb, wgrip); for (h in bg.holes) { webMinus += h; x.cut(id, h) }; groups += Triple(bg, bl.size, wgrip + 2 * wb)
        }
        if (txt(q["lift"]) == "yes") webMinus += stCyl(f.p(x1 - num(q["ly"], 60.0), yc + num(q["lx"], 0.0), -BIG / 100), f.z, num(q["ld"], 40.0) / 2, BIG / 50, 24)
        val tfp = num(q["tfp"], 15.0); val bfp = num(q["bfp"], min(ma.b, mb.b)); val fM = alongs("f", -1); val fS = alongs("f", 1)
        var f0 = -g / 2 - fM.len; var f1 = g / 2 + fS.len
        if (!blank(q["hfp"]) && num(q["hfp"], 0.0) > 0) { val h = num(q["hfp"], 0.0); val c = (f0 + f1) / 2; f0 = c - h / 2; f1 = c + h / 2 }
        val fz = across(max(1, num(q["fnc"], 2.0).toInt()), q["fph"], max(30.0, floor((bfp - 2 * 35) / 10) * 10))
        val fl = ArrayList<Pair<Mesh, List<Mesh>>>(); val shims = ArrayList<Shim>()
        for (s in listOf(1, -1)) {
            val oA = if (s > 0) yA + ma.h / 2 else yA - ma.h / 2; val oB = if (s > 0) yB + mb.h / 2 else yB - mb.h / 2; val out = if (s > 0) max(oA, oB) else min(oA, oB)
            val dA = abs(out - oA); val dB = abs(out - oB); val tsh = num(q["tsh"], Double.NaN)
            val yP = out + s * (if (tsh.isFinite() && (dA > 0.5 || dB > 0.5)) tsh - max(dA, dB) else 0.0)
            val pl = if (s > 0) f.box(f0, f1, yP, yP + tfp, -bfp / 2, bfp / 2) else f.box(f0, f1, yP - tfp, yP, -bfp / 2, bfp / 2); val plMinus = ArrayList<Mesh>()
            for ((oo, a01) in listOf(oA to (f0 to -g / 2), oB to (g / 2 to f1))) { val t = abs(yP - oo); if (t > 0.5) shims += Shim(t, if (s > 0) f.box(a01.first, a01.second, oo, yP, -bfp / 2, bfp / 2) else f.box(a01.first, a01.second, yP, oo, -bfp / 2, bfp / 2)) }
            for ((w, id, m, oo) in listOf(Quad(fM, x.aId, ma, oA), Quad(fS, bId, mb, oB))) {
                val bl = ArrayList<D3>(); for (xx in w.xs) for (z in fz) bl += f.p(xx, yP + s * (tfp + 0.1), z)
                val grip = abs(yP + s * tfp - oo) + m.tf + 2; val bg = x.group(bl, yd * (-s.toDouble()), fb, grip)
                for (h in bg.holes) { plMinus += h; x.cut(id, h); for (sh in shims) sh.minus += h }; groups += Triple(bg, bl.size, grip + 2 * fb)
            }
            fl += pl to plMinus
        }
        for (p in wps) x.plate("WEB PLATE", p, twp, minus = webMinus)
        for ((p, mm) in fl) x.plate("FLANGE PLATE", p, tfp, minus = mm)
        for (sh in shims) x.plate("SHIM PLATE", sh.m, floor(sh.t * 10 + 0.5) / 10, minus = sh.minus)
        for ((bg, n, l) in groups) x.bolts(bg, n, l)
    }
    private data class Quad(val w: Along, val id: String, val m: MemberFrame, val o: Double)
}
