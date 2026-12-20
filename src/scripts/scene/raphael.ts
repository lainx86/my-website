import {
  CanvasTexture, Color, DataTexture, RedFormat, MathUtils, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Scene,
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

// The reclining philosopher, his cushion and the page in his hand form
// one rigid silhouette. Coordinates follow the same scan as the stairs.
const reader = [
  [693,708],[694,702],[699,698],[709,694],[717,694],[724,698],
  [724,694],[730,685],[731,680],[738,673],[744,673],[745,666],
  [749,657],[755,653],[763,654],[769,660],[768,672],[780,681],
  [785,688],[788,698],[793,705],[806,712],[809,712],[818,695],
  [827,694],[815,714],[815,718],[811,723],[818,731],[833,733],
  [839,736],[855,733],[860,739],[858,744],[842,743],[832,745],
  [797,741],[791,740],[790,744],[803,752],[812,758],[822,767],
  [825,772],[823,774],[815,774],[805,766],[785,759],[774,751],
  [766,756],[764,766],[760,767],[753,748],[755,738],[742,741],
  [726,742],[718,739],[712,726],[711,714],[696,713],
];

// One rigid plane for the two speakers. Trace the pointing finger, books,
// robes and sandals in a 660 × 600 crop of the original scan.
const speakers = [
  [146,173],[151,146],[152,110],[157,99],[162,100],[162,122],[171,126],
  [173,138],[165,155],[169,182],[182,166],[205,155],[214,129],[216,106],
  [224,95],[240,88],[257,90],[269,100],[278,148],[296,154],[328,181],
  [329,185],[348,158],[376,146],[378,125],[371,112],[374,87],[385,81],
  [407,81],[425,90],[432,111],[433,133],[421,139],[424,151],[440,154],
  [462,177],[474,194],[477,214],[486,226],[488,237],[500,246],[513,278],
  [516,308],[523,315],[521,325],[510,330],[503,352],[505,380],[490,452],
  [481,463],[494,543],[480,545],[498,566],[500,578],[487,580],[442,566],
  [439,546],[420,542],[419,573],[389,574],[387,564],[399,547],[399,537],
  [363,539],[369,508],[358,478],[361,466],[348,426],[340,373],[326,350],
  [319,355],[313,409],[315,456],[295,514],[280,528],[295,545],[290,556],
  [264,557],[265,577],[239,576],[230,567],[189,568],[191,562],[217,553],
  [205,516],[196,431],[177,327],[178,297],[178,258],[160,265],
  [150,231],[144,199],
].map(([x,y]) => new Vector2(568+x/3,-480-y/3));

// When the camera looks past a shoulder, continue the adjacent wall or
// robe under its outline. Store signed horizontal offsets in scan pixels
// so pigment and engraved lines can both use the original textures.
function speakerOffsets() {
  const canvas = document.createElement('canvas');
  canvas.width = 660;
  canvas.height = 600;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(3,0,0,-3,-568*3,-480*3);
  for (const p of speakers) ctx.lineTo(p.x,p.y);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.stroke();
  const {data} = ctx.getImageData(0,0,canvas.width,canvas.height);
  const offsets = new Uint8Array(canvas.width*canvas.height).fill(128);
  for (let row=0;row<offsets.length;row+=canvas.width) {
    let i = row;
    while (i < row+canvas.width) {
      if (!data[4*i+3]) { i++; continue; }
      const start = i;
      while (i < row+canvas.width && data[4*i+3]) i++;
      for (let j=start;j<i;j++) {
        const left = j-start < i-j;
        const distance = Math.min(124,Math.round(1.3*(left ? j-start : i-j)));
        offsets[j] = 128 + (left ? -1 : 1)*(distance+3);
      }
    }
  }
  const field = new DataTexture(offsets,canvas.width,canvas.height,RedFormat);
  field.needsUpdate = true;
  return field;
}

// Constant depth on each riser, constant world height across each tread.
const steps = [[670,0],[685,0],[705,0],[711,0],[734,0],[743,0],[768,0],[778,0],[810,0],[h,0]];
for (let i = 1; i < steps.length; i++) {
  const [y,z] = steps[i-1];
  steps[i][1] = i % 2 ? eye - (eye - z) * (y - cy) / (steps[i][0] - cy) : z;
}

// Overlapping groups in registration coordinates. Keep heads and hands
// on level areas of the relief. Join adjacent depths through robes and
// masonry so the scan stays closed when the eye passes the crowd.
const benches = [
  // left, top, right, bottom, depth, shoulder width
  [145,493,265,599,56,25],    // listeners beside the left pier
  [306,487,538,636,52,32],    // Socrates and the disputants
  [544,520,587,646,78,24],    // white robe on the landing
  [742,504,855,649,44,24],    // listeners behind Aristotle
  [846,532,897,717,88,24],   // laurel wreath and trailing robes
  [925,517,1008,636,74,26],   // boys at the balustrade
  [1040,503,1178,618,54,28],  // right pier
  [146,605,267,680,121,23],   // tablet and readers
  [266,654,405,824,188,42],   // Pythagoras and the book
  [403,602,511,827,152,36],   // standing students behind the writer
];

// Top contour of the crowd, sampled once per mesh column. Stop the
// relief at the hairline to leave the fluted columns behind it straight.
const skyline = [
  [0,650],[139,550],[162,506],[203,494],[220,495],[226,517],[236,496],
  [250,496],[267,548],[286,554],[289,506],[343,507],[359,495],[378,488],
  [396,490],[400,503],[413,500],[427,524],[442,506],[458,503],[474,532],
  [482,505],[496,503],[513,523],[522,511],[535,512],[547,540],[568,521],
  [585,512],[604,514],[623,544],[723,564],[743,517],[754,515],[780,518],
  [793,506],[804,510],[814,532],[833,518],[851,518],[867,536],[878,537],
  [906,567],[930,555],[948,553],[957,522],[976,519],[1005,541],[1025,613],
  [1040,535],[1060,505],[1073,506],[1101,563],[1114,571],[1137,516],
  [1184,517],[1200,615],[1280,615],
];
const spacing = 4;
const contour = Array.from({length:w/spacing+1}, (_,i) => {
  const x = i*spacing;
  const end = skyline.findIndex(([u]) => u >= x);
  if (!end) return skyline[0][1];
  const [a,b] = skyline[end-1], [c,d] = skyline[end];
  return lerp(b,d,(x-a)/(c-a));
});

function gathering(x:number, y:number, base:number) {
  const edge = contour[Math.round(x/spacing)];
  // The column shafts behind the inner listeners recede with them.
  // Changing depth at their hairline would bend the straight fluting.
  const recess = smoothstep(x,558,604)*(1-smoothstep(x,761,817))
    * smoothstep(y,280,428)*(1-smoothstep(y,611,661));
  if (y < edge-8) return lerp(base,-84,recess);
  let z = base;
  for (const [left,top,right,bottom,level,margin] of benches) {
    const dx = Math.max(left-x,x-right,0);
    const dy = Math.max(top-y,y-bottom,0);
    if (dx >= margin || dy >= margin) continue;
    z = lerp(z,level,1-smoothstep(Math.hypot(dx,dy),0,margin));
  }
  return lerp(lerp(base,z,smoothstep(y,edge-8,edge+2)),-84,recess);
}

function depth(x:number, y:number) {
  if (y < 492) {
    // Nested barrel vaults. The inner soffits recede to the two openings.
    const radius = Math.hypot((x - cx) * .89, Math.min(y - 500, 0));
    const outer = Math.hypot((x - cx) * .85, y - 590);
    const vault = 150 * smoothstep(outer, 380, 490)
      - 130 * (1 - smoothstep(radius, 138, 209))
      - 115 * (1 - smoothstep(radius, 92, 139));
    return vault * .26 * (1 - smoothstep(y, 350, 492));
  }
  if (y <= 670) return 0;
  const i = steps.findIndex(([end]) => y <= end);
  const [start,z] = steps[i-1];
  const [end,next] = steps[i];
  // Keep the floor continuous to the frame edges in portrait. A shallow
  // relief avoids bending the figures painted into the sides of the stair.
  return lerp(z,next,(y-start)/(end-start)) * .23;
}

function project(geometry: PlaneGeometry | ShapeGeometry, layer?:number) {
  const {position, uv} = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = -position.getY(i);
    const z = layer ?? gathering(x,y,depth(x, Math.min(h,y)));
    const scale = 1 - z / eye;
    position.setXYZ(i, (x-cx)*scale, (cy-y)*scale, z);
    uv.setXY(i, x/w, 1-y/h);
  }
  geometry.computeBoundingSphere();
  return geometry;
}

