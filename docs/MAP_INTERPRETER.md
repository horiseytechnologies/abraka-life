# Abraka Life Map Interpreter

The browser-based authoring tool is available at `/tools/map-interpreter.html`.

## Purpose

The Map Interpreter converts a flat, colour-coded overhead map into a structured world-grid JSON file. The game then projects that world grid into its existing 2D isometric renderer. The source map is not itself an isometric image.

This first version is a deterministic colour interpreter. It does not use AI or claim to understand an ordinary satellite photograph. Prepare or annotate the flat map with the palette below before importing it.

## Colour key

Use solid, flat fills wherever possible:

| Feature | Colour | Hex |
|---|---|---|
| Walkable / open ground | Green | `#72b36b` |
| Roads | Grey | `#777777` |
| River / water | Blue | `#2789c7` |
| Buildings / houses | Brown | `#b87945` |
| Trees / vegetation | Dark green | `#24613b` |
| Important landmarks | Yellow | `#e5c84b` |
| Restricted / blocked | Red | `#b94a48` |

Keep separate buildings separated by at least one cell of another colour. Features touching edge-to-edge are interpreted as one connected feature. Use a consistent cell-size setting when you need IDs to remain stable.

## Workflow

1. Open `/tools/map-interpreter.html`.
2. Upload the flat, colour-coded map.
3. Choose the world cell size. Smaller values preserve more detail; larger values simplify the map.
4. Set colour tolerance if the source has compression or anti-aliased edges.
5. Select **Interpret map**.
6. Review the extracted grid and feature report. Correct the source map and repeat if roads, buildings or vegetation were grouped incorrectly.
7. Export `world-map.json`.
8. Put the reviewed file at `data/maps/world-map.json` in the repository and commit it. The game automatically loads this file on its next page load.
9. If no imported map exists, the current temporary schematic remains the fallback.

## Export structure

- `dimensions`: world-grid width and height.
- `cells`: classified world cells used for roads and water rendering.
- `features`: connected feature groups with stable IDs, bounding boxes and centre points.
- `source`: source image dimensions, cell size and tolerance.
- `reviewRequired`: remains true because human verification is required.

Building and landmark feature IDs are also their default asset IDs. The artwork replacement layer can use those IDs as filenames. The current prototype assigns stable IDs to its generated placeholder buildings and trees as well.

## Geography integrity

Do not treat the current procedural town as a verified map of Abraka. Research the real roads, river, settlements, DELSU and landmarks before colouring the map. Record sources and confidence for geographical decisions. This interpreter is a conversion tool, not a source of geographic truth.

## Current limitations

- The input must be a colour-coded flat map, not an unannotated satellite image.
- Connected regions are grouped by four-way adjacency.
- It creates grid footprints and bounding boxes, not detailed building outlines or road centre-lines.
- It does not yet provide an in-browser drawing editor or a human correction/dragging interface.
- Review the exported JSON before using it as the production map.
