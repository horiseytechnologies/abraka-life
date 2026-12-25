# Controls

The game is strict 2D top-down and must support mobile as a first-class platform.

- **Mobile:** virtual joystick for directional movement; separate touch controls for contextual actions and interface interaction.
- **Keyboard:** desktop directional and action input.
- **Gamepad:** optional adapter.

All directional controllers produce the same normalized input state. Controllers do not move entities directly. The movement system interprets input, applies movement rules and resolves collision. TouchInput handles taps and interface gestures separately.

The same controller contract should work in Normal Abraka and Zombie Abraka. Contextual action availability may differ by reality.
