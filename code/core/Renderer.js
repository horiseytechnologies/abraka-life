export class IsometricRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.tileW = 64;
    this.tileH = 32;
    this.dpr = 1;
    this.camera = { x: 0, y: 0 };
    this.palette = {
      grass: "#71845f",
      grass2: "#788b65",
      road: "#b9ad96",
      water: "#397f88",
      dirt: "#8b8067"
    };
    this.resize();
    addEventListener("resize", () => this.resize());
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(rect.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.width = rect.width;
    this.height = rect.height;
  }

  worldToScreen(x, y, camera = this.camera) {
    return {
      x: this.width / 2 + ((x - y) - (camera.x - camera.y)) * this.tileW / 2,
      y: this.height / 2 + ((x + y) - (camera.x + camera.y)) * this.tileH / 2
    };
  }

  screenToWorld(screenX, screenY, camera = this.camera) {
    const a = (screenX - this.width / 2) * 2 / this.tileW + camera.x - camera.y;
    const b = (screenY - this.height / 2) * 2 / this.tileH + camera.x + camera.y;
    return { x: (a + b) / 2, y: (b - a) / 2 };
  }

  polygon(points, fill, stroke = null, lineWidth = 1) {
    const ctx = this.ctx;
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  tileCorners(x, y) {
    const center = this.worldToScreen(x, y);
    return [
      { x: center.x, y: center.y - this.tileH / 2 },
      { x: center.x + this.tileW / 2, y: center.y },
      { x: center.x, y: center.y + this.tileH / 2 },
      { x: center.x - this.tileW / 2, y: center.y }
    ];
  }

  drawTile(x, y, kind) {
    const center = this.worldToScreen(x, y);
    if (center.x < -this.tileW || center.x > this.width + this.tileW ||
        center.y < -this.tileH || center.y > this.height + this.tileH) return;

    let fill = this.palette.grass;
    if (kind === "water") fill = this.palette.water;
    else if (kind === "road") fill = this.palette.road;
    else if (kind === "dirt") fill = this.palette.dirt;
    else if ((x * 7 + y * 11) % 7 === 0) fill = this.palette.grass2;

    // Adjacent diamonds meet edge-to-edge. No per-tile grid lines.
    this.polygon(this.tileCorners(x, y), fill);
  }

  drawRegisteredSprite(assetId, ground, animationName = "anim_idle", direction = "south", opacityMultiplier = 1) {
    const asset = this.assetLoader?.get(assetId);
    const image = this.assetLoader?.getImage(assetId, (asset?.animations?.[animationName]?.directions?.[direction] || {}).spriteSheet);
    if (!asset || !image) return false;
    const fw = Math.max(1, Number(asset.frameWidth) || image.naturalWidth);
    const fh = Math.max(1, Number(asset.frameHeight) || image.naturalHeight);
    const columns = Math.max(1, Number(asset.columns) || Math.floor(image.naturalWidth / fw));
    const animations = asset.animations || {};
    const action = animations[animationName] || animations.anim_idle || animations.idle || {};
    const directional = action.directions || {};
    const clip = directional[direction] || directional.south || action;
    const frames = Math.max(1, Number(clip.frames) || 1);
    const fps = Math.max(0, Number(clip.fps) || 0);
    const startFrame = Math.max(0, Number(clip.startFrame) || 0);
    const rawFrame = fps ? Math.floor(performance.now() / 1000 * fps) : 0;
    const frame = clip.loop === false ? Math.min(frames - 1, rawFrame) : rawFrame % frames;
    const row = Math.max(0, Number(clip.row) || 0);
    const sx = ((startFrame + frame) % columns) * fw;
    const sy = row * fh;
    const scale = Math.max(.05, Number(asset.scale) || 1);
    const width = fw * scale;
    const height = fh * scale;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, Number(asset.opacity ?? 1) * opacityMultiplier));
    if (asset.tint) ctx.filter = asset.tint;
    ctx.drawImage(image, sx, sy, fw, fh,
      ground.x + (Number(asset.offsetX) || 0) - width * (Number(asset.anchorX) ?? .5),
      ground.y + (Number(asset.offsetY) || 0) - height * (Number(asset.anchorY) ?? .9),
      width, height);
    ctx.restore();
    return true;
  }

  drawBuilding(building) {
    const width = building.w || 1;
    const depth = building.d || 1;
    const height = building.h || 28;
    // Building x/y remain the footprint centre, matching the world data.
    const x = building.x - width / 2;
    const y = building.y - depth / 2;

    // Four footprint corners in map space, projected through the same transform
    // as the ground. This keeps the building aligned with the isometric streets.
    const nw = this.worldToScreen(x, y);
    const ne = this.worldToScreen(x + width, y);
    const se = this.worldToScreen(x + width, y + depth);
    const sw = this.worldToScreen(x, y + depth);
    const lift = point => ({ x: point.x, y: point.y - height });
    const roofNW = lift(nw);
    const roofNE = lift(ne);
    const roofSE = lift(se);
    const roofSW = lift(sw);

    if (se.x < -120 || sw.x > this.width + 120 ||
        nw.y > this.height + 160 || roofNW.y < -180) return;

    if(building.visible===false){
      if(!this.editorMode)return;
      const ctx=this.ctx,selected=building.id===this.selectedBuildingId;
      ctx.save();
      ctx.beginPath();ctx.moveTo(nw.x,nw.y);ctx.lineTo(ne.x,ne.y);ctx.lineTo(se.x,se.y);ctx.lineTo(sw.x,sw.y);ctx.closePath();
      ctx.fillStyle=selected?"rgba(255,226,112,.10)":"rgba(15,24,18,.025)";ctx.fill();
      ctx.setLineDash(selected?[]:[6,4]);ctx.strokeStyle=selected?"#ffe270":"rgba(245,238,194,.82)";
      ctx.lineWidth=selected?3:2;ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle="#fff0c2";ctx.font="700 9px system-ui";ctx.textAlign="center";ctx.shadowColor="#101713";ctx.shadowBlur=5;
      ctx.fillText("HIDDEN · "+building.id,(nw.x+ne.x+se.x+sw.x)/4,(nw.y+ne.y+se.y+sw.y)/4+3);
      ctx.restore();return;
    }
    const worn = Boolean(building.worn);
    const frontLeft = worn ? "#655b50" : (building.wall || "#bd8d69");
    const frontRight = worn ? "#454b47" : (building.side || "#987057");
    const assetKey = String(building.assetId || "").toLowerCase();
    const roofColor = worn ? "#55594f" : (building.roof || (assetKey.includes("red-roof") || assetKey.includes("security-post") ? "#a94736" : assetKey.includes("apartment") ? "#a9a18b" : "#c8b783"));
    const spriteDrawn = this.drawRegisteredSprite(
      building.assetId || "building_default",
      this.worldToScreen(building.x, building.y),
      "anim_idle",
      "south"
    );

    if (!spriteDrawn) {
      // Procedural placeholder remains until a registered building sprite is supplied.
      this.polygon([roofSW, roofSE, se, sw], frontRight);
    this.polygon([roofNW, roofSW, sw, nw], frontLeft);
    this.polygon([roofNE, roofSE, se, ne], frontRight);

    // A single continuous roof plane, not a flat rectangle.
    this.polygon([roofNW, roofNE, roofSE, roofSW], roofColor, "rgba(48,48,39,.16)", 1);

    // Simple facade details are attached to the wall planes and remain placeholders
    // until proper building sprites are supplied.
    if (!worn) {
      const doorTop = {
        x: (sw.x + se.x) / 2,
        y: (sw.y + se.y) / 2 - Math.min(19, height * .42)
      };
      const doorBottom = { x: doorTop.x, y: (sw.y + se.y) / 2 - 1 };
      this.polygon([
        { x: doorTop.x - 5, y: doorTop.y },
        { x: doorTop.x + 5, y: doorTop.y },
        { x: doorBottom.x + 5, y: doorBottom.y },
        { x: doorBottom.x - 5, y: doorBottom.y }
      ], "#46545b");

      // A distinct small guard kiosk is drawn for the security-post bungalow
      // while dedicated isometric artwork is still being produced.
      if (assetKey.includes("security-post")) {
        const gx = x + width * 0.58, gy = y + depth * 0.56, gw = 0.34, gd = 0.34, gh = 9;
        const a = this.worldToScreen(gx, gy), b = this.worldToScreen(gx + gw, gy);
        const c = this.worldToScreen(gx + gw, gy + gd), d = this.worldToScreen(gx, gy + gd);
        const liftGuard = p => ({ x: p.x, y: p.y - gh });
        const ra = liftGuard(a), rb = liftGuard(b), rc = liftGuard(c), rd = liftGuard(d);
        this.polygon([rd, rc, c, d], "#775846");
        this.polygon([ra, rd, d, a], "#a17a5b");
        this.polygon([rb, rc, c, b], "#684d3c");
        this.polygon([ra, rb, rc, rd], "#8e3930", "#4d3029", 1);
      }
      }
    }

    // Selection stays on the ground footprint, whether the building uses art or a placeholder.
    if (this.editorMode && building.id === this.selectedBuildingId) {
      this.polygon([nw, ne, se, sw], "rgba(255,226,112,.18)", "#ffe270", 3);
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = "#fff0a6";
      ctx.font = "700 10px system-ui";
      ctx.textAlign = "center";
      ctx.shadowColor = "#101713";
      ctx.shadowBlur = 5;
      ctx.fillText(building.id, (nw.x+ne.x+se.x+sw.x)/4, (nw.y+ne.y+se.y+sw.y)/4+4);
      ctx.restore();
    }

    if (building.label) {
      const labelPoint = {
        x: (roofNW.x + roofNE.x + roofSE.x + roofSW.x) / 4,
        y: (roofNW.y + roofNE.y + roofSE.y + roofSW.y) / 4 - 8
      };
      const ctx = this.ctx;
      ctx.save();
      ctx.fillStyle = "#f6e8ca";
      ctx.font = "700 10px system-ui";
      ctx.textAlign = "center";
      ctx.shadowColor = "#29352c";
      ctx.shadowBlur = 4;
      ctx.fillText(building.label, labelPoint.x, labelPoint.y);
      ctx.restore();
    }
  }

  drawTree(tree) {
    const ground = this.worldToScreen(tree.x, tree.y);
    const ctx = this.ctx;
    if (ground.x < -60 || ground.x > this.width + 60 ||
        ground.y < -110 || ground.y > this.height + 70) return;

    // The trunk terminates exactly at the tree's map-space ground anchor.
    ctx.fillStyle = "#594735";
    ctx.beginPath();
    ctx.moveTo(ground.x - 4, ground.y);
    ctx.lineTo(ground.x - 3, ground.y - 28);
    ctx.lineTo(ground.x + 3, ground.y - 28);
    ctx.lineTo(ground.x + 4, ground.y);
    ctx.closePath();
    ctx.fill();

    if (this.drawRegisteredSprite(tree.assetId || "tree_default", ground, "idle")) return;

    const foliage = tree.dead ? "#626451" : "#315d43";
    ctx.fillStyle = foliage;
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y - 39, 15, 21, -.18, 0, Math.PI * 2);
    ctx.ellipse(ground.x - 9, ground.y - 31, 11, 15, .35, 0, Math.PI * 2);
    ctx.ellipse(ground.x + 9, ground.y - 32, 11, 15, -.35, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPlayer(player, opacity = 1) {
    const ground = this.worldToScreen(player.x, player.y);
    const ctx = this.ctx;

    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y + 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Registered artwork takes priority; keep procedural fallback until art is supplied.
    if (this.drawRegisteredSprite(player.assetId || "player_default", ground, player.animationState || "anim_idle", player.direction || "south", opacity)) return;
    ctx.save();ctx.globalAlpha=opacity;
    ctx.fillStyle = "#26364c";
    ctx.fillRect(ground.x - 6, ground.y - 23, 12, 18);
    ctx.fillStyle = "#d7a477";
    ctx.beginPath();
    ctx.arc(ground.x, ground.y - 29, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e1c39a";
    ctx.fillRect(ground.x - 5, ground.y - 6, 4, 6);
    ctx.fillRect(ground.x + 1, ground.y - 6, 4, 6);
    ctx.fillStyle = "#e8d6ad";
    ctx.fillRect(ground.x - 7, ground.y - 23, 14, 3);
    ctx.restore();
  }

  drawNPC(npc) {
    const ground=this.worldToScreen(npc.x,npc.y),ctx=this.ctx;
    if(this.drawRegisteredSprite(npc.assetId||"npc_default",ground,npc.animationState||"anim_idle",npc.direction||"south"))return;
    ctx.fillStyle="rgba(0,0,0,.22)";ctx.beginPath();ctx.ellipse(ground.x,ground.y+2,8,3,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#8c654c";ctx.fillRect(ground.x-5,ground.y-19,10,14);ctx.fillStyle="#d7a477";ctx.beginPath();ctx.arc(ground.x,ground.y-24,5,0,Math.PI*2);ctx.fill();
  }

  drawEditorEntity(object) {
    const p=this.worldToScreen(object.x,object.y),ctx=this.ctx;
    ctx.save();ctx.textAlign="center";ctx.lineWidth=1.5;
    ctx.fillStyle="rgba(0,0,0,.25)";ctx.beginPath();ctx.ellipse(p.x,p.y+2,9,4,0,0,Math.PI*2);ctx.fill();
    if(this.drawRegisteredSprite(object.assetId||"item_pickup_default",p,object.animationState||"anim_idle",object.direction||"south")){ctx.restore();return;}
    const kind=object.entityType||"item";
    if(kind==="coin"){ctx.fillStyle="#e7bd42";ctx.strokeStyle="#8b6820";ctx.beginPath();ctx.arc(p.x,p.y-8,7,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle="#76551b";ctx.font="bold 9px system-ui";ctx.fillText("$",p.x,p.y-5);}
    else if(kind==="vehicle"){ctx.fillStyle="#527c91";ctx.strokeStyle="#d4d9ce";ctx.fillRect(p.x-13,p.y-13,26,12);ctx.strokeRect(p.x-13,p.y-13,26,12);ctx.fillStyle="#202b2c";ctx.fillRect(p.x-9,p.y-4,6,5);ctx.fillRect(p.x+4,p.y-4,6,5);}
    else if(kind==="obstacle"){ctx.fillStyle="#8b765d";ctx.strokeStyle="#493d30";ctx.fillRect(p.x-8,p.y-15,16,15);ctx.strokeRect(p.x-8,p.y-15,16,15);}
    else if(kind==="zombie"){ctx.fillStyle="#718c62";ctx.fillRect(p.x-5,p.y-19,10,14);ctx.fillStyle="#a2b18a";ctx.beginPath();ctx.arc(p.x,p.y-24,5,0,Math.PI*2);ctx.fill();}
    else if(kind==="weapon"||kind==="food"||kind==="item"){ctx.fillStyle=kind==="food"?"#c78b4c":"#b9b8a8";ctx.fillRect(p.x-5,p.y-13,10,10);ctx.strokeStyle="#333";ctx.strokeRect(p.x-5,p.y-13,10,10);}
    else if(kind==="tree"){ctx.fillStyle="#426f4c";ctx.beginPath();ctx.arc(p.x,p.y-18,10,0,Math.PI*2);ctx.fill();ctx.fillStyle="#70513b";ctx.fillRect(p.x-2,p.y-12,4,12);}
    else if(kind==="building"){ctx.fillStyle="#b78e68";ctx.fillRect(p.x-12,p.y-25,24,25);ctx.fillStyle="#c8b783";ctx.beginPath();ctx.moveTo(p.x-15,p.y-25);ctx.lineTo(p.x,p.y-36);ctx.lineTo(p.x+15,p.y-25);ctx.closePath();ctx.fill();}
    else {ctx.fillStyle="#8d735f";ctx.fillRect(p.x-5,p.y-19,10,14);ctx.fillStyle="#d5a77c";ctx.beginPath();ctx.arc(p.x,p.y-24,5,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle="#f7f0d9";ctx.font="9px system-ui";ctx.fillText(object.name||object.id,p.x,p.y+14);ctx.restore();
  }

  drawWorldLabels(world) {
    const ctx = this.ctx;
    for (const zone of world.zones) {
      const point = this.worldToScreen(zone.x + zone.w / 2, zone.y + zone.h / 2);
      if (point.x > -100 && point.x < this.width + 100 &&
          point.y > -50 && point.y < this.height + 50) {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "700 11px system-ui";
        ctx.fillStyle = "rgba(245,239,211,.82)";
        ctx.shadowColor = "#1b2b22";
        ctx.shadowBlur = 5;
        ctx.fillText(zone.name, point.x, point.y);
        ctx.restore();
      }
    }
    ctx.fillStyle = "rgba(245,239,211,.58)";
    ctx.font = "9px system-ui";
    ctx.textAlign = "right";
    ctx.fillText("SCHEMATIC MAP · ART PLACEHOLDERS", this.width - 16, this.height - 48);
  }

  render(world, player, camera) {
    this.camera = camera;
    this.editorMode = Boolean(world.editorMode);
    this.selectedBuildingId = world.selectedBuildingId || null;
    const ctx = this.ctx;
    ctx.fillStyle = world.reality === "zombie" ? "#18231f" : "#a9c1b1";
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw visible map tiles in diagonal order so the diamond plane has no seams.
    const radius = Math.ceil(Math.max(this.width / this.tileW, this.height / this.tileH)) + 4;
    const minX = Math.max(0, Math.floor(camera.x - radius));
    const maxX = Math.min(world.width, Math.ceil(camera.x + radius));
    const minY = Math.max(0, Math.floor(camera.y - radius));
    const maxY = Math.min(world.height, Math.ceil(camera.y + radius));

    for (let sum = minX + minY; sum <= maxX + maxY; sum++) {
      for (let x = minX; x <= maxX; x++) {
        const y = sum - x;
        if (y >= minY && y <= maxY) this.drawTile(x, y, world.tileAt(x, y));
      }
    }

    const renderBuildings=world.buildingsHidden?[]:world.buildings.map(building=>building.id===world.movingBuildingId&&world.buildingMovePreview?{...building,x:world.buildingMovePreview.x,y:world.buildingMovePreview.y}:building);
    const playerGround=this.worldToScreen(player.x,player.y,camera);
    const playerAsset=this.assetLoader?.get(player.assetId||"player_default");
    const playerWidth=(Number(playerAsset?.frameWidth)||64)*(Number(playerAsset?.scale)||1);
    const playerHeight=(Number(playerAsset?.frameHeight)||64)*(Number(playerAsset?.scale)||1);
    const playerAnchorX=Number.isFinite(Number(playerAsset?.anchorX))?Number(playerAsset.anchorX):.5;
    const playerAnchorY=Number.isFinite(Number(playerAsset?.anchorY))?Number(playerAsset.anchorY):.9;
    const playerBox={left:playerGround.x-playerWidth*playerAnchorX,right:playerGround.x+playerWidth*(1-playerAnchorX),top:playerGround.y-playerHeight*playerAnchorY,bottom:playerGround.y+playerHeight*(1-playerAnchorY)};
    const playerOccluded=renderBuildings.some(building=>{
      if(building.visible===false||(building.x+building.y)<=(player.x+player.y))return false;
      const w=building.w||1,d=building.d||1,x=building.x-w/2,y=building.y-d/2,h=building.h||28;
      const corners=[this.worldToScreen(x,y,camera),this.worldToScreen(x+w,y,camera),this.worldToScreen(x+w,y+d,camera),this.worldToScreen(x,y+d,camera)];
      const left=Math.min(...corners.map(p=>p.x)),right=Math.max(...corners.map(p=>p.x)),top=Math.min(...corners.map(p=>p.y))-h,bottom=Math.max(...corners.map(p=>p.y));
      return playerBox.right>left&&playerBox.left<right&&playerBox.bottom>top&&playerBox.top<bottom;
    });
    const renderables = [
      ...world.trees,
      ...renderBuildings,
      ...(world.npcs||[]),
      ...(world.editorEntities||[])
    ].sort((a, b) => (a.x + a.y) - (b.x + b.y));

    for (const object of renderables) {
      if (object.type === "tree") this.drawTree(object);
      else if (object.type === "npc") this.drawNPC(object);
      else if (object.type === "editor_entity") this.drawEditorEntity(object);
      else this.drawBuilding(object);
    }
    // Draw the player last at reduced opacity when a foreground building overlaps them.
    this.drawPlayer(player,playerOccluded ? .42 : 1);

    if(world.buildingMovePreview){
      const preview=world.buildingMovePreview;
      const moving=world.buildings.find(building=>building.id===world.movingBuildingId);
      if(moving){
        const width=moving.w||1,depth=moving.d||1;
        const x=preview.x-width/2,y=preview.y-depth/2;
        const footprint=[this.worldToScreen(x,y),this.worldToScreen(x+width,y),this.worldToScreen(x+width,y+depth),this.worldToScreen(x,y+depth)];
        this.polygon(footprint,preview.valid?"rgba(119,235,165,.30)":"rgba(255,105,105,.30)",preview.valid?"#8cffb4":"#ff7777",3);
      }
    }

    if(world.expansionPreview){
      const r=world.expansionPreview;
      const corners=[
        this.worldToScreen(r.minX-.5,r.minY-.5,camera),
        this.worldToScreen(r.maxX+.5,r.minY-.5,camera),
        this.worldToScreen(r.maxX+.5,r.maxY+.5,camera),
        this.worldToScreen(r.minX-.5,r.maxY+.5,camera)
      ];
      this.polygon(corners,"rgba(113,190,218,.22)","#d7f2ff",2);
    }
    if(world.editorMode)this.polygon(this.tileCorners(world.editorCursor.x,world.editorCursor.y),"rgba(255,255,255,.16)","#fff2b5",2);
    this.drawWorldLabels(world);
    ctx.fillStyle = "rgba(15,20,25,.72)";
    ctx.fillRect(14, this.height - 36, 230, 22);
    ctx.fillStyle = "#f1eadb";
    ctx.font = "11px system-ui";
    ctx.textAlign = "left";
    ctx.fillText(
      world.reality === "zombie"
        ? "ZOMBIE ABRAKA / SURVIVAL REALITY"
        : "NORMAL ABRAKA / EVERYDAY LIFE",
      24,
      this.height - 21
    );
  }
}
