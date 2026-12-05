import * as THREE from 'three';
import { CLASSES } from './classes.js';

const canvas = document.getElementById('stage');
const roleEl = document.getElementById('heroRole');
const descEl = document.getElementById('heroDesc');
const tabsEl = document.getElementById('classTabs');

const settings = { quality: 'high', autorotate: true };
const PIXEL = { high: 2, medium: 1.5, low: 1 };
const PARTICLES = { high: 600, medium: 300, low: 120 };

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05060d, 0.06);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

// Lighting
scene.add(new THREE.HemisphereLight(0x6677ff, 0x05060d, 0.6));
const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 4); scene.add(key);
const rimA = new THREE.PointLight(0x00e5ff, 40, 14); rimA.position.set(-3, 2, -2); scene.add(rimA);
const rimB = new THREE.PointLight(0x8b5cf6, 40, 14); rimB.position.set(3, 1, -3); scene.add(rimB);

// Platform
const platform = new THREE.Group();
const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 0.18, 48), new THREE.MeshStandardMaterial({ color: 0x0b0e20, metalness: 0.9, roughness: 0.3 }));
disc.position.y = -1.1;
const ringMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.03, 8, 64), ringMat);
ring.rotation.x = Math.PI / 2; ring.position.y = -1.0;
platform.add(disc, ring);
scene.add(platform);

// Particles
let points;
function buildParticles() {
  if (points) { scene.remove(points); points.geometry.dispose(); points.material.dispose(); }
  const n = PARTICLES[settings.quality];
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 1] = Math.random() * 7 - 2;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  points = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x66f0ff, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(points);
}

// Procedural hero (placeholder until GLB models arrive in a later stage)
function mesh(geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; }

function buildHero(key) {
  const c = CLASSES[key];
  const metal = new THREE.MeshStandardMaterial({ color: 0x151a2e, metalness: 0.85, roughness: 0.35 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x232a4a, metalness: 0.7, roughness: 0.4 });
  const glow = new THREE.MeshStandardMaterial({ color: c.color, emissive: c.color, emissiveIntensity: 2.2 });
  const g = new THREE.Group();
  const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);

  g.add(box(0.8, 0.95, 0.45, metal, 0, 0.3, 0));              // torso
  g.add(box(0.5, 0.12, 0.47, glow, 0, 0.5, 0));               // chest light
  g.add(mesh(new THREE.SphereGeometry(0.27, 24, 18), metal, 0, 1.1, 0)); // head
  g.add(box(0.4, 0.09, 0.2, glow, 0, 1.12, 0.17));            // visor
  g.add(box(0.36, 0.18, 0.5, trim, -0.58, 0.72, 0));          // shoulders
  g.add(box(0.36, 0.18, 0.5, trim, 0.58, 0.72, 0));
  g.add(box(0.22, 0.75, 0.25, metal, -0.6, 0.2, 0.05));       // arms
  g.add(box(0.22, 0.75, 0.25, metal, 0.6, 0.2, 0.2));
  g.add(box(0.28, 0.85, 0.3, metal, -0.22, -0.65, 0));        // legs
  g.add(box(0.28, 0.85, 0.3, metal, 0.22, -0.65, 0));
  g.add(box(0.3, 0.1, 0.4, glow, -0.22, -1.05, 0.05));        // boots
  g.add(box(0.3, 0.1, 0.4, glow, 0.22, -1.05, 0.05));

  const w = new THREE.Group(); w.position.set(0.6, 0.15, 0.55); // weapon in right hand
  switch (c.weapon) {
    case 'rifle':  w.add(box(0.12, 0.16, 0.9, trim, 0, 0, 0.3), box(0.05, 0.05, 0.5, glow, 0, 0.06, 0.45)); break;
    case 'cannon': w.add(box(0.28, 0.28, 0.8, trim, 0, 0, 0.3), mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 20), glow.clone(), 0, 0, 0.72));
                   g.add(box(0.12, 1.5, 1, new THREE.MeshStandardMaterial({ color: c.color, transparent: true, opacity: 0.18, emissive: c.color, emissiveIntensity: 0.8 }), -0.95, 0.2, 0.45)); break;
    case 'sniper': w.add(box(0.09, 0.12, 1.5, trim, 0, 0, 0.5), box(0.07, 0.07, 0.3, glow, 0, 0.12, 0.2)); break;
    case 'orb':    w.add(mesh(new THREE.SphereGeometry(0.2, 20, 16), glow, 0, 0.1, 0.35), mesh(new THREE.TorusGeometry(0.3, 0.02, 8, 32), glow, 0, 0.1, 0.35)); break;
    case 'drone':  w.add(box(0.14, 0.14, 0.6, trim, 0, 0, 0.25));
                   g.add(mesh(new THREE.OctahedronGeometry(0.2), glow, -0.9, 1.3, 0.2)); break;
    case 'blade':  w.add(box(0.05, 0.05, 0.25, trim, 0, 0, 0.1), box(0.03, 0.08, 1, glow, 0, 0, 0.7)); break;
  }
  g.add(w);
  g.scale.setScalar(c.scale);
  g.position.y = 0.05;
  g.userData.born = performance.now();
  return g;
}

