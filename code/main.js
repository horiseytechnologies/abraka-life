import { IsometricRenderer } from "./core/Renderer.js";
import { Camera } from "./core/Camera.js";
import { WorldScene } from "./scenes/WorldScene.js";
import { Movement } from "./movement/Movement.js";
import { AssetLoader } from "./core/AssetLoader.js";

const root=document.querySelector("#game-root"),canvas=document.querySelector("#game-canvas"),ui=document.querySelector("#game-ui");
const renderer=new IsometricRenderer(canvas),camera=new Camera(),world=new WorldScene(),movement=new Movement(),assetLoader=new AssetLoader();
renderer.assetLoader=assetLoader;
movement.attach();

// A reviewed Map Interpreter export placed at this path replaces the temporary schematic.
// If no export exists yet, the current prototype remains available as a fallback.
fetch("./data/maps/world-map.json")
  .then(response=>{if(!response.ok)throw new Error("No imported map yet");return response.json();})
  .then(mapData=>{
    world.applyInterpretedMap(mapData);
    try{const saved=localStorage.getItem("abraka-life-city-v1");if(saved)world.restoreEditorState(JSON.parse(saved));}catch(e){console.warn(e);}
    camera.x=world.player.x;
    camera.y=world.player.y;
  })
  .catch(()=>{try{const saved=localStorage.getItem("abraka-life-city-v1");if(saved)world.restoreEditorState(JSON.parse(saved));}catch(e){console.warn(e);}});
