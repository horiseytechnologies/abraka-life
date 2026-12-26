import test from "node:test";
import assert from "node:assert/strict";
import { IsometricRenderer } from "../code/core/Renderer.js";

test("isometric world-to-screen transform is reversible across camera positions", () => {
  globalThis.devicePixelRatio = 1;
  globalThis.addEventListener = () => {};
  const context = new Proxy({}, { get(target, key) { if (!(key in target)) target[key] = () => {}; return target[key]; }, set(target, key, value) { target[key] = value; return true; } });
  const canvas = { getContext: () => context, getBoundingClientRect: () => ({ width: 1280, height: 800 }) };
  const renderer = new IsometricRenderer(canvas);
  for (const camera of [{ x: 0, y: 0 }, { x: 43, y: 35 }, { x: 70, y: 18 }]) {
    for (const point of [{ x: 0, y: 0 }, { x: 12.5, y: 28.25 }, { x: 88, y: 72 }, { x: -4, y: 9 }]) {
      const screen = renderer.worldToScreen(point.x, point.y, camera);
      const world = renderer.screenToWorld(screen.x, screen.y, camera);
      assert.ok(Math.abs(world.x - point.x) < 1e-9);
      assert.ok(Math.abs(world.y - point.y) < 1e-9);
    }
  }
});
