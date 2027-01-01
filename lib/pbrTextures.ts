import * as THREE from "three";

/**
 * Generates lightweight procedural PBR CanvasTextures in warm concrete grey
 * and brushed steel so the backdrop looks clearly lit without external files.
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
  mCtx.fillStyle = "#46403a";
  mCtx.fillRect(0, 0, size, size);

  const bumpCanvas = makeCanvas(size);
  const bCtx = bumpCanvas.getContext("2d")!;
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 4 + rng() * 24;
    const tone = Math.floor(58 + rng() * 34);
    mCtx.fillStyle = `rgba(${tone + 6}, ${tone}, ${tone - 5}, 0.16)`;
    mCtx.beginPath();
    mCtx.arc(x, y, r, 0, Math.PI * 2);
    mCtx.fill();

    const bt = Math.floor(95 + rng() * 75);
    bCtx.fillStyle = `rgba(${bt}, ${bt}, ${bt}, 0.16)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2);
    bCtx.fill();
  }

  for (let i = 0; i < 1600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = rng() > 0.5 ? 244 : 28;
    mCtx.fillStyle = `rgba(${v}, ${v - 4}, ${v - 10}, 0.045)`;
    mCtx.fillRect(x, y, 2, 2);
  }

  mCtx.strokeStyle = "rgba(24, 21, 18, 0.35)";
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
  mCtx.fillStyle = "#544e47";
  mCtx.fillRect(0, 0, size, size);

  const roughCanvas = makeCanvas(size);
  const rCtx = roughCanvas.getContext("2d")!;
  rCtx.fillStyle = "#767676";
  rCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const streak = Math.floor(66 + rng() * 38);
    mCtx.fillStyle = `rgba(${streak + 6}, ${streak + 2}, ${streak - 3}, 0.3)`;
    mCtx.fillRect(0, y, size, 1);

    const rv = Math.floor(80 + rng() * 80);
    rCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.3)`;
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