ui.innerHTML=`<header class="topbar"><div class="brand"><span class="brand-mark">A</span><div><strong>ABRAKA LIFE</strong><small>DELTA STATE · NIGERIA</small></div></div><div class="top-actions"><button id="city-builder" class="utility-button">CITY BUILDER</button><button id="sprites-tool" class="utility-button">SPRITES</button><button id="map-tool" class="utility-button">MAP STUDIO</button><button id="camera-follow" class="utility-button">FOLLOW: ON</button><button id="world-toggle" class="world-toggle">Enter Zombie Abraka</button><button id="zoom-out" aria-label="Zoom out">−</button><button id="zoom-in" aria-label="Zoom in">+</button></div></header><aside class="location-card"><span class="live-dot"></span><div><b id="zone-name">Abraka Town</b><small id="world-name">Normal Abraka</small></div></aside><div class="map-stamp">ABRAKA<br><span>ISOMETRIC WORLD</span></div><div class="controls-hint">WASD / ARROWS MOVE · DRAG MAP TO PAN · CLICK A BUILDING TO INSPECT</div><div class="joystick" id="joystick"><div class="stick" id="stick"></div></div><div class="world-key"><i></i> Town roads <i class="water-key"></i> Ethiope river</div><aside class="city-builder-panel" id="city-builder-panel" hidden><div class="builder-head"><b>CITY BUILDER</b><button id="builder-close">×</button></div><p class="builder-help">Choose a tool, then click a tile in the world. Edits save in this browser. Export your city JSON for a portable copy.</p><div class="builder-tools"><button data-tool="expand">＋ EXPAND LAND</button><button data-tool="select">SELECT / INSPECT</button><button data-tool="delete-building">DELETE BUILDING</button><button data-tool="building-2">BUILDING 2×2</button><button data-tool="building-4">BUILDING 4×4</button><button data-tool="building-6">BUILDING 6×6</button><button data-tool="building-8">BUILDING 8×8</button><button data-tool="road">ADD ROAD TILE</button><button data-tool="delete-road">DELETE ROAD</button><button data-tool="grass">ADD GRASS TILE</button><button data-tool="tree">ADD TREE</button><button data-tool="erase-nature">DELETE GRASS / TREE</button><button data-tool="water">ADD WATER TILE</button><button data-tool="delete-water">DELETE WATER</button></div><div class="builder-footer"><span id="builder-status">Tool: SELECT</span><button id="export-city">EXPORT CITY JSON</button></div></aside><aside class="building-inspector" id="building-inspector" hidden><div class="inspector-top"><b>BUILDING INSPECTOR</b><button id="close-inspector" aria-label="Close inspector">×</button></div><strong id="building-name">Building</strong><code id="building-id"></code><div class="inspector-meta" id="building-meta"></div><p>Artwork filename: <code id="building-asset"></code></p><p class="inspector-note">This is the object's identity in the current prototype. Artwork replacement is not connected yet.</p><button id="copy-building-id">COPY ID</button></aside><aside class="sprites-panel" id="sprites-panel" hidden>
<div class="sprites-head"><div><b>SPRITE & ENTITY STUDIO</b><small>ASSET REGISTRY · PERMANENT IDS</small></div><button id="sprites-close">×</button></div>
<p class="sprites-help">Select an asset by ID, then edit its sprite sheet and visual settings. Export the registry to hand your changes to development.</p>
<div class="sprites-toolbar"><label>TYPE<select id="sprite-category"><option value="all">ALL ASSETS</option><option value="characters">CHARACTERS</option><option value="zombies">ZOMBIES</option><option value="coins">COINS</option><option value="buildings">BUILDINGS</option><option value="environment">ENVIRONMENT</option><option value="items">ITEMS</option><option value="effects">EFFECTS</option></select></label><label>ASSET SELECTOR<select id="sprite-selector"></select></label></div>
<div class="sprite-identity"><span id="sprite-name">Select an asset</span><code id="sprite-id">ID: —</code></div>
<div class="sprite-preview-wrap"><div class="sprite-preview" id="sprite-preview"><span>SPRITE SHEET PREVIEW</span></div><div class="sprite-file"><label>SPRITE SHEET PATH<input id="sprite-path" placeholder="assets/animations/zombies/walker.png"></label><label>PREVIEW URL<input id="sprite-preview-url" placeholder="Optional image URL"></label></div></div>
<div class="sprite-fields">
<label>FRAME WIDTH<input id="sprite-fw" type="number" min="1" value="64"></label><label>FRAME HEIGHT<input id="sprite-fh" type="number" min="1" value="64"></label><label>COLUMNS<input id="sprite-cols" type="number" min="1" value="4"></label><label>ROWS<input id="sprite-rows" type="number" min="1" value="4"></label><label>DISPLAY SCALE<input id="sprite-scale" type="number" min=".1" max="8" step=".05" value="1"></label><label>OPACITY<input id="sprite-opacity" type="number" min="0" max="1" step=".05" value="1"></label><label>ANCHOR X<input id="sprite-anchor-x" type="number" min="0" max="1" step=".05" value=".5"></label><label>ANCHOR Y<input id="sprite-anchor-y" type="number" min="0" max="1" step=".05" value=".9"></label><label>OFFSET X<input id="sprite-offset-x" type="number" step="1" value="0"></label><label>OFFSET Y<input id="sprite-offset-y" type="number" step="1" value="0"></label><label>CSS VISUAL FILTER<input id="sprite-tint" placeholder="grayscale(1), sepia(.5), etc."></label></div>
<div class="animation-clip-editor"><b>ANIMATION CLIP EDITOR</b><div class="sprite-fields"><label>ACTION<select id="animation-action"></select></label><label>FACING DIRECTION<select id="animation-direction"></select></label><label>CLIP SHEET OVERRIDE<input id="animation-sheet" placeholder="Optional assets/animations/...png"></label><label>ROW<input id="animation-row" type="number" min="0" value="0"></label><label>START FRAME<input id="animation-start" type="number" min="0" value="0"></label><label>FRAME COUNT<input id="animation-frames" type="number" min="1" value="4"></label><label>PLAYBACK FPS<input id="animation-fps" type="number" min="0" value="8"></label></div><label class="animation-loop"><input id="animation-loop" type="checkbox" checked> LOOP ANIMATION</label><button id="animation-save">SAVE DIRECTIONAL CLIP</button><p id="animation-clip-id">Clip ID: —</p></div><label class="sprite-animation-editor">ADVANCED ANIMATION JSON<textarea id="sprite-animations" rows="5" spellcheck="false"></textarea></label><div class="sprite-actions"><button id="sprite-save">SAVE ASSET SETTINGS</button><button id="sprite-export">EXPORT ASSET REGISTRY</button></div><div class="npc-adder"><b>NPC ADDER · PLACE AUTOMATED CHARACTER</b><label>NPC INSTANCE SELECTOR<select id="npc-instance"></select></label><label>NPC NAME<input id="npc-name" placeholder="e.g. DELSU Student"></label><div><label>CHARACTER ASSET<select id="npc-asset"></select></label><label>BEHAVIOUR<select id="npc-behaviour"><option value="wander">Wander around</option><option value="patrol">Patrol area</option><option value="guard">Guard position</option><option value="follow_player">Follow player</option><option value="merchant">Merchant / shopkeeper</option><option value="civilian_routine">Civilian routine</option></select></label></div><div><label>WORLD X<input id="npc-x" type="number" step=".5"></label><label>WORLD Y<input id="npc-y" type="number" step=".5"></label></div><div class="npc-actions"><button id="npc-add">ADD NPC TO WORLD</button><button id="npc-update">UPDATE SELECTED NPC</button><button id="npc-delete">DELETE SELECTED NPC</button></div><p>Every NPC has a permanent instance ID. Select an existing NPC to edit its name, asset, behaviour and position.</p></div><div class="new-asset"><b>REGISTER A NEW ASSET</b><div><input id="new-asset-id" placeholder="permanent_asset_id"><input id="new-asset-name" placeholder="Display name"></div><div><select id="new-asset-category"><option value="characters">CHARACTERS</option><option value="zombies">ZOMBIES</option><option value="coins">COINS</option><option value="buildings">BUILDINGS</option><option value="environment">ENVIRONMENT</option><option value="items">ITEMS</option><option value="effects">EFFECTS</option></select><button id="new-asset-create">CREATE ASSET</button></div></div><p id="sprite-status" class="sprite-status">Changes are held locally until exported and integrated.</p>
</aside>`;
const toggle=ui.querySelector("#world-toggle");toggle.addEventListener("click",()=>{world.toggleReality();toggle.textContent=world.reality==="normal"?"Enter Zombie Abraka":"Return to Normal Abraka";ui.querySelector("#world-name").textContent=world.reality==="normal"?"Normal Abraka":"Zombie Abraka";});
ui.querySelector("#map-tool").addEventListener("click",()=>window.open("./tools/map-interpreter.html","_blank","noopener"));
let manualCamera=false;
const builder=ui.querySelector("#city-builder-panel");
let activeTool="select",builderOpen=false,editorCursor={x:0,y:0};world.editorMode=false;world.editorCursor=editorCursor;
const saveWorld=()=>{try{localStorage.setItem("abraka-life-city-v1",JSON.stringify(world.exportEditorState()));}catch(e){console.warn(e);}};
try{const saved=localStorage.getItem("abraka-life-city-v1");if(saved)world.restoreEditorState(JSON.parse(saved));}catch(e){console.warn(e);}
const setTool=tool=>{activeTool=tool;builder.querySelectorAll("[data-tool]").forEach(b=>b.classList.toggle("active",b.dataset.tool===tool));ui.querySelector("#builder-status").textContent="Tool: "+tool.toUpperCase().replaceAll("-"," ");};
ui.querySelector("#city-builder").addEventListener("click",()=>{builderOpen=!builderOpen;builder.hidden=!builderOpen;world.editorMode=builderOpen;if(builderOpen){manualCamera=true;followButton.textContent="FOLLOW: OFF";setTool(activeTool);}});
ui.querySelector("#builder-close").addEventListener("click",()=>{builderOpen=false;builder.hidden=true;world.editorMode=false;});
builder.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>setTool(b.dataset.tool)));
ui.querySelector("#export-city").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(world.exportEditorState(),null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="abraka-city.json";a.click();URL.revokeObjectURL(a.href);});
canvas.addEventListener("click",e=>{if(!builderOpen)return;const rect=canvas.getBoundingClientRect(),p=renderer.screenToWorld(e.clientX-rect.left,e.clientY-rect.top,camera),x=Math.max(0,Math.min(world.width-1,Math.round(p.x))),y=Math.max(0,Math.min(world.height-1,Math.round(p.y)));editorCursor.x=x;editorCursor.y=y;const b=world.buildings.find(v=>Math.abs(p.x-v.x)<(v.w||1)/2&&Math.abs(p.y-v.y)<(v.d||1)/2);if(activeTool==="expand"){world.width+=16;world.height+=16;ui.querySelector("#builder-status").textContent="Land: "+world.width+" × "+world.height;}else if(activeTool==="select"){if(b)inspectBuilding(b);else closeInspector();}else if(activeTool==="delete-building"){if(b){world.buildings=world.buildings.filter(v=>v!==b);closeInspector();}}else if(activeTool.startsWith("building-")){inspectBuilding(world.addBuilding(x,y,Number(activeTool.split("-")[1])));}else if(["road","water","grass"].includes(activeTool)){world.tileOverrides.set(x+","+y,activeTool);}else if(activeTool==="delete-road"||activeTool==="delete-water"){const k=activeTool==="delete-road"?"road":"water";if(world.tileAt(x,y)===k)world.tileOverrides.set(x+","+y,"grass");}else if(activeTool==="tree"){world.addTree(x,y);}else if(activeTool==="erase-nature"){world.trees=world.trees.filter(t=>Math.hypot(t.x-x,t.y-y)>.8);world.tileOverrides.set(x+","+y,"grass");}saveWorld();});


