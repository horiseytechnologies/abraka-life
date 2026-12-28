# Abraka Life World Map Data Contract

## Purpose
The World Map Workshop is a flat, orthographic authoring tool. Its output is a development handoff for the shared Abraka geography. The final playable world remains 2D isometric.

## Coordinate model
- Grid origin is the upper-left tile.
- X increases to the right; Y increases downward.
- Current default dimensions: 88 × 72.
- Runtime tile dimensions: 64 × 32 isometric projection units.
- A placed object's x/y is its top-left grid coordinate. Its w/h is its footprint in grid tiles.

## Export file
The editor exports `abraka-world-map.json` with:
- `schemaVersion`: current export schema version.
- `project`, `mapName`, `coordinateSystem`.
- `dimensions`: width, height, tileWidth, tileHeight.
- `layers`: named layers and visibility/lock state.
- `cells`: non-grass terrain cells as x/y/kind/layer.
- `features`: placed objects with stable instance id, assetId, kind, category, x/y/w/h, layer and notes.
- `customAssets`: editor-defined asset references.
- `source`: editor identity, generation timestamp and review flag.

Grass is the implicit base terrain. Missing cell entries mean grass.

## Identity rules
- `id` on a feature is a unique map-instance ID.
- `assetId` points to a reusable definition in `data/assets/flat_asset_catalog.json` or the runtime asset registry.
- Do not use display names as IDs.
- IDs must remain stable when artwork is replaced.
- The same geographic instance can have Normal Abraka and Zombie Abraka visual variants.

## Asset production
Flat authoring art and final game art are separate deliverables:
1. Generate flat overhead assets for map placement.
2. Review and separate atlas cells into individual files.
3. Give each file a stable asset ID and documented dimensions.
4. Generate the corresponding 2D isometric runtime artwork.
5. Register runtime artwork in the existing asset registry and manifest.
6. Test anchors, footprints, occlusion and both world states in-game.

Generated atlases in the asset catalogue are references only until their cells are individually reviewed and integrated.

## Integration gate
Before importing a user-authored map into the live world:
- Validate dimensions, coordinates, unique IDs and footprints.
- Check overlaps and out-of-bounds objects.
- Resolve all asset IDs.
- Preserve the same geographic IDs across both realities.
- Preview the map in the isometric renderer.
- Never overwrite the user's latest map without a versioned backup.
