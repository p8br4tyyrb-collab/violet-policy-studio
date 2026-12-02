// Turns the poster DOM into a PNG. Runs in the browser only; html2canvas-pro is loaded on demand.

export type ExportKind = "long" | "a4";

const A4_W = 2480;
const A4_H = 3508;
const MAX_PIXELS = 16_000_000; // iOS Safari canvas limit is about 16.7M pixels

export async function renderPosterPng(node: HTMLElement, kind: ExportKind): Promise<Blob> {
  const { default: html2canvas } = await import("html2canvas-pro");
  const width = node.offsetWidth;
  const height = node.offsetHeight;
  await Promise.all(
    Array.from(node.querySelectorAll("img")).map((img) => (img.complete ? null : img.decode().catch(() => null))),
  );
  let scale = kind === "a4" ? A4_W / width : 2;
  const maxScale = Math.sqrt(MAX_PIXELS / (width * height));
  if (scale > maxScale) scale = maxScale;

  const shot = await html2canvas(node, {
    scale,
    width,
    height,
    backgroundColor: "#ffffff",
    useCORS: true,
    logging: false,
  });

  let out = shot;
  if (kind === "a4") {
    out = document.createElement("canvas");
    out.width = A4_W;
    out.height = A4_H;
    const ctx = out.getContext("2d");
    if (!ctx) throw new Error("canvas unavailable");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, A4_W, A4_H);
    const fit = Math.min(A4_W / shot.width, A4_H / shot.height);
    const w = shot.width * fit;
    const h = shot.height * fit;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(shot, (A4_W - w) / 2, 0, w, h);
  }
  return new Promise<Blob>((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error("export failed"))), "image/png"),
  );
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Call synchronously from a click handler: on phones it opens the share sheet (save to Photos/Files). */
export async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (e) {
      if ((e as DOMException).name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}
