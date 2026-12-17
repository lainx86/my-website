import {
  CanvasTexture, Color, MathUtils, Mesh, MeshBasicNodeMaterial,
  Scene, SRGBColorSpace, Texture,
} from 'three/webgpu';
import { dot, mix, sin, smoothstep, texture, uniform, uv, vec2, vec3 } from 'three/tsl';
import { studio } from './studio';
import { room } from './room';
import { gestureType } from '../ascii/gesture';
import { alphabet } from '../ascii/renderer';

export async function createStudy(image: HTMLImageElement, onLoss: () => void) {
  const {renderer, camera, canvas, release} = await studio(onLoss);
  const unitDistance = .5 / Math.tan(MathUtils.degToRad(18));
  const scene = new Scene();
  const map = new Texture(image);
  map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;

  // Re-project nearby stone, linen, timber and floor into the occluded area.
  // Only a narrow strip at the trailing edge becomes visible during travel.
  const x = uv().x.mul(4000);
  const y = uv().y.oneMinus().mul(2663);
  const { surface, figure, mask } = room();
  const stone = vec2(x.sub(1200).mul(.21).add(2158), y.sub(850).mul(.2).add(1288));
  const linen = vec2(x.sub(1200).mul(.09).add(1966), y.clamp(1630,1805));
  const timber = vec2(x.sub(1200).mul(.13).add(1840), y.clamp(1870,1965));
  const floor = vec2(x.sub(1200).mul(.18).add(1920), y);
  const under = mix(mix(stone, linen, smoothstep(1520,1560,y)),
    mix(timber, floor, smoothstep(1970,1990,y)), smoothstep(1810,1840,y));
  const patch = texture(map, vec2(under.x.div(4000), under.y.div(2663).oneMinus())).rgb;
  const matte = texture(mask, vec2(x.sub(1180).div(1440), y.sub(830).div(1640).oneMinus()));
  // Continue the underside of the wrist over the sliver covered by the rim.
  const wrist = texture(map, vec2(x.add(57).div(4000), y.sub(9).div(2663).oneMinus())).rgb;
  const pigment = texture(map).rgb;
  const wash = uniform(0);
  const travel = uniform(0);
  const hatch = sin(uv().x.add(uv().y.mul(.62)).mul(1430)).mul(.027);
  const cells = vec2(x.div(6), y.div(9.6));
  const atlas = alphabet(10,16);
  const type = new CanvasTexture(atlas);
  const distance = vec2(x.sub(2043), y.sub(1184)).length();
  const dissolve = uniform(0);
  const paper = new Color(0xfaf9f4);
  function material(back: boolean) {
    const paint = new MeshBasicNodeMaterial();
    const rgb = back ? mix(pigment,mix(patch,wrist,matte.g),matte.r.mul(travel)) : pigment;
    const value = dot(rgb, vec3(.213, .715, .072)).sqrt();
    const ink = mix(new Color(0x26324c), paper, smoothstep(.02, .68, value.add(hatch)));
    const color = mix(ink,rgb,smoothstep(.45,1,wash.add(value.mul(.42))));
    const glyph = value.oneMinus().mul(atlas.width / 10 - 1).round();
    const letter = texture(type, vec2(glyph.add(cells.x.fract()).div(atlas.width / 10),
      cells.y.fract().mul(.5).oneMinus())).a;
    const fade = smoothstep(.47,1.06,dissolve.sub(distance.mul(.00055).min(.46)));
    const marks = letter.mul(smoothstep(10,36,distance)).mul(.76).mul(fade.oneMinus());
    const subject = back ? matte.g.mul(.48) : smoothstep(1340,1450,y).oneMinus().mul(.29);
    const edge = distance.mul(.00045).min(.32).add(value.mul(.22)).add(subject);
    paint.colorNode = mix(color,mix(paper,new Color(0x20211d),marks),smoothstep(0,.27,dissolve.sub(edge)));
    return paint;
  }
  const wall = new Mesh(surface, material(true));
  const bearer = new Mesh(figure, material(false));
  scene.add(wall, bearer);

  const wideView = (aspect:number) => Math.min(2480,3680/aspect);
  const handView = (aspect:number) => Math.min(980,1670/aspect);
  const zoom = (p:number) => Math.pow(.44,MathUtils.smoothstep(p,.68,.95));
  const drop = (p:number) => 245*MathUtils.smoothstep(p,.78,.935);

  function letters(hands:HTMLElement) {
    const type = gestureType(mask.image,atlas,hands);
    return {
      ...type,
      draw(p:number,q:number,spread:number,span:number,aspect:number,height:number) {
        // Diverge from the two projected silhouettes as the cup descends.
        const at = Math.min(p,.862);
        const view = handView(aspect)*zoom(at);
        const near = 1/(1-76/(view*unitDistance));
        const scale = near*(1-76/(wideView(aspect)*unitDistance));
        type.draw(p,q,spread,height/view*1400/span,scale,(5+drop(at))*near/scale);
      },
    };
  }

  function draw(p: number, width: number, height: number, cx: number, cy: number, diameter: number, transfer = false) {
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false);
    const open = MathUtils.smoothstep(p, .22, .42);
    const advance = MathUtils.smoothstep(p, .42, .73);
    const aspect = width / height;
    // Source heights at the compass, room and hand. Use an off-axis frustum
    // so the same air above the rim always projects to the incoming gap.
    const wide = wideView(aspect);
    const view = MathUtils.lerp(1240 * height / diameter, wide, open)
      * Math.pow(handView(aspect) / wide, advance) * zoom(p);
    const centerX = MathUtils.lerp(2484 + (.5 - cx) * view * aspect, 2100, open) - 57 * advance;
    const centerY = MathUtils.lerp(1422 + (.5 - cy) * view, 1332, open) - 148 * advance;
    const z = view * unitDistance;
    camera.fov = 36;
    camera.position.set(0,0,z);
    camera.setViewOffset(width, height, (centerX - 2043) * height / view, (centerY - 1184) * height / view, width, height);
    // Register the planes until the push begins. Thereafter the red robe
    // passes faster than the bed. The whole bearer clears the fingers together.
    travel.value = MathUtils.smoothstep(p, .42, .51);
    bearer.visible = advance > 0;
    bearer.position.z = 26 + 50 * advance;
    bearer.scale.setScalar(1 - bearer.position.z / (wide * unitDistance));
    bearer.position.y = -5 * advance - drop(p);
    wash.value = MathUtils.smoothstep(p, .12, .27);
    dissolve.value = MathUtils.smoothstep(p, .785, .988)
      + (transfer ? .75*MathUtils.smoothstep(p,.844,.932) : 0);
    renderer.render(scene, camera);
  }

  function dispose() {
    for (const mesh of [wall, bearer]) mesh.dispose();
    wall.geometry.dispose();
    bearer.geometry.dispose();
    wall.material.dispose();
    bearer.material.dispose();
    mask.dispose();
    map.dispose();
    type.dispose();
    release();
  }

  try {
    await renderer.compileAsync(scene, camera);
    return { canvas, draw, letters, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}
