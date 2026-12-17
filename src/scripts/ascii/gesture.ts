function smooth(t: number) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}

// Take points from the same red cup and green arm masks as the room shader.
// Read columns in order so neighbouring letters keep travelling together.
function origins(mask: HTMLCanvasElement, left: boolean) {
  const x = left ? 1850 : 1990, y = left ? 1190 : 1080;
  const width = left ? 320 : 480, height = left ? 220 : 180;
  const data = mask.getContext('2d')!.getImageData(x-1180,y-830,width,height).data;
  const points = [];
  for (let col=0; col<width; col+=4) {
    for (let row=0; row<height; row+=6) {
      if (data[(row*width+col)*4 + (left ? 0 : 1)] > 128) {
        points.push({x:x+col-2043, y:y+row-1184});
      }
    }
  }
  return points;
}

// Use twice the 700 × 580 drawing coordinates. The aligned gap is (670,544).
export function gestureType(mask: HTMLCanvasElement, atlas: HTMLCanvasElement, hands: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'letter-flight';
  canvas.setAttribute('aria-hidden','true');
  canvas.width = 1400;
  canvas.height = 1160;
  const ctx = canvas.getContext('2d')!;
  const sample = document.createElement('canvas');
  const grid = sample.getContext('2d',{willReadFrequently:true})!;
  const halves = Array.from(hands.querySelectorAll('img'), (image, index) => {
    const left = index === 0;
    const cols = left ? 67 : 73, rows = 29;
    sample.width = cols;
    sample.height = rows;
    grid.imageSmoothingQuality = 'high';
    grid.drawImage(image,0,0,cols,rows);
    const pixels = grid.getImageData(0,0,cols,rows).data;
    const source = origins(mask,left);
    const cells = [];
    for (let col=0; col<cols; col++) {
      for (let row=0; row<rows; row++) {
        const i = (row*cols+col)*4;
        if (pixels[i+3] < 65) continue;
        const tone = 1 - (.213*pixels[i]+.715*pixels[i+1]+.072*pixels[i+2])/255;
        const depth = (left ? cols-col-.5 : col+.5)/cols;
        const seed = Math.sin(col*73.3 + row*29.5)*.5+.5;
        cells.push({
          x:(left ? col-cols : col)*10+5, y:290+(row+.5)*460/rows,
          glyph:10*Math.round(Math.min(1,.07+tone*1.4)*(atlas.width/10-1)),
          alpha:pixels[i+3]/255 * Math.min(1,(1-depth)/.15),
          depth, seed,
        });
      }
    }
    return {left, cells:cells.map((cell,i) => ({
      ...cell, from:source[Math.floor(i*source.length/cells.length)],
    }))};
  });
  hands.append(canvas);
  canvas.hidden = true;

  function clear() {
    if (canvas.hidden) return;
    canvas.hidden = true;
    hands.style.removeProperty('--edge');
  }

  function draw(p:number, q:number, spread:number, pixelsPerUnit:number, cupScale:number, drop:number) {
    if (canvas.hidden) canvas.hidden = false;
    ctx.clearRect(0,0,1400,1160);
    // The same front drives the paper mask and the last line of blue type.
    const edge = (q-.012)/.115*1.18-.18;
    hands.style.setProperty('--edge',edge*100+'%');
    for (const {left,cells} of halves) {
      const sign = left ? -1 : 1;
      const scale = pixelsPerUnit * (left ? cupScale : 1);
      for (const c of cells) {
        const t = smooth((p-.85-.023*c.seed-.018*c.depth)/.096);
        const loose = 4*t*(1-t);
        const paint = smooth((edge+.18-c.depth)/.18);
        const alpha = c.alpha * (1-paint) * smooth((p-.837-.024*c.seed)/.043);
        if (alpha < .01) continue;
        const startX = c.from.x*scale;
        const startY = 544 + (c.from.y + (left ? drop : 0))*scale;
        // The cup sweeps under the gap. The upper hand takes the high arc.
        const x = startX + (c.x+sign*spread-startX)*t + sign*loose*(38+84*c.seed);
        const y = startY + (c.y-startY)*t - sign*loose*(30+72*c.seed+32*Math.sin(c.x*.013));
        const air = smooth((Math.hypot(x,y-544)-20)/24);
        ctx.globalAlpha = alpha * air;
        const blue = paint > 0 || (loose > .2 && c.seed < .6);
        const size = 1 + .24 * loose;
        ctx.drawImage(atlas,c.glyph,blue ? 16 : 0,10,16,
          Math.round(670+x-5*size),Math.round(y-8*size),10*size,16*size);
      }
    }
  }
  return { draw, clear, dispose:() => {clear(); canvas.remove();} };
}
