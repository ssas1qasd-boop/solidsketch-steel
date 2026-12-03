package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import com.solidsketchapp.steel.model.jsNum
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T134 (web/v70/t134.js): Tekla's Bolted moment connection (134) for components saved after v70 (`t134: 1`): the shear tab
 * ([Fam.st] with 134's Shear bolts), the upper / lower flange plates over the deck fills, bolted to the beam flanges (count / spacing
 * along, count / gauge across) and welded to the main part, ending on the main part's face when the beam is sloped or skewed (the beam
 * end and the tab too), and the Top / Bottom NS / FS stiffeners ([Fam.colStiff186]) level with the plates (on a column web: far side only).
 */
object FamT134 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T134" && raw(x, "t134") == 1.0 && x.b != null

    /** The component's own saved q (v69 X.c.q), not the merged one: a T134 saved before v70 has no `t134`. */
    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private val DEF_ST = Fam.obj("t" to 10, "gap" to 15, "e" to 40, "rows" to 0, "pitch" to 70, "cols" to 1, "pitchH" to 70, "bolt" to 20, "grade" to "8.8", "a" to 6, "side" to 1, "full" to 0, "top" to 0, "colstiff" to 0, "stiff" to 0, "tee" to 0, "through" to 0, "shaped" to 0, "two" to 0)
    private val BOLT_KEY = Regex("^(ba_|bdel|bdir|blen|htype|sl1|sl2|srot|stag|tol)")

    private fun copyOut(x: FamCtx, y: FamCtx) {
        x.parts += y.parts; for ((id, ms) in y.cuts) x.cuts.getOrPut(id) { ArrayList() } += ms
        x.welds += y.welds; x.groups += y.groups; for ((id, fs) in y.fits) x.fits.getOrPut(id) { ArrayList() } += fs; x.connSet += y.connSet
    }

    fun gen(x: FamCtx) {
        val q = x.q; val b = x.b!!; val bId = x.bId!!; val n0 = x.parts.size
        // the shear tab: FAM.ST (v70: vertical position, horizontal edge distance) with 134's Shear Pl / Shear Blt values
        run {
            val qq = LinkedHashMap<String, JsonElement>(DEF_ST)
            qq["t"] = jsNum(num(q["t"], 10.0)); q["tb"]?.let { qq["tb"] = it }; qq["gap"] = jsNum(num(q["gap"], 15.0))
            qq["rows"] = jsNum(max(1, num(q["rows"], 3.0).toInt()).toDouble()); qq["pitch"] = jsNum(num(q["pitch"], 75.0)); qq["e"] = jsNum(num(q["e"], 50.0))
            q["eh"]?.let { qq["eh"] = it }; qq["refV"] = JsonPrimitive(txt(q["refV"]).ifEmpty { "Middle" }); q["posV"]?.let { qq["posV"] = it }
            qq["cols"] = jsNum(max(1, num(q["cols"], 1.0).toInt()).toDouble()); qq["pitchH"] = jsNum(num(q["pitchH"], 75.0))
            q["bolt"]?.let { qq["bolt"] = it }; q["grade"]?.let { qq["grade"] = it }; q["a"]?.let { qq["a"] = it }; qq["colstiff"] = jsNum(0.0); qq["stiff"] = jsNum(0.0)
            for ((k, v) in q) if (BOLT_KEY.containsMatchIn(k)) qq[k] = v
            val y = FamCtx(JsonObject(qq), x.a, x.aId, x.b, x.bId, x.b2, x.b2Id, x.profiles, x.pt, x.conn, x.conns, x.stOf, x.docField)
            Fam.st(y); if (y.nullResult) { x.nullResult = true; return }
            for (p in y.parts) x.parts += if (p.bolts == null) p else ConnPart(p.name, p.pieces, JsonObject(LinkedHashMap(p.bolts).apply {
                put("d", jsNum(x.n("bolt"))); put("grade", JsonPrimitive(x.s("grade"))) }), p.prof, p.minus, p.group)
            for ((id, l) in y.cuts) x.cuts.getOrPut(id) { ArrayList() } += l; x.groups += y.groups; x.welds += y.welds
        }
        val j = Joints.joint(x.a, b, x.profiles); val bp = j.b; val hb = bp.h / 2; val f = Joints.Frame3(j.e, j.x, j.y)
        val fb = num(q["fbolt"], num(q["bolt"], 20.0)); val nA = max(1, num(q["fnr"], 3.0).toInt()); val sA = FamT37.list(txt(q["fsp"]), nA, 75.0)
        val nX = max(1, num(q["fng"], 2.0).toInt()); val g = num(q["fg"], 100.0)
        // the plates end on the main part's face (a sloped or skewed beam: cut parallel to it), the deck fills the gap off it
        val nF0 = if (j.flange) j.m.eh else j.m.es; val nF = nF0 * (Math.signum(j.uDir dot nF0).let { if (it == 0.0) 1.0 else it })
        val sl = abs(j.x dot nF) < 0.9998; val gap = num(q["gap"], 15.0)
        if (sl) for (i in n0 until x.parts.size) { val p = x.parts[i]; if (p.name != "SHEAR TAB") continue   // the tab back to the face and cut on it
            val z = j.x cross j.y; val lo = doubleArrayOf(Double.POSITIVE_INFINITY, Double.POSITIVE_INFINITY, Double.POSITIVE_INFINITY); val hi = doubleArrayOf(Double.NEGATIVE_INFINITY, Double.NEGATIVE_INFINITY, Double.NEGATIVE_INFINITY)
            for (m in p.pieces) { val v = m.positions; var k = 0; while (k < v.size) { val d = D3(v[k].toDouble(), v[k + 1].toDouble(), v[k + 2].toDouble()) - j.e
                val c = doubleArrayOf(d dot j.x, d dot j.y, d dot z); for (a in 0..2) { lo[a] = min(lo[a], c[a]); hi[a] = max(hi[a], c[a]) }; k += 3 } }
            x.parts[i] = ConnPart(p.name, p.pieces + f.box(j.xFace - (bp.h / 2 + 100), lo[0] + 1, lo[1], hi[1], lo[2], hi[2]), p.bolts, p.prof, p.minus + Fam.face103(j, nF, 0.0), p.group, p.hole, p.mat, p.len) }
        if (sl) Fam.face103(j, nF, gap).forEach { x.cut(bId, it) }   // the beam end parallel to the face at the gap
        val back = if (sl) bp.h / 2 + 100 else 0.0; val x0 = j.xFace - back; val xb = j.xFace + gap
        val xs = arrayListOf(xb + num(q["fx"], 50.0)); for (s in sA) xs += xs.last() + s
        val x1 = xs.last() + num(q["fe"], 40.0); val w = max(10.0, bp.b / 2 - num(q["fpe"], 0.0))
        val zs = (0 until nX).map { (-(nX - 1) / 2.0 + it) * g }
        for (s in listOf(1, -1)) {
            val tp = num(if (s > 0) q["tfp"] else q["tfpl"], 20.0); val sh = max(0.0, num(if (s > 0) q["dft"] else q["dftl"], if (s > 0) 10.0 else 0.0))
            val yF = s * hb; val yS = yF + s * sh; val yP = yS + s * tp
            val ws = min(w, num(if (s > 0) q["dfw"] else q["dfwl"], 2 * w) / 2)   // the deck fill width (blank: the flange plate's)
            val fp = f.box(x0, x1, min(yS, yP), max(yS, yP), -w, w); val shim = if (sh > 0) f.box(xb - back, x1, min(yF, yS), max(yF, yS), -ws, ws) else null
            val bl = ArrayList<D3>(); for (xx in xs) for (zz in zs) bl += j.p(xx, yP + s * 0.1, zz)
            val grip = tp + sh + bp.tf; val bb = x.group(bl, j.y * (-s.toDouble()), fb, grip + 2)
            for (hc in bb.holes) x.cut(bId, hc)
            x.plate("FLANGE PLATE", fp, tp, minus = bb.holes + (if (sl) Fam.face103(j, nF, 0.0) else emptyList()))
            if (shim != null) x.plate("SHIM PLATE", shim, sh, minus = bb.holes + (if (sl) Fam.face103(j, nF, gap) else emptyList()))
            x.bolts(bb, bl.size, grip + 2 * fb, d = fb)
            x.weld("Flange plate to main part", num(q["a"], 6.0), 4 * w)   // fillet welds on both faces
        }
        // Stiffeners Top / Bottom NS / FS (C20's 186 stiffeners) at the plates; on a column web only the far side ones
        if (txt(q["scr"]) != "none" && j.m.kind == "I") {
            val up = num(q["dft"], 10.0) + num(q["tfp"], 20.0); val lo = num(q["dftl"], 0.0) + num(q["tfpl"], 20.0)
            val qs = LinkedHashMap<String, JsonElement>(q); qs["scr"] = JsonPrimitive("both")
            qs["sg2"] = jsNum(num(q["sg2"], 0.0) - up); qs["sg5"] = jsNum(num(q["sg5"], 0.0) - up); qs["sg3"] = jsNum(num(q["sg3"], 0.0) - lo); qs["sg4"] = jsNum(num(q["sg4"], 0.0) - lo)
            for ((k, tk) in listOf("stt1" to "tfp", "stt4" to "tfp", "stt2" to "tfpl", "stt3" to "tfpl")) if (blank(q[k])) qs[k] = jsNum(num(q[tk], 20.0))
            if (!j.flange) { qs["stt1"] = jsNum(0.0); qs["stt2"] = jsNum(0.0) }
            val y = FamCtx(JsonObject(qs), x.a, x.aId, x.b, x.bId, x.b2, x.b2Id, x.profiles, x.pt, x.conn, x.conns, x.stOf, x.docField)
            Fam.colStiff186(y, b, false); copyOut(x, y)
        }
    }
}
