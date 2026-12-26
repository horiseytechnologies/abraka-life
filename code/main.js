import { IsometricRenderer } from "./core/Renderer.js";
import { Camera } from "./core/Camera.js";
import { WorldScene } from "./scenes/WorldScene.js";
import { Movement } from "./movement/Movement.js";

const root=document.querySelector("#game-root"),canvas=document.querySelector("#game-canvas"),ui=document.querySelector("#game-ui");
const renderer=new IsometricRenderer(canvas),camera=new Camera(),world=new WorldScene(),movement=new Movement();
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
ui.innerHTML=`<header class="topbar"><div class="brand"><span class="brand-mark">A</span><div><strong>ABRAKA LIFE</strong><small>DELTA STATE · NIGERIA</small></div></div><div class="top-actions"><button id="city-builder" class="utility-button">CITY BUILDER</button><button id="map-tool" class="utility-button">MAP STUDIO</button><button id="camera-follow" class="utility-button">FOLLOW: ON</button><button id="world-toggle" class="world-toggle">Enter Zombie Abraka</button><button id="zoom-out" aria-label="Zoom out">−</button><button id="zoom-in" aria-label="Zoom in">+</button></div></header><aside class="location-card"><span class="live-dot"></span><div><b id="zone-name">Abraka Town</b><small id="world-name">Normal Abraka</small></div></aside><div class="map-stamp">ABRAKA<br><span>ISOMETRIC WORLD</span></div><div class="controls-hint">WASD / ARROWS MOVE · DRAG MAP TO PAN · CLICK A BUILDING TO INSPECT</div><div class="joystick" id="joystick"><div class="stick" id="stick"></div></div><div class="world-key"><i></i> Town roads <i class="water-key"></i> Ethiope river</div><aside class="city-builder-panel" id="city-builder-panel" hidden><div class="builder-head"><b>CITY BUILDER</b><button id="builder-close">×</button></div><p class="builder-help">Choose a tool, then click a tile in the world. Edits save in this browser. Export your city JSON for a portable copy.</p><div class="builder-tools"><button data-tool="expand">＋ EXPAND LAND</button><button data-tool="select">SELECT / INSPECT</button><button data-tool="delete-building">DELETE BUILDING</button><button data-tool="building-2">BUILDING 2×2</button><button data-tool="building-4">BUILDING 4×4</button><button data-tool="building-6">BUILDING 6×6</button><button data-tool="building-8">BUILDING 8×8</button><button data-tool="road">ADD ROAD TILE</button><button data-tool="delete-road">DELETE ROAD</button><button data-tool="grass">ADD GRASS TILE</button><button data-tool="tree">ADD TREE</button><button data-tool="erase-nature">DELETE GRASS / TREE</button><button data-tool="water">ADD WATER TILE</button><button data-tool="delete-water">DELETE WATER</button></div><div class="builder-footer"><span id="builder-status">Tool: SELECT</span><button id="export-city">EXPORT CITY JSON</button></div></aside><aside class="building-inspector" id="building-inspector" hidden><div class="inspector-top"><b>BUILDING INSPECTOR</b><button id="close-inspector" aria-label="Close inspector">×</button></div><strong id="building-name">Building</strong><code id="building-id"></code><div class="inspector-meta" id="building-meta"></div><p>Artwork filename: <code id="building-asset"></code></p><p class="inspector-note">This is the object's identity in the current prototype. Artwork replacement is not connected yet.</p><button id="copy-building-id">COPY ID</button></aside>`;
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
function frame(now){const dt=Math.min((now-last)/1000,.04);last=now;movement.update(world.player,dt,world);if(!manualCamera)camera.follow(world.player,world);const z=world.zones.find(v=>world.player.x>=v.x&&world.player.x<=v.x+v.w&&world.player.y>=v.y&&world.player.y<=v.y+v.h);ui.querySelector("#zone-name").textContent=z?z.name:"Abraka outskirts";renderer.render(world,world.player,camera);requestAnimationFrame(frame);}
camera.x=world.player.x;camera.y=world.player.y;requestAnimationFrame(frame);
