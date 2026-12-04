package com.solidsketchapp.steel.comp

import com.solidsketchapp.core.api.BodyId
import com.solidsketchapp.core.api.DocumentApi
import com.solidsketchapp.core.api.Mesh
import com.solidsketchapp.core.api.UndoApi
import com.solidsketchapp.steel.conn.Joints
import com.solidsketchapp.steel.conn.MemberFrame
import com.solidsketchapp.steel.conn.StRegen
import com.solidsketchapp.steel.data.SteelData
import com.solidsketchapp.steel.geom.D3
import com.solidsketchapp.steel.model.StParts
import com.solidsketchapp.steel.model.jsArr
import com.solidsketchapp.steel.model.jsNum
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject

/**
 * The GEN components (applications that make parts from the picked parts): v69 `stGenRun` (v40 L15170). Kinds divide,
 * xbrace / rodcross / tube, roofbrace, purlins / bridging, truss make members (v69 `mem` = stRecord of ST_SETS.BRACING +
 * name / prof / p1 / p2) and add the standard components between them (T1w / T20 / T11 / Tpc: stConnAdd with stCQ, one
 * regen), all in one undo step labelled with the component's label. stairs / rail run the S10 applications (v69 stStairs /
 * stRailing: [com.solidsketchapp.steel.apps.StairsRailing]); portal opens the portal frame sheet ([s10]); any other kind
 * (Tof 'frame') only answers. [run] returns v69's toast text (null when v69 shows none).
 */
