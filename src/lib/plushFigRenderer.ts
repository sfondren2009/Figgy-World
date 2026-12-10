import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getShopItemById, getSpeciesById } from '../data/catalog';

export interface PlushRenderOptions {
  speciesId: string;
  reaction?: 'idle' | 'pet' | 'feed' | 'play' | 'celebrate' | 'dress';
  equippedOutfitId?: string;
  equippedHatId?: string;
  equippedAccessoryId?: string;
  equippedToyId?: string;
  locked?: boolean;
}

const snapshotCache = new Map<string, string>();
const MAX_CACHE_ENTRIES = 160;

export function getPlushCacheKey(opts: PlushRenderOptions): string {
  const moodPose =
    opts.reaction === 'pet' || opts.reaction === 'celebrate'
      ? 'happy'
      : opts.reaction === 'feed'
        ? 'feed'
        : 'idle';
  return [
    'v5',
    opts.speciesId,
    moodPose,
    '',
    opts.equippedHatId || '',
    opts.equippedAccessoryId || '',
    opts.equippedToyId || '',
    opts.locked ? '1' : '0',
  ].join('|');
}

export function getCachedPlushSnapshot(opts: PlushRenderOptions): string | undefined {
  return snapshotCache.get(getPlushCacheKey(opts));
}

interface StudioContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  bumpTexture: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;
  headGeo: THREE.BufferGeometry;
  torsoGeo: THREE.BufferGeometry;
  isSoftwareGl: boolean;
}

let studioCtx: StudioContext | null = null;

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createMinkyPlushBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle minky-plush fiber micro-tufts
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(108 + rand() * 44);
    const len = 1.5 + rand() * 2.5;
    const angle = -Math.PI / 2 + (rand() - 0.5) * 0.7;
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 0.8 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(92, 56, 74, 0.28)');
  grad.addColorStop(0.55, 'rgba(92, 56, 74, 0.12)');
  grad.addColorStop(1, 'rgba(92, 56, 74, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Sculpted signature chubby-cheeked plush head geometry matching reference proportions
 * (wider puffy lower cheeks, soft brow taper, gently cushioned chin).
 */
function createPlushHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1.0, 48, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const cheekBand = smoothstep(0.32, -0.35, y) * (1 - smoothstep(-0.35, -0.95, y));
    const crownTaper = 1 - 0.1 * smoothstep(0.15, 0.95, y);

    // Widen across cheeks and slightly taper crown
    x *= (1.08 + 0.18 * cheekBand) * crownTaper;
    y *= 0.92;
    z *= 0.95 + 0.08 * cheekBand;

    // Gentle cheek cushion domes in front
    if (z > 0) {
      const leftD = Math.exp(-((x + 0.5) ** 2 + (y + 0.16) ** 2) * 3.8);
      const rightD = Math.exp(-((x - 0.5) ** 2 + (y + 0.16) ** 2) * 3.8);
      z += (leftD + rightD) * 0.075;
    }

    // Softly flatten underside where head meets neck
    if (y < -0.68) {
      y = -0.68 + (y + 0.68) * 0.45;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Compact seated pear-shaped plush body geometry.
 */
function createPlushTorsoGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.64, 40, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const ny = y / 0.64; // -1..1
    const pear = 0.86 + 0.24 * smoothstep(0.75, -0.45, ny);
    x *= pear * 1.04;
    z *= pear * 0.98;
    y *= 1.08;

    // Flat plush seated base
    if (y < -0.48) {
      y = -0.48 + (y + 0.48) * 0.3;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function getStudioContext(): StudioContext | null {
  if (typeof document === 'undefined') return null;
  if (studioCtx) return studioCtx;

  const isSoftwareGl = detectSoftwareGl();
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const size = 360;
  renderer.setSize(size, size, false);
  renderer.setPixelRatio(isSoftwareGl ? 1 : 2);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.14;
  pmrem.dispose();

  // Balanced soft toy-studio lighting preserving plush cheek & chin contours
  const hemi = new THREE.HemisphereLight(0xfff5f9, 0xd4a2b8, 0.8);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff7f0, 0.88);
  key.position.set(2.4, 3.8, 3.6);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xffeef6, 0.34);
  fill.position.set(-3.2, 0.8, 2.8);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffcde0, 0.42);
  rim.position.set(-2.2, 2.8, -3.2);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
  camera.position.set(0, 0.18, 6.25);
  camera.lookAt(0, -0.1, 0);

  studioCtx = {
    renderer,
    scene,
    camera,
    bumpTexture: createMinkyPlushBumpTexture(),
    contactShadowTex: createContactShadowTexture(),
    headGeo: createPlushHeadGeometry(),
    torsoGeo: createPlushTorsoGeometry(),
    isSoftwareGl,
  };

  return studioCtx;
}

function makePlushMat(
  colorHex: string,
  bumpTex: THREE.CanvasTexture,
  locked: boolean,
  sheenBoost = 0.85
): THREE.MeshPhysicalMaterial {
  const baseColor = locked ? new THREE.Color('#D5C8D0') : new THREE.Color(colorHex);
  if (!locked) {
    const hsl = { h: 0, s: 0, l: 0 };
    baseColor.getHSL(hsl);
    if (hsl.l > 0.88) {
      baseColor.setHSL(hsl.h, Math.min(1, hsl.s * 1.15), 0.905);
    }
  }
  const sheenColor = baseColor.clone().lerp(new THREE.Color('#FFF6F8'), 0.38);
  return new THREE.MeshPhysicalMaterial({
    color: baseColor,
    roughness: 0.93,
    metalness: 0.0,
    sheen: sheenBoost * 0.48,
    sheenRoughness: 0.78,
    sheenColor,
    bumpMap: bumpTex,
    bumpScale: 0.018,
  });
}

function makeFabricMat(colorHex: string, bumpTex: THREE.CanvasTexture): THREE.MeshPhysicalMaterial {
  const c = new THREE.Color(colorHex);
  return new THREE.MeshPhysicalMaterial({
    color: c,
    roughness: 0.82,
    metalness: 0.02,
    sheen: 0.6,
    sheenRoughness: 0.65,
    sheenColor: c.clone().lerp(new THREE.Color('#FFFFFF'), 0.5),
    bumpMap: bumpTex,
    bumpScale: 0.008,
  });
}

function makeGoldMat(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F3C558'),
    roughness: 0.24,
    metalness: 0.78,
    clearcoat: 0.4,
  });
}

function createStarShape(outerR: number, innerR: number, points = 4): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createPuffStarMesh(radius: number, mat: THREE.Material): THREE.Mesh {
  const shape = createStarShape(radius, radius * 0.48, 5);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: radius * 0.28,
    bevelEnabled: true,
    bevelThickness: radius * 0.14,
    bevelSize: radius * 0.1,
    bevelSegments: 3,
  });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

function createTubeCurve(pts: THREE.Vector3[], radius: number, mat: THREE.Material, radialSegs = 8) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 24, radius, radialSegs, false);
  return new THREE.Mesh(geo, mat);
}

const frontRaycaster = new THREE.Raycaster();

function projectFrontSurface(
  targets: THREE.Object3D[],
  x: number,
  y: number,
  fallbackZ = 1.05
): THREE.Vector3 {
  if (targets.length === 0) {
    return new THREE.Vector3(x, y, fallbackZ);
  }
  frontRaycaster.set(new THREE.Vector3(x, y, 4.0), new THREE.Vector3(0, 0, -1));
  const hits = frontRaycaster.intersectObjects(targets, false);
  if (hits.length > 0) {
    return hits[0].point.clone();
  }
  return new THREE.Vector3(x, y, fallbackZ);
}

