import { alphabet } from '../ascii/renderer';
import { ease, mix } from '../motion/perspective';
import { pageProjector, paper, print } from './book';

const tau = Math.PI * 2;
const sheets = 12;
function seed(i: number) {
  const f = Math.sin(i * 37.269 + 5.41) * 43758.54;
  return f - Math.floor(f);
}

// The same edge function drives the paper contour and the point from
// which each piece of type breaks away. It has no clock or random state.
function seam(y: number) {
  return 14 * Math.sin(y * 0.022) + 5 * Math.sin(y * 0.077) + 3 * Math.sin(y * 0.27) + 8 * (seed(y) - 0.5);
}
function opening(p: number, v: number) {
  return ease(p, 0.43 + v * 0.16, 0.685 + v * 0.075);
}
function edge(p: number, y: number, side: number, w: number, h: number) {
  const v = y / h;
  const amount = opening(p, v);
  return w / 2 + side * amount * w * (0.58 + 0.04 * Math.sin(v * 7)) + seam(y) * ease(p, 0.41, 0.48);
}

// Successive endpapers are construction studies made from the same
// three stone plates. They have no project metadata or links.
function study(part: HTMLImageElement | undefined, index: number, w: number, h: number) {
  const ctx = paper();
  ctx.canvas.width = w;
  ctx.canvas.height = h;
  const tint = ctx.createLinearGradient(0, 0, w, 0);
  tint.addColorStop(0, '#b59d7c');
  tint.addColorStop(0.13, '#f1e5cc');
  tint.addColorStop(0.38, '#faf3df');
  tint.addColorStop(1, '#f3e9d2');
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, w, h);
  if (!part?.naturalWidth) return ctx;
  ctx.strokeStyle = '#a9855f';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(0.08 * w, 0.09 * h, 0.84 * w, 0.82 * h);
  ctx.fillStyle = '#75472e';
  ctx.font = 'italic ' + w * 0.039 + 'px "EB Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText(['Caput', 'Scapus', 'Basis'][index % 3], w / 2, h * 0.865);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0.1 * w, 0.13 * h, 0.8 * w, 0.68 * h);
  ctx.clip();
  ctx.translate(w / 2, h * 0.465);
  ctx.strokeStyle = '#8d754b99';
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(w * (0.21 + 0.085 * i), 0);
    ctx.arc(0, 0, w * (0.21 + 0.085 * i), 0, tau);
  }
  ctx.moveTo(0, -h);
  ctx.lineTo(0, h);
  ctx.moveTo(-w, 0);
  ctx.lineTo(w, 0);
  ctx.stroke();
  const width = w * (index % 3 === 1 ? 0.52 : 0.72) * (index > 2 ? 1.7 : 1);
  const height = (width * part.naturalHeight) / part.naturalWidth;
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(part, -width / 2, -height / 2, width, height);
  ctx.restore();
  return ctx;
}

function column(parts: HTMLImageElement[], width: number) {
  const unit = Math.max(3, Math.min(5, width / 58));
  const cols = Math.round(width / unit);
  const atlas = alphabet(10, 16);
  const count = atlas.width / 10;
  const groups = parts.map((part, i) => {
    const rows = Math.max(1, Math.round((cols * [190, 588, 164][i]) / (480 * 1.6)));
    const sample = paper();
    sample.canvas.width = cols;
    sample.canvas.height = rows;
    if (part.naturalWidth) sample.drawImage(part, 0, 0, cols, rows);
    const pixels = sample.getImageData(0, 0, cols, rows).data;
    const cells = [];
    for (let n = 0; n < rows * cols; n++) {
      const k = n * 4;
      const ink = ((1 - pixels[k] / 255) * pixels[k + 3]) / 255;
      if (ink < 0.026) continue;
      const key = n + 3001 * i;
      const u = ((n % cols) + 0.5) / cols,
        v = (Math.floor(n / cols) + 0.5) / rows;
      const side = u < 0.5 ? -1 : 1;
      const r = seed(key),
        s = seed(key + 8902);
      const row = seed(key + 4181);
      const born = 0.438 + 0.16 * row + 0.104 * r;
      const finish = 0.706 + 0.115 * (1 - (i + v) / 3) + 0.036 * s;
      cells.push({
        u,
        v,
        r,
        s,
        row,
        born,
        finish,
        side,
        glyph: Math.min(count - 1, Math.round((0.16 + 0.96 * ink) * (count - 1))),
      });
    }
    return { cells, cols, rows };
  });
  return { atlas, groups };
}

