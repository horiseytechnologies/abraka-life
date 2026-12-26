import { Player } from "../entities/Player.js";
import { NPC } from "../entities/NPC.js";

const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

export class WorldScene {
  constructor(){
    this.width=88;this.height=72;this.reality="normal";this.player=new Player(43,33);
    this.buildings=[];this.trees=[];this.npcs=[];this.editorEntities=[];this.roads=[];this.tileOverrides=new Map();this.npcSequence=0;
    this.makeTown();
  }
  makeTown(){
    let seed=1729;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const zones=[
      {name:"UGOH ABRAKA",x:10,y:10,w:17,h:14},{name:"ABRAKA TOWN",x:30,y:8,w:22,h:18},
      {name:"DELSU CAMPUS",x:33,y:29,w:24,h:17},{name:"EKREJETA",x:8,y:43,w:20,h:17},
      {name:"OTERI",x:57,y:44,w:18,h:16},{name:"ABRAKA INLAND",x:57,y:8,w:17,h:15}
    ];
    this.zones=zones;
    for(const z of zones){
      for(let x=z.x;x<z.x+z.w;x+=3)for(let y=z.y;y<z.y+z.h;y+=3){
        if(rand()>.23){
          const px=Number((x+rand()*.7).toFixed(3));
          const py=Number((y+rand()*.7).toFixed(3));
          const id=`building_${slug(z.name)}_${String(x).padStart(2,"0")}_${String(y).padStart(2,"0")}`;
          this.buildings.push({id,assetId:"building_default",type:"building",zone:slug(z.name),x:px,y:py,w:.9+rand()*.55,d:.8+rand()*.45,h:19+rand()*19,roof:["#bd7651","#9eaa8a","#d2b77f","#7b8f9d"][Math.floor(rand()*4)],worn:false});
        }
      }
    }
    const landmarks=[
      {id:"building_landmark_delsu_main",x:43,y:35,w:3.7,d:2.8,h:68,label:"DELSU",roof:"#d6c18e"},
      {id:"building_landmark_market",x:24,y:27,w:2.4,d:1.7,h:42,label:"MARKET",roof:"#b96f4c"},
      {id:"building_landmark_town_centre",x:65,y:33,w:2.5,d:1.7,h:36,label:"TOWN CENTRE",roof:"#9eae8d"}
    ];
    for(const b of landmarks)this.buildings.push({type:"building",assetId:"building_default",...b});
    for(let x=5;x<82;x+=2)for(let y=5;y<67;y+=2)if(rand()>.87){
      const px=Number((x+rand()).toFixed(3)),py=Number((y+rand()).toFixed(3));
      this.trees.push({id:`tree_${String(x).padStart(2,"0")}_${String(y).padStart(2,"0")}`,assetId:"tree_default",type:"tree",x:px,y:py,dead:false});
    }
    for(const z of zones)z.label=true;
  }
  applyInterpretedMap(mapData){
    if(!mapData || mapData.schemaVersion!==1 || !mapData.dimensions || !Array.isArray(mapData.cells) || !Array.isArray(mapData.features)) {
      throw new Error("Unsupported or invalid interpreted map data.");
    }
    this.width=mapData.dimensions.width;
    this.height=mapData.dimensions.height;
    this.mapCells=new Map(mapData.cells.map(cell=>[`${cell.x},${cell.y}`,cell.kind]));
    this.buildings=[];
    this.trees=[];
    this.zones=[];
    for(const feature of mapData.features){
      if(feature.kind==="building" || feature.kind==="landmark"){
        this.buildings.push({
          id:feature.id,assetId:feature.assetId||"building_default",type:"building",
          x:feature.center?.x ?? feature.x+feature.w/2,
          y:feature.center?.y ?? feature.y+feature.h/2,
          w:Math.max(.6,feature.w),d:Math.max(.6,feature.h),h:feature.kind==="landmark"?44:26,
          label:feature.kind==="landmark"?feature.label:undefined,worn:false
        });
      } else if(feature.kind==="vegetation"){
        this.trees.push({id:feature.id,assetId:"tree_default",type:"tree",x:feature.center?.x ?? feature.x,y:feature.center?.y ?? feature.y,dead:false});
      }
    }
    this.importedMapMetadata=mapData.source||{};
    return this;
  }
  tileAt(x,y){
    const key=Math.floor(x)+","+Math.floor(y);
    if(this.tileOverrides?.has(key))return this.tileOverrides.get(key);
    if(this.mapCells){
      const kind=this.mapCells.get(`${Math.floor(x)},${Math.floor(y)}`);
      return kind==="water"?"water":kind==="road"?"road":kind==="dirt"?"dirt":"grass";
    }
    if((x>74&&x<81&&y>3&&y<69)||(x>71&&x<78&&y>28&&y<36))return "water";
    const mainRoad=(Math.abs(y-25)<1.1)||(Math.abs(x-31)<1.1)||(Math.abs(y-48)<.8)||(Math.abs(x-57)<.8);
    const branchRoad=(x>8&&x<74&&y%9<1.2)||(y>8&&y<64&&x%12<1.1);
    return mainRoad||branchRoad?"road":"grass";
  }
  isBlocked(x,y,radius=.25,ignoreId=null){
    if(!Number.isFinite(x)||!Number.isFinite(y)||x<.5||y<.5||x>this.width-.5||y>this.height-.5)return true;
    if(this.tileAt(x,y)==="water")return true;
    for(const building of this.buildings){
      if(building.id===ignoreId)continue;
      const halfW=(building.w||1)/2+radius,halfD=(building.d||1)/2+radius;
      if(Math.abs(x-building.x)<halfW&&Math.abs(y-building.y)<halfD)return true;
    }
    for(const tree of this.trees)if(tree.id!==ignoreId&&Math.hypot(tree.x-x,tree.y-y)<.48+radius)return true;
    for(const object of this.editorEntities||[]){
      if(object.id!==ignoreId&&["obstacle","vehicle"].includes(object.entityType)&&Math.hypot(object.x-x,object.y-y)<.55+radius)return true;
    }
    return false;
  }
  findNearestWalkable(x,y,maxRadius=12){
    if(!this.isBlocked(x,y))return {x,y};
    for(let distance=.5;distance<=maxRadius;distance+=.5){
      for(let angle=0;angle<Math.PI*2;angle+=Math.PI/12){
        const candidate={x:Math.max(1,Math.min(this.width-1,x+Math.cos(angle)*distance)),y:Math.max(1,Math.min(this.height-1,y+Math.sin(angle)*distance))};
        if(!this.isBlocked(candidate.x,candidate.y))return candidate;
      }
    }
    return null;
  }
  expandToInclude(minX,minY,maxX,maxY){
    const nextMinX=Math.min(0,Math.floor(minX)),nextMinY=Math.min(0,Math.floor(minY));
    const nextMaxX=Math.max(this.width-1,Math.ceil(maxX)),nextMaxY=Math.max(this.height-1,Math.ceil(maxY));
    const shiftX=Math.max(0,-nextMinX),shiftY=Math.max(0,-nextMinY);
    if(shiftX===0&&shiftY===0&&nextMaxX===this.width-1&&nextMaxY===this.height-1)return {shiftX:0,shiftY:0};
    const shiftObject=o=>{if(Number.isFinite(o.x))o.x+=shiftX;if(Number.isFinite(o.y))o.y+=shiftY;};
    shiftObject(this.player);
    for(const list of [this.buildings,this.trees,this.npcs,this.editorEntities])for(const o of list||[])shiftObject(o);
    for(const zone of this.zones||[])shiftObject(zone);
    if(this.mapCells){const shifted=new Map();for(const [key,value] of this.mapCells){const [x,y]=key.split(",").map(Number);shifted.set((x+shiftX)+","+(y+shiftY),value);}this.mapCells=shifted;}
    const overrides=new Map();for(const [key,value] of this.tileOverrides){const [x,y]=key.split(",").map(Number);overrides.set((x+shiftX)+","+(y+shiftY),value);}this.tileOverrides=overrides;
    this.width=nextMaxX-nextMinX+1;this.height=nextMaxY-nextMinY+1;
    return {shiftX,shiftY};
  }
  addNPC({name="Resident",assetId="npc_default",x=this.player.x+2,y=this.player.y+2,behavior="wander",speed=2.1}={}){
    let id;do{id="npc_"+String(++this.npcSequence).padStart(4,"0");}while(this.npcs.some(n=>n.id===id));
    const npc=new NPC({id,name,assetId,x,y,behavior,speed});this.npcs.push(npc);return npc;
  }
  updateNPCs(dt){for(const npc of this.npcs)npc.update(dt,this.player,this);}
  canPlaceBuilding(x,y,width,depth=width,ignoreId=null){
    if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(width)||!Number.isFinite(depth)||width<1||depth<1||!["grass","dirt"].includes(this.tileAt(x,y)))return false;
    const halfW=width/2,halfD=depth/2;
    if(this.buildings.some(b=>b.id!==ignoreId&&Math.abs(x-b.x)<halfW+(b.w||1)/2&&Math.abs(y-b.y)<halfD+(b.d||1)/2))return false;
    if(this.trees.some(t=>Math.abs(x-t.x)<halfW+.4&&Math.abs(y-t.y)<halfD+.4))return false;
    return true;
  }
  addBuilding(x,y,size){
    if(!this.canPlaceBuilding(x,y,size,size))return null;
    const id="building_player_"+Math.random().toString(36).slice(2,10);
    const b={id,assetId:"building_default",assetFolder:"assets/environments/buildings/exterior/"+id+"/",type:"building",zone:"player_placed",x,y,w:size,d:size,h:Math.max(22,size*8),roof:"#c8b783",wall:"#bd8d69",side:"#987057",worn:this.reality==="zombie",label:"NEW BUILDING"};
    this.buildings.push(b);
    if(this.isBlocked(this.player.x,this.player.y)){
      const safe=this.findNearestWalkable(this.player.x,this.player.y);
      if(safe){this.player.x=safe.x;this.player.y=safe.y;}
    }
    return b;
  }
  addTree(x,y){
    if(this.isBlocked(x,y)||this.trees.some(t=>Math.hypot(t.x-x,t.y-y)<.65))return null;
    const id="tree_player_"+Math.random().toString(36).slice(2,10);
    const t={id,type:"tree",assetId:"tree_default",assetFolder:"assets/environments/vegetation/trees/"+id+"/",x,y,dead:this.reality==="zombie"};
    this.trees.push(t);
    if(this.isBlocked(this.player.x,this.player.y)){
      const safe=this.findNearestWalkable(this.player.x,this.player.y);
      if(safe){this.player.x=safe.x;this.player.y=safe.y;}
    }
    return t;
  }
  exportEditorState(){
    return {
      version:3,width:this.width,height:this.height,reality:this.reality,
      player:{...this.player},
      mapCells:this.mapCells?[...this.mapCells.entries()]:null,
      zones:(this.zones||[]).map(zone=>({...zone})),
      importedMapMetadata:this.importedMapMetadata||{},
      buildings:this.buildings.map(object=>({...object})),
      trees:this.trees.map(object=>({...object})),
      npcs:this.npcs.map(npc=>({...npc,target:npc.target?{...npc.target}:null})),
      editorEntities:(this.editorEntities||[]).map(object=>({...object})),
      tileOverrides:[...this.tileOverrides.entries()]
    };
  }
  restoreEditorState(data){
    if(!data||![1,2,3].includes(data.version)||!Array.isArray(data.buildings)||!Array.isArray(data.trees)||!Array.isArray(data.tileOverrides))return false;
    const validPosition=object=>object&&typeof object==="object"&&Number.isFinite(Number(object.x))&&Number.isFinite(Number(object.y));
    const validObjects=list=>list.every(validPosition);
    if(!validObjects(data.buildings)||!validObjects(data.trees))return false;
    if(data.npcs!==undefined&&(!Array.isArray(data.npcs)||!validObjects(data.npcs)))return false;
    if(data.editorEntities!==undefined&&(!Array.isArray(data.editorEntities)||!validObjects(data.editorEntities)))return false;
    if(data.player!==undefined&&!validPosition(data.player))return false;
    if(!data.tileOverrides.every(entry=>Array.isArray(entry)&&entry.length===2&&typeof entry[0]==="string"&&["grass","road","water","dirt"].includes(entry[1])))return false;
    if(data.mapCells!==undefined&&data.mapCells!==null&&(!Array.isArray(data.mapCells)||!data.mapCells.every(entry=>Array.isArray(entry)&&entry.length===2&&typeof entry[0]==="string"&&["grass","road","water","dirt"].includes(entry[1]))))return false;
    const width=Number(data.width),height=Number(data.height);
    if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1)return false;

    this.width=Math.max(this.width,Math.floor(width));
    this.height=Math.max(this.height,Math.floor(height));
    this.buildings=data.buildings.map(object=>({...object}));
    this.trees=data.trees.map(object=>({...object}));
    this.editorEntities=(data.editorEntities||[]).map(object=>({...object}));
    this.npcs=(data.npcs||[]).map(npc=>new NPC(npc));
    this.npcSequence=this.npcs.reduce((max,npc)=>Math.max(max,Number(String(npc.id).match(/(\\d+)$/)?.[1]||0)),0);
    this.tileOverrides=new Map(data.tileOverrides);
    if(Array.isArray(data.mapCells))this.mapCells=new Map(data.mapCells);
    if(Array.isArray(data.zones))this.zones=data.zones.map(zone=>({...zone}));
    if(data.importedMapMetadata&&typeof data.importedMapMetadata==="object")this.importedMapMetadata={...data.importedMapMetadata};
    if(data.player){
      Object.assign(this.player,data.player);
      this.player.type="player";
      if(this.isBlocked(this.player.x,this.player.y)){
        const safe=this.findNearestWalkable(this.player.x,this.player.y);
        if(safe){this.player.x=safe.x;this.player.y=safe.y;}
      }
    }
    if(data.reality==="normal"||data.reality==="zombie")this.reality=data.reality;
    return true;
  }
  toggleReality(){this.reality=this.reality==="normal"?"zombie":"normal";this.buildings.forEach(b=>{if(b.label)return;b.worn=this.reality==="zombie";});this.trees.forEach(t=>t.dead=this.reality==="zombie");}
}
