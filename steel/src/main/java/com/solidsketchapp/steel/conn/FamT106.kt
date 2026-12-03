package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.StBuild.Companion.str
import com.solidsketchapp.steel.geom.StBuild.Companion.vec
import com.solidsketchapp.steel.model.jsNum
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.atan
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max

/**
 * v70 T106 (web/v70/t106.js): Tekla's Apex haunch (106) for components saved after v70 (`t106: 1`). The dialog is mapped onto C03's
 * Tekla apex (v54 apex + the C03 rules, [ClassicV34] `apex`): the haunch profile gives the haunch web / flange sizes, the first row +
 * count at spacing give the rows from the plate top, a blank plate height is the edge above + the rafter + the haunch + the edge below.
 */
object FamT106 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T106" && raw(x, "t106") == 1.0 && x.b != null

    /** The component's own saved q (v69 X.c.q), not the merged one: a T106 saved before v70 has no `t106`. */
    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return com.solidsketchapp.steel.geom.StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = com.solidsketchapp.steel.geom.StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content

    fun gen(x: FamCtx) {
        val q = LinkedHashMap<String, JsonElement>(x.q); q["kind"] = JsonPrimitive("apex")
        val a = x.a; val b = x.b!!
        val a1 = a.vec("p1"); val a2 = a.vec("p2"); var best: Pair<Double, com.solidsketchapp.steel.geom.D3>? = null
        for (pa in listOf(a1, a2)) for (pb in listOf(b.vec("p1"), b.vec("p2"))) { val d = pa.distanceTo(pb); if (best == null || d < best.first) best = d to pa }
        val apx = best!!.second; val far = if (apx === a1) a2 else a1
        val run = hypot(apx.x - far.x, apx.y - far.y).let { if (it == 0.0) 1.0 else it }; val tanp = (apx.z - far.z) / run; val cs = cos(atan(tanp))
        val rp = x.profiles.lookup(a.str("prof") ?: "")
        if (!blank(q["hprof"])) x.profiles.lookup(txt(q["hprof"]).trim())?.let { hp -> q["hw"] = hp.tw?.let { jsNum(it) } ?: JsonNull; q["hf"] = hp.tf?.let { jsNum(it) } ?: JsonNull; q["hb"] = hp.b?.let { jsNum(it) } ?: JsonNull }
        if (txt(q["rowsAt"]).trim().isEmpty()) {
            val n = max(1, num(q["nr"], 4.0).toInt()); val ra = arrayListOf(num(q["du"], 70.0))
            for (s in FamT37.list(txt(q["sp"]), n, 100.0)) ra += ra.last() + s
            q["rowsAt"] = JsonPrimitive(ra.joinToString(" ") { com.solidsketchapp.core.api.JsNumber.format(kotlin.math.floor(it * 1000 + 0.5) / 1000) })
        }
        if (!(num(q["ph"], 0.0) > 0)) {
            val top = num(q["top"], 90.0); val tp = num(q["tp"], 20.0); val l = num(q["len"], 0.0)
            val d = if (l > 0) (if (txt(q["hrule"]) == "tekla") num(q["depth"], 0.0) else num(q["depth"], 0.0) / cs) else 0.0
            val rh = rp?.h?.takeIf { it != 0.0 && !it.isNaN() } ?: 400.0
            q["top"] = jsNum(top); q["ph"] = jsNum(kotlin.math.floor((top + tp * tanp + rh / cs + d + num(q["bot"], 20.0)) * 10 + 0.5) / 10)
        }
        val y = FamCtx(JsonObject(q), x.a, x.aId, x.b, x.bId, x.b2, x.b2Id, x.profiles, x.pt, x.conn, x.conns, x.stOf, x.docField)
        ClassicV34.GEN.getValue("apex")(y)
        if (y.nullResult) { x.nullResult = true; return }
        x.parts += y.parts; for ((id, ms) in y.cuts) x.cuts.getOrPut(id) { ArrayList() } += ms
        x.welds += y.welds; x.groups += y.groups; for ((id, fs) in y.fits) x.fits.getOrPut(id) { ArrayList() } += fs; x.connSet += y.connSet
    }
}