export function passage(section: HTMLElement, cut: HTMLElement, parts: HTMLImageElement[]) {
  const ctx = paper(),
    page = pageProjector();
  const display = section.querySelector<HTMLElement>('.work-display')!;
  const room = section.querySelector<HTMLElement>('.workroom')!;
  const grain = new Image();
  grain.src = '/images/grain.webp';
  let width = 0,
    height = 0;
  let cache: ReturnType<typeof prepare> | undefined;

  function prepare(compact: boolean, plate: HTMLElement) {
    const source = compact ? plate : display;
    const rect = source.getBoundingClientRect();
    const w = compact ? rect.width : rect.width / 2,
      h = rect.height;
    const first = paper();
    print(first, compact ? plate : plate.querySelector<HTMLElement>('.project-plate')!);
    const letters = plate.querySelector<HTMLCanvasElement>('.cover canvas');
    if (letters && letters.offsetWidth && getComputedStyle(letters).visibility !== 'hidden') {
      const side = compact ? rect : plate.querySelector('.project-plate')!.getBoundingClientRect();
      const box = letters.getBoundingClientRect();
      first.globalAlpha = Number(getComputedStyle(letters).opacity);
      first.drawImage(letters, box.x - side.x, box.y - side.y, box.width, box.height);
      first.globalAlpha = 1;
    }
    const blank = study(undefined, 0, 560, 640);
    const notes = Array.from({ length: 6 }, (_, i) => study(parts[i % 3], i, 560, 640));
    const targetWidth = compact ? Math.min(width * 0.61, height * 0.34) : parts[0].clientWidth;
    return {
      compact,
      plate,
      rect,
      w,
      h,
      first,
      blank,
      notes,
      targetWidth,
      loaded: parts.map((p) => p.naturalWidth).join(),
      stone: column(parts, targetWidth),
    };
  }

  function clear() {
    if (!cache) return;
    display.style.removeProperty('transform');
    room.style.removeProperty('opacity');
    ctx.canvas.remove();
    cache = undefined;
    ctx.canvas.width = ctx.canvas.height = 1;
  }

  function draw(p: number, paused: boolean) {
    const compact = section.classList.contains('pocket');
    const plate = section.querySelector<HTMLElement>(compact ? '.project:last-child' : '.active')!;
    if (
      !cache ||
      innerWidth !== width ||
      innerHeight !== height ||
      cache.compact !== compact ||
      cache.plate !== plate ||
      cache.loaded !== parts.map((p) => p.naturalWidth).join()
    ) {
      clear();
      width = innerWidth;
      height = innerHeight;
      const scale = Math.min(1.5, devicePixelRatio, 2400 / Math.max(width, height));
      ctx.canvas.width = Math.round(width * scale);
      ctx.canvas.height = Math.round(height * scale);
      ctx.scale(scale, scale);
      cache = prepare(compact, plate);
      cut.append(ctx.canvas);
    }
    const { rect, w, h, first, notes, blank, stone, targetWidth } = cache;
    ctx.clearRect(0, 0, width, height);
    const zoom = ease(p, 0.1, 0.47);
    const scale = mix(1, Math.max(width / (w * 2), height / h) * 1.75, zoom);
    const spine = mix(compact ? rect.left : rect.left + w, width / 2, zoom);
    const center = mix(rect.top + h / 2, height / 2, zoom);
    const offset = compact ? display.clientWidth / 2 : 0;
    const centerY = compact ? (display.clientHeight - h) / 2 : 0;
    const dx = spine + offset * scale - width / 2;
    const dy = center - (rect.top + h / 2) - centerY * (scale - 1);
    display.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')';
    room.style.opacity = p > 0.42 ? '0' : '1';
    if (p >= 0.36 && p < 0.42) {
      for (const side of [-1, 1]) tear(p, side);
      threads(p);
    }
    if (p < 0.42) {
      ctx.save();
      ctx.translate(spine, center);
      ctx.scale(scale, scale);
      // Accelerate through the signatures. Overlap three leaves near
      // the middle, drawing the most upright leaf closest to the eye.
      const u = Math.min(1, p / 0.42);
      const run = (sheets + 1.7) * (0.34 * u + 0.66 * u * u);
      const texture = (n: number) =>
        n === 0 ? first : n >= sheets - 1 ? blank : notes[(n - 1) % notes.length];
      if (run < sheets - 1) ctx.drawImage(texture(Math.ceil(run)).canvas, 0, -h / 2, w, h);
      if (run >= 2.7 && run < sheets + 1)
        ctx.drawImage(texture(Math.floor(run - 2.7) + 1).canvas, -w, -h / 2, w, h);
      const turns = [];
      for (let i = 0; i < sheets; i++) {
        const t = (run - i) / 2.7;
        if (t > 0 && t < 1) turns.push({ i, t });
      }
      turns.sort((a, b) => Math.abs(b.t - 0.5) - Math.abs(a.t - 0.5));
      for (const { i, t } of turns) {
        ctx.save();
        ctx.translate(-w * 1.2, -h * 0.75);
        page.draw(ctx, texture(i), texture(i + 1), w * 2, h, t);
        ctx.restore();
      }
      ctx.restore();
    }
    if (p >= 0.42) {
      ctx.fillStyle = '#faf9f4';
      ctx.fillRect(0, 0, width, height);
      if (p < 0.76) {
        for (const side of [-1, 1]) tear(p, side);
        threads(p);
      }
      if (p > 0.43) {
        const head = document.querySelector('header')!.offsetHeight;
        const rects = parts.map((img) => img.getBoundingClientRect());
        const fit = ease(p, 0.88, 0.954);
        const size = targetWidth * mix(1.32, 1, ease(p, 0.72, 0.89));
        const top = (height + head - (size * 942) / 480) / 2;
        for (const [i, group] of stone.groups.entries()) {
          const target = rects[i];
          const left = mix((width - size) / 2, target.left, fit);
          const y = mix(top + ([0, 190, 778][i] * size) / 480, target.top, fit);
          const sw = mix(size, target.width, fit),
            sh = mix((size * [190, 588, 164][i]) / 480, target.height, fit);
          for (const cell of group.cells) {
            const { born, finish, row, r, s, u, v, side, glyph } = cell;
            if (p < born) continue;
            const flight = ease(p, born, finish);
            const arc = 4 * flight * (1 - flight);
            const origin = Math.floor(row * height);
            const x =
              mix(edge(born, origin, side, width, height), left + u * sw, flight) +
              side * arc * width * (0.295 * s - 0.078 + 0.045 * Math.sin(tau * flight + row * 4));
            const cy = mix(origin, y + v * sh, flight) + arc * height * (r - 0.5) * 0.38;
            const dx = (sw / group.cols) * (1 + arc * (1 + 1.5 * r)),
              dy = dx * 1.6;
            if (flight < 0.115 || paused) {
              ctx.fillStyle = flight < 0.07 ? '#b39265' : s > 0.75 ? '#263f83' : '#453929';
              ctx.beginPath();
              ctx.moveTo(x - dx, cy + dy * 0.45);
              ctx.lineTo(x + dx * 0.6, cy - dy * 0.6);
              ctx.lineTo(x + dx * 0.3, cy + dy * 0.4);
              ctx.fill();
            } else {
              ctx.drawImage(
                stone.atlas,
                glyph * 10,
                s > 0.72 ? 16 : 0,
                10,
                16,
                x - dx / 2,
                cy - dy / 2,
                dx,
                dy,
              );
            }
          }
        }
      }
      // The live Skills drawing is held in register under this cut.
      if (p > 0.91) {
        const reveal = ease(p, 0.91, 1);
        ctx.clearRect(0, height * (1 - reveal), width, height * reveal + 1);
      }
    }
  }

  function tear(p: number, side: number) {
    const path = new Path2D();
    const outer = side < 0 ? -90 : width + 90;
    path.moveTo(outer, -90);
    path.lineTo(width / 2 + side * opening(p, 0) * width * 0.58, -90);
    for (let y = 0; y <= height + 2; y += 2) path.lineTo(edge(p, y, side, width, height), y);
    path.lineTo(edge(p, height, side, width, height), height + 90);
    path.lineTo(outer, height + 90);
    ctx.save();
    ctx.shadowColor = '#452f1b66';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    ctx.fillStyle = '#f6edd8';
    ctx.fill(path);
    ctx.shadowColor = 'transparent';
    ctx.clip(path);
    // The fold darkens into the joint. Lift the paper into a highlight
    // before revealing the fibres in the torn edge.
    const depth = Math.min(width * 0.15, 152);
    const shade = ctx.createLinearGradient(0, 0, depth, 0);
    shade.addColorStop(0, '#947450');
    shade.addColorStop(0.16, '#c6ad89');
    shade.addColorStop(0.46, '#fffaed');
    shade.addColorStop(1, '#f6edd8');
    for (let y = 0; y < height; y += 3) {
      const v = y / height;
      const start = width / 2 + side * opening(p, v) * width * (0.58 + 0.04 * Math.sin(v * 7));
      ctx.save();
      ctx.translate(start, y);
      ctx.scale(side, 1);
      ctx.fillStyle = shade;
      ctx.fillRect(-40, 0, depth + 40, 3);
      ctx.restore();
    }
    if (grain.naturalWidth) {
      ctx.globalAlpha = 0.075;
      ctx.fillStyle = ctx.createPattern(grain, 'repeat')!;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#fffcf2';
    ctx.stroke(path);
    ctx.restore();
  }
  function threads(p: number) {
    ctx.lineCap = 'round';
    // Tear the binding stitches in sequence as the crack travels down.
    for (let i = 0; i < 15; i++) {
      const y = (height * (i + 0.5)) / 15;
      const gap = opening(p, y / height) * width;
      if (gap > 90) continue;
      for (const side of [-1, 1]) {
        const x = edge(p, y, side, width, height);
        const end = x + side * 16;
        const loose = ease(gap, 4, 80);
        const tip = x - side * Math.min(gap * 0.58, 10);
        ctx.beginPath();
        ctx.moveTo(end, y + side * 4);
        ctx.quadraticCurveTo(x, y + side * loose * 12, tip, y + side * loose * 19);
        ctx.strokeStyle = '#8a412b';
        ctx.lineWidth = 1.7;
        ctx.stroke();
        ctx.fillStyle = '#523221';
        ctx.beginPath();
        ctx.arc(end, y + side * 4, 2, 0, tau);
        ctx.fill();
      }
    }
    ctx.strokeStyle = '#b79967';
    ctx.lineWidth = 0.8;
    for (let y = 0; y < height; y += 4) {
      const amount = opening(p, y / height);
      if (amount < 0.007 || amount > 0.95) continue;
      const side = seed(y + 3) > 0.5 ? 1 : -1;
      const x = edge(p, y, side, width, height);
      ctx.beginPath();
      ctx.moveTo(x + side * 2, y);
      ctx.lineTo(x - side * (4 + 12 * seed(y + 29)), y + 10 * seed(y + 61) - 5);
      ctx.stroke();
    }
  }
  return {
    draw,
    clear,
    dispose: () => {
      clear();
      page.dispose();
    },
  };
}
