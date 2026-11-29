package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * v70 T1002 · End plate detail (1002) (web `web/v70/t1002.js`, section `// == T1002 ==`; docs/steel/PARITY.md "T1002"). v69 had the SD
 * family's end plate 10 beyond the member, outside its end; Tekla's 1002: the plate inside the member's outline (10 from the upper / lower
 * edges, 0 from the sides, 3 all round for tubes; a round plate in a round tube), 1.5 x the web thickness taken down to a plate size, the
 * member shortened by the plate. Only for components saved after v70 (`t1002 = 1`); older ones keep v69's plate ([FamSD]).
 */
object FamT1002 {
    private val PLATES = listOf(3.0, 4.0, 5.0, 6.0, 8.0, 10.0, 12.0, 15.0, 20.0, 25.0, 30.0, 35.0, 40.0, 45.0, 50.0, 60.0, 70.0, 80.0, 100.0)

    fun applies(x: FamCtx): Boolean = x.conn?.type == "T1002" && num(x, "t1002", 0.0) == 1.0 && x.b == null

    private fun num(x: FamCtx, k: String, d: Double): Double { val e = x.q[k] as? JsonPrimitive ?: return d; if (e.contentOrNull == null) return d
        if (e.isString && e.content.isEmpty()) return d
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(e.content) else (e.content.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }

    /** [m], [endP], [out], [nn] as FamSD computes them (the member end nearest the picked point); [pP] the profile's paint area per metre. */
    fun gen(x: FamCtx, m: MemberFrame, endP: D3, out: D3, nn: D3, pP: Double) {
        val tube = m.kind == "R" || m.kind == "O" || m.kind == "P"; val d0 = if (tube) 3.0 else 10.0; val s0 = if (tube) 3.0 else 0.0
        val dT = num(x, "dT", d0); val dB = num(x, "dB", d0); val dL = num(x, "dL", s0); val dR = num(x, "dR", s0)
        val t1 = 1.5 * (if (m.tw != 0.0) m.tw else 10.0); val tp = num(x, "ept", PLATES.lastOrNull { it <= t1 + 1e-6 } ?: PLATES[0])
        val hh = num(x, "eph", 0.0); val bb = num(x, "epb", 0.0)
        val y0 = if (hh > 0) -hh / 2 else -m.h / 2 + dB; val y1 = if (hh > 0) hh / 2 else m.h / 2 - dT
        val z0 = if (bb > 0) -bb / 2 else -m.b / 2 + dL; val z1 = if (bb > 0) bb / 2 else m.b / 2 - dR
        val f = Joints.Frame3(endP, m.eh, m.es); val sgn = (out dot nn) >= 0
        val pl = if (tube && m.kind != "R") { val rr = m.h / 2 - dT
            f.poly((0 until 32).map { i -> doubleArrayOf(rr * cos(i * PI / 16), rr * sin(i * PI / 16)) }, if (sgn) -tp else 0.0, if (sgn) 0.0 else tp) }
            else f.box(y0, y1, z0, z1, if (sgn) -tp else 0.0, if (sgn) 0.0 else tp)
        x.plate("END PLATE", pl, tp)
        x.cut(x.aId, Joints.box3(endP, m.eh, m.es, -m.h, m.h, -m.b, m.b, if (sgn) -tp else -50000.0, if (sgn) 50000.0 else tp))
        x.weld("Plate to part", x.n("a"), pP * 1000)
    }
}
