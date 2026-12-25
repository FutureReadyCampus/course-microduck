import * as T from "three";
export const renderer = new T.WebGLRenderer({ antialias: true }),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(55, 1, 0.05, 240);
document.body.prepend(renderer.domElement);
scene.fog = new T.FogExp2(0xffd6a4, 0.015);
const V = T.Vector3,
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
let seed = 4321;
const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function group(x = 0, y = 0, z = 0, parent = scene) {
  let g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
let box = new T.BoxGeometry(),
  orb = new T.SphereGeometry(0.5, 20, 12),
  rock = new T.DodecahedronGeometry(0.54),
  tube = new T.CylinderGeometry(0.5, 0.5, 1, 10),
  cone = new T.CylinderGeometry(0.08, 0.5, 1, 10),
  mats = {},
  batch = new Map();
function draw(p, geo, c, x, y, z, a, b, d, rx = 0, ry = 0, rz = 0) {
  if (!p && geo === orb && typeof c !== "string") geo = rock;
  let mat = (mats[c] ??=
    typeof c === "string"
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshStandardMaterial({ color: c, roughness: 0.82 }));
  let m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(a, b, d);
  m.rotation.set(rx, ry, rz);
  if (p) p.add(m);
  else {
    m.updateMatrix();
    if (!batch.has(geo)) batch.set(geo, []);
    batch.get(geo).push([m.matrix, mat]);
  }
  return m;
}
const B = (...a) => draw(null, box, ...a),
  O = (...a) => draw(null, rock, ...a);
function line(a, b, w, c, p = null) {
  let v = b.clone().sub(a),
    m = draw(p, tube, c, ...a.clone().lerp(b, 0.5).toArray(), w, v.length(), w);
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize());
  m.updateMatrix();
  return m;
}
scene.add(new T.HemisphereLight(0xfff9ef, 0xffbb94, 1.65));
let sun = new T.DirectionalLight(0xffdfaa, 2.25);
sun.position.set(-30, 26, -19);
scene.add(sun);
let sky = new T.Mesh(
  new T.SphereGeometry(180, 48, 24),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader:
      "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 v;void main(){vec3 n=normalize(v);float h=n.y;float d=distance(n,normalize(vec3(-.252,.15,-1.)));vec3 c=mix(vec3(1.,.64,.45),vec3(.27,.67,.87),smoothstep(.04,.5,h));c=mix(c,vec3(.08,.43,.76),smoothstep(.5,1.,h));c+=vec3(.35,.29,.08)*exp(-d*6.);gl_FragColor=vec4(mix(c,vec3(1.,1.,.82),1.-smoothstep(.052,.054,d)),1.);}`,
  }),
);
scene.add(sky);
const cloud = new T.SphereGeometry(0.5, 10, 6);
for (let i = 0; i < 45; i++) {
  let t = r() * 6.28,
    h = 6 + r() * 33;
  for (let j = 0; j < 7; j++)
    draw(
      null,
      cloud,
      "#ffe0c4",
      80 * sin(t) + r() * 14,
      h + r() * 2,
      80 * cos(t),
      6 + r() * 14,
      1 + r() * 3,
      8,
    );
}
export const shore = (z) => -5 + 2 * sin(z * 0.21);
function ground(x, z) {
  return Math.min(0, (x - shore(z) - 2) * 0.18);
}
let geo = new T.PlaneGeometry(110, 125, 160, 180);
geo.rotateX(-pi / 2);
let pos = geo.attributes.position,
  colors = [];
