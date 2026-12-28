import * as THREE from 'three';
import { createPrinter, skin, ribs } from './yard.js';
import { base } from './data.js';

/* Three containers land, one for each part of Ismaeel's work, then turn
   around to show one portrait printed across all three. Times in seconds. */
export const CUE = { land: [0.85, 2.05, 3.2], front: [3.8, 4.9], turn: [4.45, 4.7, 4.95], brand: 5.75, push: [7.75, 8.5], shut: 8.45, latch: 8.7, open: 9.05, reveal: 9.15, end: 10.25 };
export const PARTS = ['SAP', 'MBA', 'SOFTWARE'];
const W = 9, H = 2.6, D = 2.6, TURN = 0.75;
const OFF = [-0.55, 0.6, -0.15]; // stacked by hand, squared up for the portrait
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = [ // from, to, look at
  [0, v3(-10.5, 1.3, 11.5), v3(-8.6, 1.7, 10), v3(0.4, 2, 0)],
  [1.5, v3(11, 12, 9), v3(9.4, 10.6, 8), v3(0.4, 2.8, 0)],
  [2.7, v3(-6, 0.7, 15.5), v3(-4.6, 0.8, 14.6), v3(0.3, 4.6, 0)],
];
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

function photo() {
  return new Promise((done, fail) => {
    const img = new Image(); img.onerror = fail; img.src = `${base}portrait.webp`;
    img.onload = () => {
      const w = 720, h = Math.round(w * 3 * H / W), c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, w);
      const im = g.getImageData(0, 0, w, h), d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
        const v = l > 0.78 && l < 0.985 ? l - 0.2 : clamp((l - 0.1) * 1.22); // same print as the home page
        d[i] = d[i + 1] = d[i + 2] = v < 0.3 ? 0 : 255 * v; // near-black would print as white specks
      }
      g.putImageData(im, 0, 0); done(c);
    };
  });
}

