/**
 * Aiming with the mouse (the portal build on a desktop): a line from the bat
 * towards the cursor and the name of the stroke a click would play, so the
 * player sees where the ball will go before the click that times it
 * (`InputManager.click`). Up from the bowler's mark to the swing, nothing
 * after. It takes no touch and reads nothing off the page while a ball is
 * live: the bat's place and the host's box are handed in and kept.
 */
export interface MouseAim {
  /** The phase changed, or the bat moved: ask again whether to show, and where from. */
  refresh(): void;
  close(): void;
}

export function mouseAim(host: HTMLElement, opts: {
  /** Where the bat is, in the host's pixels, or null. */
  origin(): { x: number; y: number } | null;
  showing(): boolean;
  /** The stroke a click at this offset from the bat would play, as the player reads it. */
  name(dx: number, dy: number): string;
}): MouseAim {
  const el = document.createElement('div');
  el.className = 'mouse-aim'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="ma-line"></i><i class="ma-dot"></i><span class="ma-chip"></span>';
  host.appendChild(el);
  const line = el.querySelector<HTMLElement>('.ma-line')!, dot = el.querySelector<HTMLElement>('.ma-dot')!, chip = el.querySelector<HTMLElement>('.ma-chip')!;
  let box = host.getBoundingClientRect(), from = opts.origin(), cursor: { x: number; y: number } | null = null, raf = 0, said = '';
  const draw = () => {
    raf = 0;
    const on = !!cursor && !!from && opts.showing();
    el.classList.toggle('is-on', on);
    if (!on || !cursor || !from) return;
    const dx = cursor.x - from.x, dy = cursor.y - from.y, far = Math.hypot(dx, dy) || 1;
    // A fixed reach, so the line says a direction and not a distance: the cursor's distance plays nothing.
    const reach = Math.min(Math.max(host.clientHeight * .2, 90), 220);
    const x = from.x + dx / far * reach, y = from.y + dy / far * reach;
    line.style.transform = `translate(${from.x}px,${from.y}px) rotate(${Math.atan2(dy, dx)}rad)`;
    line.style.width = `${reach}px`;
    dot.style.transform = `translate(${x}px,${y}px)`;
    chip.style.transform = `translate(${x}px,${y}px)`;
    const name = opts.name(dx, dy);
    if (name !== said) { said = name; chip.textContent = name; }
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    cursor = { x: event.clientX - box.left, y: event.clientY - box.top };
    ask();
  };
  const sized = () => { box = host.getBoundingClientRect(); from = opts.origin(); ask(); };
  const gone = () => { cursor = null; ask(); };
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerleave', gone);
  window.addEventListener('resize', sized);
  return {
    refresh() { from = opts.origin(); ask(); },
    close() {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', gone); window.removeEventListener('resize', sized);
      el.remove();
    },
  };
}
