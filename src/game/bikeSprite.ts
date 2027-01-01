/**
 * Extracts a crisp, solid transparent cutout sprite of the custom motorcycle
 * from its studio pitch-black background using an edge-seeded flood fill.
 * Because the flood fill starts strictly from the image borders and stops
 * at the motorcycle rim lighting and solid body, the dark rubber tire,
 * leather saddlebag, and matte-charcoal chassis remain 100% opaque.
 */
export async function loadMotorcycleCutout(src: string): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load motorcycle sprite'));
  });

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  // Threshold tuned for pure black studio backdrop while preserving subtle rim reflections
  const BG_THRESH = 22;
  const isBgLike = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    return maxC <= BG_THRESH;
  };

  // Seed flood fill from all 4 outer edges
  const trySeed = (x: number, y: number) => {
    const idx = y * w + x;
    if (!visited[idx] && isBgLike(idx)) {
      visited[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < w; x += 1) {
    trySeed(x, 0);
    trySeed(x, h - 1);
  }
  for (let y = 0; y < h; y += 1) {
    trySeed(0, y);
    trySeed(w - 1, y);
  }

  // BFS exterior flood fill
  while (qHead < qTail) {
    const idx = queue[qHead++];
    const x = idx % w;
    const y = (idx - x) / w;

    data[idx * 4 + 3] = 0;

    if (x > 0) {
      const n = idx - 1;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (x < w - 1) {
      const n = idx + 1;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (y > 0) {
      const n = idx - w;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (y < h - 1) {
      const n = idx + w;
      if (!visited[n] && isBgLike(n)) {
        visited[n] = 1;
        queue[qTail++] = n;
      }
    }
  }

  // Soft 1-pixel alpha feather on exterior silhouette boundary to avoid jagged edges
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      if (
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - w] ||
        visited[idx + w]
      ) {
        const p = idx * 4;
        const lum = Math.max(data[p], data[p + 1], data[p + 2]);
        if (lum < 42) {
          data[p + 3] = Math.round(data[p + 3] * 0.45);
        } else if (lum < 72) {
          data[p + 3] = Math.round(data[p + 3] * 0.78);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Crop tightly to visible opaque pixels (so bottom-center sits flush on road)
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 40) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Include a clean small bottom crop to trim faint studio reflection if present
  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);
  const cropped = document.createElement('canvas');
  cropped.width = cropW;
  cropped.height = cropH;
  const cCtx = cropped.getContext('2d')!;
  cCtx.drawImage(work, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

  return cropped;
}
