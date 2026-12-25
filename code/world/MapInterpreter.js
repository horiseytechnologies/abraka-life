const DEFAULT_PALETTE = [
  { kind: "grass", label: "Walkable / open ground", color: "#72b36b" },
  { kind: "road", label: "Roads", color: "#777777" },
  { kind: "water", label: "River / water", color: "#2789c7" },
  { kind: "building", label: "Buildings / houses", color: "#b87945" },
  { kind: "vegetation", label: "Trees / vegetation", color: "#24613b" },
  { kind: "landmark", label: "Important landmark", color: "#e5c84b" },
  { kind: "blocked", label: "Restricted / blocked", color: "#b94a48" }
];

const hexRgb = hex => {
  const value = hex.replace("#", "");
  return [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16));
};
const colorDistance = (a, b) => Math.sqrt((a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2);

export class MapInterpreter {
  static palette = DEFAULT_PALETTE;

  static interpret(imageData, options = {}) {
    const { data, width: sourceWidth, height: sourceHeight } = imageData;
    const cellSize = Math.max(1, Math.floor(options.cellSize || 8));
    const mapWidth = Math.ceil(sourceWidth / cellSize);
    const mapHeight = Math.ceil(sourceHeight / cellSize);
    const tolerance = Math.max(0, Math.min(441, Number(options.tolerance ?? 65)));
    const palette = (options.palette || DEFAULT_PALETTE).map(item => ({...item, rgb: hexRgb(item.color)}));
    const cells = [];
    const grid = Array.from({ length: mapHeight }, () => Array(mapWidth).fill(null));

    for (let gy = 0; gy < mapHeight; gy++) {
      for (let gx = 0; gx < mapWidth; gx++) {
        const sx = Math.min(sourceWidth - 1, gx * cellSize + Math.floor(cellSize / 2));
        const sy = Math.min(sourceHeight - 1, gy * cellSize + Math.floor(cellSize / 2));
        const index = (sy * sourceWidth + sx) * 4;
        const rgb = [data[index], data[index + 1], data[index + 2]];
        let nearest = null, nearestDistance = Infinity;
        for (const item of palette) {
          const distance = colorDistance(rgb, item.rgb);
          if (distance < nearestDistance) { nearest = item; nearestDistance = distance; }
        }
        if (nearest && nearestDistance <= tolerance) {
          grid[gy][gx] = nearest.kind;
          cells.push({ x: gx, y: gy, kind: nearest.kind });
        }
      }
    }

    const features = [];
    const visited = new Set();
    const key = (x,y) => `${x},${y}`;
    for (let y=0; y<mapHeight; y++) for (let x=0; x<mapWidth; x++) {
      const kind = grid[y][x];
      if (!kind || kind === "grass" || kind === "blocked" || visited.has(key(x,y))) continue;
      const queue=[[x,y]];
      let head=0,minX=x,maxX=x,minY=y,maxY=y,sumX=0,sumY=0,count=0;
      visited.add(key(x,y));
      while(head<queue.length){
        const [cx,cy]=queue[head++];count++;sumX+=cx;sumY+=cy;
        minX=Math.min(minX,cx);maxX=Math.max(maxX,cx);minY=Math.min(minY,cy);maxY=Math.max(maxY,cy);
        for(const [nx,ny] of [[cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]]){
          if(nx<0||ny<0||nx>=mapWidth||ny>=mapHeight||visited.has(key(nx,ny))||grid[ny][nx]!==kind)continue;
          visited.add(key(nx,ny));queue.push([nx,ny]);
        }
      }
      const prefix={building:"building",landmark:"landmark",vegetation:"vegetation",road:"road",water:"water"}[kind]||kind;
      const id=`${prefix}_${String(minX).padStart(3,"0")}_${String(minY).padStart(3,"0")}`;
      features.push({
        id, assetId: kind==="building"||kind==="landmark"?id:undefined, kind,
        x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1,
        center:{x:Number((sumX/count).toFixed(2)),y:Number((sumY/count).toFixed(2))},
        cellCount:count
      });
    }
    return {
      schemaVersion:1,
      coordinateSystem:"isometric-world-grid",
      dimensions:{width:mapWidth,height:mapHeight},
      source:{width:sourceWidth,height:sourceHeight,cellSize,tolerance,interpretation:"colour-coded raster interpretation; verify before publishing"},
      palette:palette.map(({kind,label,color})=>({kind,label,color})),
      cells,features,
      reviewRequired:true
    };
  }
}

export { DEFAULT_PALETTE };
