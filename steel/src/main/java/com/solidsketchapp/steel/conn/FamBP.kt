package com.solidsketchapp.steel.conn

import com.solidsketchapp.core.api.JsNumber
import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.geom.StBuild.Companion.vec
import com.solidsketchapp.steel.model.jsArr
import com.solidsketchapp.steel.model.jsNum
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * BP family · base plates (v69 FAM.BP, the live chain): v54 L15798 (Tekla 1042 options: anchor gauges, grout, cast plate,
 * plate washers) → v46 L15467 (bearing plate under a beam end) → v40 L15012 (rectangular / round plate, anchors, stiffeners).
 */
object FamBP {
    const val PORTED = true

    /** v54 L15798: the live definition. */
    fun gen(x: FamCtx) {
        val k0 = x.parts.size
        if (x.conn?.type == "T1068" && jsInt(x.n("t1068")) == 1) { gen68(x); return }   // v70 T1068 (web/v70/t1068.js)
        gen0(x)
        if (x.conn?.type == "T1047" && jsInt(x.n("t1047")) == 1 && x.s("awith") == "rods") { stiff47(x); opt47(x, k0) }   // v70 T1047 Stiffeners tab + help-page options (web/v70/t1047.js)
    }

    private fun blank47(x: FamCtx, k: String): Boolean { val e = x.q[k] ?: return true; if (e is JsonNull) return true; val p = e as? JsonPrimitive ?: return false; return p.isString && p.content.isEmpty() }
    /** Web num47: blank or not a finite number -> [d]. */
    private fun num47(x: FamCtx, k: String, d: Double): Double { if (blank47(x, k)) return d; val p = x.q[k] as? JsonPrimitive ?: return d
        val v = if (p.isString) p.content.trim().let { if (it.isEmpty()) 0.0 else it.toDoubleOrNull() ?: Double.NaN } else (p.content.toDoubleOrNull() ?: if (p.content == "true") 1.0 else if (p.content == "false") 0.0 else Double.NaN)
        return if (v.isFinite()) v else d }
    private fun str47(x: FamCtx, k: String): String = if (blank47(x, k)) "" else jsStr(x.q[k])
    /** Web stf47: a stiffener out [b] from the column face along [u], [h] up, [ts] thick about the plane at [o]; top chamfer cw x ch, bottom inner clip k. */
    private fun stf47(o: D3, u: D3, ts: Double, b: Double, h: Double, cw: Double, ch: Double, k: Double): Mesh {
        val v = D3.Z; val nn = u cross v
        val raw = listOf(doubleArrayOf(k, 0.0), doubleArrayOf(b, 0.0), doubleArrayOf(b, h - ch), doubleArrayOf(b - cw, h), doubleArrayOf(0.0, h), doubleArrayOf(0.0, k))
        val pg = raw.filterIndexed { i, p -> val q = raw[(i + raw.size - 1) % raw.size]; abs(p[0] - q[0]) + abs(p[1] - q[1]) > 1e-6 }
        return com.solidsketchapp.steel.geom.Prism.extrude(com.solidsketchapp.steel.geom.Region(pg), ts, com.solidsketchapp.steel.geom.Prism.Frame(o.add(nn, -ts / 2), u, v, nn))
    }
    private fun prism47(pg: List<DoubleArray>, h: Double, o: D3, u: D3, v: D3): Mesh =
        com.solidsketchapp.steel.geom.Prism.extrude(com.solidsketchapp.steel.geom.Region(pg), h, com.solidsketchapp.steel.geom.Prism.Frame(o, u, v, D3.Z))
    private fun minus47(x: FamCtx, i: Int, ms: List<Mesh>) { if (i < 0 || ms.isEmpty()) return; val p = x.parts[i]
        x.parts[i] = ConnPart(p.name, p.pieces, bolts = p.bolts, prof = p.prof, minus = p.minus + ms, group = p.group, hole = p.hole, mat = p.mat, len = p.len) }

