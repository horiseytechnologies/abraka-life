# Abraka Life

Abraka Life is a standalone game project. Its governing architecture and constraints are documented in [docs/MASTER_GUIDE.md](docs/MASTER_GUIDE.md).

## Repository status

The repository now contains the approved foundation structure, technical documentation, registries, placeholder modules, asset directories, economy/passport boundaries and validation workflow. Gameplay systems are intentionally scaffolds and are not implemented yet.

## Technology foundation

- HTML5
- JavaScript ES modules
- Canvas 2D
- JSON configuration and asset registries
- Lightweight, static-web capable and local-first
- Vercel-compatible deployment

## Validate

Run `npm run validate` to check required foundation files and parse all JSON configuration files.

## Project boundaries

The Spirit World is the initial technical prototype specified by the project guide. That does not define the entire game's identity, story, opening sequence or future world structure. The worlds remain architecturally separate. Abraka Life is not iPlace.

## Economy and access

Coins are virtual currency. Passport purchases and paid world access require trusted server-side payment verification and persistent entitlements. Paystack and Stripe adapters are placeholders only; no live payment provider, pricing, database or secrets have been configured.