function addPlushEye(
  parent: THREE.Group,
  surfaceTargets: THREE.Object3D[],
  side: -1 | 1,
  mood: 'idle' | 'happy' | 'feed',
  opts?: { y?: number; x?: number; scale?: number; sleepy?: boolean }
) {
  const ex = (opts?.x ?? 0.43) * side;
  const ey = opts?.y ?? -0.14;
  const s = opts?.scale ?? 1;

  const espressoMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#23130F'),
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  if (mood === 'happy') {
    const p1 = projectFrontSurface(surfaceTargets, ex - 0.13, ey - 0.02);
    const p2 = projectFrontSurface(surfaceTargets, ex, ey + 0.075);
    const p3 = projectFrontSurface(surfaceTargets, ex + 0.13, ey - 0.02);
    p1.z += 0.032;
    p2.z += 0.036;
    p3.z += 0.032;
    const arc = createTubeCurve([p1, p2, p3], 0.032 * s, espressoMat);
    parent.add(arc);
    return;
  }

  if (opts?.sleepy) {
    const p1 = projectFrontSurface(surfaceTargets, ex - 0.14, ey + 0.015);
    const p2 = projectFrontSurface(surfaceTargets, ex, ey - 0.02);
    const p3 = projectFrontSurface(surfaceTargets, ex + 0.14, ey + 0.015);
    p1.z += 0.032;
    p2.z += 0.036;
    p3.z += 0.032;
    const bar = createTubeCurve([p1, p2, p3], 0.03 * s, espressoMat);
    parent.add(bar);
    return;
  }

  const surfaceHit = projectFrontSurface(surfaceTargets, ex, ey);
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(surfaceHit.x, surfaceHit.y, surfaceHit.z + 0.02);
  eyeGroup.rotation.y = side * 0.22;
  eyeGroup.rotation.x = 0.04;
  eyeGroup.scale.setScalar(s);

  // Glossy dark espresso eye dome protruding proudly from the cheek fur
  const domeGeo = new THREE.SphereGeometry(0.18, 28, 20);
  domeGeo.scale(1.06, 1.02, 0.44);
  const dome = new THREE.Mesh(domeGeo, espressoMat);
  eyeGroup.add(dome);

  // Subtle curved outer eyelash flick
  const lash = createTubeCurve(
    [
      new THREE.Vector3(side * 0.11, 0.08, 0.055),
      new THREE.Vector3(side * 0.175, 0.12, 0.035),
      new THREE.Vector3(side * 0.22, 0.155, 0.015),
    ],
    0.019,
    espressoMat
  );
  eyeGroup.add(lash);

  // Signature 4-point crisp white star sparkle in front of glossy dome (max dome z = 0.079)
  const whiteSparkleMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const starShape = createStarShape(0.064, 0.021, 4);
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.01,
    bevelEnabled: false,
  });
  const starMesh = new THREE.Mesh(starGeo, whiteSparkleMat);
  starMesh.position.set(-0.036, 0.048, 0.076);
  eyeGroup.add(starMesh);

  // Secondary tiny crisp white spec
  const tinyDot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 10), whiteSparkleMat);
  tinyDot.scale.set(1, 1, 0.45);
  tinyDot.position.set(0.064, 0.058, 0.074);
  eyeGroup.add(tinyDot);

  // Signature lower blush-pink dot catchlight (from ChatGPT reference)
  const pinkDotMat = new THREE.MeshBasicMaterial({ color: '#F9B3C7' });
  const pinkDot = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 10), pinkDotMat);
  pinkDot.scale.set(1, 0.92, 0.45);
  pinkDot.position.set(-0.06, -0.065, 0.072);
  eyeGroup.add(pinkDot);

  parent.add(eyeGroup);
}

function addCheekBlushLines(
  parent: THREE.Group,
  surfaceTargets: THREE.Object3D[],
  blushHex: string
) {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(blushHex),
    roughness: 0.85,
  });

  const puffMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(blushHex),
    roughness: 0.95,
    transparent: true,
    opacity: 0.28,
  });

  ([-1, 1] as const).forEach((side) => {
    const cx = side * 0.66;
    const cy = -0.32;
    const cheekHit = projectFrontSurface(surfaceTargets, cx, cy);

    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 12), puffMat);
    glow.scale.set(1.2, 0.85, 0.25);
    glow.position.set(cheekHit.x, cheekHit.y, cheekHit.z + 0.008);
    glow.rotation.y = side * 0.38;
    parent.add(glow);

    // Two crisp diagonal blush slashes "//" flush on top of cheek surface
    for (let i = 0; i < 2; i++) {
      const offset = (i - 0.5) * 0.072;
      const sx = cx + offset * side;
      const slashHit = projectFrontSurface(surfaceTargets, sx, cy);
      const slash = new THREE.Mesh(new THREE.CapsuleGeometry(0.017, 0.062, 4, 8), mat);
      slash.position.set(slashHit.x, slashHit.y, slashHit.z + 0.022);
      slash.rotation.set(0, side * 0.38, -0.34);
      parent.add(slash);
    }
  });
}

function addHindFootWithToeBeans(
  parent: THREE.Group,
  side: -1 | 1,
  footMat: THREE.Material,
  padColor: string,
  isDuck = false
) {
  const footGroup = new THREE.Group();
  footGroup.position.set(side * 0.38, -1.24, 0.42);
  footGroup.rotation.set(-0.18, side * 0.32, side * 0.08);

  if (isDuck) {
    const webMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F59D4B'),
      roughness: 0.78,
      sheen: 0.5,
      sheenColor: new THREE.Color('#FFD299'),
    });
    const baseFoot = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), webMat);
    baseFoot.scale.set(1.05, 0.55, 1.3);
    footGroup.add(baseFoot);
    [-0.1, 0, 0.1].forEach((tx, idx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), webMat);
      toe.scale.set(0.85, 0.55, 1.25);
      toe.position.set(tx, -0.02, 0.22 + (idx === 1 ? 0.03 : 0));
      footGroup.add(toe);
    });
    parent.add(footGroup);
    return;
  }

  // Plump rounded sitting paw
  const paw = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), footMat);
  paw.scale.set(0.92, 1.05, 0.85);
  footGroup.add(paw);

  const padMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(padColor),
    roughness: 0.82,
    sheen: 0.5,
    sheenColor: new THREE.Color('#FFDDE7'),
  });

  // Main oval paw pad
  const mainPad = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), padMat);
  mainPad.scale.set(1.0, 0.85, 0.28);
  mainPad.position.set(0, -0.055, 0.215);
  footGroup.add(mainPad);

  // 3 tiny toe beans
  const beanOffsets = [
    [-0.085, 0.07, 0.2],
    [0, 0.105, 0.21],
    [0.085, 0.07, 0.2],
  ];
  beanOffsets.forEach(([bx, by, bz], idx) => {
    const bean = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), padMat);
    bean.scale.set(0.85, 1.05, 0.32);
    bean.position.set(bx, by, bz);
    bean.rotation.z = idx === 0 ? 0.25 : idx === 2 ? -0.25 : 0;
    footGroup.add(bean);
  });

  parent.add(footGroup);
}