    /** v70 T1047 help page only (web/v70/t1047.js `opt47`): shear key, levelling plate, shim plates, slotted / oversized holes, corner chamfers, grout hole. */
    private fun opt47(x: FamCtx, k0: Int) {
        val m = Joints.mf(x.a, x.profiles); if (abs(m.a.z) < 0.8 || m.kind == "O") return
        val o = if (m.c1.z <= m.c2.z) m.c1 else m.c2; val n = D3.Z; val xd = m.eh.add(n, -(m.eh dot n)).normalize(); val yd = n cross xd
        val grid = grid70(x, m) ?: return; val l = grid.second[0]; val w = grid.second[1]; val t = x.n("t").takeIf { !it.isNaN() } ?: 0.0
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0; val tol = tk(x, "tol", if (d <= 24) 2.0 else 3.0); val hr = (d + tol) / 2
        val del = x.s("bdel").split(Regex("[\\s,;]+")).filter { it.isNotEmpty() }.mapNotNull { it.toDoubleOrNull()?.toInt() }.toSet()
        val pts = grid.first.filterIndexed { i, _ -> (i + 1) !in del }
        fun at(px: Double, py: Double, pz: Double = 0.0) = o.add(xd, px).add(yd, py).add(n, pz)
        fun box(x0: Double, x1: Double, y0: Double, y1: Double, z0: Double, z1: Double) = Joints.box3(o, xd, yd, x0, x1, y0, y1, z0, z1)
        val bpI = (k0 until x.parts.size).firstOrNull { x.parts[it].name == "BASE PLATE" } ?: -1; val grI = (k0 until x.parts.size).firstOrNull { x.parts[it].name == "GROUT" } ?: -1
        val gt = if (grI >= 0) (x.n("gt").takeIf { !it.isNaN() } ?: 0.0) else 0.0
        val hty = str47(x, "hty"); val rot = x.t("hrot"); val sl = if (rot) doubleArrayOf(num47(x, "sly", 0.0), num47(x, "slx", 0.0)) else doubleArrayOf(num47(x, "slx", 0.0), num47(x, "sly", 0.0))
        val bpCut = ArrayList<Mesh>()
        if (hty == "slot" && (sl[0] > 0 || sl[1] > 0)) for (p in pts) { val px = p[0]; val py = p[1]; val sx = sl[0]; val sy = sl[1]
            bpCut += hole24(at(px - sx / 2, py - sy / 2), n, hr); bpCut += hole24(at(px + sx / 2, py + sy / 2), n, hr)
            if (sx > 0) bpCut += box(px - sx / 2, px + sx / 2, py - hr, py + hr, -1.0, t + 1); if (sy > 0) bpCut += box(px - hr, px + hr, py - sy / 2, py + sy / 2, -1.0, t + 1) }
        if (hty == "over" && num47(x, "hov", 0.0) > 0) for (p in pts) bpCut += hole24(at(p[0], p[1]), n, hr + num47(x, "hov", 0.0) / 2)
        for (c in 1..4) { val v = str47(x, "cc$c").split("*").map { it.trim().toDoubleOrNull() ?: Double.NaN }.filter { it > 0 }; if (v.isEmpty()) continue
            val cw = v[0]; val chh = if (v.size > 1) v[1] else v[0]; val sx = if (c == 1 || c == 4) 1.0 else -1.0; val sy = if (c <= 2) 1.0 else -1.0; val cx = sx * l; val cy = sy * w
            bpCut += prism47(listOf(doubleArrayOf(cx + sx, cy + sy), doubleArrayOf(cx - sx * cw, cy + sy), doubleArrayOf(cx - sx * cw, cy), doubleArrayOf(cx, cy - sy * chh), doubleArrayOf(cx + sx, cy - sy * chh)), t + 2, at(0.0, 0.0, -1.0), xd, yd) }
        if (num47(x, "ghd", 0.0) > 0) bpCut += hole24(at(num47(x, "ghx", 0.0), num47(x, "ghy", 0.0)), n, num47(x, "ghd", 0.0) / 2)
        minus47(x, bpI, bpCut)
        val grCut = ArrayList<Mesh>()
        val kp = str47(x, "kprof"); val pr = if (kp.isNotEmpty()) x.profiles.lookup(kp) else null
        if (pr != null) { val kL = num47(x, "kL", 150.0); val kz = num47(x, "kdz", 0.0); val ang = num47(x, "krot", 0.0) * PI / 180
            val u = xd * cos(ang) + yd * sin(ang); val v = n cross u
            val h = (pr.h ?: pr.d)?.takeIf { it != 0.0 && !it.isNaN() } ?: 100.0; val b = (pr.b ?: pr.d)?.takeIf { it != 0.0 && !it.isNaN() } ?: h; val tw = pr.tw ?: 0.0; val tf = pr.tf ?: 0.0
            val pg = if (pr.kind == "I" && tw > 0 && tf > 0) listOf(-h / 2 to -b / 2, -h / 2 + tf to -b / 2, -h / 2 + tf to -tw / 2, h / 2 - tf to -tw / 2, h / 2 - tf to -b / 2, h / 2 to -b / 2, h / 2 to b / 2, h / 2 - tf to b / 2, h / 2 - tf to tw / 2, -h / 2 + tf to tw / 2, -h / 2 + tf to b / 2, -h / 2 to b / 2)
                else listOf(-h / 2 to -b / 2, h / 2 to -b / 2, h / 2 to b / 2, -h / 2 to b / 2)
            val km = prism47(pg.map { doubleArrayOf(it.first, it.second) }, kL, at(num47(x, "kdx", 0.0), num47(x, "kdy", 0.0), -kz - kL), u, v)
            x.parts += ConnPart("SHEAR KEY", listOf(km), prof = kp); grCut += km
            x.weld("Shear key to base plate", x.n("a").let { if (it.isNaN() || it == 0.0) 5.0 else it }, 2 * (h + b)) }
        if (num47(x, "lpt", 0.0) > 0) { val lt = num47(x, "lpt", 0.0); val lb = num47(x, "lpb", 100.0) / 2; val lh = num47(x, "lph", 100.0) / 2; val z0 = -(if (gt > 0) gt else lt)
            val lpd = num47(x, "lpd", 0.0); val rect = listOf(doubleArrayOf(-lb, -lh), doubleArrayOf(lb, -lh), doubleArrayOf(lb, lh), doubleArrayOf(-lb, lh))
            val lm = com.solidsketchapp.steel.geom.Prism.extrude(com.solidsketchapp.steel.geom.Region(rect, if (lpd > 0) listOf(poly(24, lpd / 2).reversed()) else emptyList()), lt, com.solidsketchapp.steel.geom.Prism.Frame(at(0.0, 0.0, z0), xd, yd, n))
            x.parts += ConnPart("LEVELING PLATE", listOf(lm), prof = "PL" + JsNumber.format(lt)); grCut += lm }   // the plate's hole stays grout (web: the grout minus the holed plate)
        if (num47(x, "shn", 0.0) >= 1) { val st = num47(x, "sht", 3.0); val sb = num47(x, "shb", 2 * l) / 2; val sh = num47(x, "shh", 2 * w) / 2; val shp = str47(x, "shs")
            for (k in 0 until num47(x, "shn", 0.0).toInt()) { val z1 = -k * st; val z0 = z1 - st; val sm = box(-sb, sb, -sh, sh, z0, z1); val cut = ArrayList<Mesh>()
                for (p in pts) { val px = p[0]; val py = p[1]; cut += hole24(at(px, py), n, hr)
                    if (shp == "fingerh") { val s = if (px == 0.0) 1.0 else kotlin.math.sign(px); cut += box(minOf(px, s * 2 * sb), maxOf(px, s * 2 * sb), py - hr, py + hr, z0 - 1, z1 + 1) }
                    if (shp == "fingerv") { val s = if (py == 0.0) 1.0 else kotlin.math.sign(py); cut += box(px - hr, px + hr, minOf(py, s * 2 * sh), maxOf(py, s * 2 * sh), z0 - 1, z1 + 1) } }
                x.parts += ConnPart("SHIM PLATE", listOf(sm), prof = "PL" + JsNumber.format(st), minus = cut); grCut += sm } }
        minus47(x, grI, grCut)
    }

