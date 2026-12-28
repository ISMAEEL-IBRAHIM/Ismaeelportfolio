import * as THREE from 'three';

/* A container yard rendered small, then dithered to two inks.
   The one order being tracked is the only thing in signal colour. */
const W = 1.06, H = 1.1, L = 2.6;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const START = v3(-1.75, H * 2.5, 0.2);
const ROUTE = [START, v3(-1.75, 5.1, 0.2), v3(0, H / 2, 8.5), v3(0, H / 2, 17), v3(0, H / 2, 17)];
const CAM = [
  [v3(15, 15, 17), v3(0, 0, 0)],
  [v3(4.2, 7.6, 7.4), v3(-1.6, 4, 0.2)],
  [v3(4.6, 3.6, 14.5), v3(0, 0.9, 8)],
  [v3(-4.4, 2.7, 22), v3(0, 0.8, 16.8)],
  [v3(20, 21, 34), v3(0, 0, 8)],
];
const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function skin(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export const ribs = (g, w, h, n) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#8d8d8d' : '#f4f4f4'; g.fillRect((i * w) / n, 10, w / n, h - 20); } };
// the initials II, painted on container roofs
function initials(g, x, y, s) { [0, 49].forEach((o) => { g.fillRect(x + o * s, y, 41 * s, 24 * s); g.fillRect(x + (o + 10) * s, y, 21 * s, 92 * s); g.fillRect(x + o * s, y + 68 * s, 41 * s, 24 * s); }); }

export function materials(hot, shade = 1) {
  const color = hot ? new THREE.Color(0xff2d00) : new THREE.Color(shade, shade, shade);
  const side = skin(512, 216, (g) => {
    ribs(g, 512, 216, 44); g.fillStyle = '#fff'; g.fillRect(150, 62, 212, 92); g.fillStyle = '#111';
    g.font = '800 46px "Archivo Variable", Arial'; g.textAlign = 'center'; g.fillText('ISMAEEL', 256, 125, 196);
  });
  const end = skin(212, 216, (g) => { g.fillStyle = '#999'; [50, 100, 156].forEach((x) => g.fillRect(x, 10, 7, 196)); g.fillRect(104, 0, 3, 216); });
  const top = skin(212, 512, (g) => {
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 9; g.save(); g.beginPath(); g.rect(34, 210, 144, 226); g.clip();
    for (let y = 100; y < 640; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(212, y - 110); g.stroke(); }
    g.restore(); g.fillStyle = '#1a1a1a'; initials(g, 62, 66, 1);
  });
  const m = (map) => new THREE.MeshLambertMaterial({ map, color, emissive: hot ? 0xff2d00 : 0, emissiveIntensity: hot ? 0.28 : 0 });
  const s = m(side), e = m(end), t = m(top);
  return [s, s, t, t, e, e];
}

const FRAG = `
uniform sampler2D map; uniform vec2 size; varying vec2 vUv;
float bayer2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
float bayer(vec2 a){ return bayer2(.25*a)*.0625+bayer2(.5*a)*.25+bayer2(a); }
void main(){
  vec3 c=texture2D(map,vUv).rgb; float th=bayer(vUv*size)*.94+.03;
  float hot=step(.07,c.r-c.b);
  float l=pow(clamp(mix(dot(c,vec3(.3,.59,.11)),c.r*1.15,hot),0.,1.),.62);
  vec3 ink=mix(vec3(.906,.894,.871),vec3(1.,.176,0.),hot);
  gl_FragColor=vec4(mix(vec3(.031,.035,.039),ink,step(th,l)),1.);
}`;

/* Render a scene small, then print it in two inks. */
export function createPrinter(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(1);
  const rt = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const post = new THREE.ShaderMaterial({ uniforms: { map: { value: rt.texture }, size: { value: new THREE.Vector2() } }, fragmentShader: FRAG,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }' });
  const quad = new THREE.Scene(); const pane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); pane.frustumCulled = false; quad.add(pane);
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    size(w, h) {
      const px = w < 720 ? 2 : 2.5, rw = Math.ceil(w / px), rh = Math.ceil(h / px);
      renderer.setSize(rw, rh, false); rt.setSize(rw, rh); post.uniforms.size.value.set(rw, rh);
    },
    print(scene, camera) {
      renderer.setRenderTarget(rt); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(quad, flat);
    },
    dispose() { rt.dispose(); post.dispose(); renderer.dispose(); },
  };
}

