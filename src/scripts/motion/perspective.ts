import { detailHeight, poses, raphael, socrates, type PrintView } from '../scene/registration';

export function mix(a:number, b:number, t:number) {
  return a + (b-a)*t;
}

export function ease(p:number, start:number, end:number) {
  const t = Math.min(1,Math.max(0,(p-start)/(end-start)));
  return t*t*(3-2*t);
}

// Use the same patch of the scan for the small print, the slow-load
// substitute and the first camera pose. Anchor the ink to the word.
export function journalPrint(journal:HTMLElement) {
  const print = journal.querySelector<HTMLElement>('.miniature')!;
  const image = print.querySelector('img')!;
  const name = journal.querySelector<HTMLElement>('.socrates');
  const title = name?.closest('h3');
  const article = name?.closest('a');
  const line = journal.querySelector('.thread path')!;
  const dot = journal.querySelector('.thread circle')!;
  const desktop = matchMedia('(min-width:1000px) and (min-height:680px)');

  function clear() {
    if (!journal.classList.contains('tracing')) return;
    journal.classList.remove('tracing','transferred');
    for (const prop of ['width','height','left','top']) print.style.removeProperty(prop);
    image.removeAttribute('style');
  }

  function draw(distance:number, p:number, width:number, height:number, head:number, ready:boolean) {
    const wide = desktop.matches;
    // The final 44 svh keep the original 200 svh drawing coordinates.
    const j = 1 + distance/(journal.offsetHeight * 200 / 140);
    if (p >= poses.detail || (wide ? j <= .78 : distance <= -height)) {
      clear();
      return;
    }
    const word = name?.getBoundingClientRect();
    const row = article?.getBoundingClientRect();
    const wrapped = word && title && title.getBoundingClientRect().bottom > word.bottom+6;
    const open = ease(p,.028,poses.detail);
    const view = detailHeight(width/height);
    const span = Math.min(224,view*width/height);
    const depth = Math.min(144,view);
    const initial = Math.min(width*(wide ? .32 : .74)/span, height*.42/depth);
    const scale = mix(initial,height/view,open);
    const w = mix(span*initial,width,open);
    const h = mix(depth*initial,height,open);
    const origin = word && wide ? word.left+word.width/2 : width*(wide ? .29 : .5);
    const startX = Math.max(span*initial/2,Math.min(width-span*initial/2,origin));
    const x = mix(startX,width/2,open);
    const center = head + height*(wide ? .46 : .35);
    const paperY = wide ? Math.max(center, (row?.bottom ?? head)+h/2+32) : center-Math.min(0,distance);
    const y = mix(paperY,head+height/2,open);
    const top = y-h/2;
    journal.classList.add('tracing');
    journal.classList.toggle('transferred', ready);
    print.style.width = w+'px';
    print.style.height = h+'px';
    print.style.left = x-w/2+'px';
    print.style.top = top+'px';
    image.style.width = raphael.width*scale+'px';
    image.style.height = raphael.height*scale+'px';
    image.style.left = w/2-socrates.x*scale+'px';
    image.style.top = h/2-socrates.y*scale+'px';

    // Don't draw through the following line of a wrapped title or through
    // the abstract on mobile. Turn into the margin, then return to the print.
    const trace = wide ? ease(j,.78,.809) : ease(distance,-height,-height*.77);
    const descend = wide ? ease(j,.799,.85) : ease(distance,-height*.77,-height*.44);
    const arrive = wide ? ease(j,.838,.982) : ease(distance,-height*.54,-height*.08);
    const retreat = ease(p,.003,.04);
    const tip = mix(y+13*scale,top,ease(arrive,0,.95));
    let path = '';
    let end = tip;
    if (word && row && retreat < 1) {
      const middle = word.left+word.width/2;
      const tail = mix(word.bottom+1,tip,retreat);
      const left = middle-word.width/2*trace;
      const right = middle+word.width/2*trace;
      if (!wide || wrapped) {
        const side = row.left-10;
        const bend = Math.max(tail,Math.min(top-10,row.bottom+12));
        path = `M${right} ${tail}H${left}`;
        if (descend > 0) {
          end = mix(bend,tip,descend);
          path += `H${side}V${bend}H${x}V${end}`;
        }
      } else {
        end = mix(tail,tip,descend);
        path = `M${left} ${tail}H${right}M${middle} ${tail}L${x} ${end}`;
      }
    }
    line.setAttribute('d',path);
    dot.setAttribute('cx',String(x));
    dot.setAttribute('cy',String(end));
    dot.setAttribute('r',String(3.5*descend*(1-retreat)));
    // Pass a projected center to the camera. The patch grows directly
    // from the trace of the word, with no moving rectangular aperture.
    const ink = -.105 + .68*arrive + .745*ease(p,.01,poses.detail);
    return {
      x:socrates.x+(width/2-x)/scale,
      y:socrates.y+(head+height/2-y)/scale,
      height:height/scale, ink,
    } satisfies PrintView;
  }
  return {draw,clear};
}