    /** v70 T1047 (web/v70/t1047.js `stiff47`): stiffeners 3 / 6 on the web line outside the flanges, 7 / 8 between the flanges each side of the web. */
    private fun stiff47(x: FamCtx) {
        val m = Joints.mf(x.a, x.profiles); if (abs(m.a.z) < 0.8 || m.kind != "I") return
        val pos = x.s("spos").split(Regex("[\\s,]+")).filter { it.isNotEmpty() }.map { it.toDoubleOrNull() ?: Double.NaN }; if (pos.isEmpty()) return
        val o = if (m.c1.z <= m.c2.z) m.c1 else m.c2; val n = D3.Z; val xd = m.eh.add(n, -(m.eh dot n)).normalize(); val yd = n cross xd
        val t = x.n("t").takeIf { !it.isNaN() } ?: 0.0; val ts = tk(x, "st3", 10.0); val b = tk(x, "sb3", 100.0); val h = tk(x, "sh3", 100.0)
        val a0 = x.n("a").let { if (it.isNaN() || it == 0.0) 5.0 else it }; val aw = minOf(a0, kotlin.math.floor(0.7 * ts * 10) / 10)
        if (!(ts > 0 && b > 0 && h > 0)) return
        // help page only: offsets so1..so8, chamfers c3w / c3h / c3k and c1w / c1h / c1k, stiffeners 1 2 4 5 (row st1 / sb1 / sh1) at the flange tips
        fun so(p: Double) = num47(x, "so" + p.toInt(), 0.0)
        val c3 = doubleArrayOf(num47(x, "c3w", 0.0), num47(x, "c3h", 0.0), num47(x, "c3k", 0.0)); val poly3 = c3.any { it > 0 }
        val wp = grid70(x, m)?.second?.get(1) ?: (m.b / 2 + (x.n("side").takeIf { !it.isNaN() } ?: 0.0))
        val ts1 = num47(x, "st1", m.tf); val b1 = num47(x, "sb1", wp - m.b / 2); val h1 = num47(x, "sh1", 1.75 * b1); val aw1 = minOf(a0, kotlin.math.floor(0.7 * ts1 * 10) / 10)
        val c1 = doubleArrayOf(num47(x, "c1w", 0.0), num47(x, "c1h", 0.0), num47(x, "c1k", 0.0))
        fun at(px: Double, py: Double, pz: Double) = o.add(xd, px).add(yd, py).add(n, pz)
        for (p in pos) {
            if (p == 3.0 || p == 6.0) { val sg = if (p == 3.0) -1.0 else 1.0; val x0 = sg * m.h / 2; val x1 = sg * (m.h / 2 + b)
                if (poly3 || so(p) != 0.0) x.plate("STIFFENER", stf47(at(x0, so(p), t), xd * sg, ts, b, h, c3[0], c3[1], c3[2]), ts)
                else x.plate("STIFFENER", Joints.box3(o, xd, yd, minOf(x0, x1), maxOf(x0, x1), -ts / 2, ts / 2, t, t + h), ts); x.weld("Stiffener to column and base plate", aw, 2 * (b + h)) }
            if (p == 7.0 || p == 8.0) { val sg = if (p == 7.0) -1.0 else 1.0; val y0 = sg * m.tw / 2; val y1 = sg * minOf(m.tw / 2 + b, m.b / 2)
                if (abs(y1 - y0) > 1) { if (poly3 || so(p) != 0.0) x.plate("STIFFENER", stf47(at(so(p), y0, t), yd * sg, ts, abs(y1 - y0), h, c3[0], c3[1], c3[2]), ts)
                    else x.plate("STIFFENER", Joints.box3(o, xd, yd, -ts / 2, ts / 2, minOf(y0, y1), maxOf(y0, y1), t, t + h), ts); x.weld("Stiffener to column and base plate", aw, 2 * (abs(y1 - y0) + h)) } }
            if ((p == 1.0 || p == 2.0 || p == 4.0 || p == 5.0) && ts1 > 0 && b1 > 1 && h1 > 0) { val sx = if (p == 1.0 || p == 5.0) 1.0 else -1.0; val sy = if (p == 1.0 || p == 2.0) 1.0 else -1.0
                x.plate("STIFFENER", stf47(at(sx * (m.h / 2 - m.tf / 2) + so(p), sy * m.b / 2, t), yd * sy, ts1, b1, h1, c1[0], c1[1], c1[2]), ts1); x.weld("Stiffener to column and base plate", aw1, 2 * (b1 + h1)) }
        }
    }

    private fun gen0(x: FamCtx) {
        if (FamT71.applies(x) && FamT71.gen(x)) return   // v70 T71: column on a beam (web/v70/t71.js)
        if (x.conn?.type == "T1014" && (x.s("s14") == "web" || x.s("s14") == "chair" || x.s("s14") == "tips") && bp1014(x)) return   // v70 T1014 (web/v70/t1014.js)
        val m = Joints.mf(x.a, x.profiles); val vert = abs(m.a.z) > 0.8; val round = x.s("shape") == "round" || m.kind == "O"
        val pre47 = (x.conn?.type == "T1047" && jsInt(x.n("t1047")) != 1) || (x.conn?.type == "T1068" && jsInt(x.n("t1068")) != 1)   // v70 T1047 / T1068 (web/v70/t1047.js, t1068.js): saved before v70 -> v69's plate
        if (!pre47 && (x.s("awith") == "rods" || x.s("gorder") == "tekla") && vert && !round && !x.t("bearing")) return bp70(x, m)   // v70 C01 / C16
        if (!vert || round || x.t("bearing") || !(x.n("gx") > 0 || x.n("gy") > 0 || x.n("gt") > 0 || x.n("cast") > 0 || x.n("pw") > 0)) return bp22(x)
        val low = if (m.c1.z <= m.c2.z) m.c1 else m.c2; val n = D3.Z; val xd = m.eh.add(n, -(m.eh dot n)).normalize(); val yd = n cross xd
        val t = x.n("t"); val l = m.h / 2 + x.n("ext"); val w = m.b / 2 + x.n("side"); val o = low
        x.cut(x.aId, Joints.box3(o, xd, yd, -l * 4, l * 4, -w * 4, w * 4, -1000.0, t))
        val na = max(2, jsInt(x.n("anchors"))); val ax = if (x.n("gx") > 0) x.n("gx") / 2 else m.h / 2 + x.n("ext") * 0.55; val ay = if (x.n("gy") > 0) x.n("gy") / 2 else max(m.b / 2 - 40, 50.0)
        val pts = ArrayList<DoubleArray>()
        if (na == 2) { pts += doubleArrayOf(0.0, -ay); pts += doubleArrayOf(0.0, ay) } else {
            for (sx in listOf(-1, 1)) for (sy in listOf(-1, 1)) pts += doubleArrayOf(sx * ax, sy * ay)
            if (na >= 6) { pts += doubleArrayOf(0.0, -ay); pts += doubleArrayOf(0.0, ay) }; if (na >= 8) { pts += doubleArrayOf(-ax, 0.0); pts += doubleArrayOf(ax, 0.0) } }
        val tw = if (x.t("pw")) 10.0 else 0.0; fun at(p: DoubleArray) = o.add(xd, p[0]).add(yd, p[1])
        val bolt = x.n("bolt"); val bl = pts.map { at(it).add(n, t + tw + 1.2 * bolt) }
        val bb = x.group(bl, D3(0.0, 0.0, -1.0), bolt, t + tw + x.n("anch"))
        x.plate("BASE PLATE", Joints.box3(o, xd, yd, -l, l, -w, w, 0.0, t), x.n("t"), minus = bb.holes); anchors(x, bb, bl.size)
        x.weld("Column to base plate", x.n("a"), perim(x) * 1000)
        if (x.n("cast") > 0) x.plate("CAST PLATE", Joints.box3(o, xd, yd, -l, l, -w, w, -x.n("cast"), 0.0), x.n("cast"), minus = bb.holes)
        if (x.n("gt") > 0) { val z1 = -(if (x.t("cast")) x.n("cast") else 0.0); val gm = x.n("gm")
            x.parts += ConnPart("GROUT", listOf(Joints.box3(o, xd, yd, -l - gm, l + gm, -w - gm, w + gm, z1 - x.n("gt"), z1)), prof = "PL" + jsStr(x.q["gt"]), minus = bb.holes) }
        if (x.t("pw")) for (p in pts) { val pp = at(p); val r0 = bolt / 2 + 1
            x.parts += ring("PLATE WASHER", pp.add(n, t), 20.0, r0, 10.0)
            val zf = t + tw + 1.2 * bolt - (t + tw + x.n("anch")); x.parts += ring("ANCHOR WASHER", pp.add(n, zf), 20.0, r0, 20.0) }
    }