export async function createHall(image:HTMLImageElement, onLoss:() => void, stairs?:HTMLImageElement) {
  const floor = new PlaneGeometry(w,h,w/spacing,224).translate(w/2,-h/2,0);
  const rows = floor.attributes.position;
  for (let i = 0; i < rows.count; i++) {
    const row = Math.floor(i / (floor.parameters.widthSegments+1));
    rows.setY(i, -Math.min(row * 4,h));
  }
  const matte = document.createElement('canvas');
  matte.width = 2400;
  matte.height = 900;
  const ctx = matte.getContext('2d')!;
  ctx.scale(3,3);
  ctx.translate(-480,-600);
  const groups = [{outline:reader,z:148},{outline:scholars,z:183},{outline:writer,z:270}].map(({outline,z}) => {
    ctx.beginPath();
    for (const [x,y] of outline) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fill();
    // Continue the hidden background slightly beyond the traced outline
    // to prevent a second dark contour along the revealed edge.
    ctx.lineWidth = 3;
    if (outline !== scholars) ctx.stroke();
    return project(new ShapeGeometry(new Shape(outline.map(([x,y]) => new Vector2(x,-y)))),z);
  });
  // Extend the colour just above the scholars under the top contour.
  // Store the donor row in red so the original texture stays intact.
  ctx.resetTransform();
  if (stairs) {
    // Fit the painted lips of the four steps to the photographed risers.
    // Source-atop keeps the silhouette alpha and leaves the scan untouched.
    const edges = [0,51,189,232,370,413,550,592,724];
    ctx.globalCompositeOperation = 'source-atop';
    const unit = stairs.naturalHeight/724;
    for (let i=1;i<edges.length;i++) {
      const y = steps[i-1][0];
      ctx.drawImage(stairs,0,edges[i-1]*unit,stairs.naturalWidth,(edges[i]-edges[i-1])*unit,
        0,(y-600)*3,1164,(steps[i][0]-y)*3);
    }
  }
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
  const offsets = speakerOffsets();
  const shift = texture(offsets,vec2(x.sub(568).div(220),y.sub(480).div(200))).r;
  const backdropX = x.add(shift.mul(255).sub(128).div(3));
  const original = texture(map, vec2(backdropX.div(w), y.div(h).oneMinus()));
  const cover = texture(mask, vec2(x.sub(480).div(800), y.sub(600).div(300).oneMinus()));
  // The narrow strip between the two seats is clear at every step.
  const donor = mix(x.mul(.016).add(674), x.mul(.25).add(550), ramp(778,792,y));
  const patch = texture(map, vec2(donor.div(w),y.clamp(675,h).div(h).oneMinus()));
  const fabric = texture(map,vec2(x.div(w),cover.r.mul(170).add(600).div(h).oneMinus()));
  // The extra texture lives in unused RGB channels of the existing mask.
  // Reuse the original donor patches if the optional stone fails to load.
  const limestone = cover.rgb.pow(2.2);
  const stairsPatch = stairs ? mix(patch,limestone,ramp(675,683,y).mul(.22)
    .mul(ramp(774,782,y).oneMinus()).mul(ramp(858,868,x).oneMinus())) : patch;
  const robe = texture(map,vec2(x.div(w),y.mul(-.24).add(806).div(h).oneMinus()));
  const behind = mix(stairsPatch,robe.rgb,ramp(736,750,x).mul(ramp(670,676,y).oneMinus()));
  const hem = ramp(875,882,x).mul(ramp(697,726,y).oneMinus());
  // The rigid groups and the relief sample the same drawing. Return
  // through the etched state before the pigment leaves the plaster.
  const study = frescoStudy(image);
  const drawing = {field:study.image.data!, stride:study.image.width, x:cx, y:cy, view:h, lift:1.32};
  const lay = uniform(1.32);
  const lift = uniform(1.32);
  function pigment(u:typeof x, colour:typeof original.rgb) {
    const marks = texture(study,vec2(u.div(w),y.div(h)));
    const wet = lay.sub(marks.r).min(lift.sub(marks.g));
    const hatch = marks.b.mul(1.22).add(marks.a.sub(.5).mul(.19)).clamp(0,1);
    const line = mix(new Color(0x773922),new Color(0x203967),ramp(632,719,u));
    const paper = new Color(0xfaf9f4);
    const etching = mix(paper,line,hatch.mul(ramp(-.08,.06,wet)));
    return mix(etching,colour,ramp(.08,.255,wet));
  }
  near.colorNode = pigment(x,texture(map).rgb);
  stone.colorNode = pigment(backdropX,mix(original,mix(behind,fabric,hem),cover.a).rgb);
  groups.unshift(project(new ShapeGeometry(new Shape(speakers)),0));
  const scene = new Scene();
  const meshes = [new Mesh(project(floor),stone), ...groups.map(group => new Mesh(group,near))];
  meshes.forEach((mesh,index) => { mesh.renderOrder = index; });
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
    // Fill the width at the widest pose. Crop mostly from the vault,
    // keeping the steps in frame and the speakers visible on ultrawide screens.
    const full = w / aspect;
    const roomY = Math.min(640, h/2 + .44*Math.max(0, h-full));
    const detail = detailHeight(aspect);
    const pair = Math.max(172 / aspect, Math.min(242, 444 / aspect));
    // At the widest pose the camera is back at the scan's original eye.
    // Move the framing in proportion to the visible span so that Socrates
    // stays inside the picture as we discover the groups around him.
    const view = print?.height ?? (detail * (full/detail)**retreat * (pair/full)**advance
      * (gestureHeight(aspect)/pair)**close);
    const open = MathUtils.clamp((view-detail)/(full-detail), 0, 1);
    const approach = MathUtils.clamp((full-view)/(full-pair), 0, 1);
    // Shoulder past the writer on the right, then rise to the speakers.
    // Keep framing independent of the eye's parallax on the foreground.
    const pass = Math.sin(Math.PI*advance);
    // Start the sideways move while the outer listeners are still visible.
    // Return to the original eye at both ends of the wide hold.
    const arc = advance + .65*advance*(1-advance);
    const lateral = 76*Math.sin(Math.PI*arc) - 48*Math.sin(Math.PI*retreat);
    const distance = eye - 326*advance;
    const rise = 42*smoothstep(advance,.25,1) - 18*pass;
    camera.position.set(lateral,rise,distance);
    const targetX = print?.x ?? (advance === 0 ? lerp(socrates.x,w/2,open)
      : lerp(lerp(w/2,cx,approach)+pass*24,gesture.x,close));
    const targetY = print?.y ?? (advance === 0 ? lerp(socrates.y,roomY,open)
      : lerp(lerp(roomY,551,approach)+pass*66,gesture.y,close));
    drawing.x = targetX;
    drawing.y = targetY;
    drawing.view = view;
    drawing.lift = lift.value;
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
    offsets.dispose();
    study.dispose();
    release();
  }
  try {
    await renderer.compileAsync(scene,camera);
    return {canvas, draw, drawing, dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}
