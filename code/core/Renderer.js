export class IsometricRenderer {
  constructor(canvas){
    this.canvas=canvas; this.ctx=canvas.getContext("2d",{alpha:false});
    this.tileW=56; this.tileH=28; this.dpr=1;
    this.palette={grass:"#657b55",grass2:"#70875e",road:"#b4a58a",water:"#397f88",line:"#d8c99f"};
    this.resize();
    addEventListener("resize",()=>this.resize());
  }
  resize(){
    const r=this.canvas.getBoundingClientRect(); this.dpr=Math.min(devicePixelRatio||1,2);
    this.canvas.width=Math.max(1,Math.floor(r.width*this.dpr));
    this.canvas.height=Math.max(1,Math.floor(r.height*this.dpr));
    this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
    this.width=r.width; this.height=r.height;
  }
  worldToScreen(x,y,camera){
    return {x:(x-y)*this.tileW/2-camera.x*0+this.width/2-(camera.x-camera.y)*this.tileW/2,
      y:(x+y)*this.tileH/2-this.height/2-(camera.x+camera.y)*this.tileH/2};
  }
  screenToWorld(sx,sy){
    const a=(sx*2/this.tileW), b=(sy*2/this.tileH);
    return {x:(a+b)/2,y:(b-a)/2};
  }
  polygon(points,fill,stroke=null){
    const c=this.ctx;c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
  }
  diamond(x,y,fill){
    const p=this.worldToScreen(x,y,this.camera);
    this.polygon([{x:p.x,y:p.y-this.tileH/2},{x:p.x+this.tileW/2,y:p.y},{x:p.x,y:p.y+this.tileH/2},{x:p.x-this.tileW/2,y:p.y}],fill);
  }
  drawTile(x,y,kind){
    const p=this.worldToScreen(x,y,this.camera), c=this.ctx;
    if(p.x < -this.tileW || p.x>this.width+this.tileW || p.y < -this.tileH || p.y>this.height+this.tileH)return;
    const col=kind==="water"?this.palette.water:kind==="road"?this.palette.road:((x*7+y*11)%5===0?this.palette.grass2:this.palette.grass);
    this.polygon([{x:p.x,y:p.y-this.tileH/2},{x:p.x+this.tileW/2,y:p.y},{x:p.x,y:p.y+this.tileH/2},{x:p.x-this.tileW/2,y:p.y}],col);
    if(kind==="road"){c.strokeStyle="#cbbd9f";c.lineWidth=1;c.beginPath();c.moveTo(p.x-this.tileW/2,p.y);c.lineTo(p.x,p.y+this.tileH/2);c.stroke();}
  }
  drawBuilding(o){
    const p=this.worldToScreen(o.x,o.y,this.camera),c=this.ctx,w=o.w||1.25,d=o.d||1.15,h=o.h||28;
    if(p.x < -100||p.x>this.width+100||p.y < -130||p.y>this.height+100)return;
    const hw=w*this.tileW/2, hd=d*this.tileW/2, base=this.tileH/2;
    const roof=[{x:p.x,y:p.y-h},{x:p.x+hw,y:p.y-h+hd*.45},{x:p.x,y:p.y-h+hd},{x:p.x-hw,y:p.y-h+hd*.45}];
    const left=[{x:p.x-hw,y:p.y-h+hd*.45},{x:p.x,y:p.y-h+hd},{x:p.x,y:p.y+base+hd},{x:p.x-hw,y:p.y+base+hd*.45}];
    const right=[{x:p.x+hw,y:p.y-h+hd*.45},{x:p.x,y:p.y-h+hd},{x:p.x,y:p.y+base+hd},{x:p.x+hw,y:p.y+base+hd*.45}];
    const worn=o.worn;
    this.polygon(left,worn?"#55524a":o.wall||"#c58d62");this.polygon(right,worn?"#393d3b":o.side||"#96664d");
    this.polygon(roof,worn?"#4c514b":o.roof||"#bd7651");
    c.fillStyle=worn?"#202c2c":"#3b5260";c.fillRect(p.x-hw*.25,p.y-h*.12,Math.max(5,hw*.5),Math.max(8,h*.45));
    if(o.label){c.fillStyle="#f6e8ca";c.font="bold 10px system-ui";c.textAlign="center";c.fillText(o.label,p.x,p.y-h-7);}
  }
  drawTree(o){
    const p=this.worldToScreen(o.x,o.y,this.camera),c=this.ctx;
    if(p.x < -40||p.x>this.width+40||p.y < -90||p.y>this.height+60)return;
    c.fillStyle="#614b35";c.fillRect(p.x-3,p.y-18,6,20);
    c.fillStyle=o.dead?"#4a5144":"#315f43";
    for(let i=0;i<3;i++){c.beginPath();c.ellipse(p.x+(i-1)*7,p.y-25-i*5,13-i*2,16-i*2,0,0,Math.PI*2);c.fill();}
  }
  drawPlayer(player){
    const p=this.worldToScreen(player.x,player.y,this.camera),c=this.ctx;
    c.fillStyle="rgba(0,0,0,.28)";c.beginPath();c.ellipse(p.x,p.y+5,13,6,0,0,Math.PI*2);c.fill();
    c.fillStyle="#d7a477";c.beginPath();c.arc(p.x,p.y-23,7,0,Math.PI*2);c.fill();
    c.fillStyle="#26364c";c.fillRect(p.x-7,p.y-18,14,18);
    c.fillStyle="#e1c39a";c.fillRect(p.x-6,p.y-2,5,10);c.fillRect(p.x+2,p.y-2,5,10);
    c.fillStyle="#f2d4a0";c.fillRect(p.x-8,p.y-18,16,3);
  }
  drawWorldLabels(world){
    const c=this.ctx;
    for(const z of world.zones){
      const p=this.worldToScreen(z.x+z.w/2,z.y+z.h/2,this.camera);
      if(p.x>-100&&p.x<this.width+100&&p.y>-50&&p.y<this.height+50){
        c.save();c.textAlign="center";c.font="700 11px system-ui";c.fillStyle="rgba(245,239,211,.78)";
        c.shadowColor="#1b2b22";c.shadowBlur=5;c.fillText(z.name,p.x,p.y);c.restore();
      }
    }
    const river=this.worldToScreen(77,36,this.camera);
    c.save();c.translate(river.x,river.y);c.rotate(-.72);c.textAlign="center";c.font="700 10px system-ui";c.fillStyle="#d7e7df";c.shadowColor="#183b42";c.shadowBlur=5;c.fillText("RIVER ETHIOPE",0,0);c.restore();
    c.fillStyle="rgba(245,239,211,.62)";c.font="9px system-ui";c.textAlign="right";c.fillText("PLAYABLE SCHEMATIC · NOT TO SCALE",this.width-16,this.height-48);
  }
  render(world,player,camera){
    this.camera=camera;const c=this.ctx;
    c.fillStyle=world.reality==="zombie"?"#18231f":"#a9c1b1";c.fillRect(0,0,this.width,this.height);
    const minX=Math.max(0,Math.floor(camera.x-30)),maxX=Math.min(world.width,Math.ceil(camera.x+30));
    const minY=Math.max(0,Math.floor(camera.y-30)),maxY=Math.min(world.height,Math.ceil(camera.y+30));
    for(let sum=minX+minY;sum<=maxX+maxY;sum++){
      for(let x=minX;x<=maxX;x++){const y=sum-x;if(y>=minY&&y<=maxY)this.drawTile(x,y,world.tileAt(x,y));}
    }
    const items=[...world.trees,...world.buildings,{...player,type:"player"}].sort((a,b)=>(a.x+a.y)-(b.x+b.y));
    for(const o of items){if(o.type==="tree")this.drawTree(o);else if(o.type==="player")this.drawPlayer(player);else this.drawBuilding(o);}\n    this.drawWorldLabels(world);
    c.fillStyle="rgba(15,20,25,.72)";c.fillRect(14,this.height-36,230,22);
    c.fillStyle="#f1eadb";c.font="11px system-ui";c.textAlign="left";
    c.fillText(world.reality==="zombie"?"ZOMBIE ABRAKA  /  SURVIVAL REALITY":"NORMAL ABRAKA  /  EVERYDAY LIFE",24,this.height-21);
  }
}