    /** v46 L15467: a beam end on a bearing plate (q.bearing, not a column); else the v40 plate. */
    private fun bp22(x: FamCtx) {
        val m = Joints.mf(x.a, x.profiles); if (!x.t("bearing") || abs(m.a.z) > 0.8) return bp15(x)
        // v69: the beam end nearest the picked point (c.pt; c1 when there is none)
        val pt = x.pt ?: m.c1; val atC1 = pt.distanceTo(m.c1) <= pt.distanceTo(m.c2)
        val z = D3.Z; val end = if (atC1) m.c1 else m.c2; val inw = if (atC1) m.a else -m.a; val side = (z cross m.a).normalize()
        val zb = end.z - m.h / 2; val t = x.n("t"); val lp = 200.0; val wp = m.b / 2 + 50; val o = D3(end.x, end.y, zb)
        val bolt = x.n("bolt"); val bl = listOf(-1, 1).map { s -> o.add(inw, lp / 2).add(side, s * (wp - 30)).add(z, 1.2 * bolt) }
        val b = x.group(bl, D3(0.0, 0.0, -1.0), bolt, t + x.n("anch"))
        x.plate("BEARING PLATE", Joints.box3(o, inw, side, 0.0, lp, -wp, wp, -t, 0.0), x.n("t"), minus = b.holes); anchors(x, b, 2)
        val hw = m.h / 2 - m.tf; val ww = m.b / 2 - 5; val s0 = end.add(inw, lp / 2); val ts = x.n("ts")
        for (sg in listOf(1, -1)) x.plate("STIFFENER", Joints.box3(s0, side, z, if (sg > 0) m.tw / 2 else -ww, if (sg > 0) ww else -m.tw / 2, -hw, hw, -ts / 2, ts / 2), ts)
        x.weld("Beam to bearing plate", x.n("a"), 2 * m.b)
    }

    /** v40 L15012: rectangular (or round) base plate at the lower end, anchors, stiffeners (flange / web / box / round). */
    private fun bp15(x: FamCtx) {
        val m = Joints.mf(x.a, x.profiles); val c1Low = m.c1.z <= m.c2.z; val low = if (c1Low) m.c1 else m.c2; val up = m.a * (if (c1Low) 1.0 else -1.0); val vert = abs(m.a.z) > 0.8
        val n = if (vert) D3.Z else up; val xd = m.eh.add(n, -(m.eh dot n)).normalize(); val yd = n cross xd; val t = x.n("t"); val o = low
        val round = x.s("shape") == "round" || m.kind == "O"; val l = m.h / 2 + x.n("ext"); val w = m.b / 2 + (if (round) x.n("ext") else x.n("side"))
        val bp = if (round) Joints.poly3(o, xd, yd, List(40) { i -> doubleArrayOf(l * cos(i * PI / 20), l * sin(i * PI / 20)) }, 0.0, t) else Joints.box3(o, xd, yd, -l, l, -w, w, 0.0, t)
        x.cut(x.aId, Joints.box3(o, xd, yd, -l * 4, l * 4, -w * 4, w * 4, -1000.0, t))
        val pts = ArrayList<DoubleArray>(); val na = max(2, jsInt(x.n("anchors")))
        if (round) { val r = m.h / 2 + x.n("ext") * 0.5; for (i in 0 until na) { val a = (i + 0.5) * 2 * PI / na; pts += doubleArrayOf(r * cos(a), r * sin(a)) } }
        else { val ax = m.h / 2 + x.n("ext") * 0.55; val ay = max(m.b / 2 - 40, 50.0)
            if (na == 2) { pts += doubleArrayOf(0.0, -ay); pts += doubleArrayOf(0.0, ay) } else {
                for (sx in listOf(-1, 1)) for (sy in listOf(-1, 1)) pts += doubleArrayOf(sx * ax, sy * ay)
                if (na >= 6) { pts += doubleArrayOf(0.0, -w + 45); pts += doubleArrayOf(0.0, w - 45) }; if (na >= 8) { pts += doubleArrayOf(-ax, 0.0); pts += doubleArrayOf(ax, 0.0) } } }
        val bolt = x.n("bolt"); val bl = pts.map { o.add(xd, it[0]).add(yd, it[1]).add(n, t + 1.2 * bolt) }
        val bb = x.group(bl, -n, bolt, t + x.n("anch"))
        x.plate("BASE PLATE", bp, x.n("t"), minus = bb.holes); anchors(x, bb, bl.size)
        x.weld("Column to base plate", x.n("a"), perim(x) * 1000)
        val hs = x.n("hs"); val ts = x.n("ts")
        fun stf(x0: Double, y0: Double, dx: Double, dy: Double, len: Double) {
            val f = Joints.Frame3(o.add(xd, x0).add(yd, y0).add(n, t), (xd * dx).add(yd, dy).normalize(), n)
            x.plate("STIFFENER", f.poly(listOf(doubleArrayOf(0.0, 0.0), doubleArrayOf(len, 0.0), doubleArrayOf(len, 25.0), doubleArrayOf(0.0, hs)), -ts / 2, ts / 2), x.n("ts"))
        }
        val st = x.s("stiff")
        if (!round && (st == "flange" || st == "box")) for (sx in listOf(-1.0, 1.0)) stf(sx * m.h / 2, 0.0, sx, 0.0, l - m.h / 2)
        if (!round && (st == "web" || st == "box")) for (sy in listOf(-1.0, 1.0)) stf(0.0, sy * m.tw / 2, 0.0, sy, w - m.tw / 2)
        if (round && st != "none") for (i in 0 until na) { val a = i * 2 * PI / na; stf(cos(a) * m.h / 2, sin(a) * m.h / 2, cos(a), sin(a), l - m.h / 2) }
    }

