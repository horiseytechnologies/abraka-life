import test from "node:test";
import assert from "node:assert/strict";
import { WorldScene } from "../code/scenes/WorldScene.js";

test("right and bottom expansion preserves existing coordinates", () => {
  const world = new WorldScene();
  const player = { x: world.player.x, y: world.player.y };
  const result = world.expandToInclude(0, 0, 96, 84);
  assert.deepEqual(result, { shiftX: 0, shiftY: 0 });
  assert.equal(world.width, 97);
  assert.equal(world.height, 85);
  assert.deepEqual({ x: world.player.x, y: world.player.y }, player);
});

test("left and top expansion shifts every world-space layer and map keys", () => {
  const world = new WorldScene();
  world.mapCells = new Map([["2,3", "road"]]);
  world.tileOverrides.set("4,5", "water");
  const npc = world.addNPC({ x: 12, y: 13 });
  const treePosition = world.findNearestWalkable(14, 15);
  const tree = world.addTree(treePosition.x, treePosition.y);
  const entity = { id: "coin_test", type: "editor_entity", x: 16, y: 17 };
  world.editorEntities.push(entity);
  const objects = [world.player, world.buildings[0], npc, tree, entity];
  const before = objects.map(o => [o.x, o.y]);
  const result = world.expandToInclude(-4, -2, 87, 71);
  assert.deepEqual(result, { shiftX: 4, shiftY: 2 });
  assert.equal(world.width, 92);
  assert.equal(world.height, 74);
  objects.forEach((o, i) => assert.deepEqual([o.x, o.y], [before[i][0] + 4, before[i][1] + 2]));
  assert.equal(world.mapCells.get("6,5"), "road");
  assert.equal(world.tileOverrides.get("8,7"), "water");
});

test("editor export and restore preserve player, imported map and reality", () => {
  const source = new WorldScene();
  source.player.x = 21; source.player.y = 19; source.player.id = "player_custom";
  source.mapCells = new Map([["1,2", "water"], ["3,4", "road"]]);
  source.zones = [{ name: "TEST ZONE", x: 2, y: 3, w: 4, h: 5 }];
  source.reality = "zombie";
  const npc = source.addNPC({ x: 8, y: 9 });
  source.editorEntities.push({ id: "coin_001", type: "editor_entity", entityType: "coin", x: 6, y: 7 });
  const restored = new WorldScene();
  const payload = JSON.parse(JSON.stringify(source.exportEditorState()));
  assert.equal(restored.restoreEditorState(payload), true);
  assert.equal(restored.player.id, "player_custom");
  assert.equal(restored.player.x, 21); assert.equal(restored.player.y, 19);
  assert.equal(restored.mapCells.get("1,2"), "water");
  assert.equal(restored.mapCells.get("3,4"), "road");
  assert.deepEqual(restored.zones, source.zones);
  assert.equal(restored.reality, "zombie");
  assert.equal(restored.npcs[0].id, npc.id);
  assert.equal(restored.editorEntities[0].id, "coin_001");
});

test("invalid editor state is rejected without damaging the current world", () => {
  const world = new WorldScene();
  const before = { width: world.width, height: world.height, buildings: world.buildings.length };
  assert.equal(world.restoreEditorState({ version: 3, width: -1, height: 0, buildings: [null], trees: [], tileOverrides: [] }), false);
  assert.equal(world.width, before.width); assert.equal(world.height, before.height);
  assert.equal(world.buildings.length, before.buildings);
});

test("new world objects point to stable artwork folders", () => {
  const world = new WorldScene();
  const npc = world.addNPC({ x: 12, y: 13 });
  const tree = world.addTree(14, 15);
  let spot = null;
  for (let y = 8; y < world.height && !spot; y++) for (let x = 8; x < world.width; x++) if (world.canPlaceBuilding(x, y, 4)) { spot = { x, y }; break; }
  assert.ok(spot);
  const building = world.addBuilding(spot.x, spot.y, 4);
  assert.equal(world.player.assetFolder, "assets/characters/player/");
  assert.equal(npc.assetFolder, `assets/characters/npcs/${npc.id}/`);
  assert.equal(tree.assetFolder, `assets/environments/vegetation/trees/${tree.id}/`);
  assert.equal(building.assetFolder, `assets/environments/buildings/exterior/${building.id}/`);
});
