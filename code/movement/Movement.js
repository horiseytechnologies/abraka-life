export class Movement {
  constructor(){this.keys=new Set();this.joystick={x:0,y:0};}
  attach(){
    addEventListener("keydown",e=>{const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright","w","a","s","d"].includes(k)){this.keys.add(k);e.preventDefault();}});
    addEventListener("keyup",e=>this.keys.delete(e.key.toLowerCase()));
    addEventListener("blur",()=>this.keys.clear());
  }
  setJoystick(x,y){this.joystick={x,y};}
  update(player,dt,bounds){
    let x=this.joystick.x,y=this.joystick.y;
    if(this.keys.has("arrowleft")||this.keys.has("a"))x-=1;
    if(this.keys.has("arrowright")||this.keys.has("d"))x+=1;
    if(this.keys.has("arrowup")||this.keys.has("w"))y-=1;
    if(this.keys.has("arrowdown")||this.keys.has("s"))y+=1;
    const len=Math.hypot(x,y);if(len>1){x/=len;y/=len;}
    player.moving=len>.08;
    if(player.moving){const ax=Math.abs(x),ay=Math.abs(y);player.direction=ax<.25?(y<0?"north":"south"):ay<.25?(x<0?"west":"east"):y<0?(x<0?"north_west":"north_east"):(x<0?"south_west":"south_east");player.animationState="anim_walk";player.facing=player.direction;}else{player.animationState="anim_idle";}
    if(player.moving){
      const nextX=Math.max(1,Math.min(bounds.width-1,player.x+x*player.speed*dt));
      const nextY=Math.max(1,Math.min(bounds.height-1,player.y+y*player.speed*dt));
      if(typeof bounds.isBlocked!=="function"||!bounds.isBlocked(nextX,player.y,player))player.x=nextX;
      if(typeof bounds.isBlocked!=="function"||!bounds.isBlocked(player.x,nextY,player))player.y=nextY;
    }
  }
}