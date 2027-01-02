import { IsometricRenderer } from "./core/Renderer.js";
import { Camera } from "./core/Camera.js";
import { WorldScene } from "./scenes/WorldScene.js";
import { Movement } from "./movement/Movement.js";
import { AssetLoader } from "./core/AssetLoader.js";
import { inject } from "@vercel/analytics";

const root=document.querySelector("#game-root"),canvas=document.querySelector("#game-canvas"),ui=document.querySelector("#game-ui");
const renderer=new IsometricRenderer(canvas),camera=new Camera(),world=new WorldScene(),movement=new Movement(),assetLoader=new AssetLoader();
renderer.assetLoader=assetLoader;
movement.attach();

// Initialize Vercel Web Analytics
inject();

// A reviewed Map Interpreter export placed at this path replaces the temporary schematic.
// If no export exists yet, the current prototype remains available as a fallback.
fetch("./data/maps/world-map.json")
  .then(response=>{if(!response.ok)throw new Error("No imported map yet");return response.json();})
  .then(mapData=>{
    world.applyInterpretedMap(mapData);
    try{const saved=localStorage.getItem("abraka-life-city-v2");if(saved)world.restoreEditorState(JSON.parse(saved));}catch(e){console.warn(e);}
    camera.x=world.player.x;
    camera.y=world.player.y;
    syncRealityUI();
  })
  .catch(()=>{try{const saved=localStorage.getItem("abraka-life-city-v2");if(saved)world.restoreEditorState(JSON.parse(saved));}catch(e){console.warn(e);}camera.x=world.player.x;camera.y=world.player.y;syncRealityUI();});
