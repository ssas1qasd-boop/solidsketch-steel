package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

/**
 * v70 T125 (web/v70/t125.js): Tekla's Moose splice (125) for components saved after v70 (`t125: 1`): on each flange face of the column, two
 * plate pairs either side of the web plane, each a moose plate welded to the lower column (coped at the column side below the joint, its
 * outer strip carrying the bolts) and a tab plate welded to the upper column beside it; bolted through both; the lifting holes (moose
 * plates; the lower column web); the weld access holes (None / Both / Top / Bottom; Standard, Drilled hole, Quarter circle).
 */
object FamT125 {
    private const val BIG = 60000.0
    fun applies(x: FamCtx): Boolean = x.conn?.type == "T125" && raw(x, "t125") == 1.0 && x.b != null

    private fun raw(x: FamCtx, k: String): Double { val e = x.conn?.q?.get(k) as? JsonPrimitive ?: return Double.NaN; return StBuild.jsNum(e) }
    private fun blank(e: JsonElement?): Boolean { val p = e as? JsonPrimitive ?: return true; return p.contentOrNull == null || (p.isString && p.content.isEmpty()) || e is JsonNull }
    private fun num(e: JsonElement?, d: Double): Double { if (blank(e)) return d; val v = StBuild.jsNum(e); return if (v.isFinite()) v else d }
    private fun txt(e: JsonElement?): String = if (blank(e)) "" else (e as JsonPrimitive).content
    private fun ccw(pts: List<DoubleArray>): List<DoubleArray> { var s = 0.0; for (i in pts.indices) { val p = pts[i]; val r = pts[(i + 1) % pts.size]; s += p[0] * r[1] - r[0] * p[1] }; return if (s < 0) pts.reversed() else pts }
    /** JS `!(+v > 0)` for a non-blank field. */
    private fun pos(e: JsonElement?): Boolean { if (blank(e)) return false; val v = StBuild.jsNum(e); return v > 0 }

