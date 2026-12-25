export class Camera {
  constructor(){ this.x=45; this.y=35; this.zoom=1; }
  follow(target, bounds){
    this.x += (target.x-this.x)*0.12;
    this.y += (target.y-this.y)*0.12;
    this.x=Math.max(0,Math.min(bounds.width,this.x));
    this.y=Math.max(0,Math.min(bounds.height,this.y));
  }
  screenToWorld(sx,sy,canvas,projection){
    const p=projection.screenToWorld(sx-canvas.width/2,sy-canvas.height/2);
    return {x:p.x+this.x,y:p.y+this.y};
  }
}