/* Sprite Studio: edits data-driven asset definitions without changing gameplay IDs. */
const spritesPanel=ui.querySelector("#sprites-panel");
const spriteCategory=ui.querySelector("#sprite-category"),spriteSelector=ui.querySelector("#sprite-selector");
const spriteFields={name:ui.querySelector("#sprite-name"),id:ui.querySelector("#sprite-id"),path:ui.querySelector("#sprite-path"),previewUrl:ui.querySelector("#sprite-preview-url"),fw:ui.querySelector("#sprite-fw"),fh:ui.querySelector("#sprite-fh"),cols:ui.querySelector("#sprite-cols"),rows:ui.querySelector("#sprite-rows"),scale:ui.querySelector("#sprite-scale"),opacity:ui.querySelector("#sprite-opacity"),ax:ui.querySelector("#sprite-anchor-x"),ay:ui.querySelector("#sprite-anchor-y"),ox:ui.querySelector("#sprite-offset-x"),oy:ui.querySelector("#sprite-offset-y"),tint:ui.querySelector("#sprite-tint"),animations:ui.querySelector("#sprite-animations")};

let animationLibrary={actions:[],directions:[]};
const actionSelect=ui.querySelector("#animation-action"),directionSelect=ui.querySelector("#animation-direction");
const animationDirections=["north","north_east","east","south_east","south","south_west","west","north_west"];
function refreshAnimationOptions(){actionSelect.innerHTML="";animationLibrary.actions.forEach(action=>{const o=document.createElement("option");o.value=action.id;o.textContent=action.label+" · "+action.id;actionSelect.append(o);});directionSelect.innerHTML="";animationDirections.forEach(dir=>{const o=document.createElement("option");o.value=dir;o.textContent=dir.replaceAll("_"," ").toUpperCase();directionSelect.append(o);});}
function loadAnimationClip(){const asset=assetRegistry.assets.find(a=>a.id===selectedAssetId);if(!asset)return;const actionId=actionSelect.value||"anim_idle",direction=directionSelect.value||"south";const clip=asset.animations?.[actionId]?.directions?.[direction]||{};ui.querySelector("#animation-sheet").value=clip.spriteSheet||"";ui.querySelector("#animation-row").value=clip.row??0;ui.querySelector("#animation-start").value=clip.startFrame??0;ui.querySelector("#animation-frames").value=clip.frames??4;ui.querySelector("#animation-fps").value=clip.fps??8;ui.querySelector("#animation-loop").checked=clip.loop!==false;ui.querySelector("#animation-clip-id").textContent="Clip ID: "+(clip.id||("clip_"+actionId.replace(/^anim_/,"")+"_"+direction));}
function saveAnimationClip(){const asset=assetRegistry.assets.find(a=>a.id===selectedAssetId);if(!asset)return;const actionId=actionSelect.value,direction=directionSelect.value,action=animationLibrary.actions.find(a=>a.id===actionId);if(!action)return;if(!asset.animations)asset.animations={};if(!asset.animations[actionId])asset.animations[actionId]={directions:{}};if(!asset.animations[actionId].directions)asset.animations[actionId].directions={};const clip={id:"clip_"+action.key+"_"+direction,spriteSheet:ui.querySelector("#animation-sheet").value.trim(),row:Number(ui.querySelector("#animation-row").value)||0,startFrame:Number(ui.querySelector("#animation-start").value)||0,frames:Math.max(1,Number(ui.querySelector("#animation-frames").value)||1),fps:Math.max(0,Number(ui.querySelector("#animation-fps").value)||0),loop:ui.querySelector("#animation-loop").checked};asset.animations[actionId].directions[direction]=clip;spriteFields.animations.value=JSON.stringify(asset.animations,null,2);localStorage.setItem("abraka-life-asset-registry-v1",JSON.stringify(assetRegistry));assetLoader.setRegistry(assetRegistry);ui.querySelector("#animation-clip-id").textContent="Clip ID: "+clip.id;ui.querySelector("#sprite-status").textContent="Saved "+actionId+" / "+direction+" for "+asset.id;}