    fun gen(x: FamCtx) {
        val q = x.q; val bId = x.bId!!
        val ma = Joints.mf(x.a, x.profiles); val mb = Joints.mf(x.b!!, x.profiles)
        var bd = Double.POSITIVE_INFINITY; var ba = ma.c1; var bb0 = mb.c1; var aIs1 = true
        for ((ai, a) in listOf(ma.c1, ma.c2).withIndex()) for (b in listOf(mb.c1, mb.c2)) { val d = a.distanceTo(b); if (d < bd) { bd = d; ba = a; bb0 = b; aIs1 = ai == 0 } }
        val o = (ba + bb0) * 0.5; val aFar = if (aIs1) ma.c2 else ma.c1; val xd = (o - aFar).normalize(); val yd = ma.eh; val f = Joints.Frame3(o, xd, yd)
        val yA = (ba - o) dot yd; val yB = (bb0 - o) dot yd; val bolt = num(q["bolt"], 20.0); val tol = num(q["tol"], if (bolt <= 24) 2.0 else 3.0)
        val mt = num(q["mt"], 10.0); val mbw = num(q["mb"], 180.0); val tt = num(q["tt"], 10.0); val tb = num(q["tb"], 180.0); val c1 = num(q["cl1"], 0.0); val c2 = num(q["cl2"], 80.0)
        val eh = num(q["beh"], 40.0); val ev = num(q["bev"], 30.0); val n = max(1, jsInt(num(q["bn"], 2.0))); val sp = FamT37.list(txt(q["bsp"]), n, 70.0)
        val pv = num(q["pv"], 64.0); val uB = num(q["ph"], mbw - eh)
        val xs = arrayListOf(pv); for (v in sp) xs += xs.last() + v; val xTop = xs.last() + ev
        val xBot = if (!pos(q["mh"])) pv - num(q["bml"], 250.0) else xTop - num(q["mh"], 0.0); val xC = pv - num(q["bce"], 100.0); val uC = max(0.0, mbw - 2 * eh)
        val xT0 = pv - ev; val xT1 = if (!pos(q["th"])) xTop else xT0 + num(q["th"], 0.0)
        val lD = bolt + num(q["mlt"], tol); val lX = xBot + num(q["mlv"], 100.0); val a = num(q["a"], 6.0)
        val groups = ArrayList<Triple<BoltGroup, Int, Double>>(); val moose = ArrayList<Pair<Mesh, List<Mesh>>>(); val tabs = ArrayList<Pair<Mesh, List<Mesh>>>()
        for (fs in listOf(1.0, -1.0)) {
            val oA = yA + fs * ma.h / 2; val oB = yB + fs * mb.h / 2; fun yy(oo: Double, u: Double) = oo + fs * u
            for (s in listOf(1.0, -1.0)) {
                val zM0 = s * c2 / 2; val zM1 = s * (c2 / 2 + mt); val zT0 = s * (c2 / 2 + mt + c1); val zT1 = s * (c2 / 2 + mt + c1 + tt)
                val pts = if (uC > 0.01 && xC < xTop - 0.01) listOf(doubleArrayOf(xBot, yy(oA, 0.0)), doubleArrayOf(xBot, yy(oA, mbw)), doubleArrayOf(xTop, yy(oA, mbw)), doubleArrayOf(xTop, yy(oA, uC)), doubleArrayOf(xC, yy(oA, uC)), doubleArrayOf(xC, yy(oA, 0.0)))
                    else listOf(doubleArrayOf(xBot, yy(oA, 0.0)), doubleArrayOf(xBot, yy(oA, mbw)), doubleArrayOf(xTop, yy(oA, mbw)), doubleArrayOf(xTop, yy(oA, 0.0)))
                val m = f.poly(ccw(pts), zM0, zM1); val t = f.box(xT0, xT1, oB, yy(oB, tb), zT0, zT1)
                val mMinus = arrayListOf(stCyl(f.p(lX, yy(oA, uB), minOf(zM0, zM1) - 1), f.z, lD / 2, mt + 2, 24)); val tMinus = ArrayList<Mesh>()
                val ax = f.z * (-s); val bl = xs.map { xx -> f.p(xx, yy(oA, uB), zT1 + s * 0.1) }; val grip = mt + tt + 2; val bg = x.group(bl, ax, bolt, grip)
                for (xx in xs) { val hc = stCyl(f.p(xx, yy(oA, uB), zT1 + s * 1), ax, (bolt + tol) / 2, mt + c1 + tt + 2, 24); mMinus += hc; tMinus += hc }
                moose += m to mMinus; tabs += t to tMinus; groups += Triple(bg, bl.size, mt + c1 + tt + 2 * bolt)
            }
        }
        for ((m, mm) in moose) x.plate("MOOSE PLATE", m, mt, minus = mm)
        for ((t, mm) in tabs) x.plate("TAB PLATE", t, tt, minus = mm)
        if (!blank(q["wlv"]) && StBuild.jsNum(q["wlv"]!!).isFinite()) x.cut(x.aId, stCyl(f.p(-num(q["wlv"], 0.0), yA, -BIG / 100), f.z, (bolt + num(q["wlt"], 0.0)) / 2, BIG / 50, 24))
        val rh = txt(q["rh"]).ifEmpty { "none" }; val rt = txt(q["rt"])
        for ((id, mm, y0, sx, on) in listOf(R(bId, mb, yB, 1.0, rh == "both" || rh == "top"), R(x.aId, ma, yA, -1.0, rh == "both" || rh == "bottom"))) {
            if (!on) continue; val zw = (orTen(mm.tw) / 2 + mm.r + 2)
            for (fs in listOf(1.0, -1.0)) {
                val yi = y0 + fs * (mm.h / 2 - orTen(mm.tf)); fun yy(u: Double) = yi - fs * u
                if (rt == "quarter") {
                    val r = num(q["rr"], 15.0); val pts = arrayListOf(doubleArrayOf(-sx * 1, yy(0.0)))
                    for (i in 0..12) { val th = i * PI / 24; pts += doubleArrayOf(sx * r * cos(th), yy(r * sin(th))) }
                    pts += doubleArrayOf(-sx * 1, yy(r)); x.cut(id, f.poly(ccw(pts), -zw, zw)); continue
                }
                if (rt == "drill") {
                    val r = num(q["rr"], 15.0); val xc = num(q["rc"], 30.0)
                    x.cut(id, f.box(-sx * 1, sx * num(q["rhh"], 50.0), yy(0.0), yy(r), -zw, zw)); x.cut(id, stCyl(f.p(sx * xc, yy(r), -zw), f.z, r, 2 * zw, 24)); continue
                }
                val d = num(q["rd"], 30.0); val hh = max(d / 2, num(q["rhh"], 50.0))
                x.cut(id, f.box(-sx * 1, sx * (hh - d / 2), yy(0.0), yy(d), -zw, zw)); x.cut(id, stCyl(f.p(sx * (hh - d / 2), yy(d / 2), -zw), f.z, d / 2, 2 * zw, 24))
            }
        }
        for ((bg, nb, len) in groups) x.bolts(bg, nb, len)
        x.weld("Moose plate to lower column", a, 4 * 2 * (xC - xBot))
        x.weld("Tab plate to upper column", a, 4 * 2 * (xT1 - xT0))
    }
    private fun orTen(v: Double) = if (v == 0.0 || v.isNaN()) 10.0 else v
    private data class R(val id: String, val m: MemberFrame, val y0: Double, val sx: Double, val on: Boolean)
}
