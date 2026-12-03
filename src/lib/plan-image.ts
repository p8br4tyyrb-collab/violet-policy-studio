// Browser-only: shrinks a picked photo for upload and cuts very tall screenshots into overlapping pieces so small digits stay legible.

function load(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image decode failed"));
    };
    img.src = url;
  });
}

const MAX_SIDE = 2000;
const TILE_WIDTH = 1600;

export async function prepareImage(file: File): Promise<string[]> {
  const img = await load(file);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) throw new Error("empty image");
  const draw = (sy: number, sh: number, scale: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(sh * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas unavailable");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, sy, w, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.9);
  };
  if (h <= w * 2) return [draw(0, h, Math.min(1, MAX_SIDE / Math.max(w, h)))];
  // Long screenshot: pieces 1.5x as tall as wide, overlapping so a row cut by one edge is whole in the next piece.
  const tile = Math.round(w * 1.5);
  const step = Math.round(tile * 0.85);
  const scale = Math.min(1, TILE_WIDTH / w);
  const out: string[] = [];
  for (let y = 0; y < h; y += step) {
    const sh = Math.min(tile, h - y);
    out.push(draw(y, sh, scale));
    if (y + sh >= h) break;
  }
  return out;
}
