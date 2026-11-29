package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * v70 Tcap · Cap plate detail (web `web/v70/tcap.js`, section `// == Tcap ==`; docs/steel/PARITY.md "Tcap"). v69 had the SD family's cap
 * plate 15 beyond the member on every side; Tekla's: the profile height / width plus 2 x the vertical / horizontal edge distance (10 / 0), a
 * given size centred plus the offsets, 1.5 x the web thickness, a round plate on pipes (diameter plus 2 x its edge distance), on the member
 * end. Only for components saved after v70 (`tcap = 1`); older ones keep v69's plate ([FamSD]).
 */
object FamTcap {
    fun applies(x: FamCtx): Boolean = x.conn?.type == "Tcap" && num(x, "tcap", 0.0) == 1.0 && x.b == null

    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    fun gen(x: FamCtx, m: MemberFrame, endP: D3, out: D3, nn: D3, pP: Double) {
        val tp = num(x, "cpt", Math.round(1.5 * (if (m.tw != 0.0) m.tw else 10.0) * 10) / 10.0); val sgn = (out dot nn) >= 0
        val f = Joints.Frame3(endP, m.eh, m.es); val shape = x.s("shape")
        val circ = shape == "circ" || (shape != "rect" && m.kind == "O")
        val pl = if (circ) { val rr = m.h / 2 + num(x, "ec", 0.0)
            f.poly((0 until 32).map { i -> doubleArrayOf(rr * cos(i * PI / 16), rr * sin(i * PI / 16)) }, if (sgn) 0.0 else -tp, if (sgn) tp else 0.0) }
        else { val hh = num(x, "cph", 0.0); val bb = num(x, "cpb", 0.0); val ev = num(x, "ev", 10.0); val eh = num(x, "eh", 0.0); val ov = num(x, "ov", 0.0); val oh = num(x, "oh", 0.0)
            val y0 = if (hh > 0) -hh / 2 + ov else -m.h / 2 - ev; val y1 = if (hh > 0) hh / 2 + ov else m.h / 2 + ev
            val z0 = if (bb > 0) -bb / 2 + oh else -m.b / 2 - eh; val z1 = if (bb > 0) bb / 2 + oh else m.b / 2 + eh
            f.box(y0, y1, z0, z1, if (sgn) 0.0 else -tp, if (sgn) tp else 0.0) }
        x.plate("CAP PLATE", pl, tp); x.weld("Plate to part", x.n("a"), pP * 1000)
    }
}
