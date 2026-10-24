import PoissonDiskSampling from "poisson-disk-sampling";

/**
 * Off-main-thread nearest-target computation for contact-particles.tsx —
 * this exact computation (variable-density Poisson biased onto a shape,
 * then brute-force nearest-neighbor with a random skip) blocked the main
 * thread for ~3.8s when run synchronously on mount. The real antigravity
 * component runs this same computation in a Web Worker for the same reason
 * (see its bundled inline worker script) — this ports that structure using
 * a proper Next.js/webpack worker file instead of their Blob-with-inlined-
 * library trick, since we don't need their async image-fetch step.
 */

type Message = {
  restPoints: number[][];
  shapeAlpha: Uint8ClampedArray;
  width: number;
  height: number;
  density: number;
};

function mapRange(x: number, a: number, b: number, c: number, d: number) {
  return ((x - a) * (d - c)) / (b - a) + c;
}

self.onmessage = (e: MessageEvent<Message>) => {
  const { restPoints, shapeAlpha, width, height, density } = e.data;

  function alphaAt(x: number, y: number): number {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || xi >= width || yi < 0 || yi >= height) return 0;
    return shapeAlpha[yi * width + xi] / 255;
  }

  // Their real code uses minDistance:1 (extremely tight packing in dense/
  // shape regions). At our stroke thickness that produced 30-40k target
  // points and an O(restPoints * targets) search over ~1.8s — still off the
  // main thread so non-blocking, but tightened to 3 anyway (~350ms) for a
  // snappier first hover after mount; still dense enough for a solid outline.
  const targetMaxDistance = mapRange(density, 0, 300, 10, 50);
  const targetPds = new PoissonDiskSampling({
    shape: [width, height],
    minDistance: 3,
    maxDistance: targetMaxDistance,
    tries: 20,
    distanceFunction: (point: number[]) => Math.pow(1 - alphaAt(point[0], point[1]), 3),
  } as ConstructorParameters<typeof PoissonDiskSampling>[0]);
  const targets = (targetPds.fill() as number[][]).filter(
    ([tx, ty]) => alphaAt(tx, ty) >= 0.4
  );

  const nearest = new Float32Array(restPoints.length * 2);
  for (let i = 0; i < restPoints.length; i++) {
    const [rx, ry] = restPoints[i];
    let bestDist = Infinity;
    let bestX = rx;
    let bestY = ry;
    for (let j = 0; j < targets.length; j++) {
      if (Math.random() < 0.75) continue;
      const [tx, ty] = targets[j];
      const d = (tx - rx) ** 2 + (ty - ry) ** 2;
      if (d < bestDist) {
        bestDist = d;
        bestX = tx;
        bestY = ty;
      }
    }
    nearest[i * 2] = bestX;
    nearest[i * 2 + 1] = bestY;
  }

  (self as unknown as Worker).postMessage({ nearest }, { transfer: [nearest.buffer] });
};
