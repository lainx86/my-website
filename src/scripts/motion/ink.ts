import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { impressions } from '../ascii/impressions';

const blue = '#263f83',
  paper = '#faf9f4',
  ink = '#20211d';
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(p: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Endpoints on the 2820 × 3561 source. Keep the left tip fixed through
// the match cut, even when Astro serves a smaller copy of the engraving.
const leftTip = { x: 1588, y: 2157 };
const rightTip = { x: 1816, y: 2117 };
const dx = rightTip.x - leftTip.x,
  dy = rightTip.y - leftTip.y;
const angle = Math.atan2(dy, dx);
const span = Math.hypot(dx, dy);

function shaftGrid(
  image: HTMLImageElement,
  pitch: number,
  center: number,
  type: ReturnType<typeof impressions>,
) {
  const size = 65;
  const tile = document.createElement('canvas');
  tile.width = tile.height = size;
  const brush = tile.getContext('2d')!;
  const { order, pair } = type;
  if (image.naturalWidth) {
    const w = size * pitch;
    brush.drawImage(image, 240 - w / 2, center - w * 0.8, w, w * 1.6, 0, 0, size, size);
  }
  const data = brush.getImageData(0, 0, size, size).data;
  return Array.from({ length: size * size }, (_, i) => {
    const col = (i % size) - 32,
      row = Math.floor(i / size) - 32;
    const tone = image.naturalWidth ? 1 - data[4 * i] / 255 : 0.24;
    const letter = order[Math.round(Math.min(1, tone + 0.09) * (order.length - 1))].letter;
    return { col, row, letter: row === 0 && (col === 0 || col === 1) ? pair[col].letter : letter };
  });
}

function rule(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, v: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(u, v);
  ctx.stroke();
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = blue;
  ctx.fill();
  ctx.strokeStyle = paper;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// Parallel cuts reveal the print in the direction of its etched lines.
function engravedEdge(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  if (t >= 1) return;
  ctx.beginPath();
  const band = w * 0.23;
  const edge = (w + h * 0.32 + band) * t - band;
  for (let i = 0; i < 52; i++) {
    const x = edge + (i * band) / 52,
      width = (band / 52) * (1 - i / 52);
    ctx.moveTo(x, 0);
    ctx.lineTo(x + width, 0);
    ctx.lineTo(x + width - h * 0.32, h);
    ctx.lineTo(x - h * 0.32, h);
    ctx.closePath();
  }
  if (edge <= 0) {
    ctx.clip();
    return;
  }
  ctx.moveTo(0, 0);
  ctx.lineTo(edge, 0);
  ctx.lineTo(edge - h * 0.32, h);
  ctx.lineTo(0, h);
  ctx.clip();
}

export function inkStudy(journal: HTMLElement) {
  const skills = document.querySelector<HTMLElement>('#skills')!;
  const canvas = journal.querySelector<HTMLCanvasElement>('.ink-study')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const image = journal.querySelector<HTMLImageElement>('.engraving')!;
  const shaft = skills.querySelector<HTMLImageElement>('.shaft img')!;
  const gauge = skills.querySelector<SVGSVGElement>('.caliper')!;
  const heading = journal.querySelector<HTMLElement>('#journal-title')!;
  const toggle = document.querySelector<HTMLButtonElement>('.ascii-toggle')!;
  let type: ReturnType<typeof impressions> | undefined;
  let cells: ReturnType<typeof shaftGrid> | undefined;
  let w = 0,
    h = 0,
    head = 0,
    unit = 0;
  let startX = 0,
    startY = 0,
    pitch = 0,
    gaugeRadius = 0;
  let canPrint = false;
  let position = 0;

  function measure() {
    w = document.documentElement.clientWidth;
    h = innerHeight;
    head = document.querySelector<HTMLElement>('.masthead')!.offsetHeight;
    unit = Math.min(w / 10, h / 7.8, 128);
    const rect = shaft.getBoundingClientRect();
    const ring = gauge.getBoundingClientRect();
    const center = ring.top + ring.height / 2;
    startX = ring.left + ring.width / 2;
    startY = center + scrollY - (journal.offsetTop - skills.offsetHeight * 0.24);
    gaugeRadius = (ring.width * 163) / 360;
    pitch = Math.max(3, rect.width / 64);
    const ratio = Math.min(devicePixelRatio, 1.5, 2048 / w);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx!.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    type = impressions(heading);
    cells = shaftGrid(shaft, (pitch * 480) / rect.width, ((center - rect.top) * 588) / rect.height, type);
  }

  function draw(p: number) {
    if (!ctx || !cells || !type) return;
    const opening = ease(p, 76.5, 79.8);
    const zoom = ease(p, 76.8, 85.4);
    const turn = ease(p, 86, 88.2);
    const cut = ease(p, 87.2, 90.2);
    const pull = ease(p, 90.8, 94.9);
    const page = ease(p, 95, 99);
    const paused = toggle.getAttribute('aria-pressed') === 'true';
    const cx = w * 0.5,
      cy = (h + head) * 0.5;
    const cell = mix(pitch, unit * 1.85, zoom);
    const ax = mix(startX - pitch / 2, cx - unit * 0.925, zoom);
    const ay = mix(startY + pitch * 0.7, cy + unit * 0.72, zoom);
    const size = mix(cell / span, Math.min(w * 0.5, (h - head) * 0.72) / 2820, pull);
    const tipX = mix(ax, w * 0.392, pull);
    const tipY = mix(ay, head + (h - head) * 0.598, pull);
    const extent = size * span;
    const rad = angle * turn;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (opening < 1) {
      ctx.beginPath();
      const radius = 8 + opening * Math.hypot(w, h) * 0.7;
      ctx.arc(startX, startY, radius, 0, Math.PI * 2);
      ctx.clip();
    }
    if (p > 117) {
      ctx.beginPath();
      ctx.rect(0, 0, w, h * (1 - ease(p, 117, 120)));
      ctx.clip();
    }
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);
    if (cut < 1) {
      // A local magnifier takes over from the animated shaft print. Its
      // sampled glyphs no longer depend on the clock or the scroll direction.
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(rad);
      ctx.strokeStyle = '#b3ae9f';
      ctx.fillStyle = ink;
      ctx.lineWidth = 0.7;
      const rows = Math.ceil(h / (cell * 1.6));
      const cols = Math.ceil(w / cell);
      if (zoom > 0.32) {
        ctx.setLineDash([2, 5]);
        for (let i = -cols; i <= cols; i++) rule(ctx, i * cell, -h, i * cell, h);
        for (let j = -rows; j <= rows; j++) rule(ctx, -w, j * cell * 1.6, w, j * cell * 1.6);
        ctx.setLineDash([]);
      }
      ctx.font = cell * 1.65 + 'px "IBM Plex Mono",monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const outside = ease(p, 81, 85) * h * 0.43;
      const limit = 8 + opening * Math.hypot(w, h) * 0.7;
      for (const g of cells) {
        if (Math.abs(g.col) > cols || Math.abs(g.row) > rows) continue;
        if (paused && (g.row !== 0 || (g.col !== 0 && g.col !== 1))) continue;
        const selected = !g.row && !g.col;
        ctx.fillStyle = selected ? blue : ink;
        const y = (g.row * 1.6 - 0.76) * cell + Math.sign(g.row) * outside;
        if (opening < 1 && (Math.abs(g.col * cell) > limit + cell || Math.abs(y) > limit + cell)) continue;
        ctx.fillText(g.letter, (g.col + 0.5) * cell, y, cell);
      }
      ctx.strokeStyle = blue;
      ctx.lineWidth = 1.4;
      if (zoom < 1) {
        const r = mix(gaugeRadius, cell * 0.5, zoom);
        ctx.beginPath();
        ctx.ellipse(cell / 2, 0, r, Math.max(1, r * 0.16 * (1 - zoom)), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const tick = cell * 0.1 + 3;
      rule(ctx, 0, -tick, 0, tick);
      rule(ctx, cell, -tick, cell, tick);
      ctx.restore();
    }

    if (cut > 0 && page < 1) {
      ctx.save();
      engravedEdge(ctx, w, h, cut);
      if (page > 0) {
        const y = mix(h * 1.14, -h * 0.13, page);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(w, 0);
        ctx.lineTo(w, y - w * 0.08);
        ctx.lineTo(0, y + w * 0.08);
        ctx.clip();
      }
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      const x = tipX - leftTip.x * size,
        y = tipY - leftTip.y * size;
      if (canPrint) {
        ctx.drawImage(image, x, y, 2820 * size, 3561 * size);
      } else {
        // Keep the geometry legible even if the engraving is unavailable.
        const hingeX = tipX - 32 * size,
          hingeY = tipY - 426 * size;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        rule(ctx, hingeX, hingeY, tipX, tipY);
        rule(ctx, hingeX, hingeY, tipX + dx * size, tipY + dy * size);
        dot(ctx, hingeX, hingeY, 9);
      }
      const edge = x + 2820 * size;
      if (edge < w) {
        const label = edge + unit * 0.45;
        ctx.beginPath();
        ctx.rect(edge, 0, Math.max(0, w - edge), h);
        ctx.clip();
        ctx.fillStyle = ink;
        ctx.font = 'italic ' + unit * 0.41 + 'px "EB Garamond",serif';
        ctx.fillText('Melencolia I', label, tipY - unit * 0.38);
        ctx.font = '14px "IBM Plex Mono",monospace';
        ctx.fillStyle = blue;
        ctx.fillText('Albrecht Dürer, 1514', label, tipY + unit * 0.32);
        ctx.strokeStyle = blue;
        rule(ctx, edge, tipY, label + unit * 1.5, tipY);
      }
      ctx.restore();
    }

    if (p < 96) {
      const bx = tipX + extent * Math.cos(rad),
        by = tipY + extent * Math.sin(rad);
      ctx.strokeStyle = cut > 0.5 && canPrint ? paper : blue;
      ctx.lineWidth = 1.4;
      if (cut > 0) ctx.setLineDash([3, 5]);
      const keep = 1 - ease(p, 93.5, 96);
      rule(ctx, tipX, tipY, mix(tipX, bx, keep), mix(tipY, by, keep));
      ctx.setLineDash([]);
      dot(ctx, bx, by, 5 * keep);
      dot(ctx, tipX, tipY, 5);
    } else {
      const move = ease(p, 96.4, 98.2);
      type.draw(ctx, p, mix(tipX, cx + unit * 2.85, move), mix(tipY, cy, move), unit, paused);
    }
    ctx.restore();
  }

  // Use chapter-local percentages. 100 is the cut, 120 ends the first 40 svh of Journal.
  function sync() {
    // A resize changes every preceding sticky chapter. Preserve our last
    // position until the layout and its canvas agree on the viewport size.
    if (type && (h !== innerHeight || w !== document.documentElement.clientWidth)) return;
    const distance = scrollY - journal.offsetTop;
    const p = 100 + (100 * distance) / (distance < 0 ? skills.offsetHeight : journal.offsetHeight * 200 / 140);
    if (p <= 76 || p >= 120) {
      if (!canvas.hidden) {
        canvas.hidden = true;
        canvas.width = canvas.height = 1;
        type = cells = undefined;
      }
      return;
    }
    if (!type) {
      canPrint = image.naturalWidth > 0;
      measure();
    }
    position = p;
    draw(p);
    canvas.hidden = false;
  }
  const events = new AbortController();
  const { signal } = events;
  window.addEventListener(
    'resize',
    () => {
      if (!type || !matchMedia('(min-width:1000px) and (min-height:680px)').matches) return;
      const span = position < 100 ? skills.offsetHeight : journal.offsetHeight * 200 / 140;
      const top = journal.offsetTop + ((position - 100) * span) / 100;
      window.scrollTo({ top, behavior: 'instant' });
      measure();
      sync();
    },
    { signal },
  );
  toggle.addEventListener('click', sync, { signal });
  image.addEventListener(
    'load',
    () => {
      image.hidden = false;
      if (!canPrint) {
        canPrint = true;
        sync();
      }
    },
    { signal },
  );
  image.addEventListener(
    'error',
    () => {
      image.hidden = true;
      canPrint = false;
      sync();
    },
    { signal },
  );
  if (image.complete && !image.naturalWidth) image.hidden = true;
  // Start the scan while the reader is still studying the column.
  const prepare = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      image.loading = 'eager';
      prepare.disconnect();
    }
  });
  prepare.observe(skills);
  ScrollTrigger.create({
    trigger: skills,
    start: '76% top',
    endTrigger: journal,
    end: () => "+=" + (skills.offsetHeight * .24 + journal.offsetHeight * 40 / 140),
    onUpdate: sync,
    onRefresh: () => {
      if (type) measure();
      sync();
    },
  });
  return () => {
    events.abort();
    prepare.disconnect();
    canvas.hidden = true;
    canvas.width = canvas.height = 1;
  };
}
