import { measureInk } from './renderer';

const ink = '#20211d',
  blue = '#263f83';
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

// The same alpha sums that order the live ASCII palette determine the lengths
// of the two impressions. Keep the original pixel positions for the return trip.
export function impressions(heading: HTMLElement) {
  const { atlas, order } = measureInk(10, 16);
  const sample = (letter: string) => order.find((g) => g.letter === letter)!;
  const first = sample('x');
  const second = sample('*');
  const pair = [first, first.area === second.area ? sample('#') : second];
  const max = Math.max(...pair.map((g) => g.area));
  const rows = pair.map(({ letter, area, x }) => {
    const pixels = atlas.getImageData(x, 0, 10, 16).data;
    const spots = [];
    let sum = 0;
    for (let i = 0; i < 160; i++) {
      const mass = pixels[4 * i + 3];
      if (mass) {
        spots.push({ col: i % 10, row: Math.floor(i / 10), mass: mass / 255, at: (sum + mass / 2) / max });
        sum += mass;
      }
    }
    return { letter, area, spots };
  });

  // Sample a large typesetting of the real heading once. A slanted nib travels
  // down each diagonal of the letterforms, collecting runs of printed pixels.
  const type = document.createElement('canvas');
  type.width = 800;
  type.height = 240;
  const pen = type.getContext('2d')!;
  const periodElement = heading.querySelector<HTMLElement>('.lapis')!;
  const line = heading.querySelector<HTMLElement>('.baseline')!;
  const style = getComputedStyle(heading);
  const fontSize = parseFloat(style.fontSize);
  const word = heading.firstChild!.textContent!;
  pen.font = '200px ' + style.fontFamily;
  pen.letterSpacing = (parseFloat(style.letterSpacing) * 200) / fontSize + 'px';
  pen.fillStyle = ink;
  pen.fillText(word, 32, 168);
  const width = pen.measureText(word).width;
  const period = pen.measureText('.');
  const dx = (period.actualBoundingBoxRight - period.actualBoundingBoxLeft) / 2;
  const dy = (period.actualBoundingBoxDescent - period.actualBoundingBoxAscent) / 2;
  const radius = (period.actualBoundingBoxAscent + period.actualBoundingBoxDescent) / 2;
  const pixels = pen.getImageData(0, 0, type.width, type.height).data;
  const cuts: { x: number; y: number; length: number }[] = [];
  for (let u = Math.ceil(width) + 155; u > 0; u -= 4) {
    let start = -1;
    for (let y = 0; y <= type.height; y++) {
      const x = Math.round(u - y * 0.4);
      const marked = x >= 0 && pixels[(y * type.width + x) * 4 + 3] > 100;
      if (marked && start < 0) start = y;
      if (!marked && start >= 0) {
        cuts.push({ x: u - start * 0.4, y: start, length: y - start });
        start = -1;
      }
    }
  }

  function draw(
    ctx: CanvasRenderingContext2D,
    p: number,
    x: number,
    y: number,
    unit: number,
    paused: boolean,
  ) {
    // The page sticks when Journal enters. Read its final position only
    // during the retreat, after it has reached the top of the viewport.
    const baseline = p > 113.8 ? line.getBoundingClientRect().top : 0;
    const headingX = p > 113.8 ? heading.getBoundingClientRect().left : 0;
    const periodX = p > 113.8 ? periodElement.getBoundingClientRect().left : 0;
    const press = ease((p - 97.35) / 2.45);
    const stamp = ease((p - 99.1) / 4.3);
    const gather = paused ? Number(p >= 110) : ease((p - 107) / 6);
    const retreat = ease((p - 113.8) / 4.4);
    const scale = mix(unit / 100, fontSize / 200, retreat);
    const dotX = mix(x, periodX + (dx * fontSize) / 200, retreat);
    const dotY = mix(y, baseline + (dy * fontSize) / 200, retreat);
    const left = mix(x - ((width + dx) * unit) / 100, headingX, retreat);
    const top = mix(y - ((168 + dy) * unit) / 100, baseline - (168 * fontSize) / 200, retreat);
    const starts: { x: number; y: number }[] = [];
    ctx.save();
    for (const [i, row] of rows.entries()) {
      const mid = y + (i ? 1 : -1) * unit * 1.15;
      const from = x - 5 * unit,
        cell = from - 1.55 * unit;
      const span = 4.4 * unit;
      starts.push({ x: from, y: mid });
      if (gather === 1 || press === 0) continue;
      ctx.save();
      // Withdraw the gauge as a single sheet while its strokes stay behind.
      ctx.beginPath();
      ctx.rect(cell - unit, mid - unit, 7.7 * unit * press * (1 - gather), 2 * unit);
      ctx.clip();
      ctx.strokeStyle = '#918f82';
      ctx.lineWidth = 1;
      ctx.strokeRect(cell, mid - 0.8 * unit, unit, 1.6 * unit);
      ctx.font = unit * 1.67 + 'px "IBM Plex Mono",monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ink;
      ctx.fillText(row.letter, cell + 0.5 * unit, mid + 0.016 * unit, unit);
      ctx.beginPath();
      ctx.moveTo(from, mid + 0.43 * unit);
      ctx.lineTo(from + span, mid + 0.43 * unit);
      ctx.stroke();
      ctx.fillStyle = blue;
      ctx.textAlign = 'left';
      ctx.font = Math.max(12, unit * 0.165) + 'px "IBM Plex Mono",monospace';
      ctx.fillText(((100 * row.area) / (160 * 255)).toFixed(2) + '% ink', from, mid + 0.72 * unit);
      ctx.restore();

      // Each alpha sample leaves a sliver proportional to its mass.
      ctx.strokeStyle = blue;
      ctx.lineCap = 'butt';
      for (const s of row.spots) {
        if (gather > 0 && gather * 1.48 > (1 - s.at) * 0.48) continue;
        const t = paused ? 1 : ease(stamp * 1.5 - s.row / 30);
        if (t === 0) continue;
        const cx = mix(cell + ((s.col + 0.5) * unit) / 10, from + s.at * span, t);
        const cy = mix(mid + ((s.row - 7.5) * unit) / 10, mid, t);
        const h = unit * (0.04 + 0.22 * t);
        ctx.lineWidth = unit * (0.018 + 0.048 * s.mass);
        ctx.beginPath();
        ctx.moveTo(cx - 0.4 * h, cy + h);
        ctx.lineTo(cx + 0.4 * h, cy - h);
        ctx.stroke();
      }
    }

    if (gather > 0 && p < 116 && !paused) {
      // Rule the baseline from the puncture, then take it back up as the
      // last strokes settle. The first impression lands on the final l.
      const length = width * scale;
      ctx.strokeStyle = blue;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dotX - length * ease((p - 111) / 3), dotY);
      ctx.lineTo(dotX - length * ease((p - 107) / 3), dotY);
      ctx.stroke();
      ctx.lineWidth = mix(unit * 0.023, scale * 2.2, gather);
      ctx.beginPath();
      cuts.forEach((cut, index) => {
        const row = starts[index % 2];
        const f = index / cuts.length;
        const spots = rows[index % 2].spots;
        const source = spots[Math.floor((1 - f) * (spots.length - 1))];
        const t = ease(gather * 1.48 - (1 - source.at) * 0.48);
        if (!t) return;
        const sx = row.x + source.at * unit * 4.4 + 0.104 * unit;
        const sy = row.y - 0.26 * unit;
        const u = mix(sx, left + (cut.x - 32) * scale, t);
        const v = mix(sy, top + cut.y * scale, t);
        const h = mix(0.52 * unit, cut.length * scale, t);
        ctx.moveTo(u, v);
        ctx.lineTo(u - 0.4 * h, v + h);
      });
      ctx.stroke();
    }
    if (p > 112 || (paused && p >= 110)) {
      const fill = paused ? 1 : ease((p - 112) / 4);
      ctx.save();
      ctx.translate(left - 32 * scale, top);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.rect(type.width * (1 - fill), 0, type.width * fill, type.height);
      ctx.clip();
      ctx.drawImage(type, 0, 0);
      ctx.restore();
    }
    ctx.fillStyle = blue;
    ctx.beginPath();
    ctx.arc(dotX, dotY, mix(5, radius * scale, ease((p - 107) / 6)), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return { draw, order, pair };
}
