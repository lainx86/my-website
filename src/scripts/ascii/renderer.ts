const ramp = ' .,:;i!l+=/xt*oO08#%@';

function surface(width: number, height: number, read = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d', { willReadFrequently: read })!;
}

// Measure actual ink coverage rather than relying on the order of a particular font's glyphs.
export function measureInk(w: number, h: number) {
  const atlas = surface(w * ramp.length, h * 2, true);
  atlas.fillStyle = '#13140f';
  atlas.font = `${Math.ceil(w / .6)}px "IBM Plex Mono", monospace`;
  atlas.textBaseline = 'middle';
  atlas.textAlign = 'center';
  const order = [...ramp].map((letter, i) => {
    atlas.fillText(letter, (i + .5) * w, h * .51, w);
    const pixels = atlas.getImageData(i * w, 0, w, h).data;
    let area = 0;
    for (let j = 3; j < pixels.length; j += 4) area += pixels[j];
    return { letter, x: i * w, area };
  }).sort((a,b) => a.area - b.area);
  return { atlas, order };
}

export function alphabet(w: number, h: number) {
  const { atlas, order } = measureInk(w, h);
  atlas.drawImage(atlas.canvas, 0, h);
  atlas.globalCompositeOperation = 'source-atop';
  atlas.fillStyle = '#263f83';
  atlas.fillRect(0, h, atlas.canvas.width, h);
  const sorted = surface(w * ramp.length, h * 2);
  order.forEach(({x}, i) => {
    sorted.drawImage(atlas.canvas, x,0,w,h*2, i*w,0,w,h*2);
  });
  return sorted.canvas;
}

const unit = (n: number) => Math.max(0, Math.min(1, n));

// Sample once at character resolution. The mask and the moving type share a grid.
export function renderer(source: HTMLImageElement, ctx: CanvasRenderingContext2D, mode: string, pitch: number) {
  const { width, height } = ctx.canvas;
  const w = Math.max(3, Math.round(pitch), Math.ceil(width / 166));
  const h = Math.round(w * 1.6);
  const cols = Math.ceil(width / w);
  const rows = Math.ceil(height / h);
  const mask = surface(cols, rows, true);
  mask.imageSmoothingQuality = 'high';
  mask.drawImage(source, 0, 0, cols, rows);
  const pixels = mask.getImageData(0, 0, cols, rows).data;
  const matte = mask.createImageData(cols, rows);
  const atlas = alphabet(w, h);
  // Queue only visible glyphs, then draw them over the masked painting in one canvas.
  const glyphs = new Float32Array(cols * rows * 5);
  const hero = mode === 'hero';
  const fresco = mode === 'assembly' || mode === 'vault';
  const hands = mode === 'adam' || mode === 'creator' || mode === 'hand';
  const tableau = hero || mode === 'cup' || mode === 'crito';
  const column = mode === 'column';
  const cover = mode === 'cover';
  const cells: {i:number, x:number, y:number, px:number, py:number, edge:number, cut:number, tone:number, seed:number}[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = (row * cols + col) * 4;
      const x = (col + .5) / cols, y = (row + .5) / rows;
      const tone = 1 - (pixels[i] * .213 + pixels[i + 1] * .715 + pixels[i + 2] * .072) / 255;
      const seed = (Math.sin(col * 72.17 + row * 18.31) * 4237.56) % 1;
      if (!pixels[i + 3]) continue;
      let edge = .25, cut = x;
      if (hero) {
        cut = .41 + x * .34 - y * .81;
      } else if (mode === 'cup') {
        cut = x * .48 + y * .14 - .26;
      } else if (mode === 'crito') {
        cut = Math.min(.43 - y * .63, .81 - x);
        edge = .91 - y;
      } else if (hands) {
        const depth = mode === 'adam' ? x : 1 - x;
        cut = depth * .6 - .17;
      } else if (mode === 'assembly') {
        edge = Math.min(.82 - y, x - .09, .91 - x);
        cut = .52 - Math.hypot(x - .51, (y - .32) * .66);
      } else if (mode === 'vault') {
        edge = .846 - y;
        cut = .32 - .5 * y + x * .25;
      } else if (mode === 'philosophers') {
        cut = .6 - y * .45;
      } else if (column) {
        if (tone < .035) continue;
        cut = .46 - y * .38 + x * .08;
      } else if (cover) {
        cut = 1 - x;
      }
      if (edge < -.13) continue;
      cells.push({i, x, y, px: col*w, py: row*h, edge, cut, tone, seed});
    }
  }

  return (progress: number, time: number, opening = 0, scan = -1) => {
    const travel = Math.abs(progress - .53);
    const dissolve = tableau ? progress * .83 + opening * .66 : cover ? (1 - progress) * 1.4 - .2
      : (column ? unit((travel - .14) * 5.2) * .52 : unit((travel - .06) * 3.65) * .72);
    const phase = time * 1.55 + progress * 24;
    const scatter = unit(dissolve * 1.65);
    let count = 0;
    for (const c of cells) {
      const {x, y, seed, tone, edge} = c;
      if (!column && c.cut - dissolve > .13 && edge > .14) {
        matte.data[c.i + 3] = 255;
        continue;
      }
      const wave = Math.sin(17 * y + 8 * x + phase);
      const ripple = Math.sin(11 * x - 7 * y - phase * .71);
      const grain = .021 * wave + .014 * ripple + seed * .034;
      const scanning = column ? unit(1 - Math.abs(scan - y) * 3) : 0;
      const front = c.cut - dissolve + grain - scanning * .52;
      const rim = edge + grain * (hero ? .45 : 1);
      let paint = unit(front * 10 + .5) * unit(rim * (hands ? 8 : 23) + .5);
      if (column) paint *= .36 + .4 * unit(.9 - y + .36 * wave);
      matte.data[c.i + 3] = 255 * paint;
      if (paint > .99) continue;

      // A travelling band of blue ink breaks into loose type beyond the painted edge.
      const loose = unit(-front * 2 + .1) * scatter;
      const density = unit((edge + .04 + grain) * 11);
      const ink = unit(tone * 1.12 + (hands ? .22 : column ? .09 : .04) + .115 * wave + .135 * Math.sin(phase * 2 + seed * 21));
      const alpha = (1 - paint) * density * unit(ink * 3.3) * (1 - loose * .68);
      if (alpha < .04) continue;
      const drift = (1 - paint) * (.003 + loose * .11) * (.45 + Math.abs(seed));
      const dx = (wave + seed + (fresco ? x - .53 : 0)) * width * drift;
      const dy = (ripple + seed + (hero ? .7 : 0)) * height * drift;
      const glyph = Math.round(ink * (ramp.length - 1));
      const blue = Math.abs(front) < .065 || scanning > .38 || (column && wave > .65);
      glyphs[count++] = alpha;
      glyphs[count++] = glyph * w;
      glyphs[count++] = blue ? h : 0;
      glyphs[count++] = c.px + dx;
      glyphs[count++] = c.py + dy;
    }
    mask.putImageData(matte, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (cover) {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.drawImage(source, 0, 0, width, height);
      ctx.globalCompositeOperation = 'destination-in';
    }
    ctx.drawImage(mask.canvas, 0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < count; i += 5) {
      ctx.globalAlpha = glyphs[i];
      ctx.drawImage(atlas, glyphs[i+1], glyphs[i+2], w, h, glyphs[i+3], glyphs[i+4], w, h);
    }
    ctx.globalAlpha = 1;
  };
}