ui.innerHTML=`<header class="topbar"><div class="brand"><span class="brand-mark">A</span><div><strong>ABRAKA LIFE</strong><small>DELTA STATE · NIGERIA</small></div></div><div class="top-actions"><button id="city-builder" class="utility-button">CITY BUILDER</button><button id="sprites-tool" class="utility-button">OBJECTS</button><button id="map-tool" class="utility-button">FLAT MAP BUILDER</button><button id="camera-follow" class="utility-button">FOLLOW: ON</button><button id="world-toggle" class="world-toggle">Enter Zombie Abraka</button><button id="zoom-out" aria-label="Zoom out">−</button><button id="zoom-in" aria-label="Zoom in">+</button></div></header><aside class="location-card"><span class="live-dot"></span><div><b id="zone-name">Abraka Town</b><small id="world-name">Normal Abraka</small></div></aside><div class="map-stamp">ABRAKA<br><span>ISOMETRIC WORLD</span></div><div class="controls-hint">WASD / ARROWS MOVE · DRAG MAP TO PAN · CLICK A BUILDING TO INSPECT</div><div class="joystick" id="joystick"><div class="stick" id="stick"></div></div><div class="world-key"><i></i> Unbuilt grassland</div><aside class="city-builder-panel" id="city-builder-panel" hidden><div class="builder-head"><b>CITY BUILDER</b><button id="builder-close">×</button></div><p class="builder-help">Choose SELECT EXPANSION AREA, then drag across the map from an existing edge to the new area. The highlighted rectangle previews the added land. Other tools work by clicking the map.</p><section class="building-catalog" id="building-catalog" hidden><div class="catalog-head"><div><b>BUILDING CATALOGUE</b><small>CHOOSE A FOOTPRINT AND HEIGHT</small></div><button type="button" id="building-catalog-close" aria-label="Close building catalogue">×</button></div><p>Ground footprint controls land occupied. Height controls the visible structure.</p><div class="catalog-grid"><button type="button" class="building-option" data-building-size="2" data-building-height="34" data-building-category="residential" data-building-style="small" data-building-label="Residential 2×2 · Small" data-building-asset="residential_2x2_small"><strong>2×2 · Small house</strong><small>RESIDENTIAL · SMALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="2" data-building-height="54" data-building-category="residential" data-building-style="medium" data-building-label="Residential 2×2 · Medium" data-building-asset="residential_2x2_medium"><strong>2×2 · Medium house</strong><small>RESIDENTIAL · MEDIUM HEIGHT</small></button><button type="button" class="building-option" data-building-size="2" data-building-height="78" data-building-category="residential" data-building-style="tall" data-building-label="Residential 2×2 · Tall" data-building-asset="residential_2x2_tall"><strong>2×2 · Tall house</strong><small>RESIDENTIAL · TALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="3" data-building-height="42" data-building-category="residential" data-building-style="small" data-building-label="Residential 3×3 · Small" data-building-asset="residential_3x3_small"><strong>3×3 · Small house</strong><small>RESIDENTIAL · SMALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="3" data-building-height="68" data-building-category="residential" data-building-style="medium" data-building-label="Residential 3×3 · Medium" data-building-asset="residential_3x3_medium"><strong>3×3 · Medium house</strong><small>RESIDENTIAL · MEDIUM HEIGHT</small></button><button type="button" class="building-option" data-building-size="3" data-building-height="100" data-building-category="residential" data-building-style="tall" data-building-label="Residential 3×3 · Tall" data-building-asset="residential_3x3_tall"><strong>3×3 · Tall building</strong><small>RESIDENTIAL · TALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="4" data-building-height="46" data-building-category="residential" data-building-style="small" data-building-label="Residential 4×4 · Bungalow" data-building-asset="residential_4x4_bungalow"><strong>4×4 · Bungalow</strong><small>RESIDENTIAL · SMALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="4" data-building-height="82" data-building-category="residential" data-building-style="medium" data-building-label="Residential 4×4 · Two Storey" data-building-asset="residential_4x4_two_storey"><strong>4×4 · Two-storey</strong><small>RESIDENTIAL · MEDIUM HEIGHT</small></button><button type="button" class="building-option" data-building-size="4" data-building-height="128" data-building-category="commercial" data-building-style="tall" data-building-label="Commercial 4×4 · High Rise" data-building-asset="commercial_4x4_highrise"><strong>4×4 · High-rise</strong><small>COMMERCIAL · TALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="6" data-building-height="70" data-building-category="residential" data-building-style="medium" data-building-label="Residential 6×6 · Large" data-building-asset="residential_6x6_large"><strong>6×6 · Large residence</strong><small>RESIDENTIAL · MEDIUM HEIGHT</small></button><button type="button" class="building-option" data-building-size="6" data-building-height="118" data-building-category="commercial" data-building-style="tall" data-building-label="Commercial 6×6 · Tall Block" data-building-asset="commercial_6x6_tall"><strong>6×6 · Commercial block</strong><small>COMMERCIAL · TALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="8" data-building-height="126" data-building-category="commercial" data-building-style="tall" data-building-label="Commercial 8×8 · Complex" data-building-asset="commercial_8x8_complex"><strong>8×8 · Commercial complex</strong><small>COMMERCIAL · TALL HEIGHT</small></button><button type="button" class="building-option" data-building-size="8" data-building-height="190" data-building-category="commercial" data-building-style="tower" data-building-label="Commercial 8×8 · Skyscraper" data-building-asset="commercial_8x8_skyscraper"><strong>8×8 · Skyscraper</strong><small>COMMERCIAL · TOWER HEIGHT</small></button></div></section><div class="builder-tools"><button data-tool="expand">＋ SELECT EXPANSION AREA</button><button data-tool="select">SELECT / INSPECT</button><button data-tool="eye">HIDE ONE BUILDING</button><button type="button" id="toggle-all-buildings">HIDE ALL BUILDINGS</button><button data-tool="delete-building">DELETE BUILDING</button><button data-tool="move-building">MOVE BUILDING</button><button type="button" id="install-buildings">＋ INSTALL BUILDINGS</button><button data-tool="road">ADD ROAD TILE</button><button data-tool="delete-road">DELETE ROAD</button><button data-tool="grass">ADD GRASS TILE</button><button data-tool="tree">ADD TREE</button><button data-tool="erase-nature">DELETE GRASS / TREE</button><button data-tool="water">ADD WATER TILE</button><button data-tool="delete-water">DELETE WATER</button></div><div class="builder-footer"><span id="builder-status">Tool: SELECT</span><button id="export-city">EXPORT CITY JSON</button></div></aside><aside class="building-inspector" id="building-inspector" hidden><div class="inspector-top"><b>BUILDING INSPECTOR</b><button id="close-inspector" aria-label="Close inspector">×</button></div><strong id="building-name">Building</strong><code id="building-id"></code><div class="inspector-meta" id="building-meta"></div><div class="art-dimensions" id="building-art-dimensions"></div><p>Artwork key: <code id="building-asset"></code></p><label class="building-art-key-field">ARTWORK KEY<input id="building-art-key" type="text" spellcheck="false" autocomplete="off" placeholder="e.g. abraka_bungalow_01"></label><button id="save-building-art-key">SAVE ARTWORK KEY</button><p class="inspector-note">This key links this placeholder house to its future artwork. Register the sprite sheet with the same asset ID.</p><button id="copy-building-id">COPY ID</button></aside><div class="building-move-controls" id="building-move-controls" hidden aria-label="Move selected building">
<div class="move-pad">
<button type="button" data-move-dir="nw" aria-label="Move up-left">↖</button><button type="button" data-move-dir="n" aria-label="Move up">↑</button><button type="button" data-move-dir="ne" aria-label="Move up-right">↗</button>
<button type="button" data-move-dir="w" aria-label="Move left">←</button><span class="move-pad-center">MOVE</span><button type="button" data-move-dir="e" aria-label="Move right">→</button>
<button type="button" data-move-dir="sw" aria-label="Move down-left">↙</button><button type="button" data-move-dir="s" aria-label="Move down">↓</button><button type="button" data-move-dir="se" aria-label="Move down-right">↘</button>
</div><small>ONE ISOMETRIC GRID STEP PER TAP</small></div><button type="button" class="building-move-confirm" id="building-move-confirm" aria-label="Plant building" title="Confirm building position" hidden>✓</button><aside class="sprites-panel object-manager" id="sprites-panel" hidden>
<div class="sprites-head"><div><b>OBJECTS</b><small>ADD GAME OBJECTS · ARTWORK CAN COME LATER</small></div><button id="sprites-close" aria-label="Close">×</button></div>
<p class="sprites-help">Create an object, give it a permanent ID, then place it in the world. Temporary visuals are generated automatically.</p>
<div class="object-add-row"><label>OBJECT TYPE<select id="object-type"><option value="npc">NPC</option><option value="zombie">Zombie</option><option value="coin">Coin</option><option value="vehicle">Vehicle</option><option value="obstacle">Obstacle</option><option value="tree">Tree</option><option value="weapon">Weapon</option><option value="food">Food</option><option value="item">Other item</option></select></label><button id="object-add">＋ ADD OBJECT</button></div>
<div class="object-list-head"><b>OBJECTS IN PROJECT</b><span id="object-count">0</span></div><label>SELECT OBJECT<select id="object-selector"></select></label>
<div class="object-details" id="object-details"><b id="object-name">No object selected</b><label>OBJECT ID<input id="object-id-edit" type="text" spellcheck="false" autocomplete="off"></label><code id="object-id">ID: —</code><span id="object-folder">ASSET FOLDER: —</span><button id="object-rename">SAVE ID</button></div>
<div class="object-actions"><button id="object-place">PLACE IN WORLD</button><button id="object-copy">COPY ID</button><button id="object-delete">DELETE</button></div>
<div class="object-export"><button id="object-export">EXPORT OBJECTS JSON</button></div>
<p id="sprite-status" class="sprite-status">Objects are saved in this browser and included in the city export.</p>
</aside>`;
const toggle=ui.querySelector("#world-toggle");
const syncRealityUI=()=>{toggle.textContent=world.reality==="normal"?"Enter Zombie Abraka":"Return to Normal Abraka";ui.querySelector("#world-name").textContent=world.reality==="normal"?"Normal Abraka":"Zombie Abraka";};
toggle.addEventListener("click",()=>{world.toggleReality();syncRealityUI();});
syncRealityUI();
ui.querySelector("#map-tool").addEventListener("click",()=>window.open("./tools/flat-map-builder.html","_blank","noopener"));
let manualCamera=false;
const builder=ui.querySelector("#city-builder-panel");
let activeTool="select",builderOpen=false,editorCursor={x:0,y:0};world.editorMode=false;world.editorCursor=editorCursor;
const saveWorld=()=>{try{localStorage.setItem("abraka-life-city-v2",JSON.stringify(world.exportEditorState()));}catch(e){console.warn(e);}};
try{const saved=localStorage.getItem("abraka-life-city-v2");if(saved)world.restoreEditorState(JSON.parse(saved));}catch(e){console.warn(e);}
const moveControls=ui.querySelector("#building-move-controls"),moveConfirm=ui.querySelector("#building-move-confirm");
const setTool=tool=>{activeTool=tool;world.buildingMovePreview=null;if(tool!=="move-building"){world.movingBuildingId=null;moveControls.hidden=true;moveConfirm.hidden=true;}builder.querySelectorAll("[data-tool]").forEach(b=>b.classList.toggle("active",b.dataset.tool===tool));ui.querySelector("#builder-status").textContent="Tool: "+tool.toUpperCase().replaceAll("-"," ");};
ui.querySelector("#city-builder").addEventListener("click",()=>{builderOpen=!builderOpen;builder.hidden=!builderOpen;world.editorMode=builderOpen;if(builderOpen){spritesPanel.hidden=true;manualCamera=true;followButton.textContent="FOLLOW: OFF";setTool(activeTool);}});
ui.querySelector("#builder-close").addEventListener("click",()=>{builderOpen=false;builder.hidden=true;world.editorMode=false;});
builder.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>setTool(b.dataset.tool)));
const buildingCatalog=ui.querySelector("#building-catalog");
let selectedBuildingSpec=null;
const installBuildingsButton=ui.querySelector("#install-buildings");
installBuildingsButton.addEventListener("click",()=>{buildingCatalog.hidden=!buildingCatalog.hidden;});
ui.querySelector("#building-catalog-close").addEventListener("click",()=>{buildingCatalog.hidden=true;});
buildingCatalog.querySelectorAll("[data-building-size]").forEach(option=>option.addEventListener("click",()=>{
 selectedBuildingSpec={size:Number(option.dataset.buildingSize),heightPx:Number(option.dataset.buildingHeight),category:option.dataset.buildingCategory,style:option.dataset.buildingStyle,label:option.dataset.buildingLabel,assetId:option.dataset.buildingAsset};
 buildingCatalog.hidden=true;setTool("install-building");
 ui.querySelector("#builder-status").textContent="Selected "+selectedBuildingSpec.label+". Click a clear grass area to place it.";
}));
const toggleAllBuildings=ui.querySelector("#toggle-all-buildings");
toggleAllBuildings.addEventListener("click",()=>{world.buildingsHidden=!world.buildingsHidden;toggleAllBuildings.textContent=world.buildingsHidden?"SHOW ALL BUILDINGS":"HIDE ALL BUILDINGS";ui.querySelector("#builder-status").textContent=world.buildingsHidden?"All buildings hidden. Individual building visibility settings are preserved.":"All buildings shown. Individually hidden buildings remain hidden.";});
ui.querySelector("#export-city").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(world.exportEditorState(),null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="abraka-city.json";a.click();URL.revokeObjectURL(a.href);});
function hitBuildingAtScreen(building,screenX,screenY){const p=renderer.screenToWorld(screenX,screenY,camera),left=building.x-(building.w||1)/2,right=building.x+(building.w||1)/2,top=building.y-(building.d||1)/2,bottom=building.y+(building.d||1)/2,inside=p.x>=left&&p.x<=right&&p.y>=top&&p.y<=bottom;if(building.visible===false)return inside;const anchor=renderer.worldToScreen(building.x,building.y,camera),height=building.h||28,dx=Math.abs(screenX-anchor.x),dy=screenY-anchor.y+height*.45;return inside||(dx<Math.max(28,(building.w||1)*renderer.tileW*.65)&&dy>-height*.75-18&&dy<height*.65+20);}
canvas.addEventListener("click",e=>{if(!builderOpen)return;const rect=canvas.getBoundingClientRect(),screenX=e.clientX-rect.left,screenY=e.clientY-rect.top,p=renderer.screenToWorld(screenX,screenY,camera),x=Math.max(0,Math.min(world.width-1,Math.round(p.x))),y=Math.max(0,Math.min(world.height-1,Math.round(p.y)));editorCursor.x=x;editorCursor.y=y;const b=world.buildings.filter(building=>hitBuildingAtScreen(building,screenX,screenY)).sort((a,b)=>{const p=renderer.worldToScreen(a.x,a.y,camera),q=renderer.worldToScreen(b.x,b.y,camera);return Math.hypot(screenX-p.x,screenY-p.y)-Math.hypot(screenX-q.x,screenY-q.y);})[0]||null;
if(activeTool==="expand"){ui.querySelector("#builder-status").textContent="Drag a rectangle from the existing land into the area you want to add.";return;}
else if(activeTool==="select"){if(b)inspectBuilding(b);else closeInspector();}
else if(activeTool==="eye"){if(b){b.visible=b.visible===false;world.selectedBuildingId=b.id;inspectBuilding(b);ui.querySelector("#builder-status").textContent=b.visible?"Building visible: "+b.id+".":"Building hidden. Its footprint selector remains visible: "+b.id+".";}}
else if(activeTool==="delete-building"){if(b){world.buildings=world.buildings.filter(v=>v!==b);closeInspector();}}
else if(activeTool==="move-building"){if(!world.movingBuildingId&&b){world.movingBuildingId=b.id;world.selectedBuildingId=b.id;world.buildingMovePreview={x:world.snapFootprintCenter(b.x,b.w||1,world.width),y:world.snapFootprintCenter(b.y,b.d||1,world.height),valid:world.canPlaceBuilding(world.snapFootprintCenter(b.x,b.w||1,world.width),world.snapFootprintCenter(b.y,b.d||1,world.height),b.w||1,b.d||1,b.id)};inspectBuilding(b);moveControls.hidden=false;moveConfirm.hidden=false;ui.querySelector("#builder-status").textContent="Use the eight directional arrows to move one snapped isometric grid step at a time. Click the check mark above the building to plant it.";}}
else if(activeTool==="install-building"&&selectedBuildingSpec){const building=world.addBuilding(x,y,selectedBuildingSpec.size,selectedBuildingSpec);if(building){inspectBuilding(building);ui.querySelector("#builder-status").textContent="Installed "+selectedBuildingSpec.label+".";selectedBuildingSpec=null;setTool("select");}else ui.querySelector("#builder-status").textContent="Cannot install here. The entire footprint must fit on clear grass without overlapping buildings or trees.";}
else if(["road","water","grass"].includes(activeTool)){world.tileOverrides.set(x+","+y,activeTool);}
else if(activeTool==="delete-road"||activeTool==="delete-water"){const k=activeTool==="delete-road"?"road":"water";if(world.tileAt(x,y)===k)world.tileOverrides.set(x+","+y,"grass");}
else if(activeTool==="tree"){const tree=world.addTree(x,y);if(!tree)ui.querySelector("#builder-status").textContent="Cannot place a tree on water, a building or another tree.";}
else if(activeTool==="erase-nature"){world.trees=world.trees.filter(t=>Math.hypot(t.x-x,t.y-y)>.8);if(world.tileAt(x,y)==="grass")world.tileOverrides.set(x+","+y,"dirt");}
saveWorld();});