    // ---------- v70 T1068 (web/v70/t1068.js): Tapered column base plate, the plate under the column's bottom section ----------
    private fun f6(v: Double) = JsNumber.format(Math.round(v * 1e6) / 1e6)
    /** Web tap68: the tapered column's bottom section as a straight welded I (BI), centred on that section, with the column's own frame. */
    private fun tap68(x: FamCtx): JsonObject? {
        val st = x.a; val p = x.profiles.lookup((st["prof"] as? JsonPrimitive)?.contentOrNull ?: "") ?: return null; if (p.taper == null || p.taper == 0.0) return null
        val m0 = Joints.mf(st, x.profiles); val p1 = st.vec("p1"); val p2 = st.vec("p2"); val len = p1.distanceTo(p2)
        fun num(k: String) = (st[k] as? JsonPrimitive)?.let { if (it.isString && it.content.isEmpty()) 0.0 else com.solidsketchapp.steel.geom.StBuild.jsNum(it) }?.takeIf { !it.isNaN() } ?: 0.0
        fun str(k: String) = (st[k] as? JsonPrimitive)?.contentOrNull ?: ""
        val dx1 = num("dx1"); val dx2 = num("dx2"); val lt = len + dx1 + dx2; val h1 = p.h1 ?: 0.0; val h2 = p.h2 ?: 0.0
        fun hAt(xx: Double) = h1 + (h2 - h1) * (xx + dx1) / lt
        val ref = when (str("depth")) { "Behind" -> "top"; "Front" -> "bot"; else -> "mid" }
        fun yTop(xx: Double) = when (ref) { "top" -> 0.0; "bot" -> hAt(xx); else -> hAt(xx) / 2 }
        val xb = if (p1.z <= p2.z) 0.0 else len; val hb = hAt(xb); val yc = yTop(xb) - hb / 2; val pb = p.b ?: 0.0
        val sh = (when (str("plane")) { "Left" -> pb / 2; "Right" -> -pb / 2; else -> 0.0 }) + num("pOff")
        val c = p1.add(m0.a, xb).add(m0.eh, num("dOff") + yc).add(m0.es, sh); val c2 = c.add(m0.a, len - 2 * xb)
        val tw = p.tw ?: 0.0; val tf = p.tf ?: 0.0; val bt = p.bt?.takeIf { it != 0.0 } ?: pb; val bb = p.bb?.takeIf { it != 0.0 } ?: pb; val tf2 = p.tf2?.takeIf { it != 0.0 } ?: tf
        val prof = "BI" + f6(hb) + "-" + f6(tw) + "-" + f6(bt) + "-" + f6(tf) + (if (bb != bt || tf2 != tf) "-" + f6(bb) + "-" + f6(tf2) else "")
        val mm = LinkedHashMap(st); mm["prof"] = JsonPrimitive(prof); mm["p1"] = jsArr(c.x, c.y, c.z); mm["p2"] = jsArr(c2.x, c2.y, c2.z)
        mm["plane"] = JsonPrimitive("Middle"); mm["depth"] = JsonPrimitive("Middle"); for (k in listOf("pOff", "dOff", "dx1", "dx2")) mm[k] = jsNum(0.0)
        return JsonObject(mm)
    }
    private fun gen68(x: FamCtx) {
        val aa = tap68(x) ?: x.a; val m = Joints.mf(aa, x.profiles); val vert = abs(m.a.z) > 0.8; val round = x.s("shape") == "round" || m.kind == "O"
        if (!((x.s("awith") == "rods" || x.s("gorder") == "tekla") && vert && !round && !x.t("bearing"))) return gen0(x)
        var bey: Double? = null
        if (!blank47(x, "pb") && x.n("pb") > 0) grid70(x, m)?.let { g -> bey = x.n("pb") / 2 - g.first.maxOf { it[1] } }
        bp70(x, m, aa, bey); stiff68(x, m)
    }
    /** Web stiff68: the web stiffeners, a pair wsd apart along the column depth, both sides of the web out to the flange tips (or wsb), wsh high. */
    private fun stiff68(x: FamCtx, m: MemberFrame) {
        val ts = x.n("wst").takeIf { !it.isNaN() } ?: 0.0; if (!(ts > 0) || abs(m.a.z) < 0.8 || m.kind != "I") return
        val o = if (m.c1.z <= m.c2.z) m.c1 else m.c2; val n = D3.Z; val xd = m.eh.add(n, -(m.eh dot n)).normalize(); val yd = n cross xd
        val t = x.n("t").takeIf { !it.isNaN() } ?: 0.0; val h = tk(x, "wsh", 140.0); val dd = tk(x, "wsd", 140.0); val b = tk(x, "wsb", m.b / 2 - m.tw / 2)
        val a0 = x.n("a").let { if (it.isNaN() || it == 0.0) 5.0 else it }; val aw = minOf(a0, kotlin.math.floor(0.7 * ts * 10) / 10)
        val y0 = m.tw / 2; val y1 = minOf(m.tw / 2 + b, m.b / 2); if (!(h > 0 && y1 - y0 > 1)) return
        for (xs in listOf(-dd / 2, dd / 2)) for (sg in listOf(-1.0, 1.0)) {
            x.plate("STIFFENER", Joints.box3(o, xd, yd, xs - ts / 2, xs + ts / 2, minOf(sg * y0, sg * y1), maxOf(sg * y0, sg * y1), t, t + h), ts); x.weld("Web stiffener to column and base plate", aw, 2 * (y1 - y0 + h)) }
    }

    // ---------- v70 C01 / C16 (web v70 section "C01 / C16"): Base plate 1042 / 1004 as Tekla ----------
    private fun tk(x: FamCtx, k: String, d: Double) = StBolts.tkNum(x.q[k], d)
    private fun poly(nv: Int, r: Double) = List(nv) { k -> doubleArrayOf(r * cos(k * 2 * PI / nv), r * sin(k * 2 * PI / nv)) }
    private fun perpTo(nn: D3): D3 = ((if (abs(nn.z) < 0.9) D3.Z else D3(1.0, 0.0, 0.0)) cross nn).normalize()
    /** A convex solid between two rings of the same size (k-th vertex to k-th vertex): the caps and the side quads. */
    private fun loft(a: List<D3>, b: List<D3>): Mesh {
        val nv = a.size; val pos = FloatArray(nv * 6); (a + b).forEachIndexed { i, p -> pos[3 * i] = p.x.toFloat(); pos[3 * i + 1] = p.y.toFloat(); pos[3 * i + 2] = p.z.toFloat() }
        val idx = ArrayList<Int>()
        for (k in 1 until nv - 1) { idx += listOf(0, k + 1, k); idx += listOf(nv, nv + k, nv + k + 1) }
        for (k in 0 until nv) { val k1 = (k + 1) % nv; idx += listOf(k, k1, nv + k1); idx += listOf(k, nv + k1, nv + k) }
        val mesh = Mesh(pos, idx.toIntArray())
        if (com.solidsketchapp.steel.geom.Prism.signedVolume(mesh) >= 0) return mesh
        val r = idx.toIntArray(); for (t in 0 until r.size / 3) { val tmp = r[3 * t + 1]; r[3 * t + 1] = r[3 * t + 2]; r[3 * t + 2] = tmp }; return Mesh(pos, r)
    }
    /** Tekla hook type 1 (web bpRod70): an 8-gon (vertices on the bend plane and across it) down from [top], bent by [a] in two chords, the hook's end face [b] from the axis. */
    private fun rod(top: D3, hd: D3?, n: D3, d: Double, len: Double, a: Double, b: Double): List<Mesh> {
        val r = d / 2; val w = hd?.let { (n cross it).normalize() }; val zl = top.add(n, -(len - r)); val c = 1 - sqrt(0.5)
        val p = if (hd == null) listOf(top, top.add(n, -len)) else listOf(top, zl.add(n, a), zl.add(hd, a * c).add(n, a * c), zl.add(hd, a), zl.add(hd, b))
        val segs = (0 until p.size - 1).map { Triple(p[it], p[it + 1], (p[it + 1] - p[it]).normalize()) }.filter { it.first.distanceTo(it.second) > 1e-9 }
        val pg = poly(8, r)
        return segs.mapIndexed { i, (p0, p1, dv) ->
            val u = if (w != null) (w cross dv).normalize() else perpTo(dv); val v = dv cross u
            val mA = if (i == 0) dv else (segs[i - 1].third + dv).normalize(); val mB = if (i == segs.size - 1) dv else (dv + segs[i + 1].third).normalize()
            fun ring(o: D3, mm: D3) = pg.map { q -> val rad = u * q[0] + v * q[1]; o + rad + dv * (-(rad dot mm) / (dv dot mm)) }
            loft(ring(p0, mA), ring(p1, mB))
        }
    }
    private fun ringPart(name: String, p: D3, n: D3, ro: Double, ri: Double, h: Double, prof: String): ConnPart {
        val u = perpTo(n); val v = n cross u
        return ConnPart(name, listOf(com.solidsketchapp.steel.geom.Prism.extrude(com.solidsketchapp.steel.geom.Region(poly(12, ro), if (ri > 0) listOf(poly(12, ri).reversed()) else emptyList()), h, com.solidsketchapp.steel.geom.Prism.Frame(p, u, v, n))), prof = prof)
    }
    private fun hole24(p: D3, n: D3, r: Double): Mesh { val u = perpTo(n); val v = n cross u
        return com.solidsketchapp.steel.geom.Prism.extrude(com.solidsketchapp.steel.geom.Region(poly(24, r)), 4000.0, com.solidsketchapp.steel.geom.Prism.Frame(p.add(n, -2000.0), u, v, n)) }

