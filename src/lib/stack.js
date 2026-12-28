import * as THREE from 'three';
import { createPrinter, materials } from './yard.js';

const W = 2.3, L = 3.3, H = 0.92, REACH = 4.6, NEAR = 0.13, SHADES = [0.1, 0.2, 0.42, 0.85];

/* A box cut from a full-size container, so a sliced container looks sliced. */
function cut(w, d, dx, dz) {
  const g = new THREE.BoxGeometry(w, H * 0.985, d), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const face = Math.floor(i / 4), x = (p.getX(i) + dx) / W, z = (p.getZ(i) + dz) / L, y = p.getY(i) / H + 0.5;
    if (face === 0) uv.setXY(i, 0.5 - z, y); else if (face === 1) uv.setXY(i, 0.5 + z, y);
    else if (face < 4) uv.setXY(i, 0.5 + x, 0.5 - z); else uv.setXY(i, face === 4 ? 0.5 + x : 0.5 - x, y);
  }
  return g;
}

export function createStack(canvas, { onScore, onOver, sound, still }) {
  const printer = createPrinter(canvas);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 400);
  scene.add(new THREE.AmbientLight(0xffffff, 0.24));
  const sun = new THREE.DirectionalLight(0xffffff, 2.7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); sun.shadow.bias = -0.002;
  scene.add(sun, sun.target);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshLambertMaterial({ color: 0x0d0d0d }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const paint = new THREE.MeshLambertMaterial({ color: 0xbbbbbb });
  [[0.1, 5.4, -2.2, 0], [0.1, 5.4, 2.2, 0], [4.5, 0.1, 0, -2.7], [4.5, 0.1, 0, 2.7]].forEach(([w, d, x, z]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), paint); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.receiveShadow = true; scene.add(m);
  });
  const skins = SHADES.map((s) => materials(false, s)), hot = materials(true);
  const ringMat = new THREE.LineBasicMaterial({ color: 0xff2d00 });

  let blocks, live, bits = [], rings = [], state = 'idle', combo = 0, camY = 0, back = 0, raf = 0, last = 0, seed = 0;
  const drop = (m) => { scene.remove(m); m.geometry.dispose(); };
  const box = (b, y, mat) => { const m = new THREE.Mesh(cut(b.w, b.d, b.x - b.fx, b.z - b.fz), mat); m.position.set(b.x, y, b.z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const yOf = (i) => H * (i + 0.5);

  function reset() {
    blocks?.forEach((b) => drop(b.mesh)); if (live) drop(live.mesh); bits.forEach((b) => drop(b.mesh)); rings.forEach((r) => drop(r.mesh));
    bits = []; rings = []; live = null; combo = 0; seed = Math.floor(Math.random() * 4);
    const b = { x: 0, z: 0, fx: 0, fz: 0, w: W, d: L }; b.mesh = box(b, yOf(0), skins[2]); blocks = [b];
  }
  function next() {
    const p = blocks[blocks.length - 1], n = blocks.length, axis = n % 2 ? 'z' : 'x', dir = Math.floor(n / 2) % 2 ? 1 : -1;
    live = { ...p, axis, dir: -dir, home: p[axis], off: dir * REACH, speed: Math.min(9.5, 3.7 + n * 0.11) };
    live.mesh = box(live, yOf(n), hot);
  }
  function spill(b, y, vx, vz) { bits.push({ mesh: box(b, y, hot), vx, vz, vy: 0.6, r: (vx || vz) * 0.9, ax: vx ? 'z' : 'x' }); }

  function press() {
    if (state !== 'play' || !live) return;
    const p = blocks[blocks.length - 1], n = blocks.length, y = yOf(n), a = live.axis, size = a === 'x' ? 'w' : 'd', f = a === 'x' ? 'fx' : 'fz';
    let o = live.off; drop(live.mesh);
    const over = p[size] - Math.abs(o);
    if (over <= 0.04) {
      const lost = { ...live, [a]: live.home + o, [f]: live[f] + o };
      spill(lost, y, a === 'x' ? Math.sign(o) * 1.5 : 0, a === 'z' ? Math.sign(o) * 1.5 : 0);
      live = null; state = 'over'; sound('lost'); onOver(n - 1); return;
    }
    const b = { x: p.x, z: p.z, fx: p.fx, fz: p.fz, w: p.w, d: p.d }, good = Math.abs(o) < NEAR;
    if (good) {
      combo++; o = 0;
      if (combo >= 3) { // three clean drops in a row win back some width
        b.w = Math.min(W, b.w + 0.22); b.d = Math.min(L, b.d + 0.3); b.fx = b.x; b.fz = b.z;
      }
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(b.w, H, b.d)), ringMat); e.position.set(b.x, y, b.z); scene.add(e); rings.push({ mesh: e, t: 0 });
      sound('perfect', combo);
    } else {
      combo = 0; const s = Math.sign(o), loose = Math.abs(o);
      b[size] = over; b[a] = live.home + o / 2; b[f] = live[f] + o;
      spill({ ...b, [size]: loose, [a]: b[a] + s * (over + loose) / 2 }, y, a === 'x' ? s * 1.7 : 0, a === 'z' ? s * 1.7 : 0);
      sound('slice');
    }
    sound('place', n);
    b.mesh = box(b, y, skins[(n * 3 + seed + Math.floor(n / 4)) % 4]); blocks.push(b);
    onScore(n, combo); next();
  }

  let pw = 0, ph = 0;
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.04, (t - last) / 1000 || 0); last = t;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
    if (w !== pw || h !== ph) { pw = w; ph = h; printer.size(w, h); camera.aspect = w / h; camera.fov = w < h ? 50 : 34; }
    if (live && state === 'play') {
      live.off += live.dir * live.speed * dt;
      if (Math.abs(live.off) > REACH) { live.off = Math.sign(live.off) * (2 * REACH - Math.abs(live.off)); live.dir *= -1; }
      live.mesh.position[live.axis] = live.home + live.off;
    }
    bits = bits.filter((b) => {
      b.vy -= 15 * dt; b.mesh.position.x += b.vx * dt; b.mesh.position.z += b.vz * dt; b.mesh.position.y += b.vy * dt; b.mesh.rotation[b.ax] += (b.ax === 'z' ? -1 : 1) * b.r * dt;
      if (b.mesh.position.y < H / 2 && b.vy < 0) { if (b.vy > -3) { b.mesh.position.y = H / 2; b.vx = b.vz = b.vy = b.r = 0; } else { b.mesh.position.y = H / 2; b.vy *= -0.25; b.r *= 0.4; } }
      if (b.mesh.position.y < camY - 16 && blocks.length > 20) { drop(b.mesh); return false; } return true;
    });
    rings = rings.filter((r) => { r.t += dt * 3; r.mesh.scale.set(1 + r.t * 0.45, 1, 1 + r.t * 0.45); if (r.t > 1) { drop(r.mesh); return false; } return true; });
    // after a loss the camera backs off until the whole stack is in frame
    const tall = blocks.length * H, over = state === 'over', k = still ? 1 : 1 - Math.exp(-dt * (over ? 1.8 : 4));
    camY += ((over ? tall / 2 : Math.max(1.2, tall)) - camY) * k; back += ((over ? Math.max(0, tall - 5) * 2 : 0) - back) * k;
    const far = 1 + back / 15;
    camera.position.set(9.4 * far, camY + 7.2 * (over ? 0.8 * far : 1), 10.6 * far); camera.lookAt(0, camY, 0);
    if (w > 900) camera.setViewOffset(w, h, over || state === 'idle' ? -w * 0.17 : 0, 0, w, h); else camera.setViewOffset(w, h, 0, over || state === 'idle' ? h * 0.17 : 0, w, h);
    sun.position.set(-7, camY + 14, 8); sun.target.position.set(0, camY - 2, 0);
    printer.print(scene, camera);
  }
  reset(); raf = requestAnimationFrame(frame);

  const api = {
    start() { reset(); state = 'play'; next(); },
    press,
    dispose() { cancelAnimationFrame(raf); reset(); drop(blocks[0].mesh); ringMat.dispose(); [...skins, hot].flat().forEach((m) => { m.map.dispose(); m.dispose(); }); printer.dispose(); },
  };
  if (import.meta.env.DEV) window.__stack = { ...api, get off() { return live?.off; }, get n() { return blocks.length - 1; }, get top() { return blocks[blocks.length - 1]; } };
  return api;
}
