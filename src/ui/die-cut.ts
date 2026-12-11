/**
 * The cream edge round a cut-out batter: the figure's silhouette stamped round
 * a circle under it. The recap's posters and the week's end screens both wear
 * it, so it lives on its own, away from either.
 */
/** The cream edge round a cut-out: the figure's silhouette stamped round a circle under it. */
export function dieCut(src: HTMLCanvasElement, edge: number, colour = '#F2E8D5'): HTMLCanvasElement {
  const pad = Math.ceil(edge) + 2;
  const out = document.createElement('canvas'); out.width = src.width + pad * 2; out.height = src.height + pad * 2;
  const sil = document.createElement('canvas'); sil.width = src.width; sil.height = src.height;
  const s = sil.getContext('2d')!; s.drawImage(src, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = colour; s.fillRect(0, 0, sil.width, sil.height);
  const ctx = out.getContext('2d')!;
  for (const r of [edge, edge * .66, edge * .33]) for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2;
    ctx.drawImage(sil, pad + Math.cos(a) * r, pad + Math.sin(a) * r);
  }
  ctx.drawImage(src, pad, pad);
  return out;
}

