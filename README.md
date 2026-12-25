# Abraka Life

Abraka Life is a 2D isometric life simulation and zombie-survival game based on Abraka, Delta State, Nigeria.

## Core identity

**One town. Two realities. Two different ways of living.**

- **Normal Abraka:** an ongoing everyday-life simulation where players work, earn, buy, own property, socialise and participate in ordinary town activities.
- **Zombie Abraka:** the same geographical town after a fictional apocalypse, where players explore, fight NPC zombies, recover resources, establish camps and build defended fortresses.

These are not separate towns or unrelated maps. They are paired states of the same geographical environment. A location in Normal Abraka corresponds to that same location in Zombie Abraka, although its condition, population, available interactions and gameplay state may differ.

## World and story

The geographical foundation is real Abraka. Roads, junctions, settlements, Delta State University (DELSU), commercial areas, residential areas and recognisable landmarks are to be researched and translated into a playable 2D map. Do not invent real-world geography. The outbreak is fictional: the current concept places its origin in a DELSU agricultural-improvement research project involving AI, followed by a laboratory incident, mutation, spread and government lockdown. The biological explanation, including the proposed dietary susceptibility idea, remains fictional and unresolved until separately developed.

## Player experience

Normal Abraka is a complete experience in its own right, not a waiting room. Planned activities include employment, taxi and commercial motorcycle work, property ownership, shopping, social interaction, trading and mini-games.

Zombie Abraka is a survival experience. Planned activities include scavenging, combat against NPC zombies, collecting items, clearing and occupying buildings, establishing camps, constructing fortresses, protecting survivors and controlling territory. Zombie populations are replenished; players are not expected to permanently clear the entire world.

## Shared systems

Property ownership links corresponding locations across both realities. A house owned in Normal Abraka is the same property in Zombie Abraka, where it may be damaged, overrun or converted into a defended base. Ownership does not automatically guarantee safety.

Normal Abraka is the primary earning environment. Items recovered in Zombie Abraka can be brought back and sold to NPC buyers or traded with other players in Normal Abraka. Virtual coins are distinct from real money.

Zombie Abraka requires a valid producer-issued passport. The current concept proposes a paid monthly renewal. Prices, payment provider configuration and final access rules are not yet approved or live. Access must be verified by trusted server-side systems.

## Versions

- **Online version:** the public multiplayer experience, intended for web hosting and online persistence.
- **Private offline version:** a local development and experimentation build with room for more detailed private testing. It is part of the same project, not a separate game.

## Technology foundation

- HTML5, JavaScript ES modules and Canvas 2D.
- Strict 2D isometric presentation using 2D sprites and environments. No 3D world or 3D asset pipeline.
- Lightweight, static-web capable foundation.
- Replaceable art registered through `manifest.json`; animation metadata in `animations.json`.
- Mobile joystick, keyboard and optional gamepad feed a shared input contract.

## Current repository status

This repository contains the initial architecture, documentation, placeholders and validation workflow. The complete game systems described above are the approved concept direction, not a claim that those mechanics are already implemented. Build in deliberate phases and do not invent unapproved features or geography.

## Economy and security

Coins are virtual currency. Wallet balances, transaction records, passport status, payments and access entitlements require persistent server-authoritative storage. Paystack and Stripe adapters are architectural placeholders only. Never trust client payment callbacks or expose provider secrets in browser code.

## Validate

Run `npm run validate` to check required foundation files and parse JSON configuration.