for (let i = 0; i < pos.count; i++) {
  let x = pos.getX(i),
    z = pos.getZ(i);
  pos.setY(i, ground(x, z));
  colors.push(
    ...new T.Color(x > 12 + sin(z * 0.23) * 2 + r() ? 0x9abe59 : 0xffdfaa)
      .multiplyScalar(0.9 + r() * 0.14)
      .toArray(),
  );
}
const grain = new Uint8Array(256 * 256 * 4);
for (let i = 0; i < grain.length; i += 4) {
  let n = 211 + Math.random() * 44;
  grain.set([n, n, n, 255], i);
}
let sand = new T.DataTexture(grain, 256, 256);
sand.wrapS = sand.wrapT = T.RepeatWrapping;
sand.repeat.set(25, 28);
sand.generateMipmaps = true;
sand.minFilter = T.LinearMipMapLinearFilter;
sand.needsUpdate = true;
geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
scene.add(
  new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, map: sand }),
  ),
);
let water = new T.Mesh(
  new T.PlaneGeometry(260, 260),
  new T.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader:
      "varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}",
    fragmentShader: `
varying vec3 v;uniform float t;
void main(){vec2 p=v.xz;float s=-5.+2.*sin(p.y*.21)-p.x;float f=sin(p.x*6.+t*2.+sin(p.y*2.))+sin(p.y*11.+t+sin(p.x*3.))+sin(p.y*22.-t);
vec3 c=mix(vec3(.38,.94,.85),vec3(.02,.58,.69),smoothstep(0.,12.,s));c=mix(c,vec3(.13,.44,.63),smoothstep(10.,46.,s));float a=abs(normalize(v-cameraPosition).x+.245);c=mix(c,vec3(1.,.76,.45),exp(-a*7.)*.78);c+=.035*f;
if(f>2.45||sin(s*4.+t*1.7+f*.5)>.63&&s<1.5||a<.085&&f>1.)c+=vec3(.6,.51,.33);
gl_FragColor=vec4(mix(c,vec3(1.,.73,.56),smoothstep(26.,112.,distance(cameraPosition,v))),1.);}`,
  }),
);
water.rotation.x = -pi / 2;
water.position.y = -0.36;
scene.add(water);
for (let i = 0; i < 220; i++) {
  let z = r() * 96 - 48,
    x = shore(z) + r() * 0.68 - 0.35;
  O("#fff4ce", x, -0.32, z, 0.21 + r() * 0.35, 0.055, 0.3 + r());
}
for (let i = 0; i < 50; i++) {
  let t = r() * 6.28,
    x = sin(t) * 66,
    z = cos(t) * 66,
    h = 4 + r() * 17;
  if (x < 0 && x > -40 && z < 0) continue;
  O(0x455972, x, 0, z, 15, h * 1.55, 19);
  O(0x367655, x, h * 0.56, z, 13, h * 0.65, 16);
}
function shadow(x, z, w, d) {
  draw(null, tube, 0xd5ab7b, x, 0.007, z, w, 0.012, d);
}
const wood = 0x975336,
  dark = 0x522f32;
const leafGeo = new T.OctahedronGeometry(0.69);
function palm(x, z, h, lean) {
  let a = new V(x, -0.6, z);
  for (let i = 1; i <= 14; i++) {
    let t = i / 14,
      b = new V(x + lean * t * t, h * t, z + t * t * 0.6);
    line(a, b, 0.49 - t * 0.23, i % 2 ? wood : 0x76402c);
    a = b;
  }
  for (let i = 0; i < 13; i++) {
    let t = i * 2.4,
      l = (0.36 + r() * 0.29) * h,
      up = (i % 3) * 0.24,
      prev = a;
    let color = [0x126953, 0x258451, 0x619c39, 0x399544][i % 4];
    for (let j = 1; j <= 9; j++) {
      let u = j / 9,
        b = a
          .clone()
          .add(
            new V(
              cos(t) * l * u,
              l * ((0.8 + up) * u - 1.12 * u * u),
              sin(t) * l * u,
            ),
          );
      if (j % 2 === 0) line(prev, b, 0.055, 0x68833b);
      for (let k of [-1, 1]) {
        let w = ((0.1 + sin(pi * u) * 0.5) * h) / 6,
          leaf = draw(
            null,
            leafGeo,
            color,
            ...b.toArray(),
            l * 0.22,
            0.083,
            w * 1.65,
            0.41 * k,
            -t,
            0.48 - u,
          );
        leaf.rotation.order = "YXZ";
        leaf.position.x += sin(t) * w * k * 0.51;
        leaf.position.z += cos(t) * w * k * 0.51;
        leaf.position.y -= w * 0.27;
        leaf.updateMatrix();
      }
      prev = b;
    }
  }
  for (let i = 0; i < 5; i++)
    O(
      0x845323,
      a.x + sin(i) * 0.34,
      h - 0.36,
      a.z + cos(i) * 0.34,
      0.45,
      0.52,
      0.45,
    );
  if (x > shore(z) + 2) shadow(x, z, 1.8, 1);
}
for (let i = 0; i < 29; i++)
  palm(11 + r() * 9, 30 - r() * 76, 4 + r() * 6, -r() * 4);