// One stable grid for the pull back from the fold in the portfolio cover.
// Reprint the central cell at display resolution while it fills the plate.
export function robe(source: HTMLImageElement, ctx: CanvasRenderingContext2D) {
  const cols = 96, rows = 45, w = 15, h = 24;
  const sample = surface(cols, rows, true);
  sample.imageSmoothingQuality = 'high';
  sample.drawImage(source, 0, 0, cols, rows);
  const pixels = sample.getImageData(0, 0, cols, rows).data;
  const atlas = alphabet(w, h);
  const grid = surface(cols * w, rows * h);
  const col = 46, row = 27;
  const center: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      const tone = 1 - (pixels[i] * .213 + pixels[i+1] * .715 + pixels[i+2] * .072) / 255;
      const glyph = Math.round(tone * (ramp.length - 1));
      if (Math.abs(x - col) <= 2 && Math.abs(y - row) <= 2) {
        center.push(glyph);
        continue;
      }
      grid.drawImage(atlas, glyph * w, 0, w, h, x * w, y * h, w, h);
    }
  }
  ctx.canvas.width = grid.canvas.width;
  ctx.canvas.height = grid.canvas.height;
  const detail = alphabet(180, 288);
  return (zoom: number) => {
    ctx.fillStyle = '#faf9f4';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();
    ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
    ctx.scale(zoom, zoom);
    const shift = 1 - 1 / zoom;
    ctx.translate(-((cols / 2) + (col + .5 - cols / 2) * shift) * w,
      -((rows / 2) + (row + .5 - rows / 2) * shift) * h);
    ctx.drawImage(grid.canvas, 0, 0);
    center.forEach((glyph, i) => {
      const x = col + i % 5 - 2, y = row + Math.floor(i / 5) - 2;
      ctx.drawImage(detail, glyph * 180, i === 12 ? 288 : 0, 180, 288, x * w, y * h, w, h);
    });
    ctx.restore();
  };
}
