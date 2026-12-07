// Interactive 3D Rotating Wireframe of a Vertical Shawarma Rotisserie Spit
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  let rotation = 0;
  const baseSpeed = 0.0085;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.floor(canvas.clientWidth * dpr);
    const height = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.022;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Architectural cross-section of a stacked vertical chicken shawarma cone + steel platter
  const spitRings = [
    { y: -0.92, r: 0.56, accent: false }, // Base drip pan
    { y: -0.78, r: 0.24, accent: false }, // Lower taper
    { y: -0.54, r: 0.34, accent: false },
    { y: -0.26, r: 0.43, accent: false },
    { y: 0.04, r: 0.50, accent: true },   // Sear heat core
    { y: 0.32, r: 0.54, accent: true },   // Upper crown roast
    { y: 0.58, r: 0.51, accent: false },
    { y: 0.78, r: 0.38, accent: false },
    { y: 0.90, r: 0.16, accent: false },  // Top skewer collar
  ];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark =
      document.documentElement.getAttribute('data-theme') === 'dark';
    const strokeMain = isDark
      ? 'rgba(244, 239, 234, 0.26)'
      : 'rgba(26, 20, 18, 0.22)';
    const strokeAccent = isDark
      ? 'rgba(204, 75, 44, 0.88)'
      : 'rgba(166, 52, 27, 0.82)';

    const cx = w * 0.68;
    const cy = h * 0.45;
    const scaleY = Math.min(w, h) * 0.36;
    const scaleX = scaleY * 0.84;

    if (!prefersReduced) {
      rotation += baseSpeed + hoverBoost;
    }

    ctx.lineWidth = Math.max(1.2, w / 420);

    // Central stainless vertical rotisserie skewer axis
    ctx.beginPath();
    ctx.strokeStyle = strokeAccent;
    ctx.moveTo(cx, cy - 1.06 * scaleY);
    ctx.lineTo(cx, cy + 1.04 * scaleY);
    ctx.stroke();

    // Horizontal stacked meat layers
    for (let i = 0; i < spitRings.length; i++) {
      const ring = spitRings[i];
      ctx.beginPath();
      ctx.strokeStyle = ring.accent ? strokeAccent : strokeMain;
      const rx = ring.r * scaleX;
      const ry = ring.r * scaleX * 0.22;
      const py = cy - ring.y * scaleY;
      ctx.ellipse(cx, py, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotating vertical ribs along the carved shawarma cone
    const meridians = 12;
    for (let m = 0; m < meridians; m++) {
      const theta = rotation + (m * Math.PI * 2) / meridians;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 3 === 0 ? strokeAccent : strokeMain;
      for (let i = 1; i < spitRings.length; i++) {
        const ring = spitRings[i];
        const px = cx + cosT * ring.r * scaleX;
        const py = cy - ring.y * scaleY + sinT * ring.r * scaleX * 0.22;
        if (i === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
