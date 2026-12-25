# Directory Structure

The repository tree is authoritative. Do not move or rename paths without updating imports, registries, documentation and validation.

## Concept-to-code mapping

- `code/core/`: runtime, Canvas 2D isometric renderer, camera, world/screen coordinate conversion, depth sorting and asset loading.
- `code/world/`: shared Abraka geography, stable location IDs, roads, junctions, building footprints, map loading and reality-state layers.
- `code/entities/`: player, ordinary NPCs, zombies, survivors and other approved actors.
- `code/controllers/`: joystick, keyboard and optional gamepad input.
- `code/movement/`: world-coordinate movement, collision and spatial interpretation of controller input.
- `code/economy/`: virtual coins, inventory valuation, transaction history and rewards.
- `code/access/`: passport validation and Zombie Abraka entitlements.
- `server/` and `api/`: trusted persistence, wallet, property ownership, passport, payments and multiplayer service boundaries.
- `manifest.json`: central asset registry, including sprite anchors and render metadata as those fields are defined.
- `animations.json`: animation frame and playback metadata.
- `data/`: static configuration and authored world definitions, never authoritative live player balances, ownership or paid entitlements.
- `assets/`, `characters/`, `sound/`: replaceable media.

## Isometric asset requirements

World geometry and gameplay positions must not be authored as arbitrary screen pixels. Use a documented world/map coordinate system and one projection implementation. Buildings, tiles and props need defined ground anchors or footprints. Character sprites need a ground-contact anchor so their feet align with the map. Depth sorting must use world position or an explicit depth value, not file order alone. Collision/navigation footprints are separate from decorative sprite artwork.

The current scaffold may not yet contain every future concept as a dedicated module. Add modules when implementation is approved; do not create duplicate sources of truth. Empty media folders use `.gitkeep` until assets are supplied.
