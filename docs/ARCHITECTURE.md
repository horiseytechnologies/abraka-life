# Architecture

`index.html` loads `code/main.js`. Core owns lifecycle, timing, rendering, camera, scene coordination and asset loading. Scenes compose world data, entities, gameplay systems and UI. Controllers produce normalized input; movement and collision interpret it. Economy and access are separate domains. Trusted API/server services validate payments, wallet mutations and passport entitlements.

Boundaries: `core/` runtime; `world/` environment data; `entities/` actors; `movement/` spatial calculations; `controllers/` input adapters; `systems/` gameplay services; `economy/` virtual currency; `access/` passports and entitlements; `scenes/` state composition; `ui/` presentation; `api/` HTTP handlers; `server/` trusted business rules; `data/` static configuration; asset directories hold replaceable media.
