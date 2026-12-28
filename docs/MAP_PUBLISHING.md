# Publishing the Abraka Life world map

The World Map Workshop publishes its validated schema-v2 export to `data/maps/world-map.json`. The game already loads that file during startup, so the next production deployment uses the committed map instead of the temporary schematic.

## One-time Vercel setup

1. In GitHub, create a fine-grained personal access token for the `horiseytechnologies/abraka-life` repository only.
2. Grant **Contents: Read and write**. No other repository permissions are required.
3. In the Vercel project **abraka-life**, open Settings → Environment Variables.
4. Add `ABRAKA_GITHUB_TOKEN` with the token value. Enable it for Production (and Preview if you want map commits from preview deployments).
5. Redeploy the project so the serverless publishing function receives the new environment variable.

Do not put the token in the map builder, browser storage, source files, or a chat message. The token is read only by `api/maps/commit.js` on the server.

## Publishing

Open `/tools/flat-map-builder.html`, arrange the map, then click **COMMIT TO ABRAKA WORLD**. The endpoint validates the dimensions, tiles, object footprints and unique IDs, then commits the map to the repository's `main` branch at `data/maps/world-map.json`. The GitHub push triggers the connected Vercel production deployment.

The game reads the map at startup. Players already inside an older deployment will need to reload after the new deployment is READY.

## Notes

- **EXPORT JSON** remains available for a local backup and review.
- Publishing updates the map file only. It does not overwrite game code, asset files, or the asset catalogue.
- Keep a copy of important map exports before major revisions.
- If publishing returns a configuration error, check that `ABRAKA_GITHUB_TOKEN` is set for the deployment environment and redeploy.
