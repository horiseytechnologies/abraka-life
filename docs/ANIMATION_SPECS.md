# Animation Specifications

This document defines how animated 2D artwork is authored, described, registered and played in Abraka Life.

Abraka Life uses a **2D isometric perspective**. It is not a top-down game and it is not 3D. All character and world animation assets must be designed to read correctly within the isometric world.

## 1. Core rules

- Animate 2D sprites and sprite sheets. Do not introduce 3D models or 3D animation pipelines.
- Character movement takes place in the shared world/map coordinate system. The renderer projects the character's world position into isometric screen space.
- Animation selection must follow the character's movement direction and action state in world space. Do not derive gameplay direction from screen-space movement alone.
- Sprite artwork must not move the character's authoritative world position. Movement, collision and navigation remain controlled by gameplay systems.
- Normal Abraka and Zombie Abraka may use different animation sets where their actors, conditions or actions differ. Both realities must remain visually consistent with the same isometric projection and shared geographical layout.
- Keep animation metadata separate from gameplay logic so artwork can be replaced without rewriting movement or combat systems.

## 2. Isometric orientation and directional animation

Directional animation must correspond to the isometric map axes and the directions supported by the movement system.

- Define each directional variant in relation to the map's isometric axes, not by assuming that screen-up, screen-down, left or right are the gameplay directions.
- The animation system must map a world-space movement vector to the closest available authored direction.
- The chosen sprite direction must visually agree with the character's travel direction on the isometric ground plane.
- The number and naming of directional views must be recorded from the approved character artwork and movement design. Do not assume a fixed four-direction or eight-direction sheet before those are supplied and approved.
- Idle animations should preserve the character's current facing direction unless an approved action or state changes it.

## 3. Animation states

The animation registry must be able to describe the states required by each character or actor. Potential states include:

- idle
- walk
- run
- attack
- hit or hurt
- death
- interaction-specific actions

These are animation categories, not a declaration that every actor must have every animation. Only register states that are supported by the approved character design and gameplay requirements.

Normal Abraka and Zombie Abraka may require different actor types and state sets. For example, ordinary residents, survivors and zombies should not be forced to share an identical animation catalogue.

## 4. Ground contact, alignment and depth

- Every character sprite must define a ground-contact anchor, normally positioned at the feet or the point where the character meets the ground.
- The renderer must position this anchor at the character's world location after isometric projection. Do not align characters by the centre of their image rectangle.
- The anchor must remain consistent across frames and directional variants so the character does not visibly jump, slide or wobble during animation.
- Sprite image bounds are not collision bounds. Collision footprints and interaction ranges are defined by gameplay data.
- Character depth sorting must use the projected ground position or an explicit renderer depth value, not the top or centre of the sprite image.
- Tall sprites may overlap buildings, props and other characters. Their visual height must not alter their ground position or depth-ordering rules.

## 5. Sprite sheet inspection and metadata

Register animation metadata in `animations.json`. Each animation entry should describe, where applicable:

- stable animation or asset key
- source asset path
- actor or character identifier
- animation state
- directional variant
- frame width and height
- frame count and frame order
- playback rate or frame duration
- looping behaviour
- ground-contact anchor
- sheet layout information when needed

Inspect the supplied artwork before recording dimensions, frame count, frame order or playback settings. Use the actual sprite sheet dimensions and frame positions. Never guess missing measurements or assume every sheet uses the same layout.

If a sheet contains multiple rows, columns, directions or states, document exactly how its frames are arranged. If the artwork does not make the order clear, flag it for clarification rather than inventing a sequence.

## 6. Playback behaviour

- Animation playback must be driven by the actor's current state and the animation metadata.
- Movement animations should respond to actual movement state. An actor that has stopped moving should not continue playing a walk or run cycle.
- Idle and action animations should respect their configured looping behaviour.
- One-shot actions, such as a specific attack or death sequence, must be able to finish or be interrupted according to the approved gameplay rules.
- Animation timing must not determine movement speed, collision, attack range or other authoritative gameplay values.
- Keep playback timing configurable in metadata. Do not impose a universal frame rate or frame count on artwork that has not yet been supplied.

## 7. Asset replacement and validation

- Keep source artwork in the repository's approved asset folders and register it through the central asset manifest and `animations.json`.
- Use stable asset keys so an improved sprite sheet can replace an earlier placeholder without changing gameplay references.
- When replacing artwork, verify frame dimensions, frame order, directional mapping, anchors and playback settings.
- Test animations while the character moves across the isometric map, changes direction, stops, interacts and overlaps other world objects.
- Check that feet remain grounded, direction reads correctly, animation loops are clean and depth sorting remains correct.
- Do not add placeholder animation assumptions to production metadata. Mark unavailable artwork or undecided specifications clearly until the required asset or decision exists.

## 8. Scope and authority

This document governs 2D isometric sprite animation. The master guide and approved game design remain authoritative for the game's identity, world and gameplay. This specification does not independently approve new characters, actions, locations or mechanics.