/* Simple GDevelop-style object manager. Artwork is deliberately optional. */
const spritesPanel=ui.querySelector("#sprites-panel");
const defaultAssetRegistry={
  "schemaVersion": 1,
  "description": "Central registry for replaceable visual assets. Asset IDs are permanent references; sprite paths and visual settings may change without changing gameplay identity.",
  "assets": [
    {
      "id": "player_default",
      "name": "Player",
      "category": "characters",
      "entityType": "player",
      "spriteSheet": "",
      "frameWidth": 64,
      "frameHeight": 64,
      "columns": 4,
      "rows": 4,
      "animations": {
        "anim_idle": {
          "directions": {
            "north": {
              "id": "clip_idle_north",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_idle_north_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_idle_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_idle_south_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_idle_south",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_idle_south_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_idle_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_idle_north_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_walk": {
          "directions": {
            "north": {
              "id": "clip_walk_north",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_walk_north_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_walk_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_walk_south_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_walk_south",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_walk_south_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_walk_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_walk_north_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_run": {
          "directions": {
            "north": {
              "id": "clip_run_north",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_run_north_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_run_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_run_south_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_run_south",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_run_south_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_run_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_run_north_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        }
      },
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.9,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": "",
      "animationSetId": "animation_set_humanoid"
    },
    {
      "id": "npc_default",
      "name": "Civilian NPC",
      "category": "characters",
      "entityType": "npc",
      "spriteSheet": "",
      "frameWidth": 64,
      "frameHeight": 64,
      "columns": 4,
      "rows": 4,
      "animations": {
        "anim_idle": {
          "directions": {
            "north": {
              "id": "clip_idle_north",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_idle_north_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_idle_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_idle_south_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_idle_south",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_idle_south_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_idle_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_idle_north_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_walk": {
          "directions": {
            "north": {
              "id": "clip_walk_north",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_walk_north_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_walk_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_walk_south_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_walk_south",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_walk_south_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_walk_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_walk_north_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_run": {
          "directions": {
            "north": {
              "id": "clip_run_north",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_run_north_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_run_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_run_south_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_run_south",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_run_south_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_run_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_run_north_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        }
      },
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.9,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": "",
      "animationSetId": "animation_set_humanoid"
    },
    {
      "id": "zombie_walker",
      "name": "Zombie Walker",
      "category": "zombies",
      "entityType": "zombie",
      "spriteSheet": "",
      "frameWidth": 64,
      "frameHeight": 64,
      "columns": 4,
      "rows": 4,
      "animations": {
        "anim_idle": {
          "directions": {
            "north": {
              "id": "clip_zombie_idle_north",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_idle_north_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_idle_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_idle_south_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_idle_south",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_idle_south_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_idle_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_idle_north_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_walk": {
          "directions": {
            "north": {
              "id": "clip_zombie_shamble_north",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_shamble_north_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_shamble_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_shamble_south_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_shamble_south",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_shamble_south_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_shamble_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_shamble_north_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_run": {
          "directions": {
            "north": {
              "id": "clip_zombie_run_north",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_run_north_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_run_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_run_south_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_run_south",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_run_south_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_run_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_run_north_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        }
      },
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.9,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": "",
      "animationSetId": "animation_set_zombie"
    },
    {
      "id": "zombie_runner",
      "name": "Zombie Runner",
      "category": "zombies",
      "entityType": "zombie",
      "spriteSheet": "",
      "frameWidth": 64,
      "frameHeight": 64,
      "columns": 4,
      "rows": 4,
      "animations": {
        "anim_idle": {
          "directions": {
            "north": {
              "id": "clip_zombie_idle_north",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_idle_north_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_idle_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_idle_south_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_idle_south",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_idle_south_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_idle_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_idle_north_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_walk": {
          "directions": {
            "north": {
              "id": "clip_zombie_shamble_north",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_shamble_north_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_shamble_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_shamble_south_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_shamble_south",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_shamble_south_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_shamble_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_shamble_north_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_run": {
          "directions": {
            "north": {
              "id": "clip_zombie_run_north",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_run_north_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_run_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_run_south_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_run_south",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_run_south_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_run_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_run_north_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        }
      },
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.9,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": "",
      "animationSetId": "animation_set_zombie"
    },
    {
      "id": "zombie_brute",
      "name": "Zombie Brute",
      "category": "zombies",
      "entityType": "zombie",
      "spriteSheet": "",
      "frameWidth": 96,
      "frameHeight": 96,
      "columns": 4,
      "rows": 4,
      "animations": {
        "anim_idle": {
          "directions": {
            "north": {
              "id": "clip_zombie_idle_north",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_idle_north_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_idle_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_idle_south_east",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_idle_south",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_idle_south_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_idle_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_idle_north_west",
              "row": 0,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_walk": {
          "directions": {
            "north": {
              "id": "clip_zombie_shamble_north",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_shamble_north_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_shamble_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_shamble_south_east",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_shamble_south",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_shamble_south_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_shamble_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_shamble_north_west",
              "row": 1,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        },
        "anim_run": {
          "directions": {
            "north": {
              "id": "clip_zombie_run_north",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_east": {
              "id": "clip_zombie_run_north_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "east": {
              "id": "clip_zombie_run_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_east": {
              "id": "clip_zombie_run_south_east",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south": {
              "id": "clip_zombie_run_south",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "south_west": {
              "id": "clip_zombie_run_south_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "west": {
              "id": "clip_zombie_run_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            },
            "north_west": {
              "id": "clip_zombie_run_north_west",
              "row": 2,
              "startFrame": 0,
              "frames": 4,
              "fps": 8,
              "loop": true
            }
          }
        }
      },
      "scale": 1.35,
      "anchorX": 0.5,
      "anchorY": 0.92,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": "",
      "animationSetId": "animation_set_zombie"
    },
    {
      "id": "building_default",
      "name": "Building Placeholder",
      "category": "buildings",
      "entityType": "building",
      "spriteSheet": "",
      "frameWidth": 128,
      "frameHeight": 128,
      "columns": 1,
      "rows": 1,
      "animations": {},
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.95,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": ""
    },
    {
      "id": "tree_default",
      "name": "Tree Placeholder",
      "category": "environment",
      "entityType": "tree",
      "spriteSheet": "",
      "frameWidth": 96,
      "frameHeight": 128,
      "columns": 1,
      "rows": 1,
      "animations": {},
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 1,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": ""
    },
    {
      "id": "coin_bronze",
      "name": "Bronze Coin",
      "category": "coins",
      "entityType": "coin",
      "spriteSheet": "",
      "frameWidth": 32,
      "frameHeight": 32,
      "columns": 1,
      "rows": 1,
      "animations": {
        "idle": {
          "row": 0,
          "frames": 1,
          "fps": 1
        }
      },
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.5,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": ""
    },
    {
      "id": "coin_silver",
      "name": "Silver Coin",
      "category": "coins",
      "entityType": "coin",
      "spriteSheet": "",
      "frameWidth": 32,
      "frameHeight": 32,
      "columns": 1,
      "rows": 1,
      "animations": {
        "idle": {
          "row": 0,
          "frames": 1,
          "fps": 1
        }
      },
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.5,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": ""
    },
    {
      "id": "coin_gold",
      "name": "Gold Coin",
      "category": "coins",
      "entityType": "coin",
      "spriteSheet": "",
      "frameWidth": 32,
      "frameHeight": 32,
      "columns": 1,
      "rows": 1,
      "animations": {
        "idle": {
          "row": 0,
          "frames": 1,
          "fps": 1
        }
      },
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.5,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": ""
    },
    {
      "id": "item_pickup_default",
      "name": "Generic Item Pickup",
      "category": "items",
      "entityType": "item",
      "spriteSheet": "",
      "frameWidth": 48,
      "frameHeight": 48,
      "columns": 1,
      "rows": 1,
      "animations": {},
      "scale": 1,
      "anchorX": 0.5,
      "anchorY": 0.8,
      "offsetX": 0,
      "offsetY": 0,
      "opacity": 1,
      "tint": ""
    }
  ]
};
function migrateAssetRegistry(localRegistry,baseRegistry=defaultAssetRegistry){
 const merged=new Map((baseRegistry.assets||defaultAssetRegistry.assets).map(asset=>[asset.id,asset]));
 for(const localAsset of localRegistry.assets||[]){
  const base=merged.get(localAsset.id);
  if(!base){merged.set(localAsset.id,localAsset);continue;}
  const animations={...(base.animations||{})};
  for(const [legacyKey,legacyClip] of Object.entries(localAsset.animations||{})){
   const actionId=legacyKey.startsWith("anim_")?legacyKey:"anim_"+legacyKey;
   if(legacyClip?.directions){animations[actionId]={...(animations[actionId]||{}),...legacyClip};continue;}
   const directions={};
   for(const direction of ["north","north_east","east","south_east","south","south_west","west","north_west"]){
    directions[direction]={id:"clip_"+legacyKey+"_"+direction,row:legacyClip.row||0,startFrame:0,frames:legacyClip.frames||4,fps:legacyClip.fps||8,loop:true};
   }
   animations[actionId]={directions};
  }
  merged.set(localAsset.id,{...base,...localAsset,animations});
 }
 return {...defaultAssetRegistry,assets:[...merged.values()]};
}

let assetRegistry=defaultAssetRegistry;
try{const local=localStorage.getItem("abraka-life-asset-registry-v1");if(local){const parsed=JSON.parse(local);if(parsed.schemaVersion===1&&Array.isArray(parsed.assets))assetRegistry=migrateAssetRegistry(parsed);}}catch(e){console.warn(e);}
assetLoader.setRegistry(assetRegistry);
const objectType=ui.querySelector("#object-type"),objectSelector=ui.querySelector("#object-selector");
let selectedObjectId="",pendingObjectType="";
const objectKinds={npc:{label:"NPC",category:"characters",asset:"npc_default",folder:"assets/characters/npcs/"},zombie:{label:"Zombie",category:"zombies",asset:"zombie_walker",folder:"assets/characters/zombies/"},coin:{label:"Coin",category:"coins",asset:"coin_bronze",folder:"assets/coins/"},vehicle:{label:"Vehicle",category:"vehicles",asset:"vehicle_default",folder:"assets/environments/objects/vehicles/"},obstacle:{label:"Obstacle",category:"obstacles",asset:"obstacle_default",folder:"assets/environments/objects/decorations/"},tree:{label:"Tree",category:"environment",asset:"tree_default",folder:"assets/environments/vegetation/trees/"},weapon:{label:"Weapon",category:"items",asset:"weapon_default",folder:"assets/items/collectibles/"},food:{label:"Food",category:"items",asset:"food_default",folder:"assets/items/collectibles/"},building:{label:"Building",category:"buildings",asset:"building_default",folder:"assets/environments/buildings/exterior/"},item:{label:"Item",category:"items",asset:"item_pickup_default",folder:"assets/items/collectibles/"}};
function allProjectObjects(){return [world.player,...(world.npcs||[]),...(world.editorEntities||[]),...(world.trees||[])];}
ui.querySelector("#sprites-tool").addEventListener("click",()=>{
 const open=spritesPanel.hidden;
 spritesPanel.hidden=!open;
 if(open){builderOpen=false;builder.hidden=true;world.editorMode=false;manualCamera=true;followButton.textContent="FOLLOW: OFF";refreshObjectList(selectedObjectId);}
});
ui.querySelector("#sprites-close").addEventListener("click",()=>{spritesPanel.hidden=true;pendingObjectType="";});
objectSelector.addEventListener("change",()=>{selectedObjectId=objectSelector.value;pendingObjectType="";showSelectedObject();});
ui.querySelector("#object-rename").addEventListener("click",renameSelectedObject);
ui.querySelector("#object-add").addEventListener("click",()=>{
 const kind=objectType.value,meta=objectKinds[kind];if(!meta)return;
 let object;
 if(kind==="npc"){
  object=world.addNPC({name:"Resident",assetId:meta.asset,x:world.player.x+2,y:world.player.y+2,behavior:"wander"});
  object.type="npc";object.assetFolder=meta.folder+object.id+"/";
 }else if(kind==="tree"){
  let tx=world.player.x+2,ty=world.player.y+2;
  for(let attempt=0;attempt<80&&world.isBlocked(tx,ty);attempt++){tx+=1;if(attempt%8===7){tx=world.player.x+2;ty+=1;}}
  object=world.addTree(tx,ty);
  if(!object){ui.querySelector("#sprite-status").textContent="Could not find an empty tile for the tree.";return;}
  object.name="Tree";object.assetFolder=meta.folder+object.id+"/";
 }else{
  const sequence=(world.editorEntities||[]).filter(o=>o.entityType===kind).length+1;
  const id=kind+"_"+String(sequence).padStart(3,"0");
  let unique=id,n=sequence;while(allProjectObjects().some(o=>o.id===unique))unique=kind+"_"+String(++n).padStart(3,"0");
  object={id:unique,name:meta.label, type:"editor_entity",entityType:kind,assetId:meta.asset,assetFolder:meta.folder+unique+"/",x:world.player.x+2,y:world.player.y+2};
  world.editorEntities.push(object);
 }
 selectedObjectId=object.id;pendingObjectType=object.id;persistObjects();refreshObjectList(object.id);
 ui.querySelector("#sprite-status").textContent="Created "+object.id+". Click the map to place it.";
});
ui.querySelector("#object-place").addEventListener("click",()=>{
 const o=selectedObject();if(!o)return;
 pendingObjectType=o.id;ui.querySelector("#sprite-status").textContent="Click the map where "+o.id+" should be placed.";
});
ui.querySelector("#object-copy").addEventListener("click",()=>{
 const o=selectedObject();if(!o)return;
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(o.id).then(()=>ui.querySelector("#sprite-status").textContent="Copied "+o.id+".").catch(()=>{ui.querySelector("#sprite-status").textContent="Could not access clipboard. ID: "+o.id;});
 else ui.querySelector("#sprite-status").textContent="ID: "+o.id;
});
ui.querySelector("#object-delete").addEventListener("click",()=>{
 const o=selectedObject();if(!o)return;
 if(o===world.player){ui.querySelector("#sprite-status").textContent="The player cannot be deleted.";return;}
 world.npcs=world.npcs.filter(v=>v!==o);
 world.trees=world.trees.filter(v=>v!==o);
 world.editorEntities=world.editorEntities.filter(v=>v!==o);
 pendingObjectType="";persistObjects();refreshObjectList("");
 ui.querySelector("#sprite-status").textContent="Object deleted.";
});

function selectedObject(){return allProjectObjects().find(o=>o.id===selectedObjectId);}
function refreshObjectList(preferred){
 const all=allProjectObjects();objectSelector.innerHTML="";
 all.forEach(o=>{const option=document.createElement("option");option.value=o.id;option.textContent=(o.name||o.label||o.type)+" · "+o.id;objectSelector.append(option);});
 if(preferred&&all.some(o=>o.id===preferred))objectSelector.value=preferred;else if(all.length)objectSelector.value=all[0].id;
 selectedObjectId=objectSelector.value||"";showSelectedObject();
 ui.querySelector("#object-count").textContent=String(all.length);
}
function showSelectedObject(){
 const o=selectedObject();ui.querySelector("#object-name").textContent=o?(o.name||o.label||o.type):"No object selected";
 ui.querySelector("#object-id").textContent="ID: "+(o?.id||"—");
 ui.querySelector("#object-id-edit").value=o?.id||"";
 const folder=o?.assetFolder||(o===world.player?"assets/characters/"+o.id+"/":o?.type==="tree"?"assets/environment/trees/"+o.id+"/":"—");ui.querySelector("#object-folder").textContent="ASSET FOLDER: "+folder;
}
function persistObjects(){saveWorld();try{localStorage.setItem("abraka-life-asset-registry-v1",JSON.stringify(assetRegistry));}catch(e){}}
function renameSelectedObject(){
 const o=selectedObject(),next=ui.querySelector("#object-id-edit").value.trim();
 if(!o||!next){ui.querySelector("#sprite-status").textContent="Enter a valid ID.";return;}
 if(!/^[a-zA-Z0-9_-]+$/.test(next)){ui.querySelector("#sprite-status").textContent="Use letters, numbers, underscores or hyphens.";return;}
 if(allProjectObjects().some(v=>v!==o&&v.id===next)){ui.querySelector("#sprite-status").textContent="That ID is already in use.";return;}
 const old=o.id,oldFolder=o.assetFolder;o.id=next;
 if(oldFolder&&oldFolder.endsWith(old+"/"))o.assetFolder=oldFolder.slice(0,-(old.length+1))+next+"/";
 if(o.type==="player"||o===world.player){world.player.id=next;if(!oldFolder)o.assetFolder="assets/characters/"+next+"/";}
 if(world.selectedBuildingId===old)world.selectedBuildingId=next;
 selectedObjectId=next;persistObjects();refreshObjectList(next);
 ui.querySelector("#sprite-status").textContent="ID changed from "+old+" to "+next+".";
}
ui.querySelector("#object-export").addEventListener("click",()=>{const payload={schemaVersion:1,project:"abraka-life",assets:assetRegistry.assets.map(a=>({id:a.id,name:a.name,category:a.category,assetFolder:a.assetFolder||("assets/"+a.category+"/"+a.id+"/")})),objects:allProjectObjects().map(o=>({...o,target:undefined})),city:world.exportEditorState()};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="abraka-objects.json";a.click();URL.revokeObjectURL(a.href);ui.querySelector("#sprite-status").textContent="Object manifest exported.";});
canvas.addEventListener("click",e=>{if(!pendingObjectType)return;if(builderOpen)return;const rect=canvas.getBoundingClientRect(),p=renderer.screenToWorld(e.clientX-rect.left,e.clientY-rect.top,camera),o=allProjectObjects().find(v=>v.id===pendingObjectType);if(o){const x=Math.max(0,Math.min(world.width-1,Math.round(p.x))),y=Math.max(0,Math.min(world.height-1,Math.round(p.y))),solid=o===world.player||o.type==="npc"||o.type==="tree"||["obstacle","vehicle"].includes(o.entityType);if(solid&&world.isBlocked(x,y,.25,o.id)){ui.querySelector("#sprite-status").textContent="That position is blocked. Choose clear ground.";pendingObjectType="";return;}o.x=x;o.y=y;if(world.isBlocked(world.player.x,world.player.y)){const safe=world.findNearestWalkable(world.player.x,world.player.y);if(safe){world.player.x=safe.x;world.player.y=safe.y;}}persistObjects();refreshObjectList(o.id);ui.querySelector("#sprite-status").textContent="Placed "+o.id+" at "+o.x+", "+o.y+"."; }pendingObjectType="";});
Promise.all([fetch("./data/assets/asset_registry.json").then(r=>r.json()).catch(()=>null)]).then(([registry])=>{if(registry?.schemaVersion===1&&Array.isArray(registry.assets)){assetRegistry=registry;try{const local=localStorage.getItem("abraka-life-asset-registry-v1");if(local){const parsed=JSON.parse(local);if(parsed.schemaVersion===1&&Array.isArray(parsed.assets))assetRegistry=migrateAssetRegistry(parsed,registry);}}catch(e){}assetLoader.setRegistry(assetRegistry);}refreshObjectList(selectedObjectId);});
const followButton=ui.querySelector("#camera-follow");
followButton.addEventListener("click",()=>{manualCamera=!manualCamera;followButton.textContent=manualCamera?"FOLLOW: OFF":"FOLLOW: ON";if(!manualCamera){camera.x=world.player.x;camera.y=world.player.y;}});
const inspector=ui.querySelector("#building-inspector");
let selectedBuilding=null;
const closeInspector=()=>{selectedBuilding=null;world.selectedBuildingId=null;inspector.hidden=true;};
ui.querySelector("#close-inspector").addEventListener("click",closeInspector);
ui.querySelector("#copy-building-id").addEventListener("click",()=>{if(selectedBuilding)navigator.clipboard?.writeText(selectedBuilding.id);});
ui.querySelector("#save-building-art-key").addEventListener("click",()=>{if(!selectedBuilding)return;const field=ui.querySelector("#building-art-key"),key=field.value.trim().toLowerCase().replace(/[^a-z0-9_-]+/g,"_").replace(/^_+|_+$/g,"");if(!key){ui.querySelector("#builder-status").textContent="Enter a valid artwork key.";return;}selectedBuilding.assetId=key;selectedBuilding.assetFolder="assets/environments/buildings/exterior/"+key+"/";ui.querySelector("#building-asset").textContent=key;field.value=key;saveWorld();ui.querySelector("#builder-status").textContent="Artwork key saved: "+key+". Register future house artwork with this exact asset ID.";});
function inspectBuilding(building){
 selectedBuilding=building;world.selectedBuildingId=building.id;
 ui.querySelector("#building-name").textContent=building.label||building.zone?.replaceAll("_"," ")||"Building";
 ui.querySelector("#building-id").textContent=building.id;
 const w=building.w||1,d=building.d||1,h=building.h||28;
 const footprintWidth=Math.ceil((w+d)*renderer.tileW/2);
 const footprintDepth=Math.ceil((w+d)*renderer.tileH/2);
 const recommendedWidth=footprintWidth;
 const recommendedHeight=Math.ceil(footprintDepth+h);
 const asset=assetLoader.get(building.assetId||"building_default");
 const actualFrame=asset?Math.round(Number(asset.frameWidth)||0)+" × "+Math.round(Number(asset.frameHeight)||0)+" px":"Not registered yet";
 ui.querySelector("#building-meta").textContent="World position: "+building.x.toFixed(2)+", "+building.y.toFixed(2)+" · Ground footprint: "+w+" × "+d+" tiles · Placeholder height: "+h+" px · "+(building.visible===false?"Hidden":"Visible");
 ui.querySelector("#building-art-dimensions").innerHTML="<b>ARTWORK DIMENSIONS</b><span>Recommended canvas: "+recommendedWidth+" × "+recommendedHeight+" px</span><span>Projected ground footprint: "+footprintWidth+" × "+footprintDepth+" px</span><span>Registered sprite frame: "+actualFrame+"</span><small>Canvas size is a starting guide. Place the building's ground-contact point at the bottom-centre, around 90% of canvas height (the current renderer anchor).</small><span class='character-art-reference'>Player source frame: 64 × 64 px · recommended character canvas: 48 × 64 px</span>";
 ui.querySelector("#building-asset").textContent=building.assetId||building.id;
 ui.querySelector("#building-art-key").value=building.assetId||building.id;
 inspector.hidden=false;
}
const moveDirections={nw:[-1,0],n:[-1,-1],ne:[0,-1],e:[1,-1],se:[1,0],s:[1,1],sw:[0,1],w:[-1,1]};
moveControls.querySelectorAll("[data-move-dir]").forEach(button=>button.addEventListener("click",()=>{
 if(!world.movingBuildingId||!world.buildingMovePreview)return;
 const building=world.buildings.find(item=>item.id===world.movingBuildingId);if(!building)return;
 const [dx,dy]=moveDirections[button.dataset.moveDir];
 const x=world.snapFootprintCenter(world.buildingMovePreview.x+dx,building.w||1,world.width);
 const y=world.snapFootprintCenter(world.buildingMovePreview.y+dy,building.d||1,world.height);
 world.buildingMovePreview={x,y,valid:world.canPlaceBuilding(x,y,building.w||1,building.d||1,building.id)};
 ui.querySelector("#builder-status").textContent=world.buildingMovePreview.valid?"Position valid. Click the check mark above the building to plant it.":"Position blocked. Continue moving until the footprint turns green.";
}));
moveConfirm.addEventListener("click",()=>{
 const building=world.buildings.find(item=>item.id===world.movingBuildingId),target=world.buildingMovePreview;
 if(!building||!target)return;
 if(!world.canPlaceBuilding(target.x,target.y,building.w||1,building.d||1,building.id)){
  target.valid=false;ui.querySelector("#builder-status").textContent="Cannot plant here. The building footprint is blocked.";return;
 }
 building.x=target.x;building.y=target.y;
 if(world.isBlocked(world.player.x,world.player.y)){const safe=world.findNearestWalkable(world.player.x,world.player.y);if(safe){world.player.x=safe.x;world.player.y=safe.y;}}
 world.movingBuildingId=null;world.buildingMovePreview=null;moveControls.hidden=true;moveConfirm.hidden=true;
 inspectBuilding(building);saveWorld();
 ui.querySelector("#builder-status").textContent="Building planted at "+building.x+", "+building.y+".";
});

ui.querySelector("#zoom-in").addEventListener("click",()=>{camera.zoom=Math.min(1.5,camera.zoom+.1);renderer.tileW=56*camera.zoom;renderer.tileH=28*camera.zoom;});
ui.querySelector("#zoom-out").addEventListener("click",()=>{camera.zoom=Math.max(.65,camera.zoom-.1);renderer.tileW=56*camera.zoom;renderer.tileH=28*camera.zoom;});
const joy=ui.querySelector("#joystick"),stick=ui.querySelector("#stick");let pointer=null;
joy.addEventListener("pointerdown",e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);updateJoy(e);});
joy.addEventListener("pointermove",e=>{if(e.pointerId===pointer)updateJoy(e);});
const release=()=>{pointer=null;movement.setJoystick(0,0);stick.style.transform="translate(0,0)";};
joy.addEventListener("pointerup",release);joy.addEventListener("pointercancel",release);
function updateJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),m=Math.min(38,len),x=len?dx/len:0,y=len?dy/len:0;movement.setJoystick(x,y);stick.style.transform=`translate(${x*m}px,${y*m}px)`;}
let expansionDrag=null;
const expansionPoint=e=>{const rect=canvas.getBoundingClientRect(),p=renderer.screenToWorld(e.clientX-rect.left,e.clientY-rect.top,camera);return {x:Math.round(p.x),y:Math.round(p.y)};};
const finishExpansion=()=>{
 if(!expansionDrag)return;
 const a=expansionDrag.start,b=expansionDrag.current;
 const minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x),minY=Math.min(a.y,b.y),maxY=Math.max(a.y,b.y);
 world.expansionPreview=null;expansionDrag=null;
 if(minX>=0&&minY>=0&&maxX<world.width&&maxY<world.height){
  ui.querySelector("#builder-status").textContent="That selection is already inside the map. Drag beyond an outer edge to add land.";return;
 }
 const result=world.expandToInclude(minX,minY,maxX,maxY);
 editorCursor.x+=result.shiftX;editorCursor.y+=result.shiftY;camera.x+=result.shiftX;camera.y+=result.shiftY;
 saveWorld();
 ui.querySelector("#builder-status").textContent="Added "+(maxX-minX+1)+" × "+(maxY-minY+1)+" selected area. World: "+world.width+" × "+world.height+".";
};
let last=performance.now(),drag=null;
canvas.addEventListener("pointerdown",e=>{
 if(builderOpen&&activeTool==="move-building"&&e.button===0)return;
 if(builderOpen&&activeTool==="expand"&&e.button===0){
  const point=expansionPoint(e);expansionDrag={id:e.pointerId,start:point,current:point};world.expansionPreview={minX:point.x,maxX:point.x,minY:point.y,maxY:point.y};canvas.setPointerCapture(e.pointerId);e.preventDefault();return;
 }
 // Map panning is deliberately left-button only. Right-click belongs to the browser/context menu.
 if((e.pointerType==="mouse"||e.pointerType==="pen")&&e.button===0){
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,cx:camera.x,cy:camera.y,moved:false};
  canvas.setPointerCapture(e.pointerId);
 }
});
canvas.addEventListener("pointermove",e=>{
 if(expansionDrag&&e.pointerId===expansionDrag.id){
  expansionDrag.current=expansionPoint(e);const a=expansionDrag.start,b=expansionDrag.current;
  world.expansionPreview={minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minY:Math.min(a.y,b.y),maxY:Math.max(a.y,b.y)};return;
 }
 if(!drag||e.pointerId!==drag.id)return;
 // A missed pointerup must never leave the camera in a permanent drag state.
 if(e.pointerType==="mouse"&&e.buttons===0){endDrag(e);return;}
 const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
 if(Math.hypot(dx,dy)>4){drag.moved=true;manualCamera=true;followButton.textContent="FOLLOW: OFF";}
 if(drag.moved){
  camera.x=drag.cx-(dx/renderer.tileW+dy/renderer.tileH);
  camera.y=drag.cy-(-dx/renderer.tileW+dy/renderer.tileH);
  camera.x=Math.max(-4,Math.min(world.width+4,camera.x));
  camera.y=Math.max(-4,Math.min(world.height+4,camera.y));
 }
});
const endDrag=e=>{
 if(builderOpen&&activeTool==="move-building")return;
 if(!drag|| (e.pointerId!==undefined&&e.pointerId!==drag.id))return;
 if(!drag.moved){
  const rect=canvas.getBoundingClientRect(),sx=e.clientX-rect.left,sy=e.clientY-rect.top;
  if(!builderOpen&& !spritesPanel.hidden){const hitTest=(o,kind)=>{const q=renderer.worldToScreen(o.x,o.y,camera),dx=sx-q.x,dy=sy-q.y;return Math.hypot(dx,dy)<(kind==="tree"?28:kind==="player"?26:24);};const pool=allProjectObjects().filter(o=>o!==undefined).map(o=>({o,kind:o===world.player?"player":o.type==="npc"?"npc":o.type==="tree"?"tree":"entity"})).filter(v=>hitTest(v.o,v.kind)).sort((a,b)=>Math.hypot(sx-renderer.worldToScreen(a.o.x,a.o.y,camera).x,sy-renderer.worldToScreen(a.o.x,a.o.y,camera).y)-Math.hypot(sx-renderer.worldToScreen(b.o.x,b.o.y,camera).x,sy-renderer.worldToScreen(b.o.x,b.o.y,camera).y));if(pool.length){selectedObjectId=pool[0].o.id;refreshObjectList(selectedObjectId);ui.querySelector("#sprite-status").textContent="Selected "+selectedObjectId+"."; }return;}if(!builderOpen)return;const candidates=world.buildings.filter(b=>hitBuildingAtScreen(b,sx,sy)).sort((a,b)=>{const p=renderer.worldToScreen(a.x,a.y,camera),q=renderer.worldToScreen(b.x,b.y,camera);return Math.hypot(sx-p.x,sy-p.y)-Math.hypot(sx-q.x,sy-q.y);});
  if(builderOpen){if(candidates.length)inspectBuilding(candidates[0]);else closeInspector();}
 }
 drag=null;
};
window.addEventListener("pointerup",e=>{if(expansionDrag&&e.pointerId===expansionDrag.id){finishExpansion();return;}endDrag(e);});
window.addEventListener("pointercancel",e=>{if(expansionDrag&&e.pointerId===expansionDrag.id){expansionDrag=null;world.expansionPreview=null;return;}endDrag(e);});
window.addEventListener("blur",()=>{drag=null;expansionDrag=null;world.expansionPreview=null;});
canvas.addEventListener("lostpointercapture",()=>{drag=null;});
function frame(now){const dt=Math.min((now-last)/1000,.04);last=now;movement.update(world.player,dt,world);world.updateNPCs(dt);if(!manualCamera)camera.follow(world.player,world);const z=world.zones.find(v=>world.player.x>=v.x&&world.player.x<=v.x+v.w&&world.player.y>=v.y&&world.player.y<=v.y+v.h);ui.querySelector("#zone-name").textContent=z?z.name:"Abraka outskirts";if(world.movingBuildingId&&world.buildingMovePreview){const moving=world.buildings.find(v=>v.id===world.movingBuildingId);if(moving){const point=renderer.worldToScreen(world.buildingMovePreview.x,world.buildingMovePreview.y,camera);moveConfirm.style.left=point.x+"px";moveConfirm.style.top=(point.y-(moving.h||28)-30)+"px";}}renderer.render(world,world.player,camera);requestAnimationFrame(frame);}
camera.x=world.player.x;camera.y=world.player.y;requestAnimationFrame(frame);