    /** Web bpGrid70: lengthwise bnx at bpx x widthwise bny at bpy (spacing lists); the plate half sizes = the grid + edge (at least the column + 10). */
    private fun grid70(x: FamCtx, m: MemberFrame, bey: Double? = null): Pair<List<DoubleArray>, DoubleArray>? {
        if (!(num14(x, "bnx", 0.0) >= 1)) return null
        val xs = at14(list14(raw14(x, "bpx"), num14(x, "bnx", 2.0).toInt(), 100.0)); val ys = at14(list14(raw14(x, "bpy"), max(1, num14(x, "bny", 2.0).toInt()), 100.0))
        val pts = ArrayList<DoubleArray>(); for (xx in xs) for (yy in ys) pts += doubleArrayOf(xx, yy)
        return pts to doubleArrayOf(max(xs.last() + num14(x, "bex", 50.0), m.h / 2 + 10), max(ys.last() + (bey ?: num14(x, "bey", 50.0)), m.b / 2 + 10))
    }

    private fun bp70(x: FamCtx, m: MemberFrame, aa: JsonObject = x.a, bey: Double? = null) {
        val low = if (m.c1.z <= m.c2.z) m.c1 else m.c2; val n = D3.Z; val xd = m.eh.add(n, -(m.eh dot n)).normalize(); val yd = n cross xd
        val t = x.n("t"); var l = m.h / 2 + x.n("ext"); var w = m.b / 2 + x.n("side"); val o = low
        val grid = grid70(x, m, bey); if (grid != null) { l = grid.second[0]; w = grid.second[1] }   // v70 T1042 videos: Tekla's Bolts tab grid
        x.cut(x.aId, Joints.box3(o, xd, yd, -l * 4, l * 4, -w * 4, w * 4, -1000.0, t))
        val na = max(2, jsInt(x.n("anchors"))); val ax = if (x.n("gx") > 0) x.n("gx") / 2 else m.h / 2 + x.n("ext") * 0.55; val ay = if (x.n("gy") > 0) x.n("gy") / 2 else max(m.b / 2 - 40, 50.0)
        var pts = ArrayList<DoubleArray>()
        if (grid != null) pts = ArrayList(grid.first) else if (na == 2) { pts += doubleArrayOf(0.0, -ay); pts += doubleArrayOf(0.0, ay) } else {
            for (sx in listOf(-1, 1)) for (sy in listOf(-1, 1)) pts += doubleArrayOf(sx * ax, sy * ay)
            if (na >= 6) { pts += doubleArrayOf(0.0, -ay); pts += doubleArrayOf(0.0, ay) }; if (na >= 8) { pts += doubleArrayOf(-ax, 0.0); pts += doubleArrayOf(ax, 0.0) } }
        if (grid != null && x.s("awith") == "rods") { val del = x.s("bdel").split(Regex("[\\s,;]+")).filter { it.isNotEmpty() }.mapNotNull { it.toDoubleOrNull()?.toInt() }.toSet()
            pts = ArrayList(pts.filterIndexed { i, _ -> (i + 1) !in del }) }   // rods are parts, not a bolt group: 'Bolts to delete' here
        fun at(p: DoubleArray) = o.add(xd, p[0]).add(yd, p[1])
        val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0; val rods = x.s("awith") == "rods"
        val tol = tk(x, "tol", if (d <= 24) 2.0 else 3.0); val hr = (d + tol) / 2
        var bb: BoltGroup? = null
        val holes: List<Mesh> = if (rods) pts.map { hole24(at(it), n, hr) } else { val tw = if (x.t("pw")) 10.0 else 0.0
            val bl = pts.map { at(it).add(n, t + tw + 1.2 * d) }; bb = x.group(bl, D3(0.0, 0.0, -1.0), d, t + tw + x.n("anch")); bb!!.holes }
        x.plate("BASE PLATE", Joints.box3(o, xd, yd, -l, l, -w, w, 0.0, t), x.n("t"), minus = holes)
        if (!rods) anchors(x, bb!!, pts.size)
        x.weld("Column to base plate", x.n("a"), perim(x, aa) * 1000)
        val lev = rods && jsInt(x.n("alev")) == 1; val lvN = tk(x, "nutL", d); val lvT = tk(x, "washT", lvN / 2)   // v70 T1047: levelling nut and washer under the plate
        val pdL = "PD" + JsNumber.format(2 * d) + "*" + JsNumber.format(d / 2)
        val levM = if (lev) pts.map { listOf(ringPart("WASHER", at(it).add(n, -lvT), n, d, d / 2, lvT, pdL), ringPart("NUT", at(it).add(n, -(lvT + lvN)), n, d, d / 2, lvN, pdL)) } else emptyList()
        val gt = x.n("gt").takeIf { !it.isNaN() } ?: 0.0; val tek = x.s("gorder") == "tekla"; val cz = if (tek) -tk(x, "castd", gt) else 0.0
        if (x.n("cast") > 0) x.plate("CAST PLATE", Joints.box3(o, xd, yd, -l, l, -w, w, cz - x.n("cast"), cz), x.n("cast"), minus = holes)
        if (gt > 0) { val z1 = if (tek) 0.0 else -(if (x.t("cast")) x.n("cast") else 0.0); val gm = x.n("gm")
            val g = if (x.s("gslope") == "slope" && gm > 0) { fun rect(hl: Double, hw: Double, z: Double) = listOf(o.add(xd, -hl).add(yd, -hw).add(n, z), o.add(xd, hl).add(yd, -hw).add(n, z), o.add(xd, hl).add(yd, hw).add(n, z), o.add(xd, -hl).add(yd, hw).add(n, z))
                loft(rect(l + gm, w + gm, z1 - gt), rect(l, w, z1)) } else Joints.box3(o, xd, yd, -l - gm, l + gm, -w - gm, w + gm, z1 - gt, z1)
            x.parts += ConnPart("GROUT", listOf(g), prof = "PL" + jsStr(x.q["gt"]), minus = if (!tek) holes else if (lev) levM.flatten().flatMap { it.pieces } else emptyList()) }
        if (!rods) { if (x.t("pw")) for (p in pts) { val pp = at(p); val r0 = d / 2 + 1
                x.parts += ring("PLATE WASHER", pp.add(n, t), 20.0, r0, 10.0)
                val zf = t + 10.0 + 1.2 * d - (t + 10.0 + x.n("anch")); x.parts += ring("ANCHOR WASHER", pp.add(n, zf), 20.0, r0, 20.0) }
            return }
        val len = tk(x, "aL", 500.0); val up = tk(x, "aup", 50.0); val a = tk(x, "ahr", 2 * d); val b = tk(x, "ahw", len / 5); val nutL = tk(x, "nutL", d); val wT = tk(x, "washT", nutL / 2); val nn = jsInt(x.n("anut"))
        val pd = "PD" + JsNumber.format(2 * d) + "*" + JsNumber.format(d / 2)
        for (p in pts) { val pp = at(p); val top = pp.add(n, t + up); val sd = x.s("ahdir").ifEmpty { "x" }
            val hd = if (sd == "none") null else { val e = if (sd.endsWith("x")) xd else yd; val k = if (sd.endsWith("x")) p[0] else p[1]; e * ((if (sd.startsWith("-")) -1.0 else 1.0) * (if (k == 0.0) 1.0 else kotlin.math.sign(k))) }
            val hole = JsonObject(linkedMapOf("pts" to JsonArray(listOf(jsArr(top.x, top.y, top.z))), "ax" to jsArr(0.0, 0.0, -1.0), "d" to jsNum(d), "d0" to jsNum(d + tol), "L" to jsNum(len), "poly" to jsNum(24.0)))
            x.parts += ConnPart("ANCHOR ROD", rod(top, hd, n, d, len, a, b), prof = "ROD" + JsNumber.format(d), hole = hole)
            var z = t; if (jsInt(x.n("awash")) != 0) { x.parts += ringPart("WASHER", pp.add(n, z), n, d, d / 2, wT, pd); z += wT }
            for (k in 0 until minOf(2, nn)) { x.parts += ringPart("NUT", pp.add(n, z), n, d, d / 2, nutL, pd); z += nutL }
            if (lev) x.parts += levM[pts.indexOf(p)] }
    }