function createLopEarTeardropGeo(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.36, 26, 20);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ny = y / 0.36; // -1..1 (bottom to top)
    // Plump wide bottom lobe, sleek narrower upper arch
    const taper = 0.68 + 0.42 * smoothstep(0.65, -0.65, ny);
    x *= taper;
    y *= 1.92;
    z *= 0.52 * (0.85 + 0.2 * smoothstep(0.6, -0.6, ny));
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function addSpeciesAnatomy(
  headGroup: THREE.Group,
  bodyGroup: THREE.Group,
  speciesId: string,
  baseMat: THREE.Material,
  shadeMat: THREE.Material,
  bellyMat: THREE.Material,
  accentMat: THREE.Material,
  bumpTex: THREE.CanvasTexture,
  locked: boolean
): { snoutMeshes: THREE.Object3D[]; cheekMeshes: THREE.Object3D[] } {
  const sp = getSpeciesById(speciesId);
  const type = sp.animalType;
  const innerEarMat = makePlushMat(locked ? '#C9BAC3' : '#F3A7BC', bumpTex, locked, 0.65);
  const snoutMeshes: THREE.Object3D[] = [];
  const cheekMeshes: THREE.Object3D[] = [];

  if (type === 'Bunny') {
    const lopEarGeo = createLopEarTeardropGeo();
    // Iconic plush drooping lop ears sweeping outward & downward framing the cheeks
    ([-1, 1] as const).forEach((side) => {
      // Soft curved crown arch where the ear folds outward
      const arch = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), baseMat);
      arch.scale.set(1.2, 0.9, 0.7);
      arch.position.set(side * 0.75, 0.77, 0.02);
      arch.rotation.z = side * -0.22;
      headGroup.add(arch);

      const earGroup = new THREE.Group();
      earGroup.position.set(side * 1.13, 0.19, 0.07);
      earGroup.rotation.set(0.06, side * 0.18, side * 0.22);

      const outerEar = new THREE.Mesh(lopEarGeo, baseMat);
      earGroup.add(outerEar);

      const innerEar = new THREE.Mesh(lopEarGeo, innerEarMat);
      innerEar.scale.set(0.62, 0.78, 0.42);
      innerEar.position.set(-side * 0.06, -0.06, 0.11);
      earGroup.add(innerEar);

      headGroup.add(earGroup);
    });

    // Cotton-puff round bunny tail
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 16), bellyMat);
    tail.position.set(-0.52, -0.95, -0.45);
    bodyGroup.add(tail);
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Cat' || type === 'Snow Leopard') {
    ([-1, 1] as const).forEach((side) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(side * 0.68, 0.72, 0.02);
      earGroup.rotation.set(0.1, side * 0.08, -side * 0.36);

      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 24), baseMat);
      outer.scale.set(1.05, 1, 0.62);
      earGroup.add(outer);

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 20), innerEarMat);
      inner.scale.set(1.0, 1, 0.38);
      inner.position.set(0, -0.03, 0.09);
      earGroup.add(inner);
      headGroup.add(earGroup);
    });

    if (type === 'Snow Leopard') {
      // Soft plush rosettes on cheeks/forehead + extra-thick plush curled tail
      [-0.48, 0.45, -0.25].forEach((rx, idx) => {
        const spot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), shadeMat);
        spot.scale.set(1.1, 0.85, 0.3);
        spot.position.set(rx, 0.45 + (idx === 2 ? 0.2 : 0), 0.74);
        headGroup.add(spot);
      });
      const thickTail = createTubeCurve(
        [
          new THREE.Vector3(-0.2, -1.18, -0.48),
          new THREE.Vector3(-0.72, -1.16, -0.15),
          new THREE.Vector3(-0.68, -1.04, 0.45),
        ],
        0.18,
        baseMat,
        14
      );
      bodyGroup.add(thickTail);
      const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), accentMat);
      tailTip.position.set(-0.68, -1.04, 0.45);
      bodyGroup.add(tailTip);
    } else {
      // Smooth curved kitty tail
      const tail = createTubeCurve(
        [
          new THREE.Vector3(0, -1.18, -0.45),
          new THREE.Vector3(-0.58, -1.12, -0.38),
          new THREE.Vector3(-0.75, -0.78, -0.12),
        ],
        0.11,
        baseMat,
        12
      );
      bodyGroup.add(tail);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), accentMat);
      tip.position.set(-0.75, -0.78, -0.12);
      bodyGroup.add(tip);
    }
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Duck') {
    // Curled duckling head feather tuft
    const tuft1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.2, 8, 12), baseMat);
    tuft1.position.set(-0.04, 0.96, 0.05);
    tuft1.rotation.z = 0.45;
    headGroup.add(tuft1);
    const tuft2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.16, 8, 12), baseMat);
    tuft2.position.set(0.07, 0.94, 0.03);
    tuft2.rotation.z = -0.3;
    headGroup.add(tuft2);

    // Sculpted 3D orange duck bill
    const billMat = makePlushMat(locked ? '#C4B3BC' : '#F49949', bumpTex, locked, 0.55);
    const upperBill = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), billMat);
    upperBill.scale.set(1.28, 0.55, 0.95);
    upperBill.position.set(0, -0.22, 0.98);
    headGroup.add(upperBill);
    const lowerBill = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), billMat);
    lowerBill.scale.set(1.15, 0.42, 0.8);
    lowerBill.position.set(0, -0.28, 0.94);
    headGroup.add(lowerBill);

    // Folded side wings
    ([-1, 1] as const).forEach((side) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), baseMat);
      wing.scale.set(0.55, 1.15, 0.85);
      wing.position.set(side * 0.66, -0.82, 0.05);
      wing.rotation.z = side * -0.3;
      bodyGroup.add(wing);
    });
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Hamster') {
    // Extra-puffy cheek pads + small rounded ears
    ([-1, 1] as const).forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), baseMat);
      ear.scale.set(1.0, 1.0, 0.55);
      ear.position.set(side * 0.72, 0.68, -0.02);
      headGroup.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), innerEarMat);
      inner.scale.set(1, 1, 0.35);
      inner.position.set(side * 0.72, 0.68, 0.06);
      headGroup.add(inner);

      const cheekPuff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), bellyMat);
      cheekPuff.scale.set(1.15, 0.86, 0.78);
      cheekPuff.position.set(side * 0.62, -0.24, 0.65);
      headGroup.add(cheekPuff);
      cheekMeshes.push(cheekPuff);
    });
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), bellyMat);
    tail.position.set(0, -1.16, -0.58);
    bodyGroup.add(tail);
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Frog') {
    // Raised dual frog eye-ridge domes on top of the head
    ([-1, 1] as const).forEach((side) => {
      const ridge = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 18), baseMat);
      ridge.position.set(side * 0.52, 0.76, 0.25);
      headGroup.add(ridge);
    });
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Bear' || type === 'Red Panda') {
    ([-1, 1] as const).forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 18), baseMat);
      ear.scale.set(1.0, 0.96, 0.55);
      ear.position.set(side * 0.76, 0.7, -0.02);
      headGroup.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), type === 'Red Panda' ? bellyMat : innerEarMat);
      inner.scale.set(1, 1, 0.35);
      inner.position.set(side * 0.76, 0.7, 0.08);
      headGroup.add(inner);
    });

    // Sculpted cream plush muzzle snout
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 16), bellyMat);
    muzzle.scale.set(1.15, 0.82, 0.62);
    muzzle.position.set(0, -0.25, 0.86);
    headGroup.add(muzzle);
    snoutMeshes.push(muzzle);

    if (type === 'Red Panda') {
      // Cream brow pips & ringed striped tail
      ([-1, 1] as const).forEach((side) => {
        const pip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), bellyMat);
        pip.scale.set(1.2, 0.75, 0.35);
        pip.position.set(side * 0.42, 0.15, 0.88);
        headGroup.add(pip);
      });
      const tail = createTubeCurve(
        [
          new THREE.Vector3(0, -1.16, -0.45),
          new THREE.Vector3(-0.62, -1.14, -0.22),
          new THREE.Vector3(-0.76, -0.88, 0.28),
        ],
        0.19,
        baseMat,
        14
      );
      bodyGroup.add(tail);
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 10, 18), accentMat);
      ring1.position.set(-0.68, -1.06, -0.02);
      ring1.rotation.y = 0.8;
      bodyGroup.add(ring1);
    } else {
      const tail = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), baseMat);
      tail.position.set(0, -1.15, -0.58);
      bodyGroup.add(tail);
    }
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Hedgehog') {
    // Cozy scalloped plush quill hood wrapping back of head & shoulders
    const quillMat = makePlushMat(locked ? '#BFAEB8' : '#A9836A', bumpTex, locked, 0.65);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(1.14, 32, 24), quillMat);
    hood.scale.set(1.06, 1.0, 0.92);
    hood.position.set(0, 0.06, -0.24);
    headGroup.add(hood);
    // Scalloped plush quill tufts around rim
    for (let a = -1.9; a <= 1.9; a += 0.48) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 14), quillMat);
      tuft.position.set(Math.sin(a) * 1.08, Math.cos(a) * 0.92 + 0.08, -0.18);
      tuft.rotation.z = -a;
      tuft.rotation.x = -0.35;
      headGroup.add(tuft);
    }
    // Small ears peeking out
    ([-1, 1] as const).forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), baseMat);
      ear.scale.set(0.95, 1.1, 0.5);
      ear.position.set(side * 0.78, 0.45, 0.25);
      headGroup.add(ear);
    });
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Dog' || type === 'Fox' || type === 'Fennec' || type === 'Kitsune') {
    const isFennec = type === 'Fennec';
    const isKitsune = type === 'Kitsune';
    const earScaleH = isFennec ? 1.48 : type === 'Fox' || isKitsune ? 1.24 : 1.0;
    const earScaleW = isFennec ? 1.32 : isKitsune ? 1.12 : 1.0;

    ([-1, 1] as const).forEach((side) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(
        side * (isFennec ? 0.72 : 0.66),
        isFennec ? 0.72 : isKitsune ? 0.78 : 0.74,
        0.02
      );
      earGroup.rotation.set(0.08, side * 0.14, -side * (isFennec ? 0.62 : 0.34));

      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.36 * earScaleW, 0.78 * earScaleH, 24), baseMat);
      outer.scale.set(1.0, 1.0, 0.52);
      earGroup.add(outer);

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.22 * earScaleW, 0.58 * earScaleH, 20), innerEarMat);
      inner.scale.set(1.0, 1.0, 0.35);
      inner.position.set(0, -0.04, 0.08);
      earGroup.add(inner);

      if (isKitsune) {
        // Fluffy cream inner-ear cheek puffs matching 38E0F141 reference
        const fluff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), bellyMat);
        fluff.scale.set(1.1, 0.8, 0.5);
        fluff.position.set(-side * 0.06, -0.18, 0.11);
        earGroup.add(fluff);
      }

      headGroup.add(earGroup);
    });

    if (isKitsune) {
      // Soft porcelain-fox cheek tufts matching 38E0F141 smooth chibi face
      ([-1, 1] as const).forEach((side) => {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 14), baseMat);
        tuft.position.set(side * 1.14, -0.12, 0.08);
        tuft.rotation.z = -side * 1.32;
        headGroup.add(tuft);
      });

      // Twin arched blossom tails fanned symmetrically behind
      ([-1, 1] as const).forEach((side) => {
        const tail = createTubeCurve(
          [
            new THREE.Vector3(side * 0.14, -1.16, -0.44),
            new THREE.Vector3(side * 0.74, -1.04, -0.34),
            new THREE.Vector3(side * 1.04, -0.56, -0.12),
          ],
          0.22,
          baseMat,
          14
        );
        bodyGroup.add(tail);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 16), accentMat);
        tip.position.set(side * 1.08, -0.44, -0.1);
        tip.rotation.z = -side * 0.45;
        bodyGroup.add(tip);
      });
    } else {
      // Soft plush snout for puppy, fox & fennec (projected cleanly for nose/mouth)
      const snout = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), bellyMat);
      snout.scale.set(1.1, 0.74, 0.72);
      snout.position.set(0, -0.25, 0.88);
      headGroup.add(snout);
      snoutMeshes.push(snout);

      if (type === 'Fox' || type === 'Fennec') {
        const tail = createTubeCurve(
          [
            new THREE.Vector3(0, -1.16, -0.42),
            new THREE.Vector3(-0.68, -1.12, -0.2),
            new THREE.Vector3(-0.78, -0.78, 0.22),
          ],
          0.2,
          baseMat,
          14
        );
        bodyGroup.add(tail);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), bellyMat);
        tip.position.set(-0.78, -0.78, 0.22);
        bodyGroup.add(tip);
      } else {
        // Stubby wagging corgi tail
        const tail = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), bellyMat);
        tail.position.set(-0.4, -1.04, -0.52);
        bodyGroup.add(tail);
      }
    }
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Capybara') {
    // Classic chill capybara boxy-soft snout + tiny ears + yuzu citrus balanced on crown!
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 16), shadeMat);
    snout.scale.set(1.2, 0.85, 0.78);
    snout.position.set(0, -0.22, 0.86);
    headGroup.add(snout);
    snoutMeshes.push(snout);

    ([-1, 1] as const).forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), shadeMat);
      ear.scale.set(0.8, 1.0, 0.5);
      ear.position.set(side * 0.86, 0.44, 0.08);
      headGroup.add(ear);
    });

    // Little yuzu citrus resting on top of the head
    const yuzuMat = makePlushMat(locked ? '#C4B3BC' : '#F6BA4C', bumpTex, locked, 0.65);
    const yuzu = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), yuzuMat);
    yuzu.scale.set(1.08, 0.92, 1.08);
    yuzu.position.set(0, 1.02, 0.08);
    headGroup.add(yuzu);

    const leafMat = makePlushMat(locked ? '#B4AAB0' : '#73B277', bumpTex, locked, 0.5);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), leafMat);
    leaf.scale.set(1.4, 0.4, 0.8);
    leaf.position.set(0.12, 1.18, 0.08);
    leaf.rotation.z = 0.4;
    headGroup.add(leaf);
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Cloud Spirit') {
    // Multi-lobed billowing cloud puffs on crown and shoulders
    const puffs = [
      [-0.55, 0.82, 0, 0.28],
      [0, 0.96, 0.04, 0.34],
      [0.55, 0.82, 0, 0.28],
      [-0.78, 0.45, -0.05, 0.24],
      [0.78, 0.45, -0.05, 0.24],
    ];
    puffs.forEach(([px, py, pz, pr]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(pr, 18, 14), bellyMat);
      p.position.set(px, py, pz);
      headGroup.add(p);
    });
    const tailCloud = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), bellyMat);
    tailCloud.position.set(-0.48, -1.06, -0.45);
    bodyGroup.add(tailCloud);
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Axolotl') {
    // 3 pairs of coral feathery gill branches on each side!
    const gillMat = makePlushMat(locked ? '#C7B8C1' : '#EB6B93', bumpTex, locked, 0.7);
    ([-1, 1] as const).forEach((side) => {
      [-0.18, 0.05, 0.28].forEach((gy, idx) => {
        const angle = (idx - 1) * 0.26;
        const gill = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 8, 14), gillMat);
        gill.position.set(side * 1.14, gy, -0.02);
        gill.rotation.z = side * (Math.PI / 2 - angle);
        headGroup.add(gill);
      });
    });
    // Wide smooth salamander tail
    const tail = createTubeCurve(
      [
        new THREE.Vector3(0, -1.16, -0.45),
        new THREE.Vector3(-0.65, -1.06, -0.32),
        new THREE.Vector3(-0.92, -0.78, 0.04),
      ],
      0.16,
      baseMat,
      14
    );
    bodyGroup.add(tail);
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Unicorn') {
    ([-1, 1] as const).forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 20), baseMat);
      ear.scale.set(1, 1, 0.55);
      ear.position.set(side * 0.58, 0.78, 0.04);
      ear.rotation.z = -side * 0.34;
      headGroup.add(ear);
    });
    // Spiraled brushed-gold horn
    const hornMat = locked ? shadeMat : makeGoldMat();
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 20), hornMat);
    horn.position.set(0, 1.08, 0.25);
    horn.rotation.x = 0.25;
    headGroup.add(horn);

    // Pastel mane forelock curls
    const maneMat = makePlushMat(locked ? '#CFC4CC' : '#F4A6C9', bumpTex, locked, 0.8);
    [-0.18, 0.12].forEach((mx, i) => {
      const curl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), maneMat);
      curl.position.set(mx, 0.82, 0.36 - i * 0.06);
      headGroup.add(curl);
    });
    const tail = createTubeCurve(
      [
        new THREE.Vector3(0, -1.16, -0.45),
        new THREE.Vector3(-0.58, -1.1, -0.35),
        new THREE.Vector3(-0.8, -0.75, -0.1),
      ],
      0.17,
      maneMat,
      12
    );
    bodyGroup.add(tail);
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Dragon') {
    const hornMat = makePlushMat(locked ? '#C4B7BF' : '#A98CD9', bumpTex, locked, 0.65);
    ([-1, 1] as const).forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.48, 18), hornMat);
      horn.position.set(side * 0.48, 0.88, 0.06);
      horn.rotation.z = -side * 0.26;
      headGroup.add(horn);

      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 16), baseMat);
      ear.scale.set(0.85, 1, 0.5);
      ear.position.set(side * 0.86, 0.48, 0.02);
      ear.rotation.z = -side * 1.1;
      headGroup.add(ear);

      // Cute 3D chibi dragon wings
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 4), hornMat);
      wing.scale.set(0.4, 1.0, 0.9);
      wing.position.set(side * 0.68, -0.75, -0.38);
      wing.rotation.set(-0.4, side * 0.4, -side * 0.9);
      bodyGroup.add(wing);
    });
    const tail = createTubeCurve(
      [
        new THREE.Vector3(0, -1.16, -0.45),
        new THREE.Vector3(-0.6, -1.12, -0.32),
        new THREE.Vector3(-0.84, -0.82, 0.05),
      ],
      0.13,
      baseMat,
      12
    );
    bodyGroup.add(tail);
    const spade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.26, 4), hornMat);
    spade.position.set(-0.84, -0.76, 0.08);
    bodyGroup.add(spade);
    return { snoutMeshes, cheekMeshes };
  }

  if (type === 'Phoenix') {
    const goldPlume = makePlushMat(locked ? '#CFC4CC' : '#F3BE54', bumpTex, locked, 0.8);
    // Triple crown plumage
    [-0.18, 0, 0.18].forEach((px, idx) => {
      const plume = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 8, 12), idx === 1 ? goldPlume : accentMat);
      plume.position.set(px, 0.98 + (idx === 1 ? 0.12 : 0), -0.02);
      plume.rotation.z = -px * 1.3;
      headGroup.add(plume);
    });
    // Beak protruding proudly from head front
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 16), goldPlume);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.22, 1.08);
    headGroup.add(beak);
    // Folded wings + tail plumes
    ([-1, 1] as const).forEach((side) => {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), accentMat);
      wing.scale.set(0.5, 1.25, 0.9);
      wing.position.set(side * 0.66, -0.82, -0.08);
      wing.rotation.z = side * -0.35;
      bodyGroup.add(wing);
    });
    [-0.28, 0, 0.28].forEach((tx, idx) => {
      const tailP = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 12), idx === 1 ? goldPlume : accentMat);
      tailP.position.set(tx - 0.3, -1.04, -0.58);
      tailP.rotation.set(-0.5, 0, tx * 0.9 + 0.5);
      bodyGroup.add(tailP);
    });
  }
  return { snoutMeshes, cheekMeshes };
}

