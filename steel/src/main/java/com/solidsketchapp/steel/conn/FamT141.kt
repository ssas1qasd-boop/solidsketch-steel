package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.JsNumber
import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T141 · Clip angle (141) (web `web/v70/t141.js`, section `// == T141 ==`; docs/steel/PARITY.md "T141"). v69 had the CA family's two
 * equal angles; Tekla's 141: Parts Profile NS / FS (unequal angles), clip angle position (both / near / far side), orientation per side
 * (not switched: the longer leg on the secondary), primary bolts edge distance or the bolt spacing across the angles, Tekla's vertical
 * position; the angles flat on the main part's face (a sloped secondary too) and the square end cut keeping the gap at the nearest corner.
 * Only for components saved after v70 (`t141 = 1`); older ones keep v69's angles ([FamCA]).
 */
object FamT141 {
    /** T141, and T143 (Two sided clip angle: the same options for two secondaries, web web/v70/t141.js "T143") when saved after v70. */
    fun applies(x: FamCtx): Boolean = ((x.conn?.type == "T141" && num(x, "t141", 0.0) == 1.0) || (x.conn?.type == "T143" && num(x, "t143", 0.0) == 1.0)) && x.b != null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] as? JsonPrimitive ?: return true; return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }
    private fun num(x: FamCtx, k: String, d: Double): Double { if (blank(x, k)) return d; val v = StBuild.jsNum(x.q[k]); return if (v.isFinite()) v else d }
    private fun s(x: FamCtx, k: String) = (x.q[k] as? JsonPrimitive)?.contentOrNull ?: ""

    private class Pr(val a: Double, val b: Double, val t: Double)
    private fun angle(str: String, leg: Double, t: Double): Pr {
        val m = Regex("^L\\s*([\\d.]+)\\s*\\*\\s*([\\d.]+)\\s*\\*\\s*([\\d.]+)$", RegexOption.IGNORE_CASE).find(str.trim())
        return if (m != null) Pr(m.groupValues[1].toDouble(), m.groupValues[2].toDouble(), m.groupValues[3].toDouble()) else Pr(leg, leg, t)
    }
    private class Side(val sg: Int, val pr: Pr, val t: Double, val ls: Double, val lm: Double, val prof: String)

    fun gen(x: FamCtx) {
        var primHoles: List<Mesh> = emptyList()   // the primary bolts' holes: shared through the second side's angles (v69 left them unholed)
        fun one(bm: JsonObject, bmId: String, shared: Boolean, second: Boolean) {
            val pN = if (second && !blank(x, "pNS2")) s(x, "pNS2") else s(x, "pNS")   // T143: Profile 2 NS / FS for the second secondary
            val pF = if (second && !blank(x, "pFS2")) s(x, "pFS2") else if (second && !blank(x, "pNS2")) s(x, "pNS2") else s(x, "pFS")
            val j = Joints.joint(x.a, bm, x.profiles); val bp = j.b; val e = x.n("e"); val pitch = x.n("pitch")
            var n = if (x.t("rows")) jsInt(x.n("rows")) else max(2, Fam.tkRows(bp.h))
            val room = j.yHi - j.yLo - 2 * (bp.tf + (bp.r.takeIf { it != 0.0 } ?: 10.0) + 5)
            while (n > 1 && ((n - 1) * pitch + 2 * e) > room) n--
            val hp = (n - 1) * pitch + 2 * e; val w = bp.tw / 2; var yc = (j.yHi + j.yLo) / 2
            run { val pv = num(x, "posV", Double.NaN); val sp = (n - 1) * pitch; val hb = bp.h / 2   // Tekla's vertical position, on the secondary's own section
                val top = when { s(x, "refV") == "Top" && pv.isFinite() -> hb - pv; s(x, "refV") == "Below" && pv.isFinite() -> -hb + pv + sp; s(x, "refV") == "Middle" -> sp / 2 - (if (pv.isFinite()) pv else 0.0); else -> Double.NaN }
                if (top.isFinite()) yc = top - sp / 2 }
            val sides = when (s(x, "cpos")) { "ns" -> listOf(1); "fs" -> listOf(-1); else -> listOf(1, -1) }
            // the angle frame on the main part's face: nf the face normal towards the secondary, d the heel line, sv the secondary leg's direction
            val m = j.m; val n0 = if (j.flange) m.eh else m.es; val nf = (n0 * (if ((n0 dot j.x) >= 0) 1.0 else -1.0)).normalize()
            val d = (nf cross j.zb).normalize(); val sv = (j.zb cross d).normalize()
            val pf = j.pc.add(nf, if (j.flange) m.h / 2 else m.tw / 2); val q0 = j.p(0.0, yc + hp / 2, 0.0)
            val o = q0.add(sv, ((pf - q0) dot nf) / ((sv dot nf).let { if (it == 0.0) 1.0 else it }))
            val f = Joints.Frame3(o, sv, j.zb)
            val legQ = x.n("leg"); val tQ = x.n("t")
            val ss = sides.map { sg -> val ns = sg > 0; val pr = angle(if (ns) pN else (if (pF.isEmpty()) pN else pF), legQ, tQ)
                val lo = max(pr.a, pr.b); val sh = min(pr.a, pr.b); val sw = s(x, if (ns) "oNS" else "oFS") == "sw"
                Side(sg, pr, pr.t, if (sw) sh else lo, if (sw) lo else sh, "L${JsNumber.format(pr.a)}*${JsNumber.format(pr.b)}*${JsNumber.format(pr.t)}") }
            val angs = ss.map { sd -> f.poly(listOf(doubleArrayOf(0.0, w), doubleArrayOf(sd.ls, w), doubleArrayOf(sd.ls, w + sd.t), doubleArrayOf(sd.t, w + sd.t), doubleArrayOf(sd.t, w + sd.lm), doubleArrayOf(0.0, w + sd.lm)).map { doubleArrayOf(it[0], sd.sg * it[1]) }, 0.0, hp) }
            val lsec = ss.minOf { it.ls }; val tS = ss.sumOf { it.t }; fun zr(i: Int) = hp - e - i * pitch
            val bw = ArrayList<D3>(); for (i in 0 until n) bw += f.p(lsec - e, ss[0].sg * (w + ss[0].t + 0.1), zr(i))
            val b1 = x.group(bw, j.zb * (-ss[0].sg.toDouble()), x.n("bolt"), tS + bp.tw + 2)
            val minus = ArrayList<Mesh>(b1.holes); for (hc in b1.holes) x.cut(bmId, hc)
            if (!x.t("weldMain") && !shared) {
                val bpts = ArrayList<D3>()
                for (sd in ss) { val gz = if (!blank(x, "gm")) num(x, "gm", 0.0) / 2 else if (blank(x, "e2")) w + sd.t + (sd.lm - sd.t) * 0.55 else w + sd.lm - num(x, "e2", 0.0)
                    for (i in 0 until n) bpts += f.p(sd.t + 0.1, sd.sg * gz, zr(i)) }
                val tm = ss.maxOf { it.t }; val grip = tm + j.tPrim + (if (x.b2 != null && x.t("shared")) tm else 0.0) + 2
                val b2 = x.group(bpts, -sv, x.n("bolt"), grip); primHoles = b2.holes; minus += b2.holes; for (hc in b2.holes) x.cut(x.aId, hc)
                x.bolts(b2, bpts.size, grip + 2 * x.n("bolt"))
            } else if (shared) minus += primHoles
            run { val xn = (j.x dot nf).let { if (it == 0.0) 1.0 else it }; val yn = j.y dot nf; val hb = bp.h / 2   // the square cut keeps the gap at the nearest corner
                for (c in j.cutEnd(j.xFace + maxOf(hb * yn / xn, -hb * yn / xn, 0.0) + x.n("gap") / xn)) x.cut(bmId, c) }
            ss.forEachIndexed { i, sd -> x.plate("CLIP ANGLE", angs[i], sd.pr.t, sd.prof, minus) }
            x.bolts(b1, bw.size, tS + bp.tw + 2 * x.n("bolt"))
        }
        one(x.b!!, x.bId!!, false, false); if (x.b2 != null) one(x.b2, x.b2Id!!, x.t("shared"), true)
    }

}
