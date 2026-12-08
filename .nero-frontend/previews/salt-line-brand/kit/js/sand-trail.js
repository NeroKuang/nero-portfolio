/** Salt Line sand trail — long residue. Call SaltLineTrail.mount(el). Respects reduced motion. */
export function mount(stage, opts = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !stage) return () => {};
  const decay = opts.decay ?? 0.994;
  const cap = opts.cap ?? 700;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none' });
  if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let pts = [], last = null, raf = 0;
  function resize() {
    const r = stage.getBoundingClientRect();
    canvas.width = Math.floor(r.width * dpr);
    canvas.height = Math.floor(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function add(x, y) {
    pts.push({ x, y, a: 0.62, r: 1.1 + Math.random() * 2.4 });
    if (pts.length > cap) pts.shift();
  }
  function onMove(e) {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (last) {
      const dx = x - last.x, dy = y - last.y, dist = Math.hypot(dx, dy);
      const steps = Math.min(10, Math.floor(dist / 2.5));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        add(last.x + dx * t + (Math.random() - 0.5) * 1.8, last.y + dy * t + (Math.random() - 0.5) * 1.8);
      }
    }
    add(x, y); last = { x, y };
  }
  function tick() {
    const w = canvas.width / dpr, h = canvas.height / dpr;
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      ctx.fillStyle = `rgba(109,127,140,${p.a * 0.5})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      p.a *= decay;
    }
    pts = pts.filter((p) => p.a > 0.025);
    raf = requestAnimationFrame(tick);
  }
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const move = (e) => { if (fine.matches) onMove(e); };
  resize();
  addEventListener('resize', resize);
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerleave', () => { last = null; });
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    stage.removeEventListener('pointermove', move);
    canvas.remove();
  };
}
