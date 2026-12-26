# Asset Specifications

## Visual target

The game uses strict 2D isometric artwork. Create environments, characters, vehicles and objects as 2D assets designed for the same isometric projection. Do not introduce 3D models or a 3D asset pipeline. Art must support readable roads, buildings, property boundaries, shops, homes, vehicles, characters and environmental details.

## Two-state asset planning

Where possible, Normal Abraka and Zombie Abraka should use paired assets for the same geographical location. Maintain shared location/building IDs while allowing distinct art for functioning, abandoned, damaged or overgrown states. A paired asset must align to the same footprint and map coordinates.

## Technical rules

Approve final dimensions and naming before integrating production art. Use PNG or WebP where appropriate. Preserve transparency when needed. Register runtime assets in `manifest.json`. Record actual sheet dimensions, frame sizes, pivots and animation layouts; do not guess.

Artwork must be replaceable without rewriting gameplay mechanics. Placeholder geometry is acceptable during foundation work.


## Central asset registry and Sprite Studio

The authoritative visual asset registry is `data/assets/asset_registry.json`. Every reusable visual definition has a permanent `id` and an `entityType`. World instances reference definitions through `assetId`; changing a definition must not change the instance ID or its world position.

The in-game **SPRITES** tool edits the registry by category and stable asset selector. It supports:
- Sprite sheet path and preview URL.
- Frame width and height, row and column counts.
- Animation definitions (row, frame count and playback speed).
- Display scale, opacity, ground anchor, offsets and tint.
- Export to `abraka-assets.json` for developer review and integration.

Initial registered definitions include the player, civilian NPC, building and tree placeholders, three zombie archetypes, bronze/silver/gold coins and generic item pickups. Zombie gameplay definitions live in `data/zombies/zombies.json`; coin denominations live in `data/economy/coins.json`. Their `assetId` values must resolve to entries in the central registry.

IDs are identity, not filenames. Sprite paths and visual properties may be replaced while IDs remain unchanged. Never use a sprite filename as an entity's permanent identity. Missing artwork must fall back to the current placeholder renderer rather than breaking the world.


## Animation library

The canonical action vocabulary is data/animations/animation_library.json. Action IDs are permanent. Directional actions have eight facing variants: north, north-east, east, south-east, south, south-west, west and north-west. Each directional clip has a stable ID in the form clip_<action>_<direction>. Clip data is stored against the character asset, including row, starting frame, frame count, playback FPS and loop setting. The Sprite Studio edits individual action/direction clips and exports them with the registry.

The library covers locomotion, posture, interaction, social actions, combat, weapons, traps, crafting, gathering, forging, construction, survival, NPC routines, zombie actions, animals and vehicle interactions. Not every action is implemented as gameplay yet. The library defines the visual/action vocabulary so future mechanics can reference stable IDs.

## NPC editor

The NPC Adder places an automated character instance into the world. Each NPC has a unique instance ID, a reusable character assetId, a name, a behaviour preset, a world position and a capability profile. NPCs use the same animation library as the player. NPC instances are included in city JSON exports and restored with the editable world. Initial behaviour presets include wander, patrol, guard, follow player, merchant and civilian routine. Capability tags describe intended shared player/NPC action support; they do not claim that every associated gameplay mechanic is already implemented.

Each animation clip may override the character's default sprite sheet. This allows separate action sheets to be used while retaining the same entity and clip IDs.
