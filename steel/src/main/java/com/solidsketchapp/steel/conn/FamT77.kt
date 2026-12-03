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
 * v70 T77 (web/v70/t77.js): Tekla's Splice connection (77) for components saved after v70 (`t77: 1`): external and internal flange plates
 * (top / bottom; internal either side of the web, one across the joint where the inner faces line up), web plates (both / front / back),
 * flange spacers on the shallower part, web spacers on the thinner web; bolted, or flange plates welded / web plates welded to the main
 * part; Center / Offset fit; the lifting hole.
 */
object FamT77 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T77" && raw(x, "t77") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun r1(v: Double) = floor(v * 10 + 0.5) / 10

    private class Along(val xs: List<Double>, val end: Double)
    private class Pl(val m: Mesh, val minus: ArrayList<Mesh> = ArrayList())
    private class Sp(val t: Double, val pl: Pl)
    private class FlangeSet(val ext: Pl?, val te: Double, val ins: List<List<Pl>>, val ti: Double)

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val yA = (ba - o) dot yd; val yB = (bb0 - o) dot yd; val g = num(q["gap"], 5.0); val wb = num(q["bolt"], 20.0); val fb = num(q["fbolt"], wb)
        val gts = txt(q["gapt"]); val gt = if (gts == "offsetS") "S" else if (gts == "offsetM") "M" else "C"
        val xa = if (gt == "S") 0.0 else if (gt == "M") -g else -g / 2; val xb = xa + g
        if (gt != "S" && g > 0) x.cut(x.aId, f.box(xa, BIG, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        if (gt != "M" && g > 0) x.cut(bId, f.box(-BIG, xb, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        fun alongs(p: String, s: Int): Along {
            val sfx = if (s > 0) "S" else "M"; val n = max(1, num(q[p + "n" + sfx], num(q[p + "nM"], 3.0)).toInt())
            val ps = FamT37.list(txt(if (blank(q[p + "p" + sfx])) q[p + "pM"] else q[p + "p" + sfx]), n, 85.0)
            val e = num(q[p + "e" + sfx], num(q[p + "eM"], 50.0)); val eo = num(q[p + "o" + sfx], num(q[p + "oM"], e)); val x0 = if (s > 0) xb else xa
            val xs = arrayListOf(e); for (v in ps) xs += xs.last() + v
            return Along(xs.map { x0 + s * it }, x0 + s * (xs.last() + eo))
        }
        val yc = (yA + yB) / 2; val twA = ma.tw; val twB = mb.tw; val tw = max(twA, twB); val groups = ArrayList<Triple<BoltGroup, Int, Double>>()
        val wsp = num(q["wsp"], abs(twA - twB) / 2); val thinW = if (twA < twB - 0.01) "M" else if (twB < twA - 0.01) "S" else ""
        val wM = alongs("w", -1); val wS = alongs("w", 1); val nr = max(1, num(q["wnr"], 3.0).toInt()); val pr = FamT37.list(txt(q["wpr"]), nr, 85.0); val spr = pr.sum()
        val wy = arrayListOf(yc + spr / 2 + num(q["wposV"], 0.0)); for (v in pr) wy += wy.last() - v
        val ev = num(q["wev"], 50.0); val twp = num(q["twp"], 10.0); val w0 = wM.end; val w1 = wS.end; val wy0 = wy.last() - ev; val wy1 = wy.first() + ev
        val hw = num(q["hwp"], Double.NaN); val bw = num(q["bwp"], Double.NaN)
        val (x0, x1) = if (hw.isFinite() && hw > 0) ((w0 + w1) / 2 - hw / 2) to ((w0 + w1) / 2 + hw / 2) else w0 to w1
        val (y0, y1) = if (bw.isFinite() && bw > 0) ((wy0 + wy1) / 2 - bw / 2) to ((wy0 + wy1) / 2 + bw / 2) else wy0 to wy1
        val wsdS = txt(q["wside"]); val wsd = if (wsdS == "Front") listOf(1) else if (wsdS == "Back") listOf(-1) else listOf(1, -1)
        val wps = wsd.map { s -> Pl(if (s > 0) f.box(x0, x1, y0, y1, tw / 2, tw / 2 + twp) else f.box(x0, x1, y0, y1, -tw / 2 - twp, -tw / 2)) }
        val wsps = ArrayList<Pl>()
        if (thinW.isNotEmpty() && wsp > 0.01) for (s in wsd) { val a0 = if (thinW == "M") x0 else xb; val a1 = if (thinW == "M") xa else x1; val tt = if (thinW == "M") twA else twB
            wsps += Pl(if (s > 0) f.box(a0, a1, y0, y1, tt / 2, tt / 2 + wsp) else f.box(a0, a1, y0, y1, -tt / 2 - wsp, -tt / 2)) }
        val zO = if (1 in wsd) tw / 2 + twp else -tw / 2 - twp; val weldM = txt(q["watt"]) == "welded"
        for ((w, id, sd) in listOf(Triple(wM, x.aId, "M"), Triple(wS, bId, "S"))) {
            if (weldM && sd == "M") continue
            val bl = ArrayList<D3>(); for (xx in w.xs) for (y in wy) bl += f.p(xx, y, zO + sign(zO) * 0.1)
            val grip = wsd.size * twp + tw + 2; val bg = x.group(bl, f.z * (-sign(zO)), wb, grip)
            for (h in bg.holes) { for (p in wps) p.minus += h; for (p in wsps) p.minus += h; x.cut(id, h) }; groups += Triple(bg, bl.size, grip + 2 * wb)
        }
        val lift = txt(q["lift"])
        if (lift == "S" || lift == "M") { val xl = if (lift == "S") xb + num(q["lh"], 100.0) else xa - num(q["lh"], 100.0)
            val hc = stCyl(f.p(xl, yc + num(q["lv"], 0.0), -BIG / 100), f.z, num(q["ld"], 40.0) / 2, BIG / 50, 24); for (p in wps) p.minus += hc; x.cut(if (lift == "S") bId else x.aId, hc) }
        val fM = alongs("f", -1); val fS = alongs("f", 1); val fn = max(1, num(q["fn"], 1.0).toInt()); val pa = FamT37.list(txt(q["fpa"]), fn, 60.0); val fg = num(q["fg"], 75.0); val fe = num(q["fe"], 45.0)
        val zl = arrayListOf(fg / 2); for (v in pa) zl += zl.last() + v; val zs = zl.map { -it }.reversed() + zl; val zOut = zl.last() + fe
        val fl = ArrayList<FlangeSet>(); val sps = ArrayList<Sp>(); val weldF = txt(q["fatt"]) == "welded"
        for ((s, kE, kI) in listOf(Triple(1, "te", "ti"), Triple(-1, "be", "bi"))) {
            val oA = yA + s * ma.h / 2; val oB = yB + s * mb.h / 2; val out = if (s > 0) max(oA, oB) else min(oA, oB)
            val te = num(q["t$kE"], 10.0); val ti = num(q["t$kI"], 10.0)
            val bE = num(q["b$kE"], Double.NaN); val hE = num(q["h$kE"], Double.NaN); val bI = num(q["b$kI"], Double.NaN); val hI = num(q["h$kI"], Double.NaN)
            val ze = if (bE.isFinite() && bE > 0) bE / 2 else zOut
            val (e0, e1) = if (hE.isFinite() && hE > 0) ((fM.end + fS.end) / 2 - hE / 2) to ((fM.end + fS.end) / 2 + hE / 2) else fM.end to fS.end
            val ext = if (te > 0) Pl(if (s > 0) f.box(e0, e1, out, out + te, -ze, ze) else f.box(e0, e1, out - te, out, -ze, ze)) else null
            val iIn = tw / 2 + max(ma.r, mb.r) + 2; val iOut = if (bI.isFinite() && bI > 0) iIn + bI else min(zOut, min(ma.b, mb.b) / 2)
            val (i0, i1) = if (hI.isFinite() && hI > 0) ((fM.end + fS.end) / 2 - hI / 2) to ((fM.end + fS.end) / 2 + hI / 2) else fM.end to fS.end
            val yiA = oA - s * ma.tf; val yiB = oB - s * mb.tf; val one = abs(yiA - yiB) < 0.5
            val ins = ArrayList<List<Pl>>()
            if (ti > 0) for (zs2 in listOf(1, -1)) { val segs = if (one) listOf(Triple(yiA, i0, i1)) else listOf(Triple(yiA, i0, xa), Triple(yiB, xb, i1))
                ins += segs.map { (yi, a0, a1) -> Pl(if (s > 0) f.box(a0, a1, yi - ti, yi, zs2 * iIn, zs2 * iOut) else f.box(a0, a1, yi, yi + ti, zs2 * iIn, zs2 * iOut)) } }
            val spT = num(q["fsp"], Double.NaN)
            data class Side(val o: Double, val m: MemberFrame, val a0: Double, val a1: Double, val id: String, val w: Along)
            val parts = listOf(Side(oA, ma, i0, xa, x.aId, fM), Side(oB, mb, xb, i1, bId, fS))
            for (p in parts) { val t = if (spT.isFinite() && abs(out - p.o) > 0.5) spT else abs(out - p.o)
                if (t > 0.5 && te > 0) sps += Sp(t, Pl(if (s > 0) f.box(p.a0, p.a1, p.o, p.o + t, -ze, ze) else f.box(p.a0, p.a1, p.o - t, p.o, -ze, ze))) }
            if (!weldF) for (p in parts) {
                val bl = ArrayList<D3>(); for (xx in p.w.xs) for (z in zs) bl += f.p(xx, out + s * (te + 0.1), z)
                val grip = te + abs(out - p.o) + p.m.tf + (if (ti > 0) ti else 0.0) + 2; val bg = x.group(bl, yd * (-s.toDouble()), fb, grip)
                for (h in bg.holes) { ext?.minus?.add(h); for (inn in ins) for (pl in inn) pl.minus += h; for (sp in sps) sp.pl.minus += h; x.cut(p.id, h) }
                groups += Triple(bg, bl.size, grip + 2 * fb)
            }
            fl += FlangeSet(ext, te, ins, ti)
        }
        for (p in wps) x.plate("WEB PLATE", p.m, twp, minus = p.minus)
        for (p in wsps) x.plate("WEB SPACER", p.m, r1(wsp), minus = p.minus)
        for (fs in fl) { fs.ext?.let { x.plate("FLANGE PLATE", it.m, fs.te, minus = it.minus) }; for (inn in fs.ins) for (p in inn) x.plate("FLANGE PLATE", p.m, fs.ti, minus = p.minus) }
        for (sp in sps) x.plate("FLANGE SPACER", sp.pl.m, r1(sp.t), minus = sp.pl.minus)
        for ((bg, n, l) in groups) x.bolts(bg, n, l)
        val a = num(q["a"], 6.0)
        if (weldF) { x.weld("Flange plates to main part", a, 2 * (2 * zOut + (xa - fM.end))); x.weld("Flange plates to secondary part", a, 2 * (2 * zOut + (fS.end - xb))) }
        if (weldM) x.weld("Web plates to main part", a, wsd.size * (2 * (xa - wM.end) + (y1 - y0)))
    }
}
