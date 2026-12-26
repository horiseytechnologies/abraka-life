// Automated NPC entity. Uses the same stable action and animation IDs as the player.
export class NPC {
  constructor({id,assetId="npc_default",name="Resident",x=10,y=10,behavior="wander",speed=2.1,capabilities=[],target=null}={}) {
    this.id=id;this.assetId=assetId;this.type="npc";this.name=name;this.x=x;this.y=y;this.speed=speed;this.behavior=behavior;
    this.facing="south";this.direction="south";this.moving=false;this.animationState="anim_idle";
    this.capabilities=capabilities.length?capabilities:["move","walk","run","talk","interact","pickup","drop","use_item","equip","eat","drink","trade","give","receive","unarmed_combat","weapon_combat","shoot","reload","set_trap","gather","harvest","craft","forge","build","repair","work","sleep","follow","flee"];
    this.target=target;this.thinkTimer=0;this.waitTimer=0;
  }
  update(dt,player,bounds) {
    this.thinkTimer-=dt;this.waitTimer=Math.max(0,this.waitTimer-dt);
    if(this.behavior==="follow_player"&&player)this.target={x:player.x-1,y:player.y-1};
    else if(["guard","merchant","civilian_routine"].includes(this.behavior)){if(this.thinkTimer<=0){this.target=null;this.waitTimer=1.5+Math.random()*3;this.thinkTimer=2;}}
    else if(this.behavior==="patrol"&&(!this.target||Math.hypot(this.target.x-this.x,this.target.y-this.y)<.6||this.thinkTimer<=0)){this.target={x:Math.max(1,Math.min(bounds.width-1,this.x+(Math.random()-.5)*12)),y:Math.max(1,Math.min(bounds.height-1,this.y+(Math.random()-.5)*12))};this.thinkTimer=8;}
    else if(this.behavior==="wander"&&(!this.target||Math.hypot(this.target.x-this.x,this.target.y-this.y)<.5||this.thinkTimer<=0)){this.target={x:Math.max(1,Math.min(bounds.width-1,this.x+(Math.random()-.5)*8)),y:Math.max(1,Math.min(bounds.height-1,this.y+(Math.random()-.5)*8))};this.thinkTimer=5+Math.random()*5;}
    if(!this.target||this.waitTimer>0){this.moving=false;this.animationState="anim_idle";return;}
    let dx=this.target.x-this.x,dy=this.target.y-this.y,len=Math.hypot(dx,dy);if(len<.08){this.target=null;this.moving=false;this.animationState="anim_idle";return;}
    dx/=len;dy/=len;this.x=Math.max(1,Math.min(bounds.width-1,this.x+dx*this.speed*dt));this.y=Math.max(1,Math.min(bounds.height-1,this.y+dy*this.speed*dt));
    this.moving=true;this.animationState="anim_walk";const ax=Math.abs(dx),ay=Math.abs(dy);
    this.direction=ax<.25?(dy<0?"north":"south"):ay<.25?(dx<0?"west":"east"):dy<0?(dx<0?"north_west":"north_east"):(dx<0?"south_west":"south_east");this.facing=this.direction;
  }
}