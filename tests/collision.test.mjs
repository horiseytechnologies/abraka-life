import test from "node:test";
import assert from "node:assert/strict";
import { WorldScene } from "../code/scenes/WorldScene.js";

test("spawn is on walkable ground and world obstacles block movement", () => {
  const world = new WorldScene();
  assert.equal(world.isBlocked(world.player.x, world.player.y), false);
  const building = world.buildings.find(item => item.id === "building_landmark_delsu_main");
  assert.equal(world.isBlocked(building.x, building.y), true);
  const tree = world.trees[0];
  assert.equal(world.isBlocked(tree.x, tree.y), true);
  world.tileOverrides.set("5,5", "water");
  assert.equal(world.isBlocked(5, 5), true);
  world.tileOverrides.set("5,5", "grass");
  assert.equal(world.isBlocked(5, 5), false);
});

test("restoring an old save moves a player out of a blocked spawn", () => {
  const source = new WorldScene();
  const save = source.exportEditorState();
  save.player.x = 43;
  save.player.y = 35;
  const restored = new WorldScene();
  assert.equal(restored.restoreEditorState(save), true);
  assert.equal(restored.isBlocked(restored.player.x, restored.player.y), false);
});

test("placing a building or tree around the player relocates them to safe ground", () => {
  const world = new WorldScene();
  world.addBuilding(world.player.x, world.player.y, 2);
  assert.equal(world.isBlocked(world.player.x, world.player.y), false);
  const x = world.player.x, y = world.player.y;
  world.addTree(x, y);
  assert.equal(world.isBlocked(world.player.x, world.player.y), false);
});

test("collision checks can ignore the object currently being placed", () => {
  const world = new WorldScene();
  const tree = world.trees[0];
  assert.equal(world.isBlocked(tree.x, tree.y), true);
  assert.equal(world.isBlocked(tree.x, tree.y, 0.25, tree.id), false);
});

test("building placement checks can ignore the building being moved", () => {
  const world = new WorldScene();
  let spot = null;
  for (let y = 8; y < world.height && !spot; y++) for (let x = 8; x < world.width; x++) if (world.canPlaceBuilding(x, y, 2)) { spot = { x, y }; break; }
  const building = world.addBuilding(spot.x, spot.y, 2);
  assert.ok(building);
  assert.equal(world.canPlaceBuilding(building.x, building.y, building.w, building.d), false);
  assert.equal(world.canPlaceBuilding(building.x, building.y, building.w, building.d, building.id), true);
});