function add3DOutfitsAndGear(
  headGroup: THREE.Group,
  bodyGroup: THREE.Group,
  headSurfaceTargets: THREE.Object3D[],
  opts: PlushRenderOptions,
  bumpTex: THREE.CanvasTexture
) {
  // 1. Hats on Crown (body outfits removed to keep styling lightweight & pure)
  if (opts.equippedHatId) {
    const hat = getShopItemById(opts.equippedHatId);
    if (hat) {
      const mat = makeFabricMat(hat.swatchColor, bumpTex);
      const trim = makeFabricMat(hat.secondaryColor || '#FFFFFF', bumpTex);
      const hatGroup = new THREE.Group();
      hatGroup.position.set(0, 0.92, 0.05);

      if (hat.id === 'hat_cream_beret') {
        hatGroup.position.set(-0.08, 0.9, 0.04);
        hatGroup.rotation.z = 0.22;
        const disc = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 16), mat);
        disc.scale.set(1.12, 0.42, 1.05);
        hatGroup.add(disc);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.14, 10), trim);
        stem.position.set(0, 0.22, 0);
        hatGroup.add(stem);
      } else if (hat.id === 'hat_sprout_cap') {
        const stem = createTubeCurve(
          [new THREE.Vector3(0, -0.06, 0), new THREE.Vector3(0.02, 0.18, 0.02)],
          0.035,
          mat
        );
        hatGroup.add(stem);
        ([-1, 1] as const).forEach((s) => {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), trim);
          leaf.scale.set(1.3, 0.45, 0.78);
          leaf.position.set(s * 0.18, 0.2, 0.02);
          leaf.rotation.z = -s * 0.42;
          hatGroup.add(leaf);
        });
      } else if (hat.id === 'hat_royal_crown') {
        const gold = makeGoldMat();
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.22, 20), gold);
        hatGroup.add(band);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const pt = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 12), gold);
          pt.position.set(Math.cos(a) * 0.28, 0.18, Math.sin(a) * 0.28);
          hatGroup.add(pt);
        }
        const gem = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), trim);
        gem.position.set(0, 0.02, 0.31);
        hatGroup.add(gem);
      } else if (hat.id === 'hat_straw_sunhat') {
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.05, 28), mat);
        brim.position.set(0, -0.02, 0);
        hatGroup.add(brim);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.4, 22, 16), mat);
        dome.scale.set(1.04, 0.78, 1.04);
        dome.position.set(0, 0.1, 0);
        hatGroup.add(dome);
        const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 10, 26), trim);
        ribbon.rotation.x = Math.PI / 2;
        ribbon.position.set(0, 0.03, 0);
        hatGroup.add(ribbon);
      } else if (hat.id === 'hat_frog_beanie') {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.44, 22, 16), mat);
        cap.scale.set(1.06, 0.85, 1.02);
        hatGroup.add(cap);
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.08, 12, 26), mat);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(0, -0.06, 0);
        hatGroup.add(cuff);
        const pupilMat = new THREE.MeshStandardMaterial({ color: '#2B1B18', roughness: 0.35 });
        ([-1, 1] as const).forEach((s) => {
          const bump = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), mat);
          bump.position.set(s * 0.24, 0.34, 0.1);
          hatGroup.add(bump);
          const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), trim);
          eyeWhite.scale.set(1, 1, 0.55);
          eyeWhite.position.set(s * 0.24, 0.35, 0.21);
          hatGroup.add(eyeWhite);
          const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), pupilMat);
          pupil.position.set(s * 0.24, 0.35, 0.255);
          hatGroup.add(pupil);
        });
      } else if (hat.id === 'hat_baker_toque') {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.22, 20), mat);
        hatGroup.add(band);
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), mat);
        puff.scale.set(1.08, 0.78, 1.05);
        puff.position.set(0, 0.26, 0);
        hatGroup.add(puff);
      } else {
        // Bunny headband or generic cap
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 10, 24, Math.PI), mat);
        band.position.set(0, -0.3, 0.04);
        hatGroup.add(band);
        ([-1, 1] as const).forEach((s) => {
          const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.36, 8, 14), mat);
          ear.position.set(s * 0.3, 0.22, 0.05);
          ear.rotation.z = -s * 0.18;
          hatGroup.add(ear);
        });
      }

      headGroup.add(hatGroup);
    }
  }

  // 3. Accessories (Bows, Glasses, Hairclips, Scarves, Necklaces, Halos)
  if (opts.equippedAccessoryId) {
    const accIds = opts.equippedAccessoryId.split(',').map((s) => s.trim()).filter(Boolean);
    for (const accId of accIds) {
      const acc = getShopItemById(accId);
      if (!acc) continue;
      const mat = makeFabricMat(acc.swatchColor, bumpTex);
      const sec = makeFabricMat(acc.secondaryColor || '#FFF', bumpTex);
      const gold = makeGoldMat();

      if (acc.id === 'acc_satin_bow') {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.068, 12, 28), mat);
        collar.rotation.x = Math.PI / 2 + 0.1;
        collar.position.set(0, -0.49, 0.05);
        bodyGroup.add(collar);
        const bowGroup = new THREE.Group();
        bowGroup.position.set(0, -0.53, 0.49);
        ([-1, 1] as const).forEach((s) => {
          const loop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), mat);
          loop.scale.set(1.25, 0.85, 0.55);
          loop.position.set(s * 0.11, 0, 0);
          loop.rotation.z = s * 0.24;
          bowGroup.add(loop);
        });
        const knot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), sec);
        knot.position.set(0, 0, 0.03);
        bowGroup.add(knot);
        bodyGroup.add(bowGroup);
      } else if (
        acc.id === 'acc_round_glasses' ||
        acc.id === 'acc_heart_glasses' ||
        acc.id === 'acc_star_glasses'
      ) {
        const isShades = acc.id !== 'acc_round_glasses';
        const frameMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(acc.swatchColor),
          metalness: acc.id === 'acc_heart_glasses' ? 0.25 : 0.72,
          roughness: 0.25,
        });
        const lensMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(acc.secondaryColor || '#FCE8EE'),
          transparent: true,
          opacity: isShades ? 0.42 : 0.16,
          roughness: 0.1,
        });
        ([-1, 1] as const).forEach((s) => {
          const eyePt = projectFrontSurface(headSurfaceTargets, s * 0.43, -0.14);
          const rimRadius = acc.id === 'acc_heart_glasses' ? 0.25 : 0.24;
          const rim = new THREE.Mesh(
            new THREE.TorusGeometry(rimRadius, acc.id === 'acc_heart_glasses' ? 0.032 : 0.024, 10, 24),
            frameMat
          );
          rim.position.set(eyePt.x, eyePt.y, eyePt.z + 0.09);
          rim.rotation.y = s * 0.2;
          if (acc.id === 'acc_heart_glasses') {
            rim.scale.set(1.08, 0.96, 1);
          } else if (acc.id === 'acc_star_glasses') {
            rim.scale.set(1.12, 1.02, 1);
          }
          headGroup.add(rim);

          const lens = new THREE.Mesh(new THREE.CircleGeometry(rimRadius * 0.92, 24), lensMat);
          lens.position.set(eyePt.x, eyePt.y, eyePt.z + 0.088);
          lens.rotation.y = s * 0.2;
          headGroup.add(lens);
        });
        const bridgePt = projectFrontSurface(headSurfaceTargets, 0, -0.12);
        const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8), frameMat);
        bridge.rotation.z = Math.PI / 2;
        bridge.position.set(bridgePt.x, bridgePt.y, bridgePt.z + 0.11);
        headGroup.add(bridge);
      } else if (acc.id === 'acc_lavender_scarf') {
        const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.1, 14, 28), mat);
        scarf.rotation.x = Math.PI / 2 + 0.08;
        scarf.position.set(0, -0.46, 0.05);
        bodyGroup.add(scarf);
        const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 8, 12), mat);
        tail.position.set(0.28, -0.72, 0.48);
        tail.rotation.z = -0.2;
        bodyGroup.add(tail);
      } else if (acc.id === 'acc_pearl_necklace') {
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.28;
          const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), sec);
          pearl.position.set(Math.sin(a) * 0.45, -0.48, Math.cos(a) * 0.44);
          bodyGroup.add(pearl);
        }
        const star = createPuffStarMesh(0.12, gold);
        star.position.set(0, -0.54, 0.48);
        bodyGroup.add(star);
      } else if (acc.id === 'acc_flower_crown') {
        for (let i = -2; i <= 2; i++) {
          const a = i * 0.35;
          const fl = new THREE.Group();
          fl.position.set(Math.sin(a) * 0.64, 0.88 - Math.abs(i) * 0.05, Math.cos(a) * 0.34);
          const center = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), sec);
          fl.add(center);
          for (let p = 0; p < 5; p++) {
            const pa = (p / 5) * Math.PI * 2;
            const petal = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mat);
            petal.position.set(Math.cos(pa) * 0.08, Math.sin(pa) * 0.08, 0);
            fl.add(petal);
          }
          headGroup.add(fl);
        }
      } else if (acc.id === 'acc_cheek_hearts') {
        ([-1, 1] as const).forEach((s) => {
          const cheekPt = projectFrontSurface(headSurfaceTargets, s * 0.68, -0.28);
          const heart = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), mat);
          heart.scale.set(1.1, 0.9, 0.35);
          heart.position.set(cheekPt.x, cheekPt.y, cheekPt.z + 0.028);
          headGroup.add(heart);
        });
      } else {
        const clipSide = opts.speciesId === 'pip_bunny' ? 1 : -1;
        const clip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mat);
        clip.scale.set(1.15, 0.85, 0.55);
        clip.position.set(clipSide * 0.62, 0.62, 0.52);
        headGroup.add(clip);
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), sec);
        leaf.position.set(clipSide * 0.62, 0.74, 0.52);
        headGroup.add(leaf);
      }
    }
  }

  // 4. Holdable Toy beside paw
  if (opts.equippedToyId) {
    const toy = getShopItemById(opts.equippedToyId);
    if (toy) {
      const mat = makeFabricMat(toy.swatchColor, bumpTex);
      const sec = makeFabricMat(toy.secondaryColor || '#FFF', bumpTex);
      const toyGroup = new THREE.Group();
      toyGroup.position.set(0.86, -0.96, 0.42);

      if (toy.id === 'toy_ribbon_wand') {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 10), sec);
        stick.rotation.z = -0.3;
        toyGroup.add(stick);
        const star = createPuffStarMesh(0.18, mat);
        star.position.set(0.1, 0.34, 0);
        toyGroup.add(star);
      } else if (toy.id === 'toy_vinyl_camera') {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.18), mat);
        toyGroup.add(body);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 16), sec);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(0, 0, 0.1);
        toyGroup.add(lens);
      } else if (toy.id === 'toy_tambourine') {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 12, 24), mat);
        toyGroup.add(rim);
        const skin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), sec);
        skin.rotation.x = Math.PI / 2;
        toyGroup.add(skin);
      } else {
        // Mini plush bear
        const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mat);
        bHead.position.set(0, 0.14, 0);
        toyGroup.add(bHead);
        const bBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mat);
        bBody.position.set(0, -0.1, 0);
        toyGroup.add(bBody);
        ([-1, 1] as const).forEach((s) => {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), mat);
          ear.position.set(s * 0.14, 0.28, 0);
          toyGroup.add(ear);
        });
      }

      bodyGroup.add(toyGroup);
    }
  }
}

