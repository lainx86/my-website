import { CanvasTexture, PlaneGeometry, Shape, ShapeGeometry, Vector2 } from 'three/webgpu';

// The Met scan, in pixels from the top left. Keep the bearer, arm and cup
// rigid. Coordinates below are local to the 1000 × 1600 study at (1200,850).
const outline = [
  [278,254],[272,218],[279,190],[303,150],[331,143],[354,127],[389,125],[420,142],
  [445,164],[470,212],[478,239],[507,259],[535,269],[588,280],[630,279],[636,294],
  [666,306],[688,335],[701,378],[723,406],[744,444],[760,461],[806,457],[826,449],
  [841,432],[851,418],[879,399],[862,393],[844,382],[835,367],[829,347],
  [848,344],[879,341],[922,341],[957,344],[967,347],[962,363],[953,379],[941,388],
  [916,394],[914,399],[927,404],[929,410],[919,421],[935,424],[939,429],[930,435],
  [925,460],[931,466],[929,474],[889,492],[862,494],[829,530],[806,546],[763,554],
  [731,547],[683,503],[680,534],[661,558],[635,575],[615,568],[595,615],[596,644],
  [589,655],[599,672],[580,694],[565,696],[581,716],[589,803],[585,840],[569,910],
  [583,957],[588,1012],[633,1106],[607,1114],[612,1137],[553,1146],[583,1200],
  [600,1253],[620,1398],[634,1464],[658,1511],[654,1535],[620,1541],[563,1498],
  [556,1475],[571,1463],[542,1406],[503,1328],[472,1278],[457,1193],[429,1145],
  [388,1142],[376,1173],[340,1187],[275,1179],[281,1251],[274,1283],[237,1346],
  [208,1454],[205,1523],[195,1548],[88,1548],[21,1521],[0,1494],[4,1461],[63,1477],
  [121,1458],[138,1433],[150,1373],[151,1254],[177,1157],[127,1162],[118,1152],
  [132,1103],[149,1040],[181,969],[199,887],[237,802],[297,713],[318,666],
  [339,635],[301,635],[295,619],[315,580],[271,588],[249,569],[225,499],[226,461],
  [240,364],[257,333],[295,291],[309,280],
];

export function room() {
  // Project the scan from the wide pose. The mattress, bed front and floor
  // recede at different slopes. Keep faces on the upright part of the mesh.
  const surface = new PlaneGeometry(1, 1, 1, 5);
  const rows = [[0,0], [1440,0], [1820,20], [1990,20], [2290,36], [2663,90]];
  const {position, uv} = surface.attributes;
  rows.forEach(([y,z], row) => {
    const scale = 1 - z / 3400;
    for (const side of [0,1]) {
      const i = 2 * row + side;
      position.setXYZ(i, (4000 * side - 2043) * scale, (1184 - y) * scale, z);
      uv.setXY(i, side, 1 - y / 2663);
    }
  });

  const figure = new ShapeGeometry(new Shape(outline.map(([x,y]) => new Vector2(x + 1200, -850 - y))));
  const points = figure.attributes.position;
  for (let i = 0; i < points.count; i++) {
    figure.attributes.uv.setXY(i, points.getX(i) / 4000, 1 + points.getY(i) / 2663);
  }
  figure.translate(-2043,1184,0);
  // Feather the backing a few source pixels beyond the cut. This mask
  // changes only the material under the moving figure, never the scan.
  const matte = document.createElement('canvas');
  matte.width = 1440;
  matte.height = 1640;
  const ctx = matte.getContext('2d')!;
  ctx.fillRect(0,0,matte.width,matte.height);
  ctx.fillStyle = ctx.strokeStyle = 'red';
  ctx.translate(20,20);
  for (const [x,y] of outline) ctx.lineTo(x,y);
  ctx.closePath();
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.filter = 'blur(3px)';
  ctx.fill();
  ctx.stroke();
  // Green protects the outstretched hand during the dissolve. Trace the
  // silhouette, since the wall behind the departing cup also has warm tones.
  ctx.resetTransform();
  ctx.translate(-1180,-830);
  ctx.filter = 'blur(1.5px)';
  ctx.fillStyle = 'lime';
  ctx.globalCompositeOperation = 'lighter';
  ctx.fill(new Path2D(`
    M1991 1151 Q2010 1121 2026 1119 L2098 1117 Q2128 1119 2159 1145
    Q2180 1156 2211 1161 L2248 1178 Q2260 1179 2280 1160 L2337 1140
    Q2365 1101 2397 1099 L2470 1083 L2460 1240 L2408 1204
    Q2390 1204 2340 1235 L2239 1260 Q2192 1252 2156 1230
    L2105 1170 Q2071 1173 2050 1170 Q2036 1172 2007 1193
    Q1992 1200 1998 1186 Q1990 1188 2002 1169 Q2012 1141 2043 1137
    Q2026 1134 2003 1151 Q1994 1156 1991 1151Z`));
  return { surface, figure, mask: new CanvasTexture(matte) };
}