class GenRun(private val data: SteelData, private val doc: DocumentApi, private val undo: UndoApi?, private val parts: StParts,
             private val comps: Components, private val regen: StRegen?) {
    /** The kind that opens an S10 sheet in v69 (stPortalSheet): nothing to model here. */
    fun s10(k: String): Boolean = Js.str(comps.cq(k)["kind"]) == "portal"

    private fun stOf(id: BodyId): JsonObject? = doc.bodyJson(id)?.let { runCatching { Json.parseToJsonElement(it).jsonObject["st"] as? JsonObject }.getOrNull() }
    private fun bodyJson(name: String, st: JsonObject) = JsonObject(linkedMapOf("name" to JsonPrimitive(name), "color" to JsonPrimitive(parts.colorOf(st)),
        "hidden" to JsonPrimitive(false), "type" to JsonPrimitive(parts.typeOf(st)), "st" to st)).toString()
    /** v69 stRecord + `S.bodies.push`: the body "<st.name> <id>". */
    private fun addBody(st: JsonObject, mesh: Mesh): BodyId { val nm = Js.str(st["name"]).let { if (st["name"] == null) "undefined" else it }
        val id = doc.addBody(bodyJson(nm, st), mesh); doc.replaceBody(id, bodyJson("$nm ${id.value}", st), mesh); return id }
    private fun arr(p: D3) = jsArr(p.x, p.y, p.z)
    /** v70 (one cleat per joint, as in Tekla): rafter [raf] already has a cleat (Tpc / Tcl) for a purlin ending at [p] (web v70 taken70). */
    private fun taken(raf: String, p: D3): Boolean = comps.conns().any { c -> (c.type == "Tpc" || c.type == "Tcl") && c.parts.firstOrNull() == raf &&
        c.parts.drop(1).any { id -> stOf(BodyId(id))?.let { st -> listOfNotNull(st["p1"], st["p2"]).any { vec(it).distanceTo(p) < 2.0 } } == true } }

    /** v69 stGenRun(k, parts, pts). */
    fun run(k: String, picked: List<BodyId>, pts: List<DoubleArray> = emptyList()): String? {
        val cn = comps.ui.conn.getValue(k); val q = LinkedHashMap<String, JsonElement>(cn.def).apply { putAll(comps.cq(k)) }; val kind = Js.str(q["kind"])
        fun qn(key: String, d: Double) = if (Js.truthy(q[key])) Js.num(q[key]) else d
        fun qs(key: String, d: String) = if (Js.truthy(q[key])) Js.str(q[key]) else d
        val aSt = picked.getOrNull(0)?.let(::stOf); val bSt = picked.getOrNull(1)?.let(::stOf)
        if (kind == "portal") return null   // v69 stPortalSheet (S10)
        if (kind == "divide" && aSt != null && Js.str(aSt["kind"]) == "member") {
            val n = maxOf(2.0, qn("n", 2.0)).toInt(); val p1 = vec(aSt["p1"]); val p2 = vec(aSt["p2"])
            val sts = (0 until n).map { i -> JsonObject(LinkedHashMap(aSt).apply { put("p1", arr(p1.lerp(p2, i.toDouble() / n))); put("p2", arr(p1.lerp(p2, (i + 1).toDouble() / n)))
                put("dx1", jsNum(0.0)); put("dx2", jsNum(0.0)); remove("pos"); remove("amark") }) }
            val meshes = sts.map(parts::mesh)
            val run = { doc.removeBody(picked[0]); for (i in sts.indices) addBody(sts[i], meshes[i]); Unit }
            undo?.group("Divide into $n", run) ?: run()
            return "Divided into $n parts"
        }
        if (kind == "rail" && Js.str(q["tmode"]) == "tekla") {   // v70 C19 (web/v70/c19.js): Tekla's railing along the first part's top face, between the picked points
            if (aSt == null || Js.str(aSt["kind"]) != "member") return "Pick the part the railing stands on"
            val M = Joints.mf(aSt, data.profiles); val up = if (M.eh.z >= 0) M.eh else M.eh * -1.0
            fun top(p: D3): D3 { val v = p - M.c1; return M.c1.add(M.a, v dot M.a).add(up, M.h / 2) }
            val pa = top(pts.getOrNull(0)?.let { D3(it[0], it[1], it[2]) } ?: M.c1); val pb = top(pts.getOrNull(1)?.let { D3(it[0], it[1], it[2]) } ?: M.c2)
            val o = LinkedHashMap(q).apply { put("path", JsonArray(listOf(arr(pa), arr(pb)))) }
            return com.solidsketchapp.steel.apps.StairsRailing(data, doc, undo, parts, comps).railing(JsonObject(o), picked[0]).toast
        }
        if (aSt == null || bSt == null) return "Pick two parts"
        val A = picked[0].value; val B = picked[1].value
        val MA = Joints.mf(aSt, data.profiles); val MB = Joints.mf(bSt, data.profiles)
        if (kind == "stairs") {   // v69 L15186: stairs from the lower part to the higher one (picked points, else the parts' middles), on their tops
            val loA = MA.c1.z + MA.c2.z <= MB.c1.z + MB.c2.z
            val lo = if (loA) Triple(picked[0], MA, pts.getOrNull(0)) else Triple(picked[1], MB, pts.getOrNull(1))
            val hi = if (loA) Triple(picked[1], MB, pts.getOrNull(1)) else Triple(picked[0], MA, pts.getOrNull(0))
            fun end(e: Triple<BodyId, MemberFrame, DoubleArray?>): D3 { val p = e.third?.let { D3(it[0], it[1], it[2]) } ?: e.second.c1.lerp(e.second.c2, 0.5)
                return D3(p.x, p.y, maxOf(e.second.c1.z, e.second.c2.z) + e.second.h / 2) }
            return com.solidsketchapp.steel.apps.StairsRailing(data, doc, undo, parts, comps)
                .stairs(JsonObject(linkedMapOf("p0" to arr(end(lo)), "p1" to arr(end(hi)))), hi.first).toast
        }
        if (kind == "rail") {   // v69 L15187: a railing along the first part's top (picked points, else its ends), T13 to it
            val pa = pts.getOrNull(0)?.let { D3(it[0], it[1], it[2]) } ?: MA.c1; val pb = pts.getOrNull(1)?.let { D3(it[0], it[1], it[2]) } ?: MA.c2
            val zt = { m: MemberFrame -> maxOf(m.c1.z, m.c2.z) + m.h / 2 }
            return com.solidsketchapp.steel.apps.StairsRailing(data, doc, undo, parts, comps)
                .railing(JsonObject(linkedMapOf("path" to JsonArray(listOf(jsArr(pa.x, pa.y, zt(MA)), jsArr(pb.x, pb.y, zt(MB)))))), picked[0]).toast
        }
        fun lo(m: MemberFrame) = if (m.c1.z <= m.c2.z) m.c1 to m.c2 else m.c2 to m.c1
        val made = ArrayList<Pair<JsonObject, Mesh>>(); val conns = ArrayList<Pair<String, List<String>>>(); var err: String? = null
        val connQ = HashMap<Int, Map<String, JsonElement>>()   // extra q per entry of conns (v70 T13b: the bolts of each Tensioner (7))
        // v69 mem: Object.assign({kind:'member'}, ST_SETS.BRACING, {name, prof, p1, p2, depth:'Middle', rot:'Top'}, extra); the index in made, or null
        fun mem(name: String, prof: String, a: D3, b: D3, extra: Map<String, JsonElement> = emptyMap()): Int? {
            val m = LinkedHashMap<String, JsonElement>(); m["kind"] = JsonPrimitive("member"); m.putAll(data.propertySet("BRACING")!!.raw)
            m["name"] = JsonPrimitive(name); m["prof"] = JsonPrimitive(prof); m["p1"] = arr(a); m["p2"] = arr(b); m["depth"] = JsonPrimitive("Middle"); m["rot"] = JsonPrimitive("Top"); m.putAll(extra)
            val st = JsonObject(m)
            return runCatching { parts.mesh(st) }.fold({ made += st to it; made.size - 1 }, { err = it.message ?: it.toString(); null })
        }
        val ref = "#"   // conn parts: "#<i>" = the i-th made member (its body id is known once added)
        /** up, perpendicular to a member (null for a vertical one) */
        fun upOf(m: MemberFrame): D3? { val n = D3.Z.add(m.a, -(m.a dot D3.Z)); return if (n.length() < 1e-3) null else n.normalize() }
        /** v69 L15182 purlins / bridging (kept for bridging and for purlins between vertical members) */
        fun v69Purlins(br: Boolean) { val s = qn("s", 1500.0); val L = minOf(MA.c2.distanceTo(MA.c1), MB.c2.distanceTo(MB.c1))
            val extra: Map<String, JsonElement> = if (br) emptyMap() else LinkedHashMap(data.propertySet("PURLIN")!!.raw).apply { put("name", JsonPrimitive("PURLIN")) }
            var x = if (br) L / 2 else 150.0
            while (x <= L - 100.0) { val pa = MA.c1.add(MA.a, x); val pb = MB.c1.add(MB.a, x)
                val r = mem(if (br) "BRIDGING" else "PURLIN", qs("prof", if (br) "D16" else "IPE160"), pa.add(D3.Z, if (br) 0.0 else MA.h / 2), pb.add(D3.Z, if (br) 0.0 else MB.h / 2), extra)
                if (r != null && !br) { conns += "Tpc" to listOf(A, "$ref$r"); conns += "Tpc" to listOf(B, "$ref$r") }
                x += if (br) L else s } }
        if (k == "TS56" && kind == "xbrace" && Js.num(q["ts56"]) == 1.0) {
            // v70 TS56 (web/v70/ts56.js): Tekla's Vertical bracing (S56): X or one diagonal in the bay between the picked points, beside each other, joints at the ends
            val prof = qs("prof", "PL80*10"); val pp = data.profiles.lookup(prof) ?: return "Unknown profile $prof"
            fun proj(m: MemberFrame, x: D3): D3 { val t = (x - m.c1) dot m.a; return m.c1.add(m.a, t) }
            val LA = MA.c1.distanceTo(MA.c2); val ins = q["in56"].let { e -> if (e == null || e is kotlinx.serialization.json.JsonNull || (e is JsonPrimitive && e.isString && e.content == "") || Js.num(e).isNaN()) 300.0 else Js.num(e) }
            val p0 = pts.getOrNull(0); val p1 = pts.getOrNull(1)
            val P1: D3; val P1b: D3
            if (p0 != null && p1 != null) { P1 = proj(MA, D3(p0[0], p0[1], p0[2])); val P2t = proj(MB, D3(p1[0], p1[1], p1[2])); P1b = proj(MA, P2t) }
            else { P1 = MA.c1.add(MA.a, ins); P1b = MA.c1.add(MA.a, LA - ins) }
            val P2 = proj(MB, P1b); val P2b = proj(MB, P1)
            var n = MA.a cross (P2 - P1); if (n.length() < 1e-6) n = D3.Z cross (P2 - P1); n = n.normalize()
            val dR = listOf(pp.d, pp.b, pp.h).firstOrNull { it != null && it != 0.0 && !it.isNaN() } ?: 20.0
            val x = Js.str(q["ty56"]) != "single"; val dw = if (Js.truthy(q["dw56"])) Js.num(q["dw56"]) else 0.0; val off = if (x) (dR + dw) / 2 else 0.0
            val sg = if (Js.str(q["tr56"]) == "bf") -1.0 else 1.0; val o0 = if (Js.truthy(q["of56"])) Js.num(q["of56"]) else 0.0
            val sh = listOf(n * (o0 + sg * off), n * (o0 - sg * off))
            val gk = if (pp.kind == "O" || pp.kind == "R" || Regex("^(?:D|RD|ROD)\\s*\\d+(\\.\\d+)?$", RegexOption.IGNORE_CASE).matches(prof)) "T20" else "T11"
            val ds = mutableListOf(Triple(P1, P2, 0)); if (x) ds += Triple(P2b, P1b, 1)
            for ((a1, a2, i) in ds) { val r = mem("BRACING", prof, a1 + sh[i], a2 + sh[i])
                if (r != null && Js.num(q["jn56"]) == 1.0) { val ms = if (i == 0) listOf(A, B) else listOf(B, A); conns += gk to listOf(ms[0], "$ref$r"); conns += gk to listOf(ms[1], "$ref$r") } }
        } else         if (kind == "rodcross" && ((k == "T13b" && Js.num(q["t13b"]) == 1.0) || (k == "T13c" && Js.num(q["t13c"]) == 1.0))) {
            // v70 T13b (web/v70/t13b.js): Tekla's Tensioner brace (13): one or two crosses, the rods Forwards / Backwards of the plane, Tensioner (7) at the rod ends
            val (a0, a1) = lo(MA); val (b0, b1) = lo(MB); val La = a0.distanceTo(a1); val Lb = b0.distanceTo(b1)
            val prof = qs("prof", "L70*70*7"); val pp = data.profiles.lookup(prof) ?: return "Unknown profile $prof"
            val dR = listOf(pp.d, pp.b, pp.h).firstOrNull { it != null && it != 0.0 && !it.isNaN() } ?: 20.0
            fun num(key: String, d: Double): Double { val e = q[key] ?: return d; if (e is kotlinx.serialization.json.JsonNull) return d
                if (e is JsonPrimitive && e.isString && e.content == "") return d; val x = Js.num(e); return if (x.isNaN()) d else x }
            val s1 = num("l113b", 200.0); val s4 = num("l413b", 200.0); val two = Js.num(q["nc13b"]) == 2.0
            fun lv(L: Double): List<Pair<Double, Double>> { val e1 = s1; val e4 = L - s4; if (!two) return listOf(e1 to e4)
                val e2 = num("l213b", (e1 + e4) / 2); val e3 = num("l313b", e2); return listOf(e1 to e2, e3 to e4) }
            fun at(c0: D3, c1: D3, L: Double, s: Double) = c0.lerp(c1, s / L)
            val ax = (a1 - a0).normalize(); val uu = b0 - a0; var n = ax cross uu
            if (n.length() < 1e-6) n = D3.Z cross uu; n = n.normalize()
            val dw = if (Js.truthy(q["dw13b"])) Js.num(q["dw13b"]) else 0.0; val off = (dR + dw) / 2
            val sg = if (Js.str(q["tr13b"]) == "bf") -1.0 else 1.0; val o0 = if (Js.truthy(q["of13b"])) Js.num(q["of13b"]) else 0.0
            val sh = listOf(n * (o0 + sg * off), n * (o0 - sg * off))
            val LA = lv(La); val LB = lv(Lb); val split = qs("sp13b", "none")
            // Tensioner (7) on round bars, Bolted gusset (11) otherwise; nb13b = the bolts of each Tensioner (7)
            fun jk(pr: String) = if (Regex("^(?:D|RD|ROD)\\s*\\d+(\\.\\d+)?$", RegexOption.IGNORE_CASE).matches(pr)) "T7t" else "T11"
            fun jq(g: String): Map<String, JsonElement> = if (g == "T7t" && Js.num(q["nb13b"]) > 0) mapOf("nb7t" to jsNum(Js.num(q["nb13b"]))) else emptyMap()
            val gk = jk(prof); val cqx = jq(gk)
            for (i in LA.indices) {
                val pa = at(a0, a1, La, LA[i].first); val pb = at(b0, b1, Lb, LB[i].second); val qa = at(b0, b1, Lb, LB[i].first); val qb = at(a0, a1, La, LA[i].second)
                val u = pb - pa; val v = qb - qa; val w0 = pa - qa; val a = u dot u; val b = u dot v; val c = v dot v; val d = u dot w0; val e = v dot w0; val den = a * c - b * b
                val t = if (Math.abs(den) < 1e-9) 0.5 else (b * e - c * d) / den; val s = if (Math.abs(den) < 1e-9) 0.5 else (a * e - b * d) / den
                fun diag(p1: D3, p2: D3, f: Double, k2: Int, cut: Boolean): Pair<Int?, Int?> { val o = sh[k2]; val x1 = p1 + o; val x2 = p2 + o
                    if (!cut) { val r = mem("BRACING", prof, x1, x2); return r to r }
                    val xm = x1.lerp(x2, f); return mem("BRACING", prof, x1, xm) to mem("BRACING", prof, xm, x2) }
                val r1 = diag(pa, pb, t, 0, split == "first" || split == "both"); val r2 = diag(qa, qb, s, 1, split == "second" || split == "both")
                if (Js.num(q["jn13b"]) == 1.0) for ((lowM, r, highM) in listOf(Triple(A, r1, B), Triple(B, r2, A))) {
                    r.first?.let { conns += gk to listOf(lowM, "$ref$it"); connQ[conns.size - 1] = cqx }; r.second?.let { conns += gk to listOf(highM, "$ref$it"); connQ[conns.size - 1] = cqx } }
                if (k == "T13c") {   // v70 T13c: the compression bar at the top level of the cross (+ its rise), in the plane (+ the bracing offset)
                    val cz = num("cz13b", 0.0); val cp = qs("cp13b", prof); if (data.profiles.lookup(cp) == null) return "Unknown profile $cp"
                    val o = n * o0; val zs = mutableListOf(LA[i].second + cz to LB[i].second + cz)
                    if (i == 0 && qs("cb13c", "top") == "all") zs += (LA[0].first - cz) to (LB[0].first - cz)   // help page: up to three bars
                    for ((za, zb) in zs) { val bar = mem("BRACING", cp, at(a0, a1, La, za) + o, at(b0, b1, Lb, zb) + o)
                        if (bar != null && Js.num(q["jn13b"]) == 1.0) { val g = jk(cp); conns += g to listOf(A, "$ref$bar"); connQ[conns.size - 1] = jq(g); conns += g to listOf(B, "$ref$bar"); connQ[conns.size - 1] = jq(g) } }
                }
            }
        } else when (kind) {
            "xbrace", "rodcross", "tube" -> { val (a0, a1) = lo(MA); val (b0, b1) = lo(MB)
                val prof = qs("prof", if (kind == "rodcross") "D20" else if (kind == "tube") "CHS88.9x3.2" else "PL80*10"); val z0 = 300.0
                val p = listOf(a0.lerp(a1, z0 / a0.distanceTo(a1)), a1.lerp(a0, z0 / a0.distanceTo(a1)), b0.lerp(b1, z0 / b0.distanceTo(b1)), b1.lerp(b0, z0 / b0.distanceTo(b1)))
                val r1 = mem("BRACING", prof, p[0], p[3]); val r2 = if (kind == "tube") null else mem("BRACING", prof, p[2], p[1], mapOf("pOff" to jsNum(0.0)))
                val pk = data.profiles.lookup(prof)?.kind; val gk = if (kind == "rodcross") "T1w" else if (pk == "O" || pk == "R") "T20" else "T11"
                for (r in listOfNotNull(r1, r2)) { conns += gk to listOf(A, "$ref$r"); conns += gk to listOf(B, "$ref$r") } }
            "roofbrace" -> { val prof = qs("prof", "CHS88.9x3.2")
                val r1 = mem("ROOF BRACING", prof, MA.c1.lerp(MA.c2, 0.1), MB.c1.lerp(MB.c2, 0.5)); val r2 = mem("ROOF BRACING", prof, MB.c1.lerp(MB.c2, 0.1), MA.c1.lerp(MA.c2, 0.5))
                for (r in listOfNotNull(r1, r2)) { conns += "T20" to listOf(A, "$ref$r"); conns += "T20" to listOf(B, "$ref$r") } }
            "purlins" -> if (upOf(MA) != null && upOf(MB) != null) {
                // v70 · Tekla parity (web/v70_tekla_parity.js "Generation of purlins"): the profile from the dialog (the PURLIN set's when
                // blank); each purlin's section centre on the rafter top + h/2 perpendicular to the rafter, its web turned perpendicular to it
                val nA = upOf(MA)!!; val nB = upOf(MB)!!; val prof = qs("prof", Js.str(data.propertySet("PURLIN")!!.raw["prof"]))
                val pp = data.profiles.lookup(prof) ?: return "Unknown profile $prof"
                val hp = if (pp.kind == "O") (pp.d ?: 160.0) else (pp.h ?: 160.0); val s = qn("s", 1500.0); val L = minOf(MA.c2.distanceTo(MA.c1), MB.c2.distanceTo(MB.c1))
                var x = 150.0
                while (x <= L - 100.0) {
                    val pa = MA.c1.add(MA.a, x).add(nA, MA.h / 2 + hp / 2); val pb = MB.c1.add(MB.a, x).add(nB, MB.h / 2 + hp / 2)
                    val ap = (pb - pa).normalize(); val base = D3.Z.add(ap, -(ap dot D3.Z)).normalize(); val n = (nA + nB).normalize()
                    val th = Math.toDegrees(Math.atan2((base cross n) dot ap, base dot n))
                    val extra = LinkedHashMap(data.propertySet("PURLIN")!!.raw).apply { put("name", JsonPrimitive("PURLIN")); put("prof", JsonPrimitive(prof)); put("rot", JsonPrimitive("Top"))
                        put("rAng", jsNum(Math.floor(th * 1e4 + 0.5) / 1e4)); put("plane", JsonPrimitive("Middle")); put("depth", JsonPrimitive("Middle")); put("pOff", jsNum(0.0)); put("dOff", jsNum(0.0)) }
                    val r = mem("PURLIN", prof, pa, pb, extra)
                    if (r != null) { if (!taken(A, pa)) conns += "Tpc" to listOf(A, "$ref$r"); if (!taken(B, pb)) conns += "Tpc" to listOf(B, "$ref$r") }
                    x += s }
            } else v69Purlins(false)
            "bridging" -> v69Purlins(true)
            "truss" -> { val ta = if (MA.c1.z > MA.c2.z) MA.c1 else MA.c2; val tb = if (MB.c1.z > MB.c2.z) MB.c1 else MB.c2; val D = qn("depth", 1500.0)
                val n = maxOf(2.0, qn("n", Math.floor(ta.distanceTo(tb) / 2000.0 + 0.5))).toInt(); val down = D3(0.0, 0.0, -D)
                val top = (0..n).map { ta.lerp(tb, it.toDouble() / n) }; val bot = (0..n).map { ta.lerp(tb, it.toDouble() / n) + down }
                mem("TOP CHORD", qs("prof", "HEA160"), top[0], top[n], mapOf("rot" to JsonPrimitive("Top"), "depth" to JsonPrimitive("Behind")))
                mem("BOTTOM CHORD", "HEA140", bot[0], bot[n], mapOf("rot" to JsonPrimitive("Top"), "depth" to JsonPrimitive("Middle")))
                for (i in 0..n) mem("VERTICAL", "SHS80x5", top[i], bot[i])
                for (i in 0 until n) mem("DIAGONAL", "SHS80x5", if (i < n / 2.0) top[i] else top[i + 1], if (i < n / 2.0) bot[i + 1] else bot[i]) }
            else -> return "${cn.label}: pick the parts it works between"
        }
        if (made.isEmpty()) return err
        val run = {
            val ids = made.map { (st, m) -> addBody(st, m).value }
            parts.ensureFolder("stBrace")
            val touched = LinkedHashSet<String>()
            for ((ci, cp) in conns.withIndex()) { val (ck, ps0) = cp; if (comps.ui.conn[ck] == null) continue
                val ps = ps0.map { if (it.startsWith(ref)) ids[it.substring(1).toInt()] else it }; connAdd(ck, ps, JsonObject(LinkedHashMap(comps.cq(ck)).apply { connQ[ci]?.let { putAll(it) } })); touched += ps }
            if (touched.isNotEmpty()) regen?.regen(doc, touched.map(::BodyId)); Unit
        }
        undo?.group(cn.label, run) ?: run()
        return "${cn.label}: ${made.size} parts${if (conns.isNotEmpty()) " · ${conns.size} connections" else ""}"
    }

    /** v69 stConnAdd (L13987): `{id: S.stNextConn++, type, parts, q}` appended to S.stConns (no regen). */
    private fun connAdd(k: String, ps: List<String>, q: JsonObject) {
        val next = doc.field("stNextConn")?.toDoubleOrNull()?.toLong()?.takeIf { it > 0 } ?: 1L
        val c = JsonObject(linkedMapOf("id" to jsNum(next.toDouble()), "type" to JsonPrimitive(k), "parts" to JsonArray(ps.map { p -> p.toLongOrNull()?.let { jsNum(it.toDouble()) } ?: JsonPrimitive(p) }), "q" to JsonObject(LinkedHashMap(q))))
        doc.setField("stNextConn", (next + 1).toString())
        val all = doc.field("stConns")?.let { runCatching { Json.parseToJsonElement(it).jsonArray.toList() }.getOrNull() } ?: emptyList()
        doc.setField("stConns", JsonArray(all + c).toString())
    }

    private fun vec(e: JsonElement?): D3 = (e as JsonArray).let { D3(Js.num(it[0]), Js.num(it[1]), Js.num(it[2])) }
}
