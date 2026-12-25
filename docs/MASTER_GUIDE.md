# ABRAKA LIFE — MASTER DEVELOPMENT AND ARCHITECTURAL GUIDE

Version 1.0. This is the governing technical document for this repository.

## Identity and scope
Abraka Life is independent of iPlace. Never import iPlace locations, characters, stories, mechanics, product language or architecture. Do not invent locations, story events, opening sequences or missions. The Spirit World is the initial technical prototype specified by the project guide; it does not define the entire game's identity or future world structure. Keep each reality's content and rules separate.

## Foundation
Use lightweight HTML5, JavaScript ES modules, Canvas 2D and JSON. Keep the project static-web capable and local-first. Do not introduce a heavy game engine or unnecessary build step. The initial prototype is strictly 2D top-down, not isometric or 3D.

## Asset replacement
Register runtime assets centrally in `manifest.json`; animation metadata belongs in `animations.json`. Artwork must be replaceable without rewriting gameplay mechanics. Record actual sprite dimensions and frame layouts rather than guessing.

## Input
Mobile virtual joystick is a first-class controller. Keyboard and optional gamepad feed the same normalized input contract. Controllers produce input state; movement interprets it. Touch UI input remains separate from directional movement.

## Economy and paid access
Coins are virtual currency backed by a transaction ledger. Keep coins separate from real money. Passport ownership and world-access entitlements are persistent, server-authoritative records. Paid Zombie World access must be verified server-side before access is granted. Paystack and/or Stripe may sit behind a provider-neutral interface. Never put provider secrets in browser code, trust client payment callbacks, or grant paid access from client-side checks. Do not activate live payments or set prices until provider accounts, backend persistence, product rules and explicit approval exist.

## Data and security
JSON under `data/` is static configuration, not authoritative live player balances or entitlements. Persistent player accounts, wallet ledger, payment records, passports and access permissions belong in a database. Validate all balance changes server-side. Verify webhook signatures and process events idempotently. Store secrets only in server environment variables.

## Implementation phases
1. Foundation and validation.
2. Core engine.
3. Player, animation contract, controllers, movement and collision.
4. World and map systems.
5. Zombie and combat systems when requirements are defined.
6. Inventory and economy.
7. Audio and UI.
8. Expansion.
9. Future worlds, kept architecturally separate.

## Integrity
Every module must have one clear responsibility. Avoid duplicate managers and competing sources of truth. Do not implement speculative systems without approved requirements. Update documentation and validation when structure changes.