function refreshNPCInstances(preferredId){
 const select=ui.querySelector("#npc-instance");if(!select)return;select.innerHTML="";
 world.npcs.forEach(npc=>{const option=document.createElement("option");option.value=npc.id;option.textContent=npc.name+" · "+npc.id;select.append(option);});
 if(preferredId&&world.npcs.some(n=>n.id===preferredId))select.value=preferredId;
 loadSelectedNPC();
}
function loadSelectedNPC(){
 const npc=world.npcs.find(n=>n.id===ui.querySelector("#npc-instance").value);if(!npc)return;
 ui.querySelector("#npc-name").value=npc.name;
 ui.querySelector("#npc-asset").value=npc.assetId;
 ui.querySelector("#npc-behaviour").value=npc.behavior;
 ui.querySelector("#npc-x").value=npc.x;
 ui.querySelector("#npc-y").value=npc.y;
 ui.querySelector("#npc-add").textContent="ADD ANOTHER NPC";
}

function refreshNPCAssetOptions(){const select=ui.querySelector("#npc-asset");if(!select)return;const options=assetRegistry.assets.filter(a=>["character","npc","player"].includes(a.entityType)||a.category==="characters");select.innerHTML="";options.forEach(a=>{const o=document.createElement("option");o.value=a.id;o.textContent=a.name+" · "+a.id;select.append(o);});if(options.some(a=>a.id==="npc_default"))select.value="npc_default";}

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
function migrateAssetRegistry(localRegistry){
 const merged=new Map(defaultAssetRegistry.assets.map(asset=>[asset.id,asset]));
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
let selectedAssetId=null;
const categoryAssets=()=>assetRegistry.assets.filter(a=>spriteCategory.value==="all"||a.category===spriteCategory.value);
function refreshAssetSelector(preferredId){
 const list=categoryAssets();spriteSelector.innerHTML="";
 list.forEach(asset=>{const option=document.createElement("option");option.value=asset.id;option.textContent=asset.name+" · "+asset.id;spriteSelector.append(option);});
 if(preferredId&&list.some(a=>a.id===preferredId))spriteSelector.value=preferredId;
 else if(list.length)spriteSelector.value=list[0].id;
 loadSelectedAsset();
}
function loadSelectedAsset(){
 const asset=assetRegistry.assets.find(a=>a.id===spriteSelector.value);if(!asset)return;
 selectedAssetId=asset.id;spriteFields.name.textContent=asset.name;spriteFields.id.textContent="ID: "+asset.id;
 const values={path:asset.spriteSheet||"",fw:asset.frameWidth,fh:asset.frameHeight,cols:asset.columns,rows:asset.rows,scale:asset.scale,opacity:asset.opacity,ax:asset.anchorX,ay:asset.anchorY,ox:asset.offsetX,oy:asset.offsetY,tint:asset.tint||""};
 Object.entries(values).forEach(([key,value])=>{if(spriteFields[key])spriteFields[key].value=value??"";});
 const preview=ui.querySelector("#sprite-preview"),url=asset.previewUrl||asset.spriteSheet||"";
 preview.innerHTML=url?'<img alt="Selected sprite sheet preview" src="'+url.replaceAll('"',"&quot;")+'">':'<span>NO SPRITE SHEET ASSIGNED<br><small>'+asset.id+'</small></span>';
 spriteFields.previewUrl.value=asset.previewUrl||"";spriteFields.animations.value=JSON.stringify(asset.animations||{},null,2);refreshNPCAssetOptions();loadAnimationClip();
}
function saveSelectedAsset(){
 const asset=assetRegistry.assets.find(a=>a.id===selectedAssetId);if(!asset)return;
 asset.spriteSheet=spriteFields.path.value.trim();asset.previewUrl=spriteFields.previewUrl.value.trim();
 for(const [key,field] of Object.entries({frameWidth:"fw",frameHeight:"fh",columns:"cols",rows:"rows",scale:"scale",opacity:"opacity",anchorX:"ax",anchorY:"ay",offsetX:"ox",offsetY:"oy"})){const n=Number(spriteFields[field].value);if(Number.isFinite(n))asset[key]=n;}
 asset.tint=spriteFields.tint.value.trim();
 try{asset.animations=JSON.parse(spriteFields.animations.value||"{}");}catch(error){ui.querySelector("#sprite-status").textContent="Animation JSON is invalid. Correct it before saving.";return;}
 localStorage.setItem("abraka-life-asset-registry-v1",JSON.stringify(assetRegistry));assetLoader.setRegistry(assetRegistry);
 loadSelectedAsset();ui.querySelector("#sprite-status").textContent="Saved locally: "+asset.id;
}
ui.querySelector("#sprites-tool").addEventListener("click",()=>{spritesPanel.hidden=!spritesPanel.hidden;if(!spritesPanel.hidden){builderOpen=false;builder.hidden=true;world.editorMode=false;refreshAssetSelector(selectedAssetId);refreshNPCInstances();}});
ui.querySelector("#sprites-close").addEventListener("click",()=>spritesPanel.hidden=true);
spriteCategory.addEventListener("change",()=>refreshAssetSelector(selectedAssetId));
spriteSelector.addEventListener("change",loadSelectedAsset);
ui.querySelector("#sprite-save").addEventListener("click",saveSelectedAsset);
actionSelect.addEventListener("change",loadAnimationClip);directionSelect.addEventListener("change",loadAnimationClip);ui.querySelector("#animation-save").addEventListener("click",saveAnimationClip);
ui.querySelector("#npc-instance").addEventListener("change",loadSelectedNPC);
ui.querySelector("#npc-add").addEventListener("click",()=>{const name=ui.querySelector("#npc-name").value.trim()||"Resident";const npc=world.addNPC({name,assetId:ui.querySelector("#npc-asset").value||"npc_default",x:Number(ui.querySelector("#npc-x").value)||world.player.x+2,y:Number(ui.querySelector("#npc-y").value)||world.player.y+2,behavior:ui.querySelector("#npc-behaviour").value});saveWorld();refreshNPCInstances(npc.id);ui.querySelector("#sprite-status").textContent="Added "+npc.name+" · "+npc.id+" to the world.";});
ui.querySelector("#npc-update").addEventListener("click",()=>{const npc=world.npcs.find(n=>n.id===ui.querySelector("#npc-instance").value);if(!npc)return;npc.name=ui.querySelector("#npc-name").value.trim()||npc.name;npc.assetId=ui.querySelector("#npc-asset").value;npc.behavior=ui.querySelector("#npc-behaviour").value;npc.x=Number(ui.querySelector("#npc-x").value)||npc.x;npc.y=Number(ui.querySelector("#npc-y").value)||npc.y;saveWorld();refreshNPCInstances(npc.id);ui.querySelector("#sprite-status").textContent="Updated "+npc.id;});
ui.querySelector("#npc-delete").addEventListener("click",()=>{const id=ui.querySelector("#npc-instance").value;if(!id)return;world.npcs=world.npcs.filter(n=>n.id!==id);saveWorld();refreshNPCInstances();ui.querySelector("#sprite-status").textContent="Deleted NPC "+id;});
ui.querySelector("#new-asset-create").addEventListener("click",()=>{
 const id=ui.querySelector("#new-asset-id").value.trim(),name=ui.querySelector("#new-asset-name").value.trim(),category=ui.querySelector("#new-asset-category").value;
 if(!/^[a-z0-9][a-z0-9_-]*$/.test(id)){ui.querySelector("#sprite-status").textContent="Use a permanent ID with lowercase letters, numbers, underscores or hyphens.";return;}
 if(!name||assetRegistry.assets.some(asset=>asset.id===id)){ui.querySelector("#sprite-status").textContent="Enter a name and use an ID that does not already exist.";return;}
 const entityType=category==="zombies"?"zombie":category==="coins"?"coin":category==="characters"?"character":category==="buildings"?"building":category==="environment"?"environment":category==="effects"?"effect":"item";
 assetRegistry.assets.push({id,name,category,entityType,spriteSheet:"",frameWidth:64,frameHeight:64,columns:1,rows:1,animations:{},scale:1,anchorX:.5,anchorY:.9,offsetX:0,offsetY:0,opacity:1,tint:""});
 localStorage.setItem("abraka-life-asset-registry-v1",JSON.stringify(assetRegistry));assetLoader.setRegistry(assetRegistry);
 spriteCategory.value=category;refreshAssetSelector(id);ui.querySelector("#new-asset-id").value="";ui.querySelector("#new-asset-name").value="";
 ui.querySelector("#sprite-status").textContent="Created asset with permanent ID: "+id;
});
ui.querySelector("#sprite-export").addEventListener("click",()=>{saveSelectedAsset();const bundle={schemaVersion:2,exportType:"abraka-life-development-bundle",exportedAt:new Date().toISOString(),assets:assetRegistry.assets,animationLibrary,npcs:world.npcs.map(n=>({...n,target:n.target?{...n.target}:null})),city:world.exportEditorState()};const blob=new Blob([JSON.stringify(bundle,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="abraka-assets.json";a.click();URL.revokeObjectURL(a.href);ui.querySelector("#sprite-status").textContent="Asset registry exported for development integration.";});
Promise.all([fetch("./data/assets/asset_registry.json").then(r=>r.json()),fetch("./data/animations/animation_library.json").then(r=>r.json())]).then(([registry,library])=>{animationLibrary=library;refreshAnimationOptions();return registry;}).then(registry=>{if(registry.schemaVersion!==1||!Array.isArray(registry.assets))throw new Error("Invalid asset registry");assetRegistry=registry;try{const local=localStorage.getItem("abraka-life-asset-registry-v1");if(local){const parsed=JSON.parse(local);if(parsed.schemaVersion===1&&Array.isArray(parsed.assets))assetRegistry=migrateAssetRegistry(parsed);}}catch(e){console.warn(e);}assetLoader.setRegistry(assetRegistry);refreshAssetSelector(selectedAssetId);}).catch(()=>{refreshAnimationOptions();refreshAssetSelector(selectedAssetId);});

const followButton=ui.querySelector("#camera-follow");
followButton.addEventListener("click",()=>{manualCamera=!manualCamera;followButton.textContent=manualCamera?"FOLLOW: OFF":"FOLLOW: ON";if(!manualCamera){camera.x=world.player.x;camera.y=world.player.y;}});
const inspector=ui.querySelector("#building-inspector");
let selectedBuilding=null;
const closeInspector=()=>{selectedBuilding=null;world.selectedBuildingId=null;inspector.hidden=true;};
ui.querySelector("#close-inspector").addEventListener("click",closeInspector);
ui.querySelector("#copy-building-id").addEventListener("click",()=>{if(selectedBuilding)navigator.clipboard?.writeText(selectedBuilding.id);});
function inspectBuilding(building){
 selectedBuilding=building;world.selectedBuildingId=building.id;
 ui.querySelector("#building-name").textContent=building.label||building.zone?.replaceAll("_"," ")||"Building";
 ui.querySelector("#building-id").textContent=building.id;
 ui.querySelector("#building-meta").textContent="World position: "+building.x.toFixed(2)+", "+building.y.toFixed(2)+" · Footprint: "+(building.w||1).toFixed(2)+" × "+(building.d||1).toFixed(2);
 ui.querySelector("#building-asset").textContent=(building.assetId||building.id)+".png";
 inspector.hidden=false;
}

ui.querySelector("#zoom-in").addEventListener("click",()=>{camera.zoom=Math.min(1.5,camera.zoom+.1);renderer.tileW=56*camera.zoom;renderer.tileH=28*camera.zoom;});
ui.querySelector("#zoom-out").addEventListener("click",()=>{camera.zoom=Math.max(.65,camera.zoom-.1);renderer.tileW=56*camera.zoom;renderer.tileH=28*camera.zoom;});
const joy=ui.querySelector("#joystick"),stick=ui.querySelector("#stick");let pointer=null;
joy.addEventListener("pointerdown",e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);updateJoy(e);});
joy.addEventListener("pointermove",e=>{if(e.pointerId===pointer)updateJoy(e);});
const release=()=>{pointer=null;movement.setJoystick(0,0);stick.style.transform="translate(0,0)";};
joy.addEventListener("pointerup",release);joy.addEventListener("pointercancel",release);
function updateJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),m=Math.min(38,len),x=len?dx/len:0,y=len?dy/len:0;movement.setJoystick(x,y);stick.style.transform=`translate(${x*m}px,${y*m}px)`;}
let last=performance.now(),drag=null;
canvas.addEventListener("pointerdown",e=>{
 if(e.pointerType==="mouse"||e.pointerType==="pen"){
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y,moved:false};
  canvas.setPointerCapture(e.pointerId);
 }
});
canvas.addEventListener("pointermove",e=>{
 if(!drag||e.pointerId!==drag.id)return;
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
 if(!drag||e.pointerId!==drag.id)return;
 if(!drag.moved){
  const rect=canvas.getBoundingClientRect(),sx=e.clientX-rect.left,sy=e.clientY-rect.top;
  const candidates=world.buildings.map(b=>{
   const p=renderer.worldToScreen(b.x,b.y,camera),height=b.h||28;
   const dx=Math.abs(sx-p.x),dy=sy-p.y+height*.45;
   const hit=dx<Math.max(28,(b.w||1)*renderer.tileW*.65)&&dy>-height*.75-18&&dy<height*.65+20;
   return {b,score:dx+Math.abs(dy)*.55,hit};
  }).filter(v=>v.hit).sort((a,b)=>a.score-b.score);
  if(candidates.length)inspectBuilding(candidates[0].b);else closeInspector();
 }
 drag=null;
};
canvas.addEventListener("pointerup",endDrag);canvas.addEventListener("pointercancel",()=>drag=null);
function frame(now){const dt=Math.min((now-last)/1000,.04);last=now;movement.update(world.player,dt,world);world.updateNPCs(dt);if(!manualCamera)camera.follow(world.player,world);const z=world.zones.find(v=>world.player.x>=v.x&&world.player.x<=v.x+v.w&&world.player.y>=v.y&&world.player.y<=v.y+v.h);ui.querySelector("#zone-name").textContent=z?z.name:"Abraka outskirts";renderer.render(world,world.player,camera);requestAnimationFrame(frame);}
camera.x=world.player.x;camera.y=world.player.y;requestAnimationFrame(frame);
