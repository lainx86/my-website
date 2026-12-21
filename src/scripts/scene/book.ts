import { PerspectiveCamera, PlaneGeometry, Vector3 } from 'three/webgpu';

// The leaf bends about the spine. Each generator of the cylinder stays
// vertical, so a projected strip can be printed directly on Canvas 2D.
const strips = 144;
const ratio = () => Math.min(devicePixelRatio, 1.5);

export function paper() {
  // Pages are sampled repeatedly as narrow texture strips. Keep these
  // canvases on the same CPU path to avoid per-strip GPU readbacks.
  return document.createElement('canvas').getContext('2d', {willReadFrequently:true})!;
}

function size(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.canvas.width = Math.round(w * ratio());
  ctx.canvas.height = Math.round(h * ratio());
  ctx.setTransform(ratio(), 0, 0, ratio(), 0, 0);
}

// Use actual browser line breaks so a title can occupy more than one line.
function type(ctx: CanvasRenderingContext2D, element: HTMLElement, page: DOMRect) {
  const style = getComputedStyle(element);
  ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
  ctx.fillStyle = style.color;
  ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
  ctx.textBaseline = 'middle';
  const range = document.createRange();
  for (const node of element.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const text = node.textContent!;
    for (const word of text.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const r = range.getBoundingClientRect();
      const value = style.textTransform === 'uppercase' ? word[0].toUpperCase() : word[0];
      ctx.fillText(value, r.left - page.left, r.top - page.top + r.height * 0.53);
    }
  }
}

export function print(ctx: CanvasRenderingContext2D, side: HTMLElement, heading?: HTMLElement) {
  const r = side.getBoundingClientRect();
  size(ctx, r.width, r.height);
  const right = !heading;
  const shade = ctx.createLinearGradient(right ? 0 : r.width, 0, right ? r.width : 0, 0);
  shade.addColorStop(0, '#ad9574');
  shade.addColorStop(0.06, '#e2d7bf');
  shade.addColorStop(0.23, '#f8f2df');
  shade.addColorStop(0.94, '#f8f2df');
  shade.addColorStop(1, '#eee4cc');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, r.width, r.height);
  if (heading) {
    type(ctx, heading, r);
    type(ctx, heading.querySelector('em')!, r);
  }
  for (const el of side.querySelectorAll<HTMLElement>(
    'h3,.summary,.rubric span,.plate-details span,.running span,.plate-caption em',
  ))
    type(ctx, el, r);
  const image = side.querySelector<HTMLImageElement>('.cover img');
  if (image?.naturalWidth) {
    const frame = image.getBoundingClientRect();
    const left = frame.left - r.left,
      top = frame.top - r.top;
    ctx.strokeStyle = '#ae9872';
    const pad = r.width * 0.01;
    ctx.strokeRect(left - pad, top - pad, frame.width + 2 * pad, frame.height + 2 * pad);
    ctx.drawImage(image, left, top, frame.width, frame.height);
  }
}

// The same projection drives the project turns and the unprinted leaves at the binding.
export function pageProjector() {
  const mesh = new PlaneGeometry(1, 1, strips, 1);
  const positions = mesh.attributes.position;
  const camera = new PerspectiveCamera();
  const point = new Vector3();
  const projected = Array.from({ length: strips + 1 }, () => ({ x: 0, top: 0 }));
  function draw(
    ctx: CanvasRenderingContext2D,
    front: CanvasRenderingContext2D,
    back: CanvasRenderingContext2D,
    width: number,
    height: number,
    t: number,
  ) {
    camera.aspect = (width * 1.2) / (height * 1.5);
    camera.position.z = 2.2;
    camera.fov = (360 / Math.PI) * Math.atan((0.75 * height) / width / camera.position.z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const curl = Math.sin(Math.PI * t);
    const half = (height / width) * 0.5;
    let x = 0,
      z = 0;
    for (let i = 0; i <= strips; i++) {
      if (i) {
        // Integrate unit tangents to conserve paper length through the fold.
        const angle = t * Math.PI + curl * 1.12 * ((i - 0.5) / strips - 0.5);
        x += (Math.cos(angle) * 0.5) / strips;
        z += (Math.sin(angle) * 0.5) / strips;
      }
      positions.setXYZ(i, x, half, z);
      positions.setXYZ(i + strips + 1, x, -half, z);
      point.fromBufferAttribute(positions, i).project(camera);
      projected[i].x = (1 + point.x) * width * 0.6;
      projected[i].top = (1 - point.y) * height * 0.75;
    }

    // The zoom into the spine carries much of each sheet off screen.
    // The page projection only applies translation and positive scaling.
    const transform = ctx.getTransform();
    const minX = -transform.e / transform.a;
    const maxX = (ctx.canvas.width - transform.e) / transform.a;
    // Later strips are closer to the eye. When the free edge curls over,
    // the reversed projected tangent exposes the next project's text.
    for (let i = 0; i < strips; i++) {
      const a = projected[i],
        b = projected[i + 1];
      const reverse = b.x < a.x;
      const texture = reverse ? back.canvas : front.canvas;
      const step = texture.width / strips;
      const left = Math.min(a.x, b.x),
        span = Math.abs(a.x - b.x) + 0.75;
      if (left > maxX || left + span < minX) continue;
      const top = (a.top + b.top) / 2,
        h = height * 1.5 - 2 * top;
      ctx.drawImage(
        texture,
        (reverse ? strips - 1 - i : i) * step,
        0,
        step,
        texture.height,
        left,
        top,
        span,
        h,
      );
      const light = Math.abs(Math.cos(t * Math.PI + curl * 1.12 * (i / strips - 0.5)));
      ctx.fillStyle = 'rgba(66,37,11,' + (1 - light) * 0.31 + ')';
      ctx.fillRect(left, top, span, h);
    }
  }
  return { draw, dispose: () => mesh.dispose() };
}

export function bindBook(book: HTMLElement) {
  const layer = book.querySelector<HTMLElement>('.turn-layer')!;
  const ctx = paper(),
    front = paper(),
    back = paper();
  const page = pageProjector();
  let width = 0,
    height = 0;
  let outgoing: HTMLElement | undefined, incoming: HTMLElement | undefined;
  function close() {
    if (!outgoing) return;
    book.classList.remove('turning');
    outgoing.classList.remove('verso');
    incoming?.classList.remove('recto');
    ctx.canvas.remove();
    outgoing = incoming = undefined;
  }
  function draw(from: HTMLElement, to: HTMLElement, t: number) {
    if (from !== outgoing || width !== book.clientWidth || height !== book.clientHeight) {
      close();
      width = book.clientWidth;
      height = book.clientHeight;
      outgoing = from;
      incoming = to;
      print(front, from.querySelector('.project-plate')!);
      print(back, to.querySelector('.leaf-copy')!, book.querySelector('h2')!);
      size(ctx, width * 1.2, height * 1.5);
      layer.append(ctx.canvas);
      book.classList.add('turning');
      from.classList.add('verso');
      to.classList.add('recto');
    }
    const curl = Math.sin(Math.PI * t);
    layer.style.setProperty('--shadow', 23 * Math.cos(Math.PI * t) + '%');
    layer.style.setProperty('--shade', String(0.36 * curl));
    ctx.clearRect(0, 0, width * 1.2, height * 1.5);
    page.draw(ctx, front, back, width, height, t);
  }
  return {
    draw,
    close,
    dispose() {
      close();
      page.dispose();
    },
  };
}
