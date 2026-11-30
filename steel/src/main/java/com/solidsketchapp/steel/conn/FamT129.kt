package com.solidsketchapp.steel.conn

import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * v70 T129 · Beam with stiffener (129) (web `web/v70/t129.js`, section `// == T129 ==`; docs/steel/PARITY.md "T129"). v69 had the generic ST
 * tab with stiffener plates; Tekla's 129 (help pictures): a full depth shear tab welded to the main beam's web between its flanges,
 * reaching out past the main flange edge under the secondary (the bolts there), its lower edge diagonal down to the main bottom flange at 3
 * from the flange edge; the secondary square at 1 beyond the main flange edge, its bottom flange stripped 4 beyond the tab; web corner
 * chamfers; an optional beam stiffener on the web's other side. Only for components saved after v70 (`t129 = 1`) on a main beam's web.
 */
object FamT129 {
    private const val BIG = 60000.0

    /** T129, and T184 (Full depth: the same generator in its 184 mode, web web/v70/t129.js "T184") when saved after v70. */
    fun applies(x: FamCtx): Boolean = ((x.conn?.type == "T129" && num(x, "t129", 0.0) == 1.0) || (x.conn?.type == "T184" && num(x, "t184", 0.0) == 1.0)) && x.b != null && x.b2 == null

    private fun blank(x: FamCtx, k: String): Boolean { val e = x.q[k] as? JsonPrimitive ?: return true; return e.contentOrNull == null || (e.isString && e.content.isEmpty()) }
    private fun num(x: FamCtx, k: String, d: Double): Double { if (blank(x, k)) return d; val v = StBuild.jsNum(x.q[k]); return if (v.isFinite()) v else d }
    private fun s(x: FamCtx, k: String) = (x.q[k] as? JsonPrimitive)?.contentOrNull ?: ""

