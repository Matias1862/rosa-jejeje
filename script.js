import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x160b16, 0.075);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(0, 1.4, 10.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.minDistance = 6;
controls.maxDistance = 15;
controls.maxPolarAngle = Math.PI * 0.85;
controls.target.set(0, 0.3, 0);

scene.add(new THREE.AmbientLight(0xffffff, 1.7));
const pinkLight = new THREE.PointLight(0xff75aa, 65, 18);
pinkLight.position.set(2, 4, 5);
scene.add(pinkLight);
const warmLight = new THREE.PointLight(0xffc0d6, 45, 16);
warmLight.position.set(-4, 1, -3);
scene.add(warmLight);

// Stem
const stemCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, -3.1, 0),
  new THREE.Vector3(.08, -2.1, 0),
  new THREE.Vector3(-.06, -1.1, 0),
  new THREE.Vector3(0, -.2, 0)
]);
const stem = new THREE.Mesh(
  new THREE.TubeGeometry(stemCurve, 40, .055, 8, false),
  new THREE.MeshStandardMaterial({ color: 0x34794c, roughness: .8 })
);
scene.add(stem);

// Leaves
function makeLeaf(side, height, rotation) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(side * .75, .45, side * 1.35, .05);
  shape.quadraticCurveTo(side * .65, -.22, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 16);
  const leaf = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: 0x28734a, side: THREE.DoubleSide, roughness: .8
  }));
  leaf.position.set(0, height, 0);
  leaf.rotation.y = rotation;
  leaf.rotation.z = side * -.2;
  scene.add(leaf);
}
makeLeaf(1, -1.65, -.45);
makeLeaf(-1, -2.35, .55);

// A rose-like layered flower made from hundreds of tiny "I love you" labels.
const phrases = [
  'I love you', 'Te amo', 'Je t’aime', 'Ti amo', 'Ich liebe dich',
  '愛してる', '사랑해', 'Eu te amo', 'Я тебя люблю', 'أحبك',
  '我爱你', 'Ik hou van jou', 'Seni seviyorum', 'Jeg elsker dig',
  'Aishiteru', 'Te quiero', 'Люблю тебя', 'Mahal kita'
];

function makeWordTexture(text, hue) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = 'bold 47px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = `hsl(${hue}, 100%, 75%)`;
  ctx.shadowBlur = 13;
  ctx.fillStyle = `hsl(${hue}, 95%, 83%)`;
  ctx.fillText(text, 256, 65);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const wordMaterials = phrases.map((phrase, i) =>
  new THREE.SpriteMaterial({
    map: makeWordTexture(phrase, 330 + (i % 5) * 7),
    transparent: true,
    depthWrite: false,
    opacity: .94
  })
);

const flower = new THREE.Group();
scene.add(flower);

// Parametric petal layers. Each label sits on a rose-shaped surface.
const layers = [
  { count: 390, radius: 1.12, height: .35, size: [.57, .145], twist: 0.0 },
  { count: 330, radius: .88, height: .52, size: [.52, .14], twist: .55 },
  { count: 260, radius: .61, height: .69, size: [.46, .13], twist: 1.0 },
  { count: 170, radius: .34, height: .84, size: [.39, .12], twist: 1.55 }
];

let wordIndex = 0;
for (let layerIndex = 0; layerIndex < layers.length; layerIndex++) {
  const layer = layers[layerIndex];
  for (let i = 0; i < layer.count; i++) {
    const t = i / layer.count;
    const angle = t * Math.PI * 2 * (layerIndex === 0 ? 5 : 3) + layer.twist;
    const petalWave = Math.sin(t * Math.PI * 2 * 7 + layer.twist);
    const r = layer.radius * (0.72 + 0.28 * Math.cos(t * Math.PI * 2));
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * .72;
    const y = layer.height + petalWave * .16 + Math.sin(angle * 2) * .08;

    const sprite = new THREE.Sprite(wordMaterials[wordIndex % wordMaterials.length]);
    wordIndex++;
    sprite.position.set(x, y, z);
    const scale = 0.75 + Math.random() * .45;
    sprite.scale.set(layer.size[0] * scale, layer.size[1] * scale, 1);
    sprite.material = wordMaterials[wordIndex % wordMaterials.length].clone();
    sprite.material.opacity = .72 + Math.random() * .28;
    flower.add(sprite);
  }
}

// A few glowing particles around the flower
const particleCount = 260;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const radius = 1.7 + Math.random() * 2.4;
  const angle = Math.random() * Math.PI * 2;
  positions[i * 3] = Math.cos(angle) * radius;
  positions[i * 3 + 1] = (Math.random() - .15) * 5.4;
  positions[i * 3 + 2] = Math.sin(angle) * radius * .7;
}
const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({
  color: 0xffa9ca, size: .025, transparent: true, opacity: .7
}));
scene.add(particles);

function resize() {
  const w = host.clientWidth;
  const h = host.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}
window.addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const time = clock.getElapsedTime();
  flower.rotation.y = Math.sin(time * .18) * .12;
  flower.position.y = Math.sin(time * .8) * .045;
  particles.rotation.y = time * .025;
  controls.update();
  renderer.render(scene, camera);
}
animate();

document.querySelector('#surprise').addEventListener('click', () => {
  const secret = document.querySelector('#secret');
  secret.classList.add('show');
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;
  setTimeout(() => { controls.autoRotate = false; }, 6500);
});
