import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { createEnvironment, createLights } from './graphics.js';
import { MemoryGame } from './game.js';

let scene;
let camera;
let renderer;
let game;
let clock;

const container = document.getElementById('scene-container');
const scoreElement = document.getElementById('score');
const movesElement = document.getElementById('moves');
const pairsElement = document.getElementById('pairs');
const statusElement = document.getElementById('status');
const restartButton = document.getElementById('restartButton');

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03050b);
  scene.fog = new THREE.Fog(0x03050b, 8, 18);

  camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 4.2, 8.5);
  camera.lookAt(0, 0.1, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  createLights(scene);
  createEnvironment(scene);

  game = new MemoryGame({
    scene,
    onStatsChange: updateHud,
    onStatusChange: updateStatus,
  });

  game.start();

  clock = new THREE.Clock();
  renderer.domElement.addEventListener('click', onPointerClick);
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeyDown);
  restartButton.addEventListener('click', () => game.start());

  animate();
}

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  camera.position.x = Math.sin(clock.elapsedTime * 0.18) * 0.18;
  camera.position.y = 4.2 + Math.sin(clock.elapsedTime * 0.3) * 0.08;
  camera.lookAt(0, 0.25, 0);
  game.update(delta);
  renderer.render(scene, camera);
}

function onPointerClick(event) {
  const bounds = renderer.domElement.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  const y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
  const intersects = raycaster.intersectObjects(scene.children, true);

  const hit = intersects.find((entry) => entry.object.parent?.userData?.cardId);
  if (!hit) return;

  const cardGroup = hit.object.parent;
  game.selectCard(cardGroup);
}

function onKeyDown(event) {
  if (event.key.toLowerCase() === 'r') {
    game.start();
  }
}

function onResize() {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function updateHud({ score, moves, pairs }) {
  scoreElement.textContent = score;
  movesElement.textContent = moves;
  pairsElement.textContent = pairs;
}

function updateStatus(message) {
  statusElement.textContent = message;
}

init();