function buildFigurineSceneObject(
  ctx: StudioContext,
  opts: PlushRenderOptions
): { root: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const disposables: Array<{ dispose: () => void }> = [];
  const species = getSpeciesById(opts.speciesId);
  const locked = Boolean(opts.locked);
  const { base, shade, belly, cheeks, accent } = species.palette;

  const baseMat = makePlushMat(base, ctx.bumpTexture, locked, 0.9);
  const shadeMat = makePlushMat(shade, ctx.bumpTexture, locked, 0.8);
  const bellyMat = makePlushMat(belly, ctx.bumpTexture, locked, 0.85);
  const accentMat = makePlushMat(accent, ctx.bumpTexture, locked, 0.75);
  const noseMat = makePlushMat(locked ? '#C4B3BC' : '#F08CA4', ctx.bumpTexture, locked, 0.45);
  const mouthMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(locked ? '#998992' : '#4B2F29'),
    roughness: 0.7,
  });
  disposables.push(baseMat, shadeMat, bellyMat, accentMat, noseMat, mouthMat);

  const root = new THREE.Group();

  // Soft contact shadow directly under sitting base
  const shadowMat = new THREE.MeshBasicMaterial({
    map: ctx.contactShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -1.5, 0);
  root.add(shadowPlane);
  disposables.push(shadowMat);

  const headGroup = new THREE.Group();
  // Assemble facial features in local head space before positioning/tilting
  const bodyGroup = new THREE.Group();

  // Primary head & body
  const headMesh = new THREE.Mesh(ctx.headGeo, baseMat);
  headGroup.add(headMesh);

  const torsoMesh = new THREE.Mesh(ctx.torsoGeo, baseMat);
  torsoMesh.position.set(0, -0.94, 0);
  bodyGroup.add(torsoMesh);

  // Soft cream tummy patch
  const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), bellyMat);
  bellyPatch.scale.set(0.95, 1.05, 0.45);
  bellyPatch.position.set(0, -0.96, 0.42);
  bodyGroup.add(bellyPatch);

  // Tucked front paws angled inward cleanly proud of clothing shell
  ([-1, 1] as const).forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.24, 10, 16), baseMat);
    arm.position.set(side * 0.37, -0.82, 0.51);
    arm.rotation.set(0.42, -side * 0.25, side * 0.42);
    bodyGroup.add(arm);
  });

  // Plump seated hind feet with pink toe beans
  const pawPadColor = locked ? '#C7B8C1' : '#F49BB4';
  addHindFootWithToeBeans(bodyGroup, -1, baseMat, pawPadColor, species.animalType === 'Duck');
  addHindFootWithToeBeans(bodyGroup, 1, baseMat, pawPadColor, species.animalType === 'Duck');

  // Species-specific anatomy (ears, horns, gills, wings, tails, quills, snout)
  const { snoutMeshes, cheekMeshes } = addSpeciesAnatomy(
    headGroup,
    bodyGroup,
    opts.speciesId,
    baseMat,
    shadeMat,
    bellyMat,
    accentMat,
    ctx.bumpTexture,
    locked
  );

  // Update world matrices on unrotated headGroup so surface raycasting is exact
  headGroup.updateMatrixWorld(true);
  const headSurfaceTargets: THREE.Object3D[] = [headMesh, ...cheekMeshes];
  const snoutSurfaceTargets: THREE.Object3D[] = [headMesh, ...snoutMeshes];

  // Facial features projected onto the sculpted head/snout surface
  const mood: 'idle' | 'happy' | 'feed' =
    opts.reaction === 'pet' || opts.reaction === 'celebrate'
      ? 'happy'
      : opts.reaction === 'feed'
        ? 'feed'
        : 'idle';

  const sleepyEyes = species.animalType === 'Capybara' && mood === 'idle';
  addPlushEye(headGroup, headSurfaceTargets, -1, mood, { sleepy: sleepyEyes });
  addPlushEye(headGroup, headSurfaceTargets, 1, mood, { sleepy: sleepyEyes });

  // Soft short curved eyebrows (warm cocoa-taupe matching references)
  const browMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(locked ? '#998992' : '#7D574F'),
    roughness: 0.72,
  });
  disposables.push(browMat);
  ([-1, 1] as const).forEach((side) => {
    const b1 = projectFrontSurface(headSurfaceTargets, side * 0.33, 0.12);
    const b2 = projectFrontSurface(headSurfaceTargets, side * 0.43, 0.148);
    const b3 = projectFrontSurface(headSurfaceTargets, side * 0.53, 0.118);
    b1.z += 0.022;
    b2.z += 0.024;
    b3.z += 0.022;
    const brow = createTubeCurve([b1, b2, b3], 0.021, browMat);
    headGroup.add(brow);
  });

  if (species.animalType !== 'Duck' && species.animalType !== 'Phoenix') {
    // Heart/triangle plush nose + embroidered :3 smile on snout or cheek surface
    const nosePt = projectFrontSurface(snoutSurfaceTargets, 0, -0.145);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.064, 16, 12), noseMat);
    nose.scale.set(1.25, 0.82, 0.65);
    nose.position.set(nosePt.x, nosePt.y, nosePt.z + 0.026);
    headGroup.add(nose);

    if (mood === 'feed') {
      const mPt = projectFrontSurface(snoutSurfaceTargets, 0, -0.26);
      const openMouth = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), noseMat);
      openMouth.scale.set(1.0, 1.15, 0.5);
      openMouth.position.set(mPt.x, mPt.y, mPt.z + 0.026);
      headGroup.add(openMouth);
    } else {
      const mL1 = projectFrontSurface(snoutSurfaceTargets, -0.13, -0.22);
      const mL2 = projectFrontSurface(snoutSurfaceTargets, -0.065, -0.27);
      const mC = projectFrontSurface(snoutSurfaceTargets, 0, -0.205);
      const mR1 = projectFrontSurface(snoutSurfaceTargets, 0.065, -0.27);
      const mR2 = projectFrontSurface(snoutSurfaceTargets, 0.13, -0.22);
      mL1.z += 0.024;
      mL2.z += 0.026;
      mC.z += 0.028;
      mR1.z += 0.026;
      mR2.z += 0.024;
      const smileL = createTubeCurve([mL1, mL2, mC], 0.023, mouthMat);
      const smileR = createTubeCurve([mC, mR1, mR2], 0.023, mouthMat);
      headGroup.add(smileL, smileR);
    }
  }

  // Diagonal cheek blush lines ("//")
  addCheekBlushLines(headGroup, headSurfaceTargets, locked ? '#C5B5BE' : cheeks);

  // Signature Pip Bunny left-ear star bow (permanent base feature) & pink star bandana when bare-necked
  if (opts.speciesId === 'pip_bunny') {
    const bowMat = makeFabricMat(locked ? '#C9BAC3' : '#F38AA8', ctx.bumpTexture);
    const gold = locked ? shadeMat : makeGoldMat();
    const bowGroup = new THREE.Group();
    bowGroup.position.set(-0.84, 0.75, 0.34);
    bowGroup.rotation.set(-0.12, -0.22, 0.46);
    ([-1, 1] as const).forEach((s) => {
      const loop = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), bowMat);
      loop.scale.set(1.24, 0.92, 0.56);
      loop.position.set(s * 0.21, 0, 0);
      loop.rotation.z = s * 0.22;
      bowGroup.add(loop);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 12), bowMat);
      tail.scale.set(1.0, 1.0, 0.42);
      tail.position.set(s * 0.08, -0.2, -0.02);
      tail.rotation.z = s * -0.28;
      bowGroup.add(tail);
    });
    const bowStar = createPuffStarMesh(0.11, gold);
    bowStar.position.set(0, 0, 0.11);
    bowGroup.add(bowStar);
    headGroup.add(bowGroup);

    const accList = (opts.equippedAccessoryId || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const hasNeckAccessory = accList.some((id) =>
      ['acc_satin_bow', 'acc_lavender_scarf', 'acc_pearl_necklace'].includes(id)
    );
    if (!hasNeckAccessory) {
      const bandana = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.068, 12, 28), bowMat);
      bandana.rotation.x = Math.PI / 2 + 0.1;
      bandana.position.set(0, -0.48, 0.05);
      bodyGroup.add(bandana);

      const bibDrop = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 14), bowMat);
      bibDrop.scale.set(1.1, 1.0, 0.4);
      bibDrop.position.set(0, -0.59, 0.45);
      bibDrop.rotation.x = Math.PI - 0.18;
      bodyGroup.add(bibDrop);

      const collarStar = createPuffStarMesh(0.105, gold);
      collarStar.position.set(0, -0.57, 0.51);
      bodyGroup.add(collarStar);
    }
  }

  if (opts.speciesId === 'sakura_kitsune' && !opts.equippedHatId) {
    const petalMat = makeFabricMat(locked ? '#C9BAC3' : '#F8A3BF', ctx.bumpTexture);
    const stamenMat = makeFabricMat(locked ? '#D6CCD1' : '#FFF1BA', ctx.bumpTexture);
    const blossom = new THREE.Group();
    blossom.position.set(-0.6, 0.84, 0.3);
    blossom.rotation.set(-0.18, -0.2, 0.25);
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), petalMat);
      petal.scale.set(0.95, 1.2, 0.38);
      petal.position.set(Math.cos(pa) * 0.13, Math.sin(pa) * 0.13, 0);
      petal.rotation.z = pa - Math.PI / 2;
      blossom.add(petal);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), stamenMat);
    center.position.set(0, 0, 0.04);
    blossom.add(center);
    headGroup.add(blossom);

    if (!opts.equippedAccessoryId) {
      const collarMat = makeFabricMat(locked ? '#C9BAC3' : '#F491B0', ctx.bumpTexture);
      const bellMat = locked ? shadeMat : makeGoldMat();
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.06, 12, 24), collarMat);
      collar.rotation.x = Math.PI / 2 + 0.08;
      collar.position.set(0, -0.46, 0.04);
      bodyGroup.add(collar);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), bellMat);
      bell.position.set(0, -0.52, 0.44);
      bodyGroup.add(bell);
    }
  }

  // 3D sculpted Outfits, Hats, Accessories, and Holdable Toys
  add3DOutfitsAndGear(headGroup, bodyGroup, headSurfaceTargets, opts, ctx.bumpTexture);

  // Position head snugly above torso & apply charming plush tilt
  headGroup.position.set(0, 0.28, 0);
  headGroup.rotation.z = opts.speciesId === 'pip_bunny' ? 0.06 : 0.02;

  root.add(bodyGroup);
  root.add(headGroup);

  // Frame nicely facing slightly 3/4 toward camera just like the reference toy!
  root.rotation.y = -0.14;
  root.position.set(0, 0.14, 0);

  return { root, disposables };
}

