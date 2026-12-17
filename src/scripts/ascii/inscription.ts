import { gesture, gestureHeight } from '../scene/registration';
import { ease } from '../motion/perspective';

export interface Drawing {
  field: ArrayLike<number>;
  stride: number;
  x: number;
  y: number;
  view: number;
  lift: number;
}

// Register the type to the same drawing that controls the fresco shader.
// A cell stays on one fold of the robe even as the camera moves closer.
export function inscription(w: number, h: number, ratio: number, drawing: Drawing) {
  const finalScale = h / gestureHeight(w / h);
  const size = Math.max(10, Math.min(15, w / 83, h / 40));
  const step = size / finalScale;
  const atlas = document.createElement('canvas');
  const cell = Math.ceil(size * ratio * 1.5);
  atlas.width = atlas.height = cell * 2;
  const ink = atlas.getContext('2d')!;
  ink.font = '500 ' + size * ratio + 'px "IBM Plex Mono", monospace';
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  for (const [row, color] of ['#923e2a', '#263f83'].entries()) {
    ink.fillStyle = color;
    ink.fillText('0', cell * 0.5, cell * (row + 0.5));
    ink.fillText('1', cell * 1.5, cell * (row + 0.5));
  }

  const cells: {
    x: number;
    y: number;
    edge: number;
    tone: number;
    dx: number;
    dy: number;
    bit: number;
    color: number;
  }[] = [];
  const { field, stride } = drawing;
  const cols = Math.ceil((w / size) * 1.15),
    rows = Math.ceil((h / size) * 0.73);
  for (let row = -rows; row <= rows; row++) {
    const y = gesture.y + row * step * 1.12;
    if (y < 0 || y * 1.5 >= field.length / (4 * stride) - 1) continue;
    for (let col = -cols; col <= cols; col++) {
      const x = gesture.x + col * step * 0.72;
      const i = 4 * (Math.round(y * 1.5) * stride + Math.round(x * 1.5));
      // Green is the local pigment threshold, blue the engraved line weight.
      const edge = field[i + 1] / 255,
        tone = field[i + 2] / 255;
      if (edge > 0.92 || tone < 0.065) continue;
      const grain = field[i + 3] / 255;
      const seed = Math.sin(x * 73.3 + y * 29.5) * 0.5 + 0.5;
      const angle = Math.atan2(y - gesture.y, x - gesture.x) + (grain - 0.5) * 2.5;
      const reach = Math.min(w, h) * (0.05 + 0.21 * seed);
      cells.push({
        x,
        y,
        edge,
        tone,
        dx: Math.cos(angle) * reach,
        dy: Math.sin(angle) * reach,
        bit: grain > 0.5 ? cell : 0,
        color: x + seed * 22 < 676 ? 0 : cell,
      });
    }
  }

  return (ctx: CanvasRenderingContext2D, p: number) => {
    const scale = h / drawing.view;
    const envelope = ease(p, 0.79, 0.835) * (1 - ease(p, 0.93, 0.962));
    for (const c of cells) {
      const dry = c.edge - drawing.lift;
      if (dry < -0.19 || dry > 0.46) continue;
      const loose = ease(dry, 0, 0.46);
      const weight = ease(dry, -0.19, 0.025) * (1 - ease(dry, 0.12, 0.46));
      const alpha = envelope * weight * (0.26 + c.tone * 0.93);
      if (alpha < 0.04) continue;
      const x = w / 2 + (c.x - drawing.x) * scale + c.dx * loose;
      const y = h / 2 + (c.y - drawing.y) * scale + c.dy * loose;
      const span = size * 1.5 * (scale / finalScale) * (1 - loose * 0.38);
      ctx.globalAlpha = Math.min(0.93, alpha);
      ctx.drawImage(atlas, c.bit, c.color, cell, cell, x - span / 2, y - span / 2, span, span);
    }
  };
}