palm(6, -3, 6.9, -2.2);
palm(-4.65, -2, 6, 1.1);
palm(7, 13, 7, -2);
for (let i = 0; i < 440; i++) {
  let z = 32 - r() * 79,
    x = 9 + r() * 14;
  O(i % 2 ? 0x287447 : 0x52933d, x, 0.45, z, 2, 1 + r() * 2, 2);
  if (i % 3 === 0) O(0xff5664, x - 1, 0.9, z, 0.28, 0.28, 0.28);
}
for (let i = 0; i < 1600; i++) {
  let z = 30 - r() * 73,
    x = shore(z) + 2 + r() * 13;
  O(
    [0xeab87b, 0xfaf1ce, 0xd59a69][i % 3],
    x,
    0.012,
    z,
    0.04 + r() * 0.14,
    0.025,
    0.06 + r() * 0.08,
  );
}
function hut(x, z) {
  shadow(x, z, 6, 5);
  B(wood, x, 1.35, z, 4, 2.7, 3.8);
  for (let k = -2; k <= 2; k += 0.22)
    B(k > 0 ? 0xb96439 : 0xa35531, x + k, 1.3, z + 1.91, 0.19, 2.6, 0.08);
  for (let i = 0; i < 6; i++)
    draw(
      null,
      cone,
      i % 2 ? 0xc77432 : 0xf4ac47,
      x,
      2.8 + i * 0.29,
      z,
      7.5 - i * 1.09,
      0.87,
      7.5 - i * 1.09,
    );
  for (let k of [-1, 1]) {
    B(dark, x + k * 1.86, 1.38, z + 2, 0.18, 2.8, 0.18);
    B("#ffdd76", x + k * 0.91, 1.56, z + 2, 1.45, 1.1, 0.1);
    B(dark, x + k * 0.91, 1.56, z + 2.09, 0.065, 1.1, 0.1);
  }
  B(dark, x, 1, z + 2.2, 4.8, 0.18, 0.6);
}
for (let z of [-12, -29, 21]) hut(8, z);
for (let i = 0; i < 25; i++) {
  let x = -2 - i * 0.48;
  B(i % 2 ? wood : 0xc87c4e, x, 0.11, -16, 0.46, 0.19, 2.45);
  if (i % 4 === 0)
    for (let k of [-1, 1]) B(dark, x, -0.07, -16 + k * 1.2, 0.18, 2, 0.18);
}
hut(-14, -16);
for (let z of [-7, -23, 16, 26]) {
  let x = 4.9;
  draw(null, cone, z === 16 ? 0x2ab8ac : 0xff674c, x, 2.4, z, 3.5, 0.95, 3.5);
  B(wood, x, 1.2, z, 0.1, 2.4, 0.1);
  shadow(x, z, 3.6, 2.6);
  for (let k of [-1, 1]) {
    B(0xfff4dc, x + k * 0.7, 0.32, z + 1, 1, 0.16, 1.6);
    B(0x279ba1, x + k * 0.7, 0.73, z + 0.08, 1, 1, 0.12, -0.4);
  }
}
for (let [x, z] of [
  [-13, -29],
  [-21, -5],
  [-9, 10],
  [-28, 24],
  [-8, -41],
]) {
  O(wood, x, -0.28, z, 4, 0.89, 1.45);
  B(dark, x, 1.8, z, 0.08, 4, 0.08);
  for (let k of [-1, 1])
    draw(
      null,
      cone,
      k === 1 ? 0xf05938 : 0xfffbe8,
      x + k * 0.75,
      1.9,
      z,
      1.6,
      3.45,
      0.17,
      0,
      0,
      k * 0.31,
    );
}
for (let z of [-5, -19, 12, 27]) {
  for (let x of [3, 10]) B(wood, x, 2, z, 0.13, 4, 0.13);
  for (let i = 0; i < 17; i++) {
    let x = 3 + i * 0.42,
      y = 4 - 0.85 * sin((i * pi) / 16);
    B(dark, x, y, z, 0.45, 0.037, 0.04, 0, 0, -0.4 * cos((i * pi) / 16));
    draw(null, orb, "#ffed91", x, y - 0.12, z, 0.13, 0.19, 0.13);
  }
}
for (let z of [-2, -31, 5, 23, -20]) {
  let x = shore(z) + 2.8;
  for (let i = 0; i < 12; i++)
    O(
      i % 2 ? 0x857875 : 0xaf9077,
      x + r() * 1.4,
      0.15,
      z + r() * 2,
      0.4 + r(),
      0.4 + r() * 0.66,
      0.6 + r(),
    );
  for (let i = 0; i < 18; i++)
    O(
      i % 3 ? 0x47973e : 0x97bf36,
      x + 0.6,
      0.6,
      z + 0.7,
      0.21,
      1.75,
      0.21,
      r() * 2,
      0,
      r() * 3,
    );
}
for (let i = 0; i < 60; i++) {
  let x = shore(i - 38) - 1.1 - r() * 4,
    z = i - 38;
  draw(
    null,
    rock,
    i % 2 ? 0x678095 : 0x82777b,
    x,
    -0.43,
    z,
    0.5 + r(),
    r() * 0.8,
    0.74,
  );
}
for (let [g, items] of batch) {
  for (let basic of [false, true]) {
    let list = items.filter(([, m]) => !!m.isMeshBasicMaterial === basic);
    if (!list.length) continue;
    let mesh = new T.InstancedMesh(
      g,
      basic ? new T.MeshBasicMaterial() : new T.MeshStandardMaterial(),
      list.length,
    );
    list.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c.color);
    });
    scene.add(mesh);
  }
}
batch.clear();
export const duck = group(),
  body = group(0, 0, 0, duck),
  feet = [];
