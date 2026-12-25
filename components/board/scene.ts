import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { AT, BOARD, HOLES, NETS, SMD, antennaTexture, boardTexture, glowTexture, markTexture, screenTexture } from "./textures";

export type Label = { x: number; y: number; on: boolean };
export type BoardScene = {
  /** 0 = màn mở đầu, 1..9 = từng năng lực; số lẻ là đang bay giữa hai cảnh */
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  setRunning(on: boolean): void;
  resize(): void;
  dispose(): void;
};

const FLOOR = -0.9;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const WHITE = new THREE.Color(0xffffff);
const ease = (t: number) => t * t * (3 - 2 * t);
const drop = (t: number) => 1 - Math.pow(1 - clamp(t), 4);

/** Điểm nhìn và hướng camera cho màn mở đầu và 9 năng lực, cùng thứ tự với SKILLS. */
const SHOTS: { look: [number, number, number]; from: [number, number, number] }[] = [
  { look: [-0.1, 0, 0.6], from: [6.6, 11.6, 15.4] },
  { look: [-0.7, 1.35, 0], from: [9.6, 7.4, 16.4] },
  { look: [0, 0.1, 0.1], from: [2.4, 4.4, 5.4] },
  { look: [-3.1, 0.5, -1.9], from: [-2.6, 4.6, 6.6] },
  { look: [-3.1, 0.3, 1.6], from: [-3.2, 4.2, 6.2] },
  { look: [2.6, 0.3, 1.4], from: [0.8, 5.6, 4.8] },
  { look: [2.7, 0.9, -1.75], from: [2.6, 3.4, 6.4] },
  { look: [0, FLOOR + 0.4, 0], from: [2.6, 3, 5.4] },
  { look: [0.1, 0.1, 2.9], from: [-1.6, 3.6, 4.8] },
  { look: [5.1, 0.1, -0.1], from: [1.4, 3.3, 5.6] },
];