    /** Returns false when the main part is not a beam's web (then v69's tab runs). */
    fun gen(x: FamCtx): Boolean {
        val bm = x.b!!; val bmId = x.bId!!; val j = Joints.joint(x.a, bm, x.profiles); val m = j.m; val bp = j.b; val m184 = x.conn?.type == "T184"
        if (abs(m.a.z) >= 0.9 || j.flange || m.kind != "I") return false
        val xu = (j.x dot j.uDir).let { if (it == 0.0) 1.0 else it }; val xw = j.xFace; val xTip = xw + (m.b / 2 - m.tw / 2) / xu
        val ycM = (j.pc - j.e) dot j.y; val hi = m.h / 2 - m.tf; val g2 = num(x, "g2", 0.0)
        val yT0 = ycM + hi - g2; val yB = ycM - hi + (if (m184 && !blank(x, "g3")) num(x, "g3", 0.0) else g2); val hs = bp.h / 2; val yT = min(yT0, hs - (bp.tf + bp.r + 2))
        val t = x.n("t"); val z0 = bp.tw / 2; val sg = if (x.n("side") == -1.0) -1.0 else 1.0; val tc = if (blank(x, "tc")) (if (m.r != 0.0) m.r else 10.0) + 5 else num(x, "tc", 0.0)
        val nC = max(1, jsInt(x.n("cols"))); var n = if (x.t("rows")) jsInt(x.n("rows")) else max(2, Fam.tkRows(bp.h))
        val room = bp.h - 2 * (bp.tf + (if (bp.r != 0.0) bp.r else 10.0) + 5); val pitch = x.n("pitch"); val e = x.n("e")
        while (n > 1 && ((n - 1) * pitch + 2 * e) > room + 1e-9) n--
        val sp = (n - 1) * pitch; val eH = if (blank(x, "eh")) e else num(x, "eh", e); var top = sp / 2
        run { val pv = num(x, "posV", Double.NaN)
            when { s(x, "refV") == "Top" && pv.isFinite() -> top = hs - pv; s(x, "refV") == "Below" && pv.isFinite() -> top = -hs + pv + sp; s(x, "refV") == "Middle" -> top = sp / 2 - (if (pv.isFinite()) pv else 0.0) } }
        val xs = if (m184) xw + num(x, "g1", 20.0) / xu else xTip + num(x, "g1", 10.0); val xb0 = xs + eH; val x1 = xb0 + (nC - 1) * x.n("pitchH") + eH
        val yo = max(top - sp - e, yB + tc); val xd = if (m184) x1 else min(xTip - (if (blank(x, "d3")) 10.0 else num(x, "d3", 10.0)), x1 - 1)
        val f = Joints.Frame3(j.e, j.x, j.y)
        // a secondary skewed in plan (as T35): the tab reaches back past the web face and is clipped on it
        val s29 = abs(j.zb dot m.es); val sk = s29 > 0.0017 && s29 < 0.9987; val xwb = if (sk) xw - (z0 + t) * s29 / kotlin.math.sqrt(1 - s29 * s29) - 1 else xw
        val back = if (sk) listOf(Joints.Frame3(j.p(j.xFace, 0.0, 0.0), m.es * (Math.signum(j.x dot m.es).let { if (it == 0.0) 1.0 else it }), j.y).box(-BIG, 0.0, -BIG, BIG, -BIG, BIG)) else emptyList()
        val zA = sg * z0; val zBb = sg * (z0 + t)
        val pts = if (m184) listOf(doubleArrayOf(xwb, yB + tc), doubleArrayOf(xw + tc, yB), doubleArrayOf(x1, yB), doubleArrayOf(x1, yT), doubleArrayOf(xw + tc, yT), doubleArrayOf(xwb, yT - tc))
            else listOf(doubleArrayOf(xwb, yB + tc), doubleArrayOf(xw + tc, yB), doubleArrayOf(xd, yB), doubleArrayOf(x1, yo), doubleArrayOf(x1, yT), doubleArrayOf(xw + tc, yT), doubleArrayOf(xwb, yT - tc))
        val tab = f.poly(pts, min(zA, zBb), max(zA, zBb))
        val bl = ArrayList<D3>(); for (jj in 0 until nC) for (i in 0 until n) bl += j.p(xb0 + jj * x.n("pitchH"), top - i * pitch, sg * (z0 + t + 0.1))
        val grip = t + bp.tw + 2; val bb = x.group(bl, j.zb * (-sg), x.n("bolt"), grip)
        for (hc in bb.holes) x.cut(bmId, hc)
        val fb = Joints.Frame3(j.p(j.xFace, 0.0, 0.0), m.es * (Math.signum(j.x dot m.es).let { if (it == 0.0) 1.0 else it }), j.y)
        if (m184) {   // T184: cut from the main web, coped into the main part (a skew: parallel to the web, as T35)
            if (sk) { x.cut(bmId, fb.box(-BIG, num(x, "g1", 20.0), -BIG, BIG, -BIG, BIG))
                if (j.cope) { val cL = m.b / 2 - m.tw / 2 + 15; if (hs > j.yTop - 10) x.cut(bmId, fb.box(-BIG, cL, j.yTop - 10, BIG, -BIG, BIG)); if (-hs < j.yBot + 10) x.cut(bmId, fb.box(-BIG, cL, -BIG, j.yBot + 10, -BIG, BIG)) } }
            else for (c in j.cutEnd(xs)) x.cut(bmId, c) }
        else if (sk) x.cut(bmId, Joints.Frame3(j.p(j.xFace, 0.0, 0.0), m.es * (Math.signum(j.x dot m.es).let { if (it == 0.0) 1.0 else it }), j.y).box(-BIG, m.b / 2 - m.tw / 2 + num(x, "g1", 10.0), -BIG, BIG, -BIG, BIG))   // skewed: parallel to the main web
        else x.cut(bmId, j.box(-BIG, xs, -BIG / 10, BIG / 10, -BIG / 10, BIG / 10))
        val yBf = -hs + bp.tf; if (yB < yBf) x.cut(bmId, j.box(-BIG, x1 + (if (blank(x, "strip")) 20.0 else num(x, "strip", 20.0)), -hs - 1, yBf + bp.r + 1, -BIG / 10, BIG / 10))
        x.plate("SHEAR TAB", tab, t, minus = back + bb.holes); x.bolts(bb, bl.size, grip + 2 * x.n("bolt"))
        x.weld("Shear tab to main part", x.n("a"), 2 * ((yT - yB) + (xd - xw)), listOf(doubleArrayOf(xw, yB, sg * z0), doubleArrayOf(xw, yT, sg * z0), doubleArrayOf(xw, yT, sg * (z0 + t)), doubleArrayOf(xw, yB, sg * (z0 + t))).map { j.p(it[0], it[1], it[2]) })
        val stt = if (blank(x, "stt")) 0.0 else num(x, "stt", 0.0)
        if (stt > 0) { val xm = xw - m.tw / xu; val xe = xm - (m.b / 2 - m.tw / 2 - 5) / xu; val za = sg * z0; val zb = sg * z0 + sg * stt
            x.plate("STIFFENER", f.poly(listOf(doubleArrayOf(xm, yB + tc), doubleArrayOf(xm - tc, yB), doubleArrayOf(xe, yB), doubleArrayOf(xe, yT0), doubleArrayOf(xm - tc, yT0), doubleArrayOf(xm, yT0 - tc)), min(za, zb), max(za, zb)), stt) }
        return true
    }

}
