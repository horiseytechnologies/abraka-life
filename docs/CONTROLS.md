# Controls

Abraka Life uses a 2D isometric view and must support mobile as a first-class platform.

- **Mobile:** virtual joystick for directional movement; separate touch controls for contextual actions and interface interaction.
- **Keyboard:** desktop directional and action input.
- **Gamepad:** optional adapter.

All directional controllers produce the same normalized input state. Controllers do not move entities directly. The movement system interprets input in world/map coordinates, applies movement rules and resolves collision. The isometric renderer converts the resulting world position into screen position. Do not directly equate screen-up/screen-right with world north/east without applying the projection transform.

TouchInput handles taps and interface gestures separately. Screen taps on the map must be converted back into world coordinates for selection and interaction. The same controller contract works in Normal Abraka and Zombie Abraka; contextual action availability may differ by reality.
