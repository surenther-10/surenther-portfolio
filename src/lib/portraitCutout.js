/**
 * Flood-fills outer pure-black background from top/left/right borders,
 * then applies a 2px morphological fringe cleanup + color decontamination
 * to eliminate thin white/grey JPEG halo outlines around hair and shoulders
 * while keeping the dark suit and facial details 100% solid.
 */
export function buildPortraitCutout(img) {
  const maxDim = 960;
  const scale = Math.min(
    1,
    maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)
  );
  const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgColor = (idx) => {
    const p = idx * 4;
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    return r <= 22 && g <= 22 && b <= 22 && Math.max(r, g, b) - Math.min(r, g, b) <= 12;
  };

  const pushIfBg = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isBgColor(idx)) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) pushIfBg(x, 0);
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    pushIfBg(x + 1, y);
    pushIfBg(x - 1, y);
    pushIfBg(x, y + 1);
    pushIfBg(x, y - 1);
  }

  const edgeDist = new Uint8Array(total);
  edgeDist.fill(3);
  for (let i = 0; i < total; i++) {
    if (bg[i]) edgeDist[i] = 0;
  }

  for (let pass = 1; pass <= 2; pass++) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        if (edgeDist[i] !== 3) continue;
        if (
          edgeDist[i - 1] === pass - 1 ||
          edgeDist[i + 1] === pass - 1 ||
          edgeDist[i - w] === pass - 1 ||
          edgeDist[i + w] === pass - 1
        ) {
          edgeDist[i] = pass;
        }
      }
    }
  }

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const dist = edgeDist[i];
    if (dist === 0) {
      d[p + 3] = 0;
      continue;
    }

    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    const lum = (r + g + b) / 3;

    if (dist === 1) {
      if (sat < 26 && lum > 110) {
        d[p + 3] = 0;
      } else {
        d[p] = Math.round(r * 0.72);
        d[p + 1] = Math.round(g * 0.68);
        d[p + 2] = Math.round(b * 0.76);
        d[p + 3] = Math.round(Math.min(180, Math.max(0, (lum - 8) * 2.2)));
      }
    } else if (dist === 2) {
      if (sat < 22 && lum > 145) {
        d[p] = Math.round(r * 0.58);
        d[p + 1] = Math.round(g * 0.52);
        d[p + 2] = Math.round(b * 0.66);
        d[p + 3] = 175;
      } else {
        d[p + 3] = 232;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return { canvas, width: w, height: h, dataUrl: canvas.toDataURL('image/png') };
}
