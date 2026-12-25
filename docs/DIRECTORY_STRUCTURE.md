# Directory Structure

The repository tree is authoritative. Do not move or rename paths without updating imports, registries, documentation and validation.

## Concept-to-code mapping

- `code/world/`: shared Abraka geography, stable location IDs, roads, junctions, building footprints and map loading.
- Reality-state data: separate Normal Abraka and Zombie Abraka state layers that reference shared geography. Do not duplicate the underlying map.
- `code/entities/`: player, ordinary NPCs, zombies, survivors and other approved actors.
- `code/controllers/`: joystick, keyboard and optional gamepad input.
- `code/movement/`: movement, collision and spatial interpretation of controller input.
- `code/economy/`: virtual coins, inventory valuation, transaction history and rewards.
- `code/access/`: passport validation and Zombie Abraka entitlements.
- `server/` and `api/`: trusted persistence, wallet, property ownership, passport, payments and multiplayer service boundaries.
- `manifest.json`: central asset registry.
- `animations.json`: animation frame and playback metadata.
- `data/`: static configuration and authored world definitions, never authoritative live player balances, ownership or paid entitlements.
- `assets/`, `characters/`, `sound/`: replaceable media.

The current scaffold may not yet contain every future concept as a dedicated module. Add modules when implementation is approved; do not create duplicate sources of truth. Empty media folders use `.gitkeep` until assets are supplied.
