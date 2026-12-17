import {
  CanvasTexture, Color, MathUtils, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Scene,
  Shape, ShapeGeometry, SRGBColorSpace, Texture, Vector2,
} from 'three/webgpu';
import { mix, positionLocal, smoothstep as ramp, texture, uniform, vec2 } from 'three/tsl';
import { studio } from './studio';
import { detailHeight, gesture, gestureHeight, poses, raphael, socrates, type PrintView } from './registration';
import { frescoStudy } from './fresco';

// Registration coordinates are one third of the Wilfredor scan. Project
// from the original eye before changing the viewpoint.
const {width:w, height:h, cx, cy} = raphael;
const eye = 1000;
const {smoothstep, lerp} = MathUtils;
const writer = [
  [510,789],[514,777],[523,766],[542,746],[547,731],[550,718],[561,708],
  [570,703],[582,702],[582,693],[587,686],[596,682],[607,683],[613,689],
  [614,701],[625,704],[631,709],[635,720],[642,731],[643,734],[650,734],
  [654,739],[681,766],[681,831],[624,842],[592,835],[584,850],[572,853],
  [578,863],[574,868],[562,867],[548,858],[545,847],[553,838],[550,814],
  [543,811],[532,800],[523,804],[515,803],
];
const scholars = [
  [882,780],[888,771],[892,735],[888,726],[890,709],[911,686],[922,678],
  [949,676],[959,666],[972,665],[986,669],[994,663],[999,661],[1012,653],
  [1024,651],[1035,654],[1043,661],[1048,676],[1068,689],[1083,683],
  [1080,659],[1093,645],[1103,640],[1104,617],[1112,606],[1129,602],
  [1141,614],[1156,612],[1164,604],[1183,605],[1194,614],[1280,614],
  [1280,h],[1203,h],[1203,859],[1180,865],[1164,858],[1110,859],[1070,848],
  [1033,854],[1000,848],[980,859],[949,861],[918,854],[913,838],[916,819],
  [904,811],[899,800],[905,791],
];

// Constant depth on each riser, constant world height across each tread.
const steps = [[670,0],[685,0],[705,0],[711,0],[734,0],[743,0],[768,0],[778,0],[810,0],[h,0]];
for (let i = 1; i < steps.length; i++) {
  const [y,z] = steps[i-1];
  steps[i][1] = i % 2 ? eye - (eye - z) * (y - cy) / (steps[i][0] - cy) : z;
}

function depth(x:number, y:number) {
  if (y < 492) {
    // Nested barrel vaults. The inner soffits recede to the two openings.
    const radius = Math.hypot((x - cx) * .89, Math.min(y - 500, 0));
    const outer = Math.hypot((x - cx) * .85, y - 590);
    const vault = 150 * smoothstep(outer, 380, 490)
      - 130 * (1 - smoothstep(radius, 138, 209))
      - 115 * (1 - smoothstep(radius, 92, 139));
    return vault * (1 - smoothstep(y, 430, 492));
  }
  if (y <= 670) return 0;
  const i = steps.findIndex(([end]) => y <= end);
  const [start,z] = steps[i-1];
  const [end,next] = steps[i];
  // Keep the reclining figure and the flanking rows shallow.
  const aisle = smoothstep(x,510,560) * (1 - smoothstep(x,825,900));
  const reclined = smoothstep(x,675,694) * (1 - smoothstep(x,817,860)) * (1 - smoothstep(y,770,784));
  return lerp(z,next,(y-start)/(end-start)) * aisle * (1 - reclined * .72);
}

function project(geometry: PlaneGeometry | ShapeGeometry, layer?:number) {
  const {position, uv} = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = -position.getY(i);
    const z = layer ?? depth(x, Math.min(h,y));
    const scale = 1 - z / eye;
    position.setXYZ(i, (x-cx)*scale, (cy-y)*scale, z);
    uv.setXY(i, x/w, 1-y/h);
  }
  geometry.computeBoundingSphere();
  return geometry;
}