const white = 0xfff5db,
  black = 0x183043,
  yellow = 0xff980b;
function part(p, c, x, y, z, a, b, d, g = orb) {
  return draw(p, g, c, x, y, z, a, b, d);
}
part(body, white, 0, 0.65, 0, 0.84, 0.7, 0.84);
part(body, black, 0, 0.93, 0, 0.52, 0.26, 0.48, tube);
part(body, white, 0, 1.29, 0, 1.12, 0.94, 1);
part(body, black, 0, 1.33, 0.242, 1.04, 0.713, 0.69);
part(body, yellow, 0, 1.17, 0.554, 0.64, 0.19, 0.42);
part(body, 0xe77311, 0, 1.097, 0.54, 0.54, 0.13, 0.36);
part(body, black, 0, 0.68, -0.365, 0.54, 0.48, 0.26, box);
part(body, "#3effee", 0, 0.7, -0.508, 0.31, 0.064, 0.02, box);
part(body, 0xf15a25, 0, 0.92, 0, 0.68, 0.14, 0.69, tube);
for (let k of [-1, 1]) {
  part(body, "#b9ffff", k * 0.204, 1.41, 0.551, 0.091, 0.158, 0.05);
  part(body, yellow, k * 0.529, 1.32, 0, 0.118, 0.356, 0.35);
  part(body, black, k * 0.585, 1.32, 0, 0.054, 0.22, 0.219);
  part(body, white, k * 0.389, 0.64, -0.028, 0.21, 0.45, 0.56);
  let foot = group(k * 0.221, 0, 0, duck);
  feet.push(foot);
  part(foot, black, 0, 0.28, 0, 0.18, 0.39, 0.17, tube);
  part(foot, white, 0, 0.26, 0.02, 0.22, 0.24, 0.21, box);
  part(foot, yellow, 0, 0.092, 0.06, 0.413, 0.19, 0.61);
}
line(new V(-0.32, 1.59, -0.07), new V(-0.43, 1.94, -0.09), 0.038, black, body);
part(body, "#ff6633", -0.43, 1.94, -0.09, 0.135, 0.135, 0.135);
let shade = part(duck, 0xc29264, 0, 0.025, 0, 1.32, 0.017, 0.93, tube);
shade.material.transparent = true;
shade.material.opacity = 0.57;
export function beacon(x, z) {
  let p = group(x, 0, z);
  for (let i = 0; i < 2; i++) {
    let ring = new T.Mesh(
      new T.TorusGeometry(1.06 + i * 0.12, 0.028, 6, 64),
      new T.MeshBasicMaterial({ color: 0xffbf27 }),
    );
    ring.rotation.x = pi / 2;
    ring.position.y = 0.046;
    p.add(ring);
  }
  part(p, "#fff4b6", 0, 0.56, 0, 0.026, 1.12, 0.026, tube);
  return p;
}
const lights = new T.BufferGeometry(),
  dots = [];
