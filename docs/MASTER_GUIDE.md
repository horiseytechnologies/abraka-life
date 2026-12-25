# ABRAKA LIFE — MASTER DEVELOPMENT AND GAME DESIGN GUIDE

Version 1.2. This is the governing project document. It supersedes earlier repository notes that describe the game as top-down. The approved visual perspective is **2D isometric**.

## 1. Game identity

Abraka Life is a 2D isometric life simulation and zombie-survival game based on Abraka, Delta State, Nigeria.

**One town. Two realities. Two different ways of living.**

- **Normal Abraka:** a complete everyday-life simulation.
- **Zombie Abraka:** the same geographical town after a fictional zombie apocalypse.

Abraka Life is independent of iPlace. Never import iPlace locations, characters, stories, mechanics, product language or architecture. Do not invent locations, story events, missions or systems and present them as approved.

## 2. One geographical town, two realities

The two realities are not separate towns or unrelated maps. They are two states of the same Abraka.

A road, junction, building, property or landmark has one stable geographical identity and corresponding placement in both realities.

- Normal Abraka may contain functioning shops, occupied homes, active businesses, ordinary residents and maintained roads.
- Zombie Abraka may contain abandoned or damaged versions of those same places, debris, abandoned vehicles, overgrowth, zombies and survivors.

Use shared location identifiers and a shared geographical model. Keep reality-specific appearance, building condition, actors, population, interactions, sounds and rules in separate state layers. Switching realities changes the active world state, not the underlying town layout. Preserve the player's corresponding location during a switch.

## 3. Geographical foundation

Base the playable map on researched real Abraka geography. Research major roads, junctions, settlements, DELSU, residential areas, commercial areas, shops and recognisable landmarks using reliable maps and local references. Google Maps and a published map of Abraka are research references, not game assets or permission to reproduce proprietary material.

Do not guess street layouts or invent real landmarks. Maintain source notes for geographical decisions. The playable map is an interpreted game representation, not a claim of survey-grade accuracy. DELSU is important to the fictional outbreak premise. Do not add unapproved real-world locations.

## 4. Fictional outbreak premise

The current story concept places the outbreak origin at Delta State University. Students are working on agricultural improvement using artificial intelligence. A laboratory incident exposes people, mutations begin and infection spreads from the university into the surrounding town. Government forces eventually isolate Abraka through a lockdown.

The proposed dietary susceptibility element is fictional and not scientifically established. Treat it only as an unresolved story device, never as real biology or medical advice. Its mechanism and narrative treatment require later approval.

A short introductory cinematic is planned to establish the research, incident, mutations, spread and lockdown. Do not invent additional plot details.

## 5. Visual and technical foundation

The game is **strictly 2D isometric**. It is not a conventional top-down game and it is not a 3D game. Use an isometric view: the world is represented on a 2D plane with an angled, diamond-grid presentation that gives buildings, roads and objects visible sides and depth cues. Characters and environmental objects are rendered as 2D sprites.

Use lightweight HTML5, JavaScript ES modules, Canvas 2D and JSON. Keep the project static-web capable and local-first. Do not introduce a heavy game engine or unnecessary build step.

The renderer must support isometric world-to-screen and screen-to-world coordinate conversion, camera movement, depth sorting and collision/navigation data that is independent of the visual projection. Do not treat screen pixels as the authoritative world coordinates. The same underlying geographical arrangement must be represented consistently in both realities.

The art direction must support recognisable buildings, connected roads, characters, shops, homes, vehicles and environmental details. Placeholder geometry is acceptable during foundation work, provided final 2D isometric art can replace it without rewriting gameplay.

Register runtime assets centrally in `manifest.json`; animation metadata belongs in `animations.json`. Record actual sprite dimensions, anchor points, frame layouts and render origins rather than guessing.

## 6. Normal Abraka: everyday life

Normal Abraka is a complete playable experience, not a lobby or waiting room for Zombie Abraka.

Planned activities:
- Work and earn through jobs and economic activities, including taxi driving and commercial motorcycle operations.
- Buy goods, shop, acquire houses and own property.
- Meet other players, chat, share items, trade and play mini-games.
- Participate in ordinary town life and social activities.

The precise job catalogue, prices, progression and individual interactions remain to be designed. Do not invent them as settled requirements.

## 7. Zombie Abraka: survival

Zombie Abraka is the transformed state of the same town. Corresponding roads and buildings retain their geographical positions, while their condition and activity change.

Planned activities:
- Fight NPC-controlled zombies.
- Search buildings and collect valuable objects and supplies.
- Establish camps and fortresses.
- Occupy and clear buildings.
- Acquire empty land and construct bases.
- Protect survivors and develop defended settlements.
- Expand and defend territory.

