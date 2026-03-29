import * as THREE from "three";

const GW = 16;
const GH = 16;
const CELL = 20;
const MOVE_MS = 180;

type Vec2 = { x: number; y: number };

const snake: Vec2[] = [];
let dir: Vec2 = { x: 1, y: 0 };
let nextDir: Vec2 = { x: 1, y: 0 };
let food: Vec2 = { x: 0, y: 0 };
let acc = 0;
let gameOver = false;

const W = GW * CELL;
const H = GH * CELL;
const halfW = W / 2;
const halfH = H / 2;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x141820);

const camera = new THREE.OrthographicCamera(
  -halfW,
  halfW,
  halfH,
  -halfH,
  0.1,
  1000
);
camera.position.z = 100;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(W, H);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const group = new THREE.Group();
scene.add(group);

const boxGeo = new THREE.BoxGeometry(CELL * 0.92, CELL * 0.92, 8);
const headMat = new THREE.MeshBasicMaterial({ color: 0x33ff55 });
const bodyMat = new THREE.MeshBasicMaterial({ color: 0x33a640 });
const foodMat = new THREE.MeshBasicMaterial({ color: 0xff4033 });

function gridToWorld(g: Vec2): THREE.Vector3 {
  const x = (g.x - GW / 2 + 0.5) * CELL;
  const y = -(g.y - GH / 2 + 0.5) * CELL;
  return new THREE.Vector3(x, y, 0);
}

function spawnFood(): void {
  const used = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Vec2[] = [];
  for (let x = 0; x < GW; x++) {
    for (let y = 0; y < GH; y++) {
      if (!used.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) {
    gameOver = true;
    return;
  }
  food = free[Math.floor(Math.random() * free.length)];
}

function reset(): void {
  const cx = Math.floor(GW / 2);
  const cy = Math.floor(GH / 2);
  snake.length = 0;
  snake.push(
    { x: cx, y: cy },
    { x: cx - 1, y: cy },
    { x: cx - 2, y: cy }
  );
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  acc = 0;
  gameOver = false;
  spawnFood();
}

function step(): void {
  const head = snake[0];
  const newHead = { x: head.x + dir.x, y: head.y + dir.y };
  if (
    newHead.x < 0 ||
    newHead.x >= GW ||
    newHead.y < 0 ||
    newHead.y >= GH
  ) {
    gameOver = true;
    return;
  }
  for (let i = 0; i < snake.length - 1; i++) {
    if (snake[i].x === newHead.x && snake[i].y === newHead.y) {
      gameOver = true;
      return;
    }
  }
  const eat = newHead.x === food.x && newHead.y === food.y;
  snake.unshift(newHead);
  if (eat) spawnFood();
  else snake.pop();
}

function syncMeshes(): void {
  while (group.children.length) {
    const m = group.children[0] as THREE.Mesh;
    group.remove(m);
    m.geometry.dispose();
  }
  for (let i = 0; i < snake.length; i++) {
    const mat = i === 0 ? headMat : bodyMat;
    const mesh = new THREE.Mesh(boxGeo, mat);
    mesh.position.copy(gridToWorld(snake[i]));
    group.add(mesh);
  }
  if (!gameOver) {
    const fm = new THREE.Mesh(boxGeo, foodMat);
    fm.position.copy(gridToWorld(food));
    group.add(fm);
  }
}

window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
    e.preventDefault();
  }
  if (gameOver) {
    if (e.code === "Space") {
      reset();
    }
    return;
  }
  if (
    (e.code === "ArrowUp" || e.code === "KeyW") &&
    !(dir.x === 0 && dir.y === 1)
  ) {
    nextDir = { x: 0, y: -1 };
  }
  if (
    (e.code === "ArrowDown" || e.code === "KeyS") &&
    !(dir.x === 0 && dir.y === -1)
  ) {
    nextDir = { x: 0, y: 1 };
  }
  if (
    (e.code === "ArrowLeft" || e.code === "KeyA") &&
    !(dir.x === 1 && dir.y === 0)
  ) {
    nextDir = { x: -1, y: 0 };
  }
  if (
    (e.code === "ArrowRight" || e.code === "KeyD") &&
    !(dir.x === -1 && dir.y === 0)
  ) {
    nextDir = { x: 1, y: 0 };
  }
});

let last = performance.now();

function loop(now: number): void {
  requestAnimationFrame(loop);
  const dt = now - last;
  last = now;

  if (!gameOver) {
    acc += dt;
    if (acc >= MOVE_MS) {
      acc = 0;
      dir = { ...nextDir };
      step();
    }
  }
  syncMeshes();
  renderer.render(scene, camera);
}

reset();
requestAnimationFrame((t) => {
  last = t;
  requestAnimationFrame(loop);
});
