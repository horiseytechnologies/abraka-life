# Gameplay Systems: Approved Concept Boundaries

This document records intended systems. It does not mean they are implemented. Design each system only after its rules and dependencies are approved.

## Normal Abraka

A complete everyday-life simulation with planned systems for:
- Jobs and earning, including taxi driving and commercial motorcycle operations.
- Shopping, goods, property acquisition and ownership.
- Social encounters, chat, item sharing, trading, alliances and mini-games.
- NPC residents and ordinary town activity.

Exact job catalogues, prices, progression and interactions remain open.

## Zombie Abraka

A survival experience in the post-apocalypse state of the same geography:
- NPC zombie population and replenishment.
- Combat and survival.
- Building exploration and scavenging.
- Inventory and recovered objects.
- Camps, occupied buildings and fortresses.
- Construction on acquired empty land.
- Survivor protection, tribute arrangements and territory development.

Players cannot permanently eliminate all zombies. Exact AI, combat, spawn and balancing rules remain open.

## Shared systems

- One geographical map identity with paired Normal/Zombie state layers.
- Player location continuity when switching realities.
- Property ownership shared between realities.
- Inventory and item identities that support recovery in Zombie Abraka and sale/trade in Normal Abraka.
- Player identity and persistent progression.

## Economy loop

Normal Abraka is the primary earning environment. Zombie Abraka is a resource-recovery environment. Players can earn in Normal Abraka, prepare for a survival trip, recover valuable items in Zombie Abraka, then return to sell to NPC buyers or trade with players.

Coins are virtual currency. Keep a transaction ledger. Never treat client-side balances as authoritative.

## Passports and access

Normal Abraka is accessible without a passport. Zombie Abraka requires a valid producer-issued passport. The current proposal is paid monthly renewal. Price and final commercial rules are not set. Paid access requires server-side verification and persistent entitlements.

## Multiplayer and NPCs

The online game is multiplayer. Current interaction categories are chat, item sharing, cooperation/alliances, mini-games, trading and tribute payments. Zombies are NPCs. Normal Abraka has a stable baseline NPC population intended to scale with player numbers; exact scaling rules are not yet defined.

## Fortress economy

Fortresses may be made from existing properties or constructed on purchased empty land. Available land size constrains the fortress footprint. The current construction direction begins with accessible materials such as wood. Survivors may pay tribute for protection and accommodation, with the owner sharing tribute income with defenders. Do not invent rates, formulas or staffing mechanics before approval.

## Presentation-independent gameplay

Abraka Life uses a 2D isometric view. Gameplay must not depend on isometric screen pixels. Movement, collision, interaction distance, property boundaries and navigation use world/map coordinates. The renderer projects those coordinates into the isometric view. This keeps gameplay consistent when camera zoom, viewport size or rendering details change.

## Open-ended progression

Potential progress indicators include zombies defeated, camps and fortresses established, survivors protected, territory controlled, resources recovered, tribute income and reputation. No fixed ending is planned.