Zombie population is replenished over time. Players cannot permanently eliminate every zombie from Abraka. Population rules, spawn logic and zombie behaviour require later design.

## 8. Reality switching and passport

Players can access Normal Abraka without a Zombie Abraka passport. Zombie Abraka requires a valid passport issued by the game producers. The current concept proposes paid monthly renewal.

Switching changes the active world state, environment, building condition, characters, NPCs, audio, interactions and available gameplay. It does not move the player to a different geographical town.

Passport rules, prices, renewal grace periods, refunds and edge cases must be specified before live implementation. No price is approved here. Do not activate live payments or grant access until backend persistence, provider accounts, product rules and explicit approval exist.

## 9. Property, ownership and fortresses

Property ownership is shared across both realities through one stable property/location identity. A house bought in Normal Abraka corresponds to the same building in Zombie Abraka.

Ownership does not guarantee security. An unattended property may become occupied by zombies. Returning owners may need to clear it before using it safely.

Fortresses can be created by converting existing properties or constructing on purchased empty land. The current construction concept uses readily available materials, initially including wood. Property size constrains the possible fortress footprint and capacity.

Fortresses may accommodate survivors. The proposed model has residents paying tributes for accommodation and protection; the owner shares tribute income with people assigned to defend the fortress. Rates, roles, permissions, payment rules and safeguards remain to be designed. Do not implement an assumed formula.

## 10. Economy

Normal Abraka is the primary earning environment. Zombie Abraka is a resource-recovery environment.

Intended loop:
1. Work and earn virtual money in Normal Abraka.
2. Use money for goods, equipment, property and eligible passport access.
3. Explore Zombie Abraka and recover valuable objects.
4. Return to Normal Abraka.
5. Sell recovered objects to NPC buyers or trade with other players.
6. Use the proceeds to support further play.

Coins are virtual currency, not real money. Keep wallet balance separate from transaction history and record every change in an auditable ledger. Do not invent exchange rates or assume every recovered object has a fixed sale value.

## 11. Multiplayer and NPCs

The online version is intended to support players seeing and interacting with one another. Current interaction categories are chat, item sharing, cooperation and alliances, mini-games, trading and tribute payments. Keep the first implementation focused and modular.

Zombies are NPCs, not player-controlled characters. Normal Abraka also contains NPCs. The concept calls for a stable baseline NPC population in Normal Abraka that can scale with player population. Exact scaling, server authority and population limits remain open decisions.

## 12. Progress and open-ended play

The game has no predetermined final ending. Potential Zombie Abraka progress indicators include zombies defeated, fortresses and camps established, survivors protected, territory controlled, resources recovered, tribute income and reputation. These are concepts, not implemented score rules.

## 13. Two product versions

Maintain two builds from one project:
- **Online version:** public multiplayer experience, deployed online with server-backed persistence and trusted services.
- **Private offline version:** local build for private development, experimentation and detailed testing without public hosting constraints.

Do not fork the game into unrelated codebases. Separate environment configuration and online-only services cleanly. Offline mode must not pretend to verify online payments or issue real paid entitlements.

## 14. Architecture and security

- Mobile virtual joystick is a first-class controller.
- Keyboard and optional gamepad feed the same normalized input contract.
- Controllers produce input state; movement interprets it.
- Touch UI input remains separate from directional movement.
- Movement and collision operate in world coordinates; isometric projection is a rendering concern.
- JSON under `data/` is static configuration, not authoritative live player balances, ownership, payments or passport entitlements.
- Persistent accounts, wallets, ledger entries, property ownership, payments, passports and access permissions belong in trusted persistent storage.
- Validate balance changes and ownership server-side.
- Verify webhook signatures and process payment events idempotently.
- Store secrets only in server environment variables.
- Never trust client callbacks or client-side checks to grant paid access.

## 15. Implementation phases

1. Foundation, documentation and validation.
2. Core 2D isometric renderer, coordinate transforms, camera, depth sorting, asset loading and scene lifecycle.
3. Player entity, animation contract, controllers, movement and collision.
4. Shared geographical map model and paired Normal/Zombie world-state layers.
5. Normal Abraka core life-simulation loop.
6. Zombie Abraka survival, NPC zombies and combat.
7. Shared property identity, inventory, scavenging and economy.
8. Passport, server persistence, payment verification and multiplayer services.
9. Audio, UI, cinematic and polish.
10. Expansion and private offline build.

Phases may be refined after review. Do not start speculative mechanics simply because folders exist.

## 16. Integrity

Every module must have one clear responsibility. Avoid duplicate managers and competing sources of truth. Update documentation, validation and tests when structure changes. This guide defines intended direction; it does not claim that an unimplemented system is functional.
