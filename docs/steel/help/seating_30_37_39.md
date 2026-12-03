# Tekla help pages: Seating (30), Seating cap (37), Seating (39)

Paraphrased notes (2026-12-03) from help.trimble.com/doc/tekla-structures/2025/conn_30_help, conn_37_help, conn_39_help.
conn_60_help (Seat type 5) and conn_1068_help / detail_1068_help: 404 on the 2025 and 2024 paths.
The pages give the options and the rules, not numeric defaults for bolt counts / spacings / edges (those come from the videos and v69).

## Seating (30): beam on beam, crossing in parallel planes
- Picks: main beam, secondary beam (created on the second pick).
- Gap <= 50: one connection plate between the beams, its thickness = the gap. Gap > 50: a vertical plate with internal stiffeners (default 10) welded between the secondary lower flange and the connection plate.
- Parts: connection plate (t default 0.5 x bolt diameter, width along the main part; Square / Round / Beam profile), main part stiffeners, secondary part stiffeners (t default 0.5 x bolt, rounded up to a standard plate; width from the flange), internal stiffeners.
- Picture: secondary stiffener distance from the secondary beam edge; secondary end cut parallel to the main beam; stiffener tolerances to the flanges (0); secondary fitting Default / not fitted / fitted / Automatic.
- Parameters: chamfer type (default Line; None, Line, Convex, Concave) and size h / v for main and secondary stiffeners.
- Bolts: horizontal group (dimension + Left / Middle / Right), count, spacings; vertical group (dimension + Top / Middle / Below); size, standard, tolerance, thread in mat Yes, Site; slotted / oversized / no hole / tapped; rotate slots; bolt assembly boxes; length increase.

## Seating cap (37): beam on a column head
- Picks: column, beam (created on the second pick).
- End plate welded to the column head, bolted to the beam's lower flange; stiffeners to the beam web; optional rectangular washer plates.
- Parts: prim end plate (t default 0.5 x bolt diameter; width from the bolt edge distances; length from the edge distances to the column), sec stiffeners (t default 1.5 x beam web rounded up to 8, 10, 12, 16, 20, 25, 30, 35, 40, 45...; width from the flange; height = between the beam flanges), sec end plate (same t rule), washer plates (none when t blank), rounding of the plate size (5: 38 -> 40).
- Picture: end plate edge distances to the column flanges, from the beam flange (default -10, positive inward), plate-to-beam distance.
- Parameters: stiffener offsets from the beam web / main flange (default in the column flange planes), stiffener angle (parallel to the column flange, or square to the beam flange), gap limit for fitting the beam end, chamfer type (default Line) and size.
- Bolts: vertical group (Top / Middle / Below), edge distance, count, spacings, bolts to delete, horizontal group (Left / Middle / Right), staggering (default Not staggered, types 1-4), plus the common bolt options.
- Holes tab: 0 / 1 / 2 / 4 holes, positions and diameters.

## Seating (39): column head to one or two beams
- Picks: column, beam 1, beam 2, middle button.
- End plate welded to the column head, bolted to the beams' lower flanges; stiffeners (none unless a thickness is given); washer plates (only with a thickness).
- Picture: distance between the two beams; end plate to beams; end plate distance from the column edge (default 10, positive inward); stiffener-to-flange gap (default 0); stiffener position (default the column flange planes); beam end cut Square / Bevel.
- Parts: end plate t default 0.5 x bolt diameter; stiffener t 1.5 x beam web rounded up (series as 37), width from the flange, height between the flanges; rounding.
- Parameters: chamfer type and size (arc: horizontal = radius), stiffeners square / parallel to the beam flange, gap limit for fitting, end plate orientation.
- Bolts and Holes tabs: as 37.