export async function createIntro(canvas) {
  const face = await photo().catch(() => null);
  const printer = createPrinter(canvas), scene = new THREE.Scene(); scene.background = new THREE.Color(0); scene.fog = new THREE.Fog(0, 24, 90);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200), trash = [];
  const keep = (x) => { trash.push(x); return x; };
  scene.add(new THREE.AmbientLight(0xffffff, 0.22));
  const sun = new THREE.DirectionalLight(0xffffff, 3); sun.position.set(-9, 20, 14); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.002; scene.add(sun);
  const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(240, 240)), keep(new THREE.MeshLambertMaterial({ color: 0x141414 }))); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const paint = keep(new THREE.MeshLambertMaterial({ color: 0xbbbbbb }));
  [[13, 0.12, 0, 3.4], [13, 0.12, 0, -3.4], [0.12, 6.8, -6.5, 0], [0.12, 6.8, 6.5, 0]].forEach(([w, d, x, z]) => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, d)), paint); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.015, z); m.receiveShadow = true; scene.add(m); });

  const signal = new THREE.Color(0xff2d00), box = keep(new THREE.BoxGeometry(W, H * 0.985, D));
  const steel = (map) => keep(new THREE.MeshLambertMaterial({ map, color: signal, emissive: signal, emissiveIntensity: 0.06 }));
  const plain = keep(skin(1024, 296, (g) => ribs(g, 1024, 296, 72))), end = keep(skin(296, 296, (g) => ribs(g, 296, 296, 21))), top = keep(skin(8, 8, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); }));
  const boxes = PARTS.map((name, i) => {
    const label = keep(skin(1024, 296, (g) => {
      ribs(g, 1024, 296, 72); g.font = '800 150px "Archivo Variable", Arial';
      const w = Math.min(860, g.measureText(name).width); g.fillStyle = '#fff'; g.fillRect(512 - w / 2 - 34, 62, w + 68, 172);
      g.fillStyle = '#111'; g.textAlign = 'center'; g.fillText(name, 512, 202, 860);
    }));
    const m = new THREE.Group(), body = new THREE.Mesh(box, [steel(end), steel(end), steel(top), steel(top), steel(label), steel(plain)]);
    body.castShadow = body.receiveShadow = true; m.add(body); scene.add(m);
    if (face) {
      const t = keep(new THREE.CanvasTexture(face)); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1, 1 / 3); t.offset.set(0, i / 3);
      const p = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H * 0.985)), keep(new THREE.MeshBasicMaterial({ map: t, color: signal, fog: false }))); p.rotation.y = Math.PI; p.position.z = -D / 2 - 0.02; m.add(p);
    }
    return m;
  });
  // grit thrown out by each landing
  const N = 90, dust = CUE.land.map((at, k) => {
    const g = keep(new THREE.BufferGeometry()), a = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const p = new THREE.Points(g, keep(new THREE.PointsMaterial({ color: 0xffffff, size: 0.16 }))); p.frustumCulled = false; p.visible = false; scene.add(p);
    return { at, p, a, y: k * H, seeds: Array.from({ length: N }, () => ({ an: Math.random() * 6.28, sp: 3 + Math.random() * 8, up: 1 + Math.random() * 4.5 })) };
  });

  let pw = 0, ph = 0, tall = false; const pos = v3(), look = v3(), fpos = v3(), flook = v3(), mid = 1.5 * H;
  function render(t) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
    if (w !== pw || h !== ph) { pw = w; ph = h; tall = w < h; printer.size(w, h); camera.aspect = w / h; camera.fov = tall ? 54 : 34; camera.updateProjectionMatrix(); }
    const front = ease(clamp((t - CUE.front[0]) / (CUE.front[1] - CUE.front[0]))), push = clamp((t - CUE.push[0]) / (CUE.push[1] - CUE.push[0])) ** 3;
    boxes.forEach((m, i) => {
      const fall = clamp((t - CUE.land[i] + 0.5) / 0.5);
      m.visible = t > CUE.land[i] - 0.5; m.position.set(OFF[i] * (1 - front), (i + 0.5) * H + (1 - fall ** 2) * 17, 0);
      m.rotation.y = face ? Math.PI * ease(clamp((t - CUE.turn[i]) / TURN)) : 0;
    });
    let shake = 0;
    dust.forEach((d) => {
      const e = t - d.at; if (e >= 0) shake += Math.exp(-e * 7) * 0.22;
      d.p.visible = e > 0 && e < 0.9; if (!d.p.visible) return;
      d.seeds.forEach((s, i) => { d.a[i * 3] = Math.cos(s.an) * (4 + s.sp * e); d.a[i * 3 + 1] = Math.max(0.05, d.y + s.up * e - 7 * e * e); d.a[i * 3 + 2] = Math.sin(s.an) * (1.4 + s.sp * e); });
      d.p.geometry.attributes.position.needsUpdate = true;
    });
    const k = SHOTS.reduce((a, s, i) => (t >= s[0] ? i : a), 0), s = SHOTS[k], stop = SHOTS[k + 1]?.[0] ?? CUE.front[1];
    pos.lerpVectors(s[1], s[2], clamp((t - s[0]) / (stop - s[0]))); look.copy(s[3]); if (tall) pos.sub(look).multiplyScalar(1.25).add(look);
    // leave the lower part of the frame free for the name
    const dist = tall ? Math.max(22, 10.2 / camera.aspect / 1.019 + D / 2) : 23, drift = clamp((t - CUE.front[1]) / 3) * 0.8, y = mid - (tall ? 2.6 : 2.1);
    fpos.set(0, y, dist - drift); flook.set(0, y, 0);
    pos.lerp(fpos, front); look.lerp(flook, front);
    if (push > 0) { pos.lerp(v3(0, mid, 1.9), push); look.lerp(v3(0, mid, 0), push); }
    camera.position.copy(pos); camera.position.y += Math.sin(t * 71) * shake; camera.position.x += Math.cos(t * 57) * shake * 0.6; camera.lookAt(look);
    printer.print(scene, camera);
  }
  return { render, dispose() { trash.forEach((x) => x.dispose()); printer.dispose(); } };
}