    /** v69 `X.out.parts.push({name: 'ANCHOR BOLTS', bolts: {pts, ax, d: q.bolt, n, grade, L: round(anch + t + 2.6·bolt)}})`. */
    // ---------- v70 T1014 (web/v70/t1014.js, docs/steel/PARITY.md "T1014"): Tekla's Stiffeners and Bolts tabs ----------
    private fun raw14(x: FamCtx, k: String): String? { val e = x.q[k] as? JsonPrimitive ?: return null; return e.contentOrNull?.takeIf { it.isNotEmpty() } }
    private fun num14(x: FamCtx, k: String, d: Double): Double { val s = raw14(x, k) ?: return d; val e = x.q[k] as JsonPrimitive
        val v = if (e.isString) com.solidsketchapp.steel.model.StGrid.jsNumber(s) else (s.toDoubleOrNull() ?: Double.NaN); return if (v.isFinite()) v else d }
    /** The web's list14: "177.8 177.8" or "3*60"; n - 1 spacings, padded with the last one, or all = dflt. */
    private fun list14(s: String?, n: Int, dflt: Double): List<Double> {
        val out = ArrayList<Double>()
        for (tok in (s ?: "").trim().split(Regex("[\\s,]+"))) { if (tok.isEmpty()) continue
            val m = Regex("^(\\d+)\\*(-?\\d+(?:\\.\\d+)?)$").find(tok)
            if (m != null) repeat(m.groupValues[1].toInt()) { out += m.groupValues[2].toDouble() } else tok.toDoubleOrNull()?.takeIf { it.isFinite() }?.let { out += it } }
        if (out.isEmpty()) repeat(max(0, n - 1)) { out += dflt }
        while (out.size < n - 1) out += out.last()
        return out.take(max(0, n - 1))
    }
    private fun at14(sp: List<Double>): List<Double> { val r = arrayListOf(-sp.sum() / 2); for (s in sp) r += r.last() + s; return r }

