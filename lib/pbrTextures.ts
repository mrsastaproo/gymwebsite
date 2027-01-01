import * as THREE from "three";

/**
 * Generates lightweight procedural PBR CanvasTextures (diffuse/roughness/bump)
 * so placeholders and basement concrete feel tactile with zero external network assets.
 */
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvas(size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

export function createConcreteTextures(repeatX = 4, repeatY = 4) {
  const size = 256;
  const rng = seededRandom(42);

  const mapCanvas = makeCanvas(size);
  const mCtx = mapCanvas.getContext("2d")!;
  mCtx.fillStyle = "#3a342e";
  mCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size);
  const bCtx = bumpCanvas.getContext("2d")!;
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  // Subtle warm concrete mottling patches
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 4 + rng() * 24;
    const tone = Math.floor(42 + rng() * 34);
    mCtx.fillStyle = `rgba(${tone + 6}, ${tone + 1}, ${tone - 5}, 0.16)`;
    mCtx.beginPath();
    mCtx.arc(x, y, r, 0, Math.PI * 2);
    mCtx.fill();

    const bt = Math.floor(95 + rng() * 75);
    bCtx.fillStyle = `rgba(${bt}, ${bt}, ${bt}, 0.18)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Fine mineral grain
  for (let i = 0; i < 1800; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = rng() > 0.5 ? 255 : 0;
    mCtx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.035)`;
    mCtx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.09)`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Subtle slab seam
  mCtx.strokeStyle = "rgba(18, 15, 12, 0.5)";
  mCtx.lineWidth = 2;
  mCtx.strokeRect(1, 1, size - 2, size - 2);

  const map = new THREE.CanvasTexture(mapCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  return { map, bumpMap };
}

export function createBrushedSteelTextures() {
  const size = 256;
  const rng = seededRandom(99);

  const mapCanvas = makeCanvas(size);
  const mCtx = mapCanvas.getContext("2d")!;
  mCtx.fillStyle = "#484038";
  mCtx.fillRect(0, 0, size, size);

  const roughCanvas = makeCanvas(size);
  const rCtx = roughCanvas.getContext("2d")!;
  rCtx.fillStyle = "#707070";
  rCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const streak = Math.floor(58 + rng() * 38);
    mCtx.fillStyle = `rgba(${streak + 6}, ${streak + 1}, ${streak - 5}, 0.28)`;
    mCtx.fillRect(0, y, size, 1);

    const rv = Math.floor(80 + rng() * 85);
    rCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.35)`;
    rCtx.fillRect(0, y, size, 1);
  }

  const map = new THREE.CanvasTexture(mapCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, roughnessMap };
}

export function createRubberMatTextures(repeatX = 3, repeatY = 2) {
  const size = 256;
  const rng = seededRandom(777);

  const mapCanvas = makeCanvas(size);
  const mCtx = mapCanvas.getContext("2d")!;
  mCtx.fillStyle = "#24201c";
  mCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size);
  const bCtx = bumpCanvas.getContext("2d")!;
  bCtx.fillStyle = "#757575";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const bright = rng() > 0.92 ? 112 : Math.floor(30 + rng() * 30);
    mCtx.fillStyle = `rgb(${bright + 4}, ${bright}, ${bright - 4})`;
    mCtx.fillRect(x, y, 2, 2);

    const bt = Math.floor(90 + rng() * 90);
    bCtx.fillStyle = `rgb(${bt}, ${bt}, ${bt})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(mapCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);

  return { map, bumpMap };
}

export function createDustSpriteTexture() {
  const size = 64;
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    1,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(248, 242, 232, 0.95)");
  grad.addColorStop(0.35, "rgba(235, 224, 208, 0.45)");
  grad.addColorStop(1, "rgba(220, 206, 188, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
