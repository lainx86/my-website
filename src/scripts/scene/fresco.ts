import { DataTexture, LinearFilter, LinearMipmapLinearFilter } from 'three/webgpu';
import { raphael } from './registration';

// Distances in the scan, with the figures kept in reserve as the wash dries.
// The first field starts at the counting hand, the second holds the two
// speakers. The other channels store pen weight and the tooth of the paper.
export function frescoStudy(image:HTMLImageElement) {
  const width = 1920, height = Math.round(raphael.height*1.5);
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const ctx = sheet.getContext('2d',{willReadFrequently:true})!;
  ctx.drawImage(image,0,0,width,height);
  const pixels = ctx.getImageData(0,0,width,height).data;
  const tone = new Uint8Array(width*height);
  for (let i=0; i<tone.length; i++) {
    tone[i] = .27*pixels[4*i]+.59*pixels[4*i+1]+.14*pixels[4*i+2];
  }

  // Superimpose broken horizontal strokes and progressively finer grain.
  // A fixed seed keeps the same ragged edge on the way back.
  let seed = 127;
  const random = () => (seed = Math.imul(seed,1664525)+1013904223 >>> 0) / 4294967296;
  const grain = document.createElement('canvas');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0,0,width,height);
  for (const [size,stretch,alpha] of [[28,1,.76],[71,2,.48],[163,4,.34],[414,2,.24]]) {
    grain.width = size;
    grain.height = size*stretch;
    const g = grain.getContext('2d')!;
    const data = g.createImageData(grain.width,grain.height);
    for (let i=0;i<data.data.length;i+=4) {
      data.data[i]=random()*255;
      data.data[i+3]=255;
    }
    g.putImageData(data,0,0);
    ctx.globalAlpha = alpha;
    ctx.drawImage(grain,0,0,width,height);
  }
  const noise = ctx.getImageData(0,0,width,height).data;
  const field = new Uint8Array(width*height*4);
  field.fill(255);
  // Trace the shoulders and the two opposing gestures on the original
  // picture plane. Let the lower folds break up before either face.
  ctx.clearRect(0,0,width,height);
  ctx.globalAlpha = 1;
  ctx.scale(1.5,1.5);
  ctx.fillStyle = '#fff';
  ctx.fill(new Path2D('M620 538Q610 531 619 520L622 510L625 525L627 538L637 532L641 515Q652 501 659 518L661 529L678 541L690 529L692 511Q705 501 713 518L711 530L724 535L738 578L730 597L699 594L692 578L674 605L632 591L627 559Z'));
  // Spread the reserve into the folds so no hard cutout edge is visible.
  ctx.resetTransform();
  ctx.filter = 'blur(7px)';
  ctx.globalCompositeOperation = 'copy';
  ctx.drawImage(sheet,0,0);
  const figures = ctx.getImageData(0,0,width,height).data;

  for (let row=2;row<height-2;row++) {
    const y = row/1.5;
    for (let col=2;col<width-2;col++) {
      const i = row*width+col, k=i*4, x = col/1.5;
      const n = noise[k]/255-.5, dust = random()-.5;
      const shade = 1-tone[i]/255;
      const edge = Math.abs(tone[i+2]-tone[i-2])+Math.abs(tone[i+width*2]-tone[i-width*2]);
      const ripple = n*.32 + dust*.057 - shade*.095 - Math.min(.05,edge*.0007);
      const start = Math.hypot((x-462)/226,(y-542)/142);
      const hand = Math.hypot(x-457,y-554);
      const end = Math.hypot((x-672)/163,(y-545)/152);
      const reserve = figures[k+3]/255;
      const hollow = Math.min(1,Math.abs(y-543)/54);
      const first = start + ripple + Math.min(1,hand/40)*.09;
      const last = end*.68 + ripple + .3 - reserve*(.33-.24*hollow);
      // Value controls the width of two intersecting sets of burin marks.
      const line = Math.abs(((col+row*.62+n*4+5)%5)/5-.5);
      const cross = Math.abs(((row-col*.54+n*3+width)%6)/6-.5);
      const ink = Math.min(.96,edge*.006+shade*.24 +
        (line < shade*.42 ? .46 : 0)+(cross < (shade-.37)*.55 ? .35 : 0));
      field[k] = Math.min(255,Math.max(0,first*255));
      field[k+1] = Math.min(255,Math.max(0,last*255));
      field[k+2] = ink*255;
      field[k+3] = Math.min(255,Math.max(0,(n+dust*.48+.5)*255));
    }
  }
  const map = new DataTexture(field,width,height);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
