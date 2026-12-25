import { Player } from "../entities/Player.js";
export class WorldScene {
  constructor(){
    this.width=88;this.height=72;this.reality="normal";this.player=new Player(43,35);
    this.buildings=[];this.trees=[];this.roads=[];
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
        if(rand()>.23)this.buildings.push({type:"building",x:x+rand()*.7,y:y+rand()*.7,w:.9+rand()*.55,d:.8+rand()*.45,h:19+rand()*19,roof:["#bd7651","#9eaa8a","#d2b77f","#7b8f9d"][Math.floor(rand()*4)],worn:false});
      }
    }
    this.buildings.push(
      {type:"building",x:43,y:35,w:3.7,d:2.8,h:68,label:"DELSU",roof:"#d6c18e"},
      {type:"building",x:24,y:27,w:2.4,d:1.7,h:42,label:"MARKET",roof:"#b96f4c"},
      {type:"building",x:65,y:33,w:2.5,d:1.7,h:36,label:"TOWN CENTRE",roof:"#9eae8d"}
    );
    for(let x=5;x<82;x+=2)for(let y=5;y<67;y+=2)if(rand()>.87)this.trees.push({type:"tree",x:x+rand(),y:y+rand(),dead:false});
    for(const z of zones)z.label=true;
  }
  tileAt(x,y){
    if((x>74&&x<81&&y>3&&y<69)||(x>71&&x<78&&y>28&&y<36))return "water";
    const mainRoad=(Math.abs(y-25)<1.1)||(Math.abs(x-31)<1.1)||(Math.abs(y-48)<.8)||(Math.abs(x-57)<.8);
    const branchRoad=(x>8&&x<74&&y%9<1.2)||(y>8&&y<64&&x%12<1.1);
    return mainRoad||branchRoad?"road":"grass";
  }
  toggleReality(){this.reality=this.reality==="normal"?"zombie":"normal";this.buildings.forEach(b=>{if(b.label)return;b.worn=this.reality==="zombie";});this.trees.forEach(t=>t.dead=this.reality==="zombie");}
}