let hero = null;
function disposeGroup(grp) {
  grp.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
}

export function setClass(keyName) {
  if (!CLASSES[keyName]) return;
  const c = CLASSES[keyName];
  if (hero) { scene.remove(hero); disposeGroup(hero); }
  hero = buildHero(keyName);
  scene.add(hero);
  ringMat.color.setHex(c.color);
  rimA.color.setHex(c.color);
  roleEl.textContent = c.name;
  descEl.textContent = c.desc;
  tabsEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.class === keyName));
  document.dispatchEvent(new CustomEvent('nexora:classchange', { detail: keyName }));
}

// Class tabs
Object.entries(CLASSES).forEach(([k, c]) => {
  const b = document.createElement('button');
  b.textContent = c.name; b.dataset.class = k; b.setAttribute('role', 'tab');
  b.addEventListener('click', () => setClass(k));
  tabsEl.appendChild(b);
});
document.addEventListener('nexora:select', e => setClass(e.detail));

// Settings from main.js
document.addEventListener('nexora:settings', e => {
  Object.assign(settings, e.detail);
  renderer.setPixelRatio(Math.min(devicePixelRatio, PIXEL[settings.quality]));
  buildParticles();
  resize();
});

// Sizing: shift hero right on wide screens so text stays readable
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const wide = w > 900;
  camera.position.set(wide ? -1.6 : 0, 0.8, wide ? 6.6 : 8.2);
  camera.lookAt(wide ? -1.6 : 0, 0.2, 0);
  platform.position.x = hero ? 0 : 0;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvas);

// Pointer parallax
let px = 0, py = 0;
addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; });

// Render loop (pauses when hero is off-screen or tab hidden)
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
const clock = new THREE.Clock();
renderer.setPixelRatio(Math.min(devicePixelRatio, PIXEL.high));
buildParticles();
setClass('assault');
resize();

renderer.setAnimationLoop(() => {
  if (!visible || document.hidden) return;
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (hero) {
    const s = Math.min((performance.now() - hero.userData.born) / 400, 1);
    hero.scale.setScalar(CLASSES[roleEl.textContent.toLowerCase()]?.scale * (0.6 + 0.4 * s) || 1);
    if (settings.autorotate) hero.rotation.y += dt * 0.5;
    hero.rotation.y += (px * 0.6 - hero.rotation.y * 0) * dt * 0.3;
    hero.position.y = 0.05 + Math.sin(t * 1.5) * 0.04;
  }
  ring.rotation.z += dt * 0.4;
  points.rotation.y += dt * 0.02;
  points.position.y = Math.sin(t * 0.3) * 0.15 - py * 0.2;
  renderer.render(scene, camera);
});
