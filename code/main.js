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
    camera.x=world.player.x;
    camera.y=world.player.y;
  })
  .catch(()=>{});
ui.innerHTML=`<header class="topbar"><div class="brand"><span class="brand-mark">A</span><div><strong>ABRAKA LIFE</strong><small>DELTA STATE · NIGERIA</small></div></div><div class="top-actions"><button id="world-toggle" class="world-toggle">Enter Zombie Abraka</button><button id="zoom-out" aria-label="Zoom out">−</button><button id="zoom-in" aria-label="Zoom in">+</button></div></header><aside class="location-card"><span class="live-dot"></span><div><b id="zone-name">Abraka Town</b><small id="world-name">Normal Abraka</small></div></aside><div class="map-stamp">ABRAKA<br><span>ISOMETRIC WORLD</span></div><div class="controls-hint">WASD / ARROWS TO MOVE · DRAG TO EXPLORE</div><div class="joystick" id="joystick"><div class="stick" id="stick"></div></div><div class="world-key"><i></i> Town roads <i class="water-key"></i> Ethiope river</div>`;
const toggle=ui.querySelector("#world-toggle");toggle.addEventListener("click",()=>{world.toggleReality();toggle.textContent=world.reality==="normal"?"Enter Zombie Abraka":"Return to Normal Abraka";ui.querySelector("#world-name").textContent=world.reality==="normal"?"Normal Abraka":"Zombie Abraka";});
ui.querySelector("#zoom-in").addEventListener("click",()=>{camera.zoom=Math.min(1.5,camera.zoom+.1);renderer.tileW=56*camera.zoom;renderer.tileH=28*camera.zoom;});
ui.querySelector("#zoom-out").addEventListener("click",()=>{camera.zoom=Math.max(.65,camera.zoom-.1);renderer.tileW=56*camera.zoom;renderer.tileH=28*camera.zoom;});
const joy=ui.querySelector("#joystick"),stick=ui.querySelector("#stick");let pointer=null;
joy.addEventListener("pointerdown",e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);updateJoy(e);});
joy.addEventListener("pointermove",e=>{if(e.pointerId===pointer)updateJoy(e);});
const release=()=>{pointer=null;movement.setJoystick(0,0);stick.style.transform="translate(0,0)";};
joy.addEventListener("pointerup",release);joy.addEventListener("pointercancel",release);
function updateJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),m=Math.min(38,len),x=len?dx/len:0,y=len?dy/len:0;movement.setJoystick(x,y);stick.style.transform=`translate(${x*m}px,${y*m}px)`;}
let last=performance.now(),drag=null;
canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){drag={x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y};canvas.setPointerCapture(e.pointerId);}});
canvas.addEventListener("pointermove",e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;camera.x=drag.cx-(dx/renderer.tileW+dy/renderer.tileH);camera.y=drag.cy-(-dx/renderer.tileW+dy/renderer.tileH);}});
canvas.addEventListener("pointerup",()=>drag=null);
function frame(now){const dt=Math.min((now-last)/1000,.04);last=now;movement.update(world.player,dt,world);if(!drag)camera.follow(world.player,world);const z=world.zones.find(v=>world.player.x>=v.x&&world.player.x<=v.x+v.w&&world.player.y>=v.y&&world.player.y<=v.y+v.h);ui.querySelector("#zone-name").textContent=z?z.name:"Abraka outskirts";renderer.render(world,world.player,camera);requestAnimationFrame(frame);}
camera.x=world.player.x;camera.y=world.player.y;requestAnimationFrame(frame);