export function createBoardScene(
  canvas: HTMLCanvasElement,
  opt: {
    font: string;
    still: boolean;
    /** Màu nền và màu nhấn của từng cảnh, cùng số lượng với SHOTS */
    tones: { bg: string; hue: string }[];
    onLabels: (l: Label[]) => void;
    onTint: (css: string) => void;
  },
): BoardScene {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const bgs = opt.tones.map((t) => new THREE.Color(t.bg)), hues = opt.tones.map((t) => new THREE.Color(t.hue));
  const tint = bgs[0].clone(), accent = hues[0].clone(), second = hues[4].clone();
  let tintCss = "";
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.background = tint;
  const fog = (scene.fog = new THREE.Fog(0x000000, 20, 40));
  const pm = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pm.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);

  const sun = new THREE.DirectionalLight(0xeaf1ff, 2.3);
  sun.position.set(-7, 12, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 2, far: 30 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffffff, 2.6);
  rim.position.set(8, 4, -8);
  const rim2 = new THREE.DirectionalLight(0xffffff, 1.6);
  rim2.position.set(-9, 3, -4);
  // Đèn đi theo con trỏ
  const lamp = new THREE.PointLight(0xffffff, 26, 9, 1.8);
  scene.add(rim, rim2, lamp);

  // ---------- vật liệu ----------
  const std = (color: number, roughness = 0.5, metalness = 0, more: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more });
  const M = {
    epoxy: std(0x161c33, 0.45),
    plastic: std(0x232c4d, 0.5),
    steel: std(0xdfe3ec, 0.26, 1),
    tin: std(0xc9ced8, 0.35, 1),
    gold: std(0xf0cc8c, 0.3, 0.9, { envMapIntensity: 1.7 }),
    brass: std(0xdcb26c, 0.32, 0.9, { envMapIntensity: 1.6 }),
    teal: std(0x12b890, 0.42),
    orange: std(0xff7f45, 0.45),
    white: std(0xe8eeff, 0.4),
    ceramic: std(0xb99a72, 0.6),
    fr4: std(0xd9c58a, 0.7),
    mask: std(0x0c1838, 0.42),
    rubber: std(0x1d2026, 0.9),
    lens: std(0x05060a, 0.2),
  };
  const led = (color: number, k: number) => std(color, 0.4, 0, { emissive: color, emissiveIntensity: k });

  // Quầng sáng quanh đèn: sprite mềm, rẻ hơn nhiều so với hậu kỳ bloom
  const glow = glowTexture();
  const halo = (color: number, size: number, x: number, y: number, z: number) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(size);
    s.position.set(x, y, z);
    return s;
  };

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0, r = 0.02) =>
    mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2.1)), mat, x, y + h / 2, z);
  const cyl = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 32) =>
    mesh(new THREE.CylinderGeometry(r, r, h, seg), mat, x, y + h / 2, z);
  const decal = (tex: THREE.Texture, w: number, d: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    return m;
  };
  const many = (geo: THREE.BufferGeometry, mat: THREE.Material, list: [number, number, number, number?][]) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    const o = new THREE.Object3D();
    list.forEach(([x, y, z, ry = 0], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = m.receiveShadow = true;
    return m;
  };

  // ---------- sàn và vạch đường cho robot ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), std(0xffffff, 0.9, 0, { envMapIntensity: 0.25 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  scene.add(floor);

  // Lưới phát sáng, quầng sáng quanh bo và sóng quét: một lớp shader cộng sáng trên sàn
  const pad = {
    accent: { value: accent }, second: { value: second }, t: { value: 0 }, power: { value: 1 },
  };
  const gridMat = new THREE.ShaderMaterial({
    uniforms: pad, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `
      varying vec2 p; uniform vec3 accent, second; uniform float t, power;
      float box(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
      void main(){
        float d = box(p, vec2(5., 3.4), .4), far = length(p);
        vec2 g = abs(fract(p - .5) - .5) / fwidth(p);
        float line = 1. - min(min(g.x, g.y), 1.), fade = exp(-far * .1);
        float k = fract(t * .11), wave = exp(-abs(far - k * 24.) * 1.3) * (1. - k);
        vec3 mixc = mix(accent, second, .5 + .5 * sin(p.x * .22 + p.y * .13 + t * .35));
        vec3 c = mixc * exp(-max(d, 0.) * 1.1) * .36 * power + mixc * line * fade * (.34 + wave * 1.6) + mixc * wave * fade * .16;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), gridMat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = FLOOR + 0.004;
    scene.add(m);
  }
  const trackMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });

  const loop: THREE.Vector3[] = [];
  {
    const a = 6.7, b = 5.1, r = 2;
    const corners: [number, number, number][] = [[a - r, b - r, 0], [-(a - r), b - r, 1], [-(a - r), -(b - r), 2], [a - r, -(b - r), 3]];
    for (const [cx, cz, q] of corners)
      for (let i = 0; i <= 6; i++) {
        const t = ((q + i / 6) * Math.PI) / 2;
        loop.push(new THREE.Vector3(cx + Math.cos(t) * r, FLOOR, cz + Math.sin(t) * r));
      }
  }
  const track = new THREE.CatmullRomCurve3(loop, true, "centripetal");
  {
    const n = 260, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const p = track.getPointAt((i % n) / n), t = track.getTangentAt((i % n) / n);
      pos.push(p.x - t.z * 0.07, FLOOR + 0.006, p.z + t.x * 0.07, p.x + t.z * 0.07, FLOOR + 0.006, p.z - t.x * 0.07);
      if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const line = new THREE.Mesh(geo, trackMat);
    line.receiveShadow = true;
    scene.add(line);
  }

  // ---------- bo mạch 5 lớp, tách ra được ----------
  const shape = new THREE.Shape();
  {
    const w = BOARD.w / 2, d = BOARD.d / 2, r = 0.32;
    shape.moveTo(-w + r, -d);
    shape.lineTo(w - r, -d); shape.absarc(w - r, -d + r, r, -Math.PI / 2, 0);
    shape.lineTo(w, d - r); shape.absarc(w - r, d - r, r, 0, Math.PI / 2);
    shape.lineTo(-w + r, d); shape.absarc(-w + r, d - r, r, Math.PI / 2, Math.PI);
    shape.lineTo(-w, -d + r); shape.absarc(-w + r, -d + r, r, Math.PI, Math.PI * 1.5);
    for (const [x, z] of HOLES) { const h = new THREE.Path(); h.absarc(x, -z, 0.16, 0, Math.PI * 2, true); shape.holes.push(h); }
  }
  const slab = (h: number, mats: THREE.Material | THREE.Material[], top: number) => {
    const m = mesh(new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 14 }), mats);
    m.rotation.x = -Math.PI / 2;
    m.position.y = top - h;
    return m;
  };
  const fit = (t: THREE.Texture) => { t.repeat.set(1 / BOARD.w, 1 / BOARD.d); t.offset.set(0.5, 0.5); return t; };
  const res = small ? 128 : 230;
  const orm = fit(boardTexture("orm", opt.font, res));
  const face = new THREE.MeshStandardMaterial({
    map: fit(boardTexture("color", opt.font, res)), roughnessMap: orm, metalnessMap: orm, metalness: 1, roughness: 1,
    bumpMap: fit(boardTexture("bump", opt.font, res)), bumpScale: 1.4,
    emissiveMap: fit(boardTexture("glow", opt.font, res)), emissive: 0xffffff,
  });
  const sheet = (layer: "copper" | "plane") =>
    new THREE.MeshStandardMaterial({ map: fit(boardTexture(layer, opt.font, small ? 96 : 160)), transparent: true, alphaTest: 0.3, metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide });

  const board = new THREE.Group();
  scene.add(board);
  const layers = [
    { m: slab(0.03, [face, M.mask], 0), up: 2.5 },
    { m: slab(0.004, sheet("copper"), -0.031), up: 1.9 },
    { m: slab(0.1, M.fr4, -0.036), up: 1.25 },
    { m: slab(0.004, sheet("plane"), -0.137), up: 0.62 },
    { m: slab(0.03, M.mask, -0.142), up: 0 },
  ].map((l) => ({ ...l, y: l.m.position.y }));
  for (const l of layers) board.add(l.m);

  for (const [x, z] of HOLES) board.add(cyl(0.15, -FLOOR - 0.172, M.brass, x, FLOOR, z, 6));
  const screws = new THREE.Group();
  for (const [x, z] of HOLES) screws.add(cyl(0.2, 0.08, M.steel, x, 0, z, 24), cyl(0.09, 0.02, M.lens, x, 0.075, z, 6));

  // ---------- linh kiện ----------
  type Part = { g: THREE.Object3D; wait: number; from: number };
  const parts: Part[] = [];
  const part = (x: number, z: number, wait: number, ...kids: THREE.Object3D[]) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.add(...kids);
    board.add(g);
    parts.push({ g, wait, from: 4 + parts.length * 0.35 });
    return g;
  };
  parts.push({ g: screws, wait: 0.9, from: 5 });
  board.add(screws);

  // Vi điều khiển LQFP-64
  {
    const pins: [number, number, number, number?][] = [];
    for (let i = 0; i < 16; i++) {
      const o = -0.6 + i * 0.08;
      pins.push([o, 0.05, -0.83], [o, 0.05, 0.83], [-0.83, 0.05, o, Math.PI / 2], [0.83, 0.05, o, Math.PI / 2]);
    }
    const foot = new THREE.BoxGeometry(0.045, 0.02, 0.13); foot.translate(0, -0.035, 0);
    const knee = new THREE.BoxGeometry(0.045, 0.1, 0.02);
    const pin = mergeGeometries([foot, knee])!;
    part(AT.mcu[0], AT.mcu[1], 0.35,
      many(pin, M.tin, pins),
      box(1.56, 0.2, 1.56, M.epoxy, 0, 0.03, 0, 0.03),
      decal(markTexture(["STM32", "DinhTech", "Cortex-M4"], opt.font, { w: 1.4, h: 1.4, size: 0.27, dot: true }), 1.4, 1.4, 0, 0.234, 0));
  }

  // Module Wi-Fi, BLE
  part(AT.esp[0], AT.esp[1], 0.1,
    box(1.8, 0.07, 2.5, M.epoxy, 0, 0, 0, 0.01),
    box(1.58, 0.22, 1.72, M.steel, 0, 0.07, 0.3, 0.035),
    decal(markTexture(["ESP32-S3", "Wi-Fi, BLE"], opt.font, { w: 1.5, h: 0.9, size: 0.24, ink: "#1c2545" }), 1.5, 0.9, 0, 0.296, 0.25),
    decal(antennaTexture(), 1.6, 0.52, 0, 0.074, -0.93));

  const waves = Array.from({ length: 4 }, () => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 72), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(AT.esp[0], 0.4, AT.esp[1] - 0.95);
    board.add(m);
    return m;
  });

  // Chip AI
  const die = led(0xb78bff, 1.6);
  const dieHalo = halo(0x9a5cff, 2.6, 0, 0.3, 0);
  part(AT.ai[0], AT.ai[1], 0.5,
    box(1.7, 0.09, 1.7, std(0x2a1c78, 0.4), 0, 0.02, 0, 0.02),
    box(1.2, 0.1, 1.2, M.steel, 0, 0.11, 0, 0.03),
    box(0.62, 0.03, 0.62, die, 0, 0.2, 0, 0.01), dieHalo,
    many(new THREE.BoxGeometry(0.07, 0.05, 0.11), M.ceramic,
      Array.from({ length: 20 }, (_, i): [number, number, number, number] => {
        const s = i % 4, o = -0.56 + Math.floor(i / 4) * 0.28;
        return s < 2 ? [o, 0.13, s ? 0.73 : -0.73, 0] : [s === 2 ? 0.73 : -0.73, 0.13, o, Math.PI / 2];
      })));

  // Mạng nơ-ron lơ lửng trên chip AI
  const net = new THREE.Group();
  const nodeMat = new THREE.MeshBasicMaterial({ transparent: true });
  const wireMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const edges: [THREE.Vector3, THREE.Vector3][] = [];
  {
    const cols = [4, 6, 6, 3].map((n, c) => Array.from({ length: n }, (_, i) => new THREE.Vector3(-1.05 + c * 0.7, 0.75 + (i - (n - 1) / 2) * 0.24 + 0.55, Math.sin(i * 1.7 + c) * 0.22)));
    cols.forEach((col, c) => c && col.forEach((b) => cols[c - 1].forEach((a) => edges.push([a, b]))));
    const dots = many(new THREE.SphereGeometry(0.055, 16, 12), nodeMat, cols.flat().map((p) => [p.x, p.y, p.z]));
    dots.castShadow = false;
    net.add(dots, new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edges.flat()), wireMat));
    net.position.set(AT.ai[0], 0, AT.ai[1]);
    board.add(net);
  }

  // Rơ-le và cầu đấu
  const relayLed = [led(0xffb02e, 2), led(0xffb02e, 2)];
  const relayHalo = relayLed.map(() => halo(0xffa51f, 1.1, 0.3, 0.93, 0.36));
  [-0.56, 0.56].forEach((o, i) =>
    part(AT.relay[0] + o, AT.relay[1], 0.6 + i * 0.12,
      box(0.98, 0.86, 1.0, M.white, 0, 0, 0, 0.04),
      decal(markTexture(["RELAY", "10A 250VAC"], opt.font, { w: 0.9, h: 0.6, size: 0.17, ink: "#1c2b66", align: "center" }), 0.9, 0.6, 0, 0.866, -0.08),
      box(0.12, 0.05, 0.12, relayLed[i], 0.3, 0.85, 0.36, 0.01), relayHalo[i]));
  {
    const g = part(AT.term[0], AT.term[1], 0.8, box(2.4, 0.42, 0.62, M.teal, 0, 0, 0, 0.03), box(2.4, 0.2, 0.36, M.teal, 0, 0.4, -0.1, 0.03));
    for (let i = 0; i < 6; i++) {
      const x = -1 + i * 0.4;
      g.add(cyl(0.12, 0.02, M.steel, x, 0.595, -0.1, 20), box(0.18, 0.012, 0.03, M.lens, x, 0.612, -0.1, 0.004), box(0.26, 0.24, 0.02, M.lens, x, 0.08, 0.305, 0.005));
    }
  }

  // Tụ hoá, thạch anh
  [[-4.35, -0.12], [-3.62, -0.12], [-2.95, -0.12]].forEach(([x, z], i) =>
    part(x, z, 0.3 + i * 0.08, cyl(0.25, 0.62, M.plastic, 0, 0.03, 0), cyl(0.235, 0.01, M.tin, 0, 0.65, 0), box(0.54, 0.05, 0.54, M.rubber, 0, 0, 0, 0.02)));
  part(-1.45, -1.35, 0.45, box(0.5, 0.14, 0.26, M.steel, 0, 0, 0, 0.06));

  // Điện trở, tụ dán
  {
    const at = (k: "r" | "c") => SMD.filter((s) => s.kind === k).map((s): [number, number, number, number] => [s.x, 0.035, s.z, s.r ? Math.PI / 2 : 0]);
    const ends = SMD.flatMap((s): [number, number, number, number][] => [-1, 1].map((k) => (s.r ? [s.x, 0.035, s.z + k * 0.09, Math.PI / 2] : [s.x + k * 0.09, 0.035, s.z, 0])));
    part(0, 0, 0.2,
      many(new THREE.BoxGeometry(0.15, 0.06, 0.11), M.epoxy, at("r")),
      many(new THREE.BoxGeometry(0.15, 0.075, 0.11), M.ceramic, at("c")),
      many(new THREE.BoxGeometry(0.05, 0.08, 0.115), M.tin, ends));
  }

  // Hàng chân cắm 2x10
  {
    const p = Array.from({ length: 20 }, (_, i): [number, number, number] => [-1.14 + (i % 10) * 0.253, 0.42, -0.127 + Math.floor(i / 10) * 0.253]);
    part(AT.header[0], AT.header[1], 0.7, box(2.53, 0.24, 0.5, M.plastic, 0, 0, 0, 0.02), many(new THREE.BoxGeometry(0.065, 0.8, 0.065), M.gold, p));
  }

  // Màn hình TFT
  const screen = screenTexture(opt.font);
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 1.82), new THREE.MeshBasicMaterial({ map: screen.tex }));
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.y = 0.386;
  part(AT.tft[0], AT.tft[1], 0.95,
    box(3.1, 0.06, 2.14, M.mask, 0, 0.22, 0, 0.02),
    box(2.94, 0.1, 2.02, M.epoxy, 0, 0.28, 0, 0.03), lcd,
    ...[[-1.4, -0.95], [1.4, -0.95], [-1.4, 0.95], [1.4, 0.95]].map(([x, z]) => cyl(0.06, 0.22, M.brass, x, 0, z, 6)));

  // USB-C
  {
    const s = new THREE.Shape();
    const w = 0.33, h = 0.1;
    s.absarc(w, 0, h, -Math.PI / 2, Math.PI / 2); s.absarc(-w, 0, h, Math.PI / 2, Math.PI * 1.5);
    const hole = new THREE.Path();
    hole.absarc(w, 0, h * 0.8, -Math.PI / 2, Math.PI / 2); hole.absarc(-w, 0, h * 0.8, Math.PI / 2, Math.PI * 1.5);
    s.holes.push(hole);
    const shell = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.72, bevelEnabled: false, curveSegments: 12 }), M.steel, -0.3, 0.12, 0);
    shell.rotation.y = Math.PI / 2;
    part(AT.usb[0], AT.usb[1], 0.55, shell, box(0.5, 0.05, 0.5, M.epoxy, 0, 0.09, 0, 0.01), box(0.05, 0.16, 0.8, M.steel, -0.3, 0.02, 0, 0.01));
  }

  // Đầu cắm USB-C: ý tưởng được cấp nguồn khi tới mục nghiên cứu
  const plug = new THREE.Group();
  const plugHalo = halo(0x4ff5d8, 2.4, AT.usb[0] + 0.45, 0.2, AT.usb[1]);
  {
    const cable = new THREE.CatmullRomCurve3([[0.98, 0, 0], [1.6, 0.1, 0], [2.6, 0.35, 0.2], [3.6, 0.1, 0.9], [4.6, -0.7, 1.9], [6.6, -0.96, 3.2], [9, -0.96, 4]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    plug.add(
      box(0.44, 0.14, 0.6, M.steel, -0.2, -0.07, 0, 0.06), box(0.95, 0.34, 0.92, M.white, 0.5, -0.17, 0, 0.1),
      box(0.3, 0.012, 0.3, M.gold, 0.5, 0.168, 0, 0.005), mesh(new THREE.TubeGeometry(cable, 70, 0.075, 12), M.plastic));
    board.add(plug, plugHalo);
  }

  // Khe thẻ nhớ
  const card = new THREE.Group();
  card.add(box(0.8, 0.035, 0.95, M.epoxy, 0, 0, 0, 0.012), decal(markTexture(["BÀI GIẢNG", "microSD"], opt.font, { w: 0.76, h: 0.6, size: 0.135, align: "center" }), 0.76, 0.6, 0, 0.038, 0.1));
  card.position.y = 0.05;
  part(AT.sd[0], AT.sd[1], 0.75, box(1.06, 0.13, 0.82, M.steel, 0, 0, 0, 0.02), card);

  // LED trạng thái
  const dots4 = [0xff4d6d, 0xffb02e, 0x2ff0b0, 0x35dcff];
  const leds = dots4.map((c) => led(c, 1));
  const ledHalo = dots4.map((c, i) => halo(c, 0.8, 1.05, 0.12, 1.45 + i * 0.22));
  part(0, 0, 0.4, ...ledHalo, ...leds.map((m, i) => box(0.13, 0.07, 0.08, m, 1.05, 0, 1.45 + i * 0.22, 0.01)));

  // ---------- xung tín hiệu ----------
  const lens = NETS.map((n) => n.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - n[i][0], p[1] - n[i][1]), 0));
  const along = (k: number, t: number, out: THREE.Vector3) => {
    const n = NETS[k];
    let d = t * lens[k];
    for (let i = 1; i < n.length; i++) {
      const s = Math.hypot(n[i][0] - n[i - 1][0], n[i][1] - n[i - 1][1]);
      if (d <= s || i === n.length - 1) { const f = s ? Math.min(d / s, 1) : 0; return out.set(n[i - 1][0] + (n[i][0] - n[i - 1][0]) * f, 0.015, n[i - 1][1] + (n[i][1] - n[i - 1][1]) * f); }
      d -= s;
    }
    return out;
  };
  const dots = (n: number, size: number, color: THREE.Color) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: glow, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false;
    return p;
  };
  const TAIL = 5;
  const pulses = Array.from({ length: small ? 26 : 46 }, (_, i) => ({ k: (i * 7) % NETS.length, t: (i * 0.37) % 1, v: 0.8 + ((i * 13) % 10) / 9, back: i % 3 === 0 }));
  const pulseDots = dots(pulses.length * TAIL, 0.2, new THREE.Color(0xffffff));
  board.add(pulseDots);
  const thoughts = dots(16, 0.2, new THREE.Color(0xffffff));
  net.add(thoughts);

  // Hạt dữ liệu bay lên từ bo mạch và vệt quét chạy dọc mặt bo
  const moteCount = small ? 70 : 150;
  const motes = dots(moteCount, 0.09, new THREE.Color(0xffffff));
  const moteSeed = Array.from({ length: moteCount }, (_, i) => ({ x: ((i * 7.13) % 13) - 6.5, z: ((i * 3.71) % 9) - 4.5, v: 0.16 + ((i * 5) % 9) * 0.035, o: (i * 0.618) % 1 }));
  scene.add(motes);
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(1.5, BOARD.d), new THREE.ShaderMaterial({
    uniforms: pad, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 q; uniform vec3 accent; void main(){ gl_FragColor = vec4(accent * pow(q.x, 3.) * .55, 1.);\n#include <colorspace_fragment>\n}",
  }));
  sweep.rotation.x = -Math.PI / 2;
  board.add(sweep);

  // ---------- robot dò line ----------
  const bot = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  {
    bot.add(box(0.72, 0.06, 1.0, M.white, 0, 0.2, 0, 0.03), box(0.42, 0.2, 0.42, M.orange, 0, 0.26, -0.22, 0.03), box(0.5, 0.03, 0.4, M.mask, 0, 0.27, 0.22, 0.01));
    for (const s of [-1, 1]) {
      const w = new THREE.Group();
      const tyre = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 28), M.rubber); tyre.rotation.z = Math.PI / 2;
      const hub = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.13, 5), M.gold); hub.rotation.z = Math.PI / 2;
      w.add(tyre, hub); w.position.set(s * 0.45, 0.24, -0.2);
      wheels.push(w); bot.add(w);
      const eye = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 24), M.steel, s * 0.17, 0.46, 0.5); eye.rotation.x = Math.PI / 2;
      const iris = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.17, 24), M.lens, s * 0.17, 0.46, 0.505); iris.rotation.x = Math.PI / 2;
      bot.add(eye, iris);
    }
    bot.add(box(0.72, 0.34, 0.05, M.mask, 0, 0.29, 0.42, 0.02));
    const ball = mesh(new THREE.SphereGeometry(0.09, 16, 12), M.steel, 0, 0.09, 0.38);
    bot.add(ball, cyl(0.012, 0.42, M.steel, 0.14, 0.44, -0.36), mesh(new THREE.SphereGeometry(0.04, 12, 10), led(0xff5a3c, 2.4), 0.14, 0.88, -0.36));
    // Bóng mờ gắn liền dưới gầm; bóng đổ thật chỉ bật khi camera ở gần robot
    const under = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2), new THREE.MeshBasicMaterial({ map: glow, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
    under.rotation.x = -Math.PI / 2; under.position.y = 0.012; bot.add(under);
    scene.add(bot);
  }
  const botMeshes: THREE.Mesh[] = [];
  bot.traverse((o) => { const m = o as THREE.Mesh; if (m.castShadow) botMeshes.push(m); });
  let botU = 0.1;
  const botSeat = () => {
    const p = track.getPointAt(botU), t = track.getTangentAt(botU);
    bot.position.set(p.x, FLOOR, p.z);
    bot.rotation.y = Math.atan2(t.x, t.z);
  };
  botSeat();

  // ---------- điểm gắn nhãn, cùng thứ tự với SKILLS ----------
  const anchors = [
    [4.3, 0, 2.9], [0, 0.25, 0.1], [-3.1, 0.3, -2.2], [-3.05, 0.86, 0.95], [2.62, 0.4, 1.0], [2.7, 0.25, -1.75], null, [0.1, 0.12, 3.1], [5.0, 0.24, -0.15],
  ].map((a) => a && new THREE.Vector3(a[0], a[1], a[2]));

  // ---------- vòng lặp ----------
  let W = 1, H = 1, ratio = 1, wide = true, goal = 0, now = 0, px = 0, py = 0, sx = 0, sy = 0;
  let clock = 0, last = 0, raf = 0, running = false, born = opt.still ? 99 : 0, screenAt = 0, count = 0, spent = 0, seenFrames = 0, botShade = true;
  let cap = 9, half = false, odd = false; // mức chi tiết máy này kham được, giữ nguyên khi cửa sổ đổi cỡ
  const look = new THREE.Vector3(), from = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), v = new THREE.Vector3();

  const shot = (i: number, outLook: THREE.Vector3, outFrom: THREE.Vector3) => {
    const s = SHOTS[i];
    outLook.set(...s.look);
    // Màn hình hẹp thì lùi camera để thấy đủ
    const back = wide ? 1 : i < 2 ? clamp(1.5 / (W / H) * 0.62, 1.15, 1.95) : 1.25;
    outFrom.set(...s.from).multiplyScalar(back).add(outLook);
    if (i === 7) {
      // Đứng phía ngoài vạch, chếch trước mặt robot, để bo mạch không che
      const p = bot.position, r = Math.hypot(p.x, p.z), t = bot.rotation.y;
      outLook.set(p.x, FLOOR + 0.45, p.z);
      outFrom.set((p.x / r) * 4.4 + Math.sin(t) * 3.2, 2.5, (p.z / r) * 4.4 + Math.cos(t) * 3.2).multiplyScalar(wide ? 1 : 1.3).add(outLook);
    }
  };

  const frame = (ms: number) => {
    raf = running ? requestAnimationFrame(frame) : 0;
    if (running && half && (odd = !odd)) return;
    // Mốc rAF có thể cũ hơn performance.now(), nên chặn cả hai đầu
    const real = clamp((ms - last) / 1000, 0.001, 0.12), dt = Math.min(real, 0.05);
    last = ms;
    if (!opt.still) { clock += dt; born += real; }

    now = opt.still ? goal : THREE.MathUtils.damp(now, goal, 5, dt);
    sx = THREE.MathUtils.damp(sx, px, 4, dt);
    sy = THREE.MathUtils.damp(sy, py, 4, dt);
    const near = (i: number, r = 0.75) => ease(clamp(1 - Math.abs(now - i) / r));

    // Màu của cảnh đổi dần theo từng năng lực
    {
      const i = Math.min(Math.max(Math.floor(now), 0), bgs.length - 2), f = ease(clamp((now - i - 0.12) / 0.76)), n = hues.length;
      tint.lerpColors(bgs[i], bgs[i + 1], f);
      accent.lerpColors(hues[i], hues[i + 1], f);
      second.lerpColors(hues[(i + 4) % n], hues[(i + 5) % n], f);
      fog.color.copy(tint);
      floor.material.color.copy(tint).multiplyScalar(0.5);
      rim.color.copy(accent); rim2.color.copy(second); lamp.color.copy(accent);
      trackMat.color.copy(accent);
      face.emissive.copy(accent); face.emissiveIntensity = 0.75 + Math.sin(clock * 1.7) * 0.25;
      nodeMat.color.copy(accent).lerp(WHITE, 0.45); wireMat.color.copy(accent);
      for (const m of waves) (m.material as THREE.MeshBasicMaterial).color.copy(accent);
      (motes.material as THREE.PointsMaterial).color.copy(accent);
      pad.t.value = clock;
      const css = tint.getStyle();
      if (css !== tintCss) opt.onTint((tintCss = css));
    }
    lamp.position.set(sx * 6, 3.2, sy * 4 + 1);

    // Robot chạy theo vạch
    if (!opt.still) {
      const step = dt * 1.5;
      botU = (botU + step / track.getLength()) % 1;
      botSeat();
      for (const w of wheels) w.rotation.x += step / 0.24;
    }

    // Tách lớp và thả linh kiện
    const e = near(1, 0.85);
    for (const l of layers) l.m.position.y = l.y + l.up * e;
    for (const p of parts) {
      const t = drop((born - p.wait) / 1.1);
      p.g.position.y = (1 - t) * p.from + 3.35 * e;
      p.g.visible = t > 0;
    }

    pad.power.value = 0.85 + Math.sin(clock * 1.3) * 0.15;
    sweep.position.set(((clock * 1.7) % 15) - 7, layers[0].up * e + 0.012, 0);
    sweep.visible = Math.abs(sweep.position.x) < BOARD.w / 2 - 0.75;
    {
      const pos = motes.geometry.attributes.position as THREE.BufferAttribute;
      moteSeed.forEach((m, i) => { const t = (clock * m.v + m.o) % 1; pos.setXYZ(i, m.x + Math.sin(clock * 0.6 + i) * 0.25, FLOOR + t * 5.5, m.z); });
      pos.needsUpdate = true;
      (motes.material as THREE.PointsMaterial).opacity = 0.7;
    }

    // Rơ-le đóng cắt, đèn nháy, thẻ nhớ trượt vào
    relayLed.forEach((m, i) => { const on = Math.sin(clock * 1.6 + i * 2.2) > 0; m.emissiveIntensity = on ? 1.6 : 0.05; relayHalo[i].material.opacity = on ? 0.8 : 0; });
    leds.forEach((m, i) => { const on = Math.sin(clock * (2.1 + i * 0.9) + i) > 0.1; m.emissiveIntensity = on ? 1.2 : 0.1; ledHalo[i].material.opacity = on ? 0.7 : 0; });
    die.emissiveIntensity = 1 + Math.sin(clock * 2.4) * 0.3;
    dieHalo.material.opacity = 0.45 + Math.sin(clock * 2.4) * 0.2 + near(6) * 0.25;
    card.position.z = 0.28 + (1 - near(8, 0.6)) * 0.55;

    const power = near(9, 0.7);
    plug.position.set(AT.usb[0] + 0.44 + (1 - power) * 0.6 + e * 4, 0.12, AT.usb[1]);
    plug.visible = born > 1.2;
    plugHalo.material.opacity = clamp((power - 0.85) / 0.15) * (0.55 + Math.sin(clock * 3) * 0.15);

    // Sóng Wi-Fi
    const wi = near(3) * 0.85 + near(0) * 0.25;
    waves.forEach((m, i) => {
      const t = (clock * 0.42 + i / waves.length) % 1;
      m.scale.setScalar(0.25 + t * 2.3);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - t) * wi * clamp(born - 1.6);
    });

    // Mạng nơ-ron
    const ai = near(6);
    net.visible = ai > 0.01;
    if (net.visible) {
      net.scale.setScalar(0.6 + ai * 0.4);
      net.rotation.y = Math.sin(clock * 0.5) * 0.3 + 0.35;
      nodeMat.opacity = ai; wireMat.opacity = ai * 0.5;
      const pos = thoughts.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const t = clock * 1.1 + i * 0.37, k = edges[(i * 11 + Math.floor(t) * 17) % edges.length];
        v.lerpVectors(k[0], k[1], t % 1); pos.setXYZ(i, v.x, v.y, v.z);
      }
      pos.needsUpdate = true;
      (thoughts.material as THREE.PointsMaterial).opacity = ai;
    }

    // Xung chạy trên đường mạch
    {
      const pos = pulseDots.geometry.attributes.position as THREE.BufferAttribute;
      pulses.forEach((p, i) => {
        if (!opt.still) p.t += (dt * p.v) / Math.max(lens[p.k], 0.8);
        if (p.t > 1.15) { p.t = 0; p.k = (p.k + 11) % NETS.length; }
        for (let j = 0; j < TAIL; j++) {
          const t = clamp(p.t - (j * 0.045) / lens[p.k]);
          along(p.k, p.back ? 1 - t : t, v);
          pos.setXYZ(i * TAIL + j, v.x, p.t > 1 || t === 0 ? -5 : v.y, v.z);
        }
      });
      pos.needsUpdate = true;
      pulseDots.position.y = layers[0].up * e;
      (pulseDots.material as THREE.PointsMaterial).opacity = clamp(born - 1.4);
    }

    if (clock - screenAt > 0.09) { screenAt = clock; screen.draw(clock); }

    // Camera
    const i = Math.min(Math.floor(now), SHOTS.length - 2), f = ease(clamp((now - i - 0.12) / 0.76));
    shot(i, look, from); shot(i + 1, a, b);
    look.lerp(a, f); from.lerp(b, f);
    from.y += Math.sin(f * Math.PI) * (i === 0 ? 0 : 1.8);
    const calm = near(0, 1) * 0.9 + 0.35;
    v.copy(from).sub(look);
    v.applyAxisAngle(THREE.Object3D.DEFAULT_UP, sx * 0.22 * calm + Math.sin(clock * 0.25) * 0.05 * calm);
    v.y += sy * 1.2 * calm;
    v.multiplyScalar(1 + (1 - drop(born / 2.2)) * 0.35);
    camera.position.copy(look).add(v);
    camera.lookAt(look);
    // Sương đi theo khoảng cách, vì màn hẹp phải lùi camera xa hơn nhiều
    fog.near = v.length() + 4;
    fog.far = fog.near + 20;

    // Nhãn HTML
    camera.updateMatrixWorld();
    const show = now < 0.3 && born > 1.9;
    opt.onLabels(anchors.map((p) => {
      v.copy(p ?? bot.position); if (!p) v.y += 0.95;
      v.project(camera);
      return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, on: show };
    }));

    // Bóng đổ cập nhật thưa, trừ lúc linh kiện đang rơi hoặc bo đang tách lớp
    count++;
    const close = near(7, 1) > 0;
    if (close !== botShade) { botShade = close; for (const m of botMeshes) m.castShadow = close; renderer.shadowMap.needsUpdate = true; }
    if (opt.still || born < 4 || (e > 0 && e < 1) || (close && count % 2 === 0)) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);

    // Máy yếu hoặc đang nóng thì hạ độ phân giải đúng theo mức chậm đo được. Đã thấp nhất mà vẫn chậm
    // thì cảnh 3D chạy nửa nhịp cho đều, nhường phần còn lại để cuộn trang mượt.
    if (running && !half && born > 1.6) {
      spent += real;
      if (++seenFrames === 30) {
        const ms = (spent / 30) * 1000, least = clamp(devicePixelRatio * 0.6, 0.75, 1.1);
        if (ms > 18.5 && ratio > least) { cap = ratio = Math.max(least, ratio * clamp(Math.sqrt(16 / ms), 0.7, 0.92)); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); }
        else if (ms > 23) half = true;
        spent = seenFrames = 0;
      }
    }
  };

  const resize = () => {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    wide = W >= 900 || (W >= 600 && H <= 520);
    ratio = Math.min(cap, devicePixelRatio, small ? 1.75 : W * H > 2.4e6 ? 1 : 1.5);
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // Dời khung hình để vật nằm cạnh chữ: sang phải trên màn rộng, lên trên với màn hẹp
    camera.setViewOffset(W, H, wide ? -W * 0.2 : 0, wide ? 0 : H * 0.2, W, H);
    if (!running || opt.still) frame(performance.now());
  };

  resize();

  return {
    setProgress(p) { goal = clamp(p, 0, SHOTS.length - 1); if (opt.still) frame(performance.now()); },
    setPointer(x, y) { px = x; py = y; },
    setRunning(on) {
      const go = on && !opt.still;
      if (go === running) return;
      running = go;
      half = false; spent = seenFrames = 0;
      if (go) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
    },
    resize,
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) if (x) { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); }
      });
      glow.dispose(); room.dispose(); pm.dispose(); renderer.dispose();
    },
  };
}