export function renderPlushSnapshotSync(opts: PlushRenderOptions): string | null {
  const key = getPlushCacheKey(opts);
  const existing = snapshotCache.get(key);
  if (existing) return existing;

  const ctx = getStudioContext();
  if (!ctx) return null;

  const { root, disposables } = buildFigurineSceneObject(ctx, opts);
  ctx.scene.add(root);
  ctx.renderer.render(ctx.scene, ctx.camera);

  const dataUrl = ctx.renderer.domElement.toDataURL('image/png');

  ctx.scene.remove(root);
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (
      mesh.geometry &&
      mesh.geometry !== ctx.headGeo &&
      mesh.geometry !== ctx.torsoGeo
    ) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
  disposables.forEach((d) => d.dispose());

  if (snapshotCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = snapshotCache.keys().next().value;
    if (oldest) snapshotCache.delete(oldest);
  }
  snapshotCache.set(key, dataUrl);
  return dataUrl;
}

// Micro-queued async rendering so rendering 16+ shop cards never stalls a frame
const pendingQueue: Array<{ opts: PlushRenderOptions; resolve: (url: string | null) => void }> = [];
let queueScheduled = false;

function flushRenderQueue() {
  queueScheduled = false;
  const budget = 3; // render up to 3 figurines per animation frame
  let count = 0;
  while (pendingQueue.length > 0 && count < budget) {
    const job = pendingQueue.shift()!;
    const url = renderPlushSnapshotSync(job.opts);
    job.resolve(url);
    count++;
  }
  if (pendingQueue.length > 0 && typeof window !== 'undefined') {
    queueScheduled = true;
    window.requestAnimationFrame(flushRenderQueue);
  }
}

export function renderPlushSnapshotQueued(opts: PlushRenderOptions): Promise<string | null> {
  const cached = getCachedPlushSnapshot(opts);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    pendingQueue.push({ opts, resolve });
    if (!queueScheduled && typeof window !== 'undefined') {
      queueScheduled = true;
      window.requestAnimationFrame(flushRenderQueue);
    }
  });
}