export async function createHall(image:HTMLImageElement, onLoss:() => void) {
  const floor = new PlaneGeometry(w,h,160,224).translate(w/2,-h/2,0);
  const rows = floor.attributes.position;
  for (let i = 0; i < rows.count; i++) {
    const row = Math.floor(i / 161);
    rows.setY(i, -Math.min(row * 4,h));
  }
  const matte = document.createElement('canvas');
  matte.width = 2400;
  matte.height = 900;
  const ctx = matte.getContext('2d')!;
  ctx.scale(3,3);
  ctx.translate(-480,-600);
  const groups = [writer,scholars].map((outline,i) => {
    ctx.beginPath();
    for (const [x,y] of outline) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fill();
    return project(new ShapeGeometry(new Shape(outline.map(([x,y]) => new Vector2(x,-y)))), i ? 138 : 211);
  });
  // Extend the colour just above the scholars under the top contour.
  // Store the donor row in red so the original texture stays intact.
  ctx.resetTransform();
  const pixels = ctx.getImageData(0,0,matte.width,matte.height);
  for (let col = 1200; col < matte.width; col++) {
    let edge = -1;
    for (let row = 0; row < 420; row++) {
      const index = 4*(row*matte.width+col);
      if (!pixels.data[index+3]) continue;
      if (edge < 0) edge = row;
      pixels.data[index] = Math.max(0,edge - 7 - (row-edge)*.22)/2;
    }
  }
  ctx.putImageData(pixels,0,0);
  const mask = new CanvasTexture(matte);
  const map = new Texture(image);
  map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;
  const near = new MeshBasicNodeMaterial();
  // These silhouettes occlude the floor all the way to the hem, even
  // where the sloping tiles would intersect a rigid upright cutout.
  near.depthTest = false;
  near.depthWrite = false;

  const stone = new MeshBasicNodeMaterial();
  // Projective coordinates keep the original photograph registered even
  // across a steep change in depth. Continue the steps behind the groups.
  const scale = positionLocal.z.div(eye).oneMinus();
  const x = positionLocal.x.div(scale).add(cx);
  const y = positionLocal.y.div(scale).negate().add(cy);
  const original = texture(map, vec2(x.div(w), y.div(h).oneMinus()));
  const cover = texture(mask, vec2(x.sub(480).div(800), y.sub(600).div(300).oneMinus()));
  const donor = mix(x.mul(.08).add(634), x.mul(.25).add(550), ramp(770,780,y));
  const patch = texture(map, vec2(donor.div(w),y.clamp(675,h).div(h).oneMinus()));
  const fabric = texture(map,vec2(x.div(w),cover.r.mul(170).add(600).div(h).oneMinus()));
  const hem = ramp(875,882,x).mul(ramp(697,726,y).oneMinus());
  // Both upright cutouts and the relief sample the same drawing. Return
  // through the etched state before the pigment leaves the plaster.
  const study = frescoStudy(image);
  const lay = uniform(1.32);
  const lift = uniform(1.32);
  const marks = texture(study, vec2(x.div(w),y.div(h)));
  const wet = lay.sub(marks.r).min(lift.sub(marks.g));
  const hatch = marks.b.mul(1.22).add(marks.a.sub(.5).mul(.19)).clamp(0,1);
  const line = mix(new Color(0x773922),new Color(0x203967),ramp(632,719,x));
  const paper = new Color(0xfaf9f4);
  const etching = mix(paper,line,hatch.mul(ramp(-.08,.06,wet)));
  const water = ramp(.08,.255,wet);
  near.colorNode = mix(etching,texture(map).rgb,water);
  stone.colorNode = mix(etching,mix(original,mix(patch,fabric,hem),cover.a).rgb,water);
  const scene = new Scene();
  const meshes = [new Mesh(project(floor),stone), ...groups.map(group => new Mesh(group,near))];
  meshes[0].renderOrder = -1;
  scene.add(...meshes);
  const {renderer, camera, canvas, release} = await studio(onLoss);

  function draw(p:number, width:number, height:number, print?:PrintView) {
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width,height,false);
    const aspect = width / height;
    const retreat = smoothstep(p, poses.retreat, poses.room);
    const advance = smoothstep(p, poses.advance, poses.pair);
    const close = smoothstep(p,poses.release,poses.trace);
    lay.value = print?.ink ?? 1.32;
    lift.value = 1.32 - .80*smoothstep(p,poses.release,poses.trace)
      - .64*smoothstep(p,poses.trace,poses.closed);
    const full = Math.max(h, w / aspect);
    const detail = detailHeight(aspect);
    const pair = Math.max(172 / aspect, Math.min(242, 444 / aspect));
    // At the widest pose the camera is back at the scan's original eye.
    // Move the framing in proportion to the visible span so that Socrates
    // stays inside the picture as we discover the groups around him.
    const view = print?.height ?? (detail * (full/detail)**retreat * (pair/full)**advance
      * (gestureHeight(aspect)/pair)**close);
    const open = MathUtils.clamp((view-detail)/(full-detail), 0, 1);
    const approach = MathUtils.clamp((full-view)/(full-pair), 0, 1);
    const lateral = Math.sin(Math.PI * advance) * 37;
    const distance = eye - 285 * advance;
    const rise = advance * 32;
    camera.position.set(lateral,rise,distance);
    const targetX = print?.x ?? (advance === 0 ? lerp(socrates.x,w/2,open)
      : lerp(lerp(w/2,cx,approach)-lateral*.32,gesture.x,close));
    const targetY = print?.y ?? (advance === 0 ? lerp(socrates.y,h/2,open)
      : lerp(lerp(h/2,551,approach),gesture.y,close));
    const focal = height * distance / view;
    camera.fov = MathUtils.radToDeg(2 * Math.atan(.5 * height / focal));
    const offsetX = (targetX-cx-lateral) * height/view;
    const offsetY = (targetY-cy+rise) * height/view;
    camera.setViewOffset(width,height,offsetX,offsetY,width,height);
    renderer.render(scene,camera);
  }

  function dispose() {
    for (const mesh of meshes) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
    near.dispose();
    stone.dispose();
    map.dispose();
    mask.dispose();
    study.dispose();
    release();
  }
  try {
    await renderer.compileAsync(scene,camera);
    return {canvas, draw, dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}