    /** Web gen14: false (v69 runs) when the column is not vertical, round or a bearing plate. */
    private fun bp1014(x: FamCtx): Boolean {
        val m = Joints.mf(x.a, x.profiles); if (abs(m.a.z) <= 0.8 || x.s("shape") == "round" || m.kind == "O" || x.t("bearing")) return false
        val low = if (m.c1.z <= m.c2.z) m.c1 else m.c2; val n = D3.Z; val xd = m.eh.add(n, -(m.eh dot n)).normalize(); val yd = n cross xd
        val o = low; val f = Joints.Frame3(o, xd, yd); val t = num14(x, "t", 20.0); val d = x.n("bolt").takeIf { it != 0.0 && !it.isNaN() } ?: 20.0
        val l: Double; val w: Double; val pts = ArrayList<DoubleArray>()
        if (num14(x, "bnx", 0.0) >= 1) { val nx = num14(x, "bnx", 2.0).toInt(); val ny = max(1, num14(x, "bny", 2.0).toInt())
            val xs = at14(list14(raw14(x, "bpx"), nx, 100.0)); val ys = at14(list14(raw14(x, "bpy"), ny, 100.0))
            for (xx in xs) for (yy in ys) pts += doubleArrayOf(xx, yy)
            l = max(xs.last() + num14(x, "bex", 50.0), m.h / 2 + 10); w = max(ys.last() + num14(x, "bey", 50.0), m.b / 2 + 10) }
        else { l = m.h / 2 + num14(x, "ext", 0.0); w = m.b / 2 + num14(x, "side", 0.0); val na = max(2, jsInt(x.n("anchors"))); val ax = m.h / 2 + num14(x, "ext", 0.0) * 0.55; val ay = max(m.b / 2 - 40, 50.0)
            if (na == 2) { pts += doubleArrayOf(0.0, -ay); pts += doubleArrayOf(0.0, ay) } else {
                for (sx in listOf(-1, 1)) for (sy in listOf(-1, 1)) pts += doubleArrayOf(sx * ax, sy * ay)
                if (na >= 6) { pts += doubleArrayOf(0.0, -w + 45); pts += doubleArrayOf(0.0, w - 45) }; if (na >= 8) { pts += doubleArrayOf(-ax, 0.0); pts += doubleArrayOf(ax, 0.0) } } }
        x.cut(x.aId, Joints.box3(o, xd, yd, -l * 4, l * 4, -w * 4, w * 4, -1000.0, t))
        val anch = num14(x, "anch", 300.0); val bl = pts.map { f.p(it[0], it[1], t + 1.2 * d) }; val bb = x.group(bl, D3(0.0, 0.0, -1.0), d, t + anch)
        x.plate("BASE PLATE", Joints.box3(o, xd, yd, -l, l, -w, w, 0.0, t), t, minus = bb.holes)
        val info = linkedMapOf<String, JsonElement>("pts" to JsonArray(bb.pts.map { jsArr(it.x, it.y, it.z) }), "ax" to jsArr(bb.ax.x, bb.ax.y, bb.ax.z),
            "d" to jsNum(d), "n" to jsNum(bl.size.toDouble()), "grade" to JsonPrimitive(x.s("grade")), "L" to jsNum(floor(anch + t + 2.6 * d + 0.5)))
        x.parts += ConnPart("ANCHOR BOLTS", bb.pieces, JsonObject(info), group = bb)
        val aw = x.n("a").takeIf { it != 0.0 && !it.isNaN() } ?: 6.0; x.weld("Column to base plate", aw, perim(x) * 1000)
        // web stiffeners: on the web line, out from each flange's outer face; the top outer corner chamfered wc1 x wc2
        val chair = x.s("s14") == "chair"; val ws = if (num14(x, "wsw", 0.0) > 0) num14(x, "wsw", 0.0) else l - m.h / 2
        val wt = num14(x, "wst", 10.0); val wh = num14(x, "wsh", 150.0); val ft = num14(x, "fst", 10.0); val len = if (chair) ws - ft else ws
        if (x.s("s14") != "tips" && len > 1 && wt > 0) for (sx in listOf(-1.0, 1.0)) { val fs = Joints.Frame3(f.p(sx * m.h / 2, 0.0, t), xd * sx, n)
            val c1 = min(num14(x, "wc1", 20.0), len / 2); val c2 = min(num14(x, "wc2", 20.0), wh / 2)
            x.plate("WEB STIFFENER", fs.poly(listOf(doubleArrayOf(0.0, 0.0), doubleArrayOf(len, 0.0), doubleArrayOf(len, wh - c2), doubleArrayOf(len - c1, wh), doubleArrayOf(0.0, wh)), -wt / 2, wt / 2), wt)
            x.weld("Web stiffener to column and plate", min(aw, floor(0.7 * wt * 10) / 10), 2 * (len + wh)) }
        // chair plates: parallel to the flanges, their outer face at the web stiffeners' end; both top corners chamfered
        if (chair && ft > 0) { val fb = if (num14(x, "fsb", 0.0) > 0) num14(x, "fsb", 0.0) else 2 * w; val fh = num14(x, "fsh", 150.0); val c = minOf(num14(x, "fsc", 25.0), fb / 4, fh / 2)
            for (sx in listOf(-1.0, 1.0)) { val fc = Joints.Frame3(f.p(sx * (m.h / 2 + ws - ft / 2), 0.0, t), yd, n)
                x.plate("CHAIR PLATE", fc.poly(listOf(doubleArrayOf(-fb / 2, 0.0), doubleArrayOf(fb / 2, 0.0), doubleArrayOf(fb / 2, fh - c), doubleArrayOf(fb / 2 - c, fh), doubleArrayOf(-fb / 2 + c, fh), doubleArrayOf(-fb / 2, fh - c)), -ft / 2, ft / 2), ft)
                x.weld("Chair plate to stiffener and plate", min(aw, floor(0.7 * ft * 10) / 10), 2 * (fb + fh)) } }
        // flange plates 4 pcs: at the flange tips, out from each flange's outer face to the plate end; the top outer corner chamfered
        // with the flange plates 4 pcs, the web plates close the H between the flange tips (parallel to the web; both top corners chamfered)
        if (x.s("s14") == "tips" && wt > 0) { val xl = m.h / 2 - m.tf; val c1 = min(num14(x, "wc1", 20.0), xl / 2); val c2 = min(num14(x, "wc2", 20.0), wh / 2)
            for (sy in listOf(-1.0, 1.0)) { val fw = Joints.Frame3(f.p(0.0, sy * (m.b / 2 - wt / 2), t), xd, n)
                x.plate("WEB STIFFENER", fw.poly(listOf(doubleArrayOf(-xl, 0.0), doubleArrayOf(xl, 0.0), doubleArrayOf(xl, wh - c2), doubleArrayOf(xl - c1, wh), doubleArrayOf(-xl + c1, wh), doubleArrayOf(-xl, wh - c2)), -wt / 2, wt / 2), wt)
                x.weld("Web plate to column and plate", min(aw, floor(0.7 * wt * 10) / 10), 2 * (2 * xl + wh)) } }
        if (x.s("s14") == "tips" && ft > 0) { val fh = num14(x, "fsh", 150.0); val fl = l - m.h / 2; val c = minOf(num14(x, "fsc", 25.0), fl / 2, fh / 2)
            if (fl > 1) for (sx in listOf(-1.0, 1.0)) for (sy in listOf(-1.0, 1.0)) { val ftf = Joints.Frame3(f.p(sx * m.h / 2, sy * (m.b / 2 - ft / 2), t), xd * sx, n)
                x.plate("FLANGE PLATE", ftf.poly(listOf(doubleArrayOf(0.0, 0.0), doubleArrayOf(fl, 0.0), doubleArrayOf(fl, fh - c), doubleArrayOf(fl - c, fh), doubleArrayOf(0.0, fh)), -ft / 2, ft / 2), ft)
                x.weld("Flange plate to column and plate", min(aw, floor(0.7 * ft * 10) / 10), 2 * (fl + fh)) } }
        return true
    }

    private fun anchors(x: FamCtx, b: BoltGroup, nb: Int) {
        val info = linkedMapOf<String, JsonElement>("pts" to JsonArray(b.pts.map { jsArr(it.x, it.y, it.z) }), "ax" to jsArr(b.ax.x, b.ax.y, b.ax.z),
            "d" to jsNum(x.n("bolt")), "n" to jsNum(nb.toDouble()), "grade" to JsonPrimitive(x.s("grade")), "L" to jsNum(floor(x.n("anch") + x.n("t") + 2.6 * x.n("bolt") + 0.5)))
        x.parts += ConnPart("ANCHOR BOLTS", b.pieces, JsonObject(info), group = b)
    }
    /** `M.p.P || 1.5` (paint surface m²/m of the column profile). */
    private fun perim(x: FamCtx, aa: JsonObject = x.a): Double = x.profiles.lookup((aa["prof"] as? JsonPrimitive)?.contentOrNull ?: "")?.P?.takeIf { it != 0.0 && !it.isNaN() } ?: 1.5
    /** v54ring: a washer (cylinder ro, length L, along +Z) with its bore (ri) still to subtract. */
    private fun ring(name: String, p: D3, ro: Double, ri: Double, len: Double): ConnPart {
        val ax = D3.Z; val outer: Mesh = stCyl(p, ax, ro, len, 16)
        return ConnPart(name, listOf(outer), prof = "PD40*10", minus = listOf(stCyl(p.add(ax, -1.0), ax, ri, len + 2, 12)))
    }
    /** JavaScript String(v) of a q number ('PL' + q.gt). */
    private fun jsStr(e: JsonElement?): String { val p = e as? JsonPrimitive ?: return "undefined"; return if (p.isString) p.content else JsNumber.format(com.solidsketchapp.steel.geom.StBuild.jsNum(p)) }
}
