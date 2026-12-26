import test from "node:test";
import assert from "node:assert/strict";
import { Movement } from "../code/movement/Movement.js";
import { Player } from "../code/entities/Player.js";

test("diagonal movement is normalized and selects the matching facing", () => {
  const player = new Player(50, 50);
  const movement = new Movement();
  movement.keys.add("d");
  movement.keys.add("w");
  movement.update(player, 1, { width: 100, height: 100 });
  assert.equal(player.direction, "north_east");
  assert.equal(player.animationState, "anim_walk");
  assert.ok(Math.abs(Math.hypot(player.x - 50, player.y - 50) - player.speed) < 1e-9);
});

test("movement remains inside world bounds", () => {
  const player = new Player(98.9, 1.1);
  const movement = new Movement();
  movement.keys.add("d");
  movement.keys.add("w");
  movement.update(player, 1, { width: 100, height: 100 });
  assert.equal(player.x, 99);
  assert.equal(player.y, 1);
});

test("idle input does not change player position", () => {
  const player = new Player(20, 30);
  const movement = new Movement();
  movement.update(player, 1, { width: 100, height: 100 });
  assert.equal(player.x, 20);
  assert.equal(player.y, 30);
  assert.equal(player.animationState, "anim_idle");
});

test("movement stops before a blocked building footprint", () => {
  const player = new Player(50, 50);
  const movement = new Movement();
  movement.keys.add("d");
  const bounds = { width: 100, height: 100, isBlocked: (x, y, radius) => { assert.equal(radius, undefined); return x >= 50.2 && x <= 51.2 && y >= 49 && y <= 51; } };
  movement.update(player, 0.1, bounds);
  assert.equal(player.x, 50);
});
