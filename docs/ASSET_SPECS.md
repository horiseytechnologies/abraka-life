# Asset Specifications

## Visual target

The game uses strict 2D top-down artwork. Do not create isometric or 3D environments. Art must support readable roads, buildings, property boundaries, shops, homes, vehicles, characters and environmental details.

## Two-state asset planning

Where possible, Normal Abraka and Zombie Abraka should use paired assets for the same geographical location. Maintain shared location/building IDs while allowing distinct art for functioning, abandoned, damaged or overgrown states. A paired asset must align to the same footprint and map coordinates.

## Technical rules

Approve final dimensions and naming before integrating production art. Use PNG or WebP where appropriate. Preserve transparency when needed. Register runtime assets in `manifest.json`. Record actual sheet dimensions, frame sizes, pivots and animation layouts; do not guess.

Artwork must be replaceable without rewriting gameplay mechanics. Placeholder geometry is acceptable during foundation work.
