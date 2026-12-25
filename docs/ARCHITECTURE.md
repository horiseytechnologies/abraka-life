# Architecture

## Application flow

`index.html` loads `code/main.js`. Core owns lifecycle, timing, the 2D isometric renderer, camera, coordinate transforms, depth sorting, scene coordination and asset loading. Scenes compose shared map data, reality-specific world state, entities, gameplay systems and UI.

## Isometric presentation

The game is 2D isometric, not conventional top-down and not 3D. Store geography, movement, collision and navigation in world/map coordinates. Convert world coordinates to isometric screen coordinates only for rendering and input picking. Convert pointer positions back into world coordinates when selecting map objects.

Keep the projection mathematically consistent across roads, buildings, characters, collision shapes and interactive objects. Render order must account for depth so characters and objects appear in front of or behind one another correctly. Sprite anchor points and ground-contact points must be explicit metadata. Do not use the visual sprite rectangle as the only collision shape.

## Two realities, one geography

Model Abraka's geography once using stable location identifiers and spatial data. Normal Abraka and Zombie Abraka reference the same locations but supply separate state layers for building condition, actors, population, audio, interactions and environmental details. A reality switch changes the active state layer while preserving the corresponding map position.

Do not create two independently authored maps that can drift apart. Do not reduce switching to a palette or visual filter.

## Domains

- `core/`: runtime, lifecycle, renderer, projection, camera, depth sorting and loading.
- `world/`: shared geography, map data, navigation and active reality state.
- `entities/`: player, NPCs, zombies and other actors.
- `movement/`: world-space movement, collision and spatial calculations.
- `controllers/`: joystick, keyboard and optional gamepad input adapters.
- `systems/`: interactions and modular gameplay services.
- `economy/`: virtual currency, inventory value and transaction logic.
- `access/`: passports and world entitlements.
- `scenes/`: scene/state composition.
- `ui/`: presentation.
- `api/`: HTTP handlers.
- `server/`: trusted business rules and persistence integration.
- `data/`: static configuration, map metadata and registries.
- Asset directories: replaceable media.

## Shared and reality-specific data

Shared data includes geographical coordinates, roads, junctions, building footprints and stable property/location IDs. Reality-specific data includes appearance, building condition, active NPCs, zombies, environmental changes, sounds and available interactions. Property ownership is a shared persistent record, not two independent ownership records.

## Online and offline builds

Use one codebase with separate configuration/adapters. The online version uses multiplayer and trusted server persistence. The private offline version supports local experimentation and must not impersonate server-verified payment or paid access.

## Trusted services

Payment, wallet changes, passport validity, property ownership and paid access are server-authoritative. Client modules request actions and display results; they do not grant entitlements. Payment provider adapters remain inactive until approved and configured.