for (let i = 0; i < 170; i++) dots.push(2 + r() * 11, r() * 3.6, r() * 65 - 40);
lights.setAttribute("position", new T.Float32BufferAttribute(dots, 3));
let swarm = new T.Points(
  lights,
  new T.PointsMaterial({ color: 0xfffc85, size: 0.056, transparent: true }),
);
scene.add(swarm);
let birds = [];
for (let i = 0; i < 15; i++) {
  let p = group();
  for (let k of [-1, 1])
    part(p, 0x564454, k * 0.27, 0, 0, 0.64, 0.07, 0.19).rotation.z = k * 0.33;
  birds.push(p);
}
let prints = Array.from({ length: 28 }, () =>
    part(scene, 0xdbaf7f, 0, -2, 0, 0.225, 0.01, 0.335, tube),
  ),
  count = 0;
export function trace() {
  let p = prints[count++ % prints.length];
  p.position.set(
    duck.position.x + (count % 2 ? 1 : -1) * 0.18 * cos(duck.rotation.y),
    0.02,
    duck.position.z,
  );
  p.rotation.y = duck.rotation.y;
}
export function render(t, yaw, pitch, moving) {
  let f = moving ? sin(t * 16) : 0;
  feet.forEach((p, i) => {
    p.position.y = Math.max(0, f * (i ? 1 : -1)) * 0.2;
    p.position.z = f * (i ? 1 : -1) * 0.19;
  });
  body.position.y = 0.028 * sin(t * 3) + 0.086 * Math.abs(f);
  body.rotation.z = 0.046 * f;
  birds.forEach((p, i) => {
    p.position.set(
      -12 + 19 * sin(t * 0.097 + i * 4),
      5 + (i % 5) + sin(t + i),
      -24 + 9 * cos(t * 0.097 + i * 4),
    );
    p.scale.y = sin(t * 4 + i) * 1.3;
  });
  swarm.position.set(sin(t * 0.6) * 0.64, sin(t * 0.9) * 0.24, cos(t * 0.7));
  swarm.material.opacity = 0.62 + 0.36 * sin(t * 2);
  water.material.uniforms.t.value = t;
  let a = camera.aspect,
    d = a < 0.8 ? 6.3 : 5.25;
  camera.position
    .copy(duck.position)
    .add(new V(d * sin(yaw), 2.48 + pitch, d * cos(yaw)));
  camera.lookAt(
    duck.position
      .clone()
      .add(new V(-sin(yaw) * 3, 1.64 - pitch, -cos(yaw) * 3)),
  );
  sky.position.copy(camera.position);
  renderer.render(scene, camera);
}
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener("resize", resize);
resize();
