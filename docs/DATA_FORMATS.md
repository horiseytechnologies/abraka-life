# Data Formats and Sources of Truth

Use valid JSON for static configuration. Document schemas and examples. Keep stable IDs across related data.

## Shared geography

Map data should define shared geographical entities such as roads, junctions, building footprints, landmarks and property/location IDs. Do not duplicate geography for each reality.

## Reality state

Normal Abraka and Zombie Abraka provide separate state records keyed to shared location IDs. State may describe building condition, appearance, active NPCs, zombies, environmental details, audio and available interactions.

## Persistent player data

Live player position, account identity, wallet balance, transaction ledger, item inventory, property ownership, passport status, payment records and access entitlements are persistent server-side data. Static JSON is not authoritative for these records.

## Economy

Coins are virtual currency. Every wallet mutation must be represented in a transaction ledger. Do not hard-code balances or trust a client-submitted balance.

## Payments and passports

Passport lifecycle and paid access must be verified by trusted server services. Verify provider webhooks and process events idempotently. Never store secrets in JSON or browser code.

## Geography research

Record the source and confidence for geographical decisions. Do not invent real Abraka roads, landmarks or settlement positions. Treat the map as a researched playable interpretation, not a survey-grade map.
