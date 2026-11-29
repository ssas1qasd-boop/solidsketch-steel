package com.solidsketchapp.steel.conn

import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

/**
 * v70 T34 · Two side end plate (34) (web `web/v70/t34.js`, section `// == T34 ==`; docs/steel/PARITY.md "T34"): one video (837yJ6xiNrQ,
 * Tekla 2020), no help page (Tekla 2023+ reuses 34 for "Shear plate (34)", our T34s). Video 1's final 3D shows the nuts on the near end
 * plate: ONE bolt group from end plate 1 through the main part to end plate 2, as Two sided end plate (142); so the T34 dialog is turned
 * into T142's inputs and [FamT142.gen] builds it. Picture: the outer top field = the uppermost bolt from the secondary's top (posV, Top);
 * the inner top / bottom fields = the end plate's edges from the uppermost / lowest bolt (blank = v69's plate edges 10 inside the
 * secondary); per side. Only components saved after v70 (`t34 = 1`); older ones keep v69's two bolt groups ([Fam.ep]).
 */
object FamT34 {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T34" && optNum(x, "t34") == 1.0 && x.b != null && x.b2 != null

    /** web `+q[k]` with blank / missing = NaN */
    private fun optNum(x: FamCtx, k: String): Double { val e = x.q[k] as? JsonPrimitive ?: return Double.NaN; if (e.isString && e.content.isBlank()) return Double.NaN
        return com.solidsketchapp.steel.geom.StBuild.jsNum(e) }
    private fun blank(x: FamCtx, k: String): Boolean = !optNum(x, k).isFinite()

    /** Returns false when the secondaries are not on opposite faces (then v69's End plate path runs). */
    fun gen(x: FamCtx): Boolean {
        val q = LinkedHashMap<String, JsonElement>(x.q)
        fun put(k: String, v: Double) { q[k] = com.solidsketchapp.steel.model.jsNum(v) }
        fun str(k: String, v: String) { q[k] = JsonPrimitive(v) }
        str("bgrp", "one"); str("refV", "Top"); str("hpc", "none"); str("hpc2", "none")
        if (blank(x, "etop")) { /* keep ext and e */ } else { str("ext", ""); put("e", optNum(x, "etop")) }
        if (blank(x, "ebot")) str("eb", "") else { str("extb", ""); put("eb", optNum(x, "ebot")) }
        if (blank(x, "etop2")) str("e2", "") else put("e2", optNum(x, "etop2"))
        if (blank(x, "ebot2")) str("eb2", "") else put("eb2", optNum(x, "ebot2"))
        val y = FamCtx(JsonObject(q), x.a, x.aId, x.b, x.bId, x.b2, x.b2Id, x.profiles, x.pt, x.conn, x.conns, x.stOf, x.docField)
        if (!FamT142.gen(y)) return false
        x.parts += y.parts; for ((k, v) in y.cuts) x.cuts.getOrPut(k) { ArrayList() }.addAll(v); x.welds += y.welds
        for ((k, v) in y.fits) x.fits.getOrPut(k) { ArrayList() }.addAll(v); x.groups += y.groups; x.connSet.putAll(y.connSet)
        return true
    }
}