export function createYard(canvas, { still = false } = {}) {
  const printer = createPrinter(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.Fog(0x000000, 26, 64);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);

  scene.add(new THREE.AmbientLight(0xffffff, 0.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.7);
  sun.position.set(-13, 21, 13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 70 });
  sun.target.position.set(0, 0, 4); sun.shadow.bias = -0.002;
  scene.add(sun, sun.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshLambertMaterial({ color: 0x161616 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const paint = new THREE.MeshLambertMaterial({ color: 0xbbbbbb });
  const strip = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), paint); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.receiveShadow = true; scene.add(m); };
  for (let z = -10; z < 14; z += 1.6) strip(0.07, 0.8, 0, z);
  strip(0.09, 4.4, -1.4, 17); strip(0.09, 4.4, 1.4, 17); strip(2.9, 0.09, 0, 14.8); strip(2.9, 0.09, 0, 19.2);

  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const spots = [];
  [-9.2, -8, -6.4, -5.2, -2.95, -1.75, 1.75, 2.95, 5.2, 6.4, 8, 9.2].forEach((x) => {
    for (let r = -5; r <= 4; r++) {
      const mine = x === -1.75 && r === 0;
      const zz = 0.2 + r * 2.85, sight = x > 1 && x < 6 && zz > 5;
      const n = mine ? 2 : Math.min(sight ? (zz > 8 ? 0 : 1) : 3, Math.floor(rnd() * 3.6));
      for (let k = 0; k < n; k++) spots.push({ x, y: H * (k + 0.5), z: 0.2 + r * 2.85, d: rnd(), s: [0.05, 0.09, 0.16, 0.45, 0.9][Math.floor(rnd() * 5)] });
    }
  });
  const geo = new THREE.BoxGeometry(W, H * 0.985, L);
  const mesh = new THREE.InstancedMesh(geo, materials(false), spots.length);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  spots.forEach((s, i) => mesh.setColorAt(i, new THREE.Color(s.s, s.s, s.s)));
  scene.add(mesh);
  const order = new THREE.Mesh(geo, materials(true)); order.castShadow = true; scene.add(order);

  const m4 = new THREE.Matrix4(); let lastDrop = -1;
  const drop = (t) => {
    if (t === lastDrop) return; lastDrop = t;
    spots.forEach((s, i) => { const k = 1 - smooth(clamp((t - s.d * 0.6) / 0.4)); m4.makeTranslation(s.x, s.y + k * 24, s.z); mesh.setMatrixAt(i, m4); });
    mesh.instanceMatrix.needsUpdate = true;
  };

  let pw = 0, ph = 0;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === pw && h === ph)) return;
    pw = w; ph = h;
    printer.size(w, h);
    camera.aspect = w / h; camera.fov = w < 900 ? 52 : 38;
    if (w < 900) camera.setViewOffset(w, h, 0, h * 0.2, w, h); else camera.setViewOffset(w, h, -w * 0.19, 0, w, h);
    camera.updateProjectionMatrix();
  };

  const a = v3(), b = v3();
  function render(p, enter, time) {
    resize(); drop(clamp(enter));
    const i = Math.min(3, Math.floor(p)), f = smooth(clamp((p - i - 0.12) / 0.76));
    order.position.lerpVectors(ROUTE[i], ROUTE[i + 1], f);
    if (i === 0) order.position.y += (1 - smooth(clamp((enter - 0.55) / 0.45))) * 24;
    if (i === 1) { // across, then down, then along
      const x = smooth(clamp(f / 0.35)), y = smooth(clamp((f - 0.3) / 0.35)), z = smooth(clamp((f - 0.6) / 0.4));
      order.position.set(-1.75 * (1 - x), 5.1 + (H / 2 - 5.1) * y, 0.2 + 8.3 * z);
    }
    a.lerpVectors(CAM[i][0], CAM[i + 1][0], f); b.lerpVectors(CAM[i][1], CAM[i + 1][1], f);
    if (!still) { a.x += Math.sin(time * 0.00022) * 0.5; a.y += Math.sin(time * 0.00017) * 0.25; }
    camera.position.copy(a); camera.lookAt(b);
    printer.print(scene, camera);
  }
  return { render, dispose() { geo.dispose(); printer.dispose(); } };
}
