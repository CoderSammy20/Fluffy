/* Fluffy Ocean — Canvas Hintergrund: Blasen, Plankton, Hai-Silhouetten */
(() => {
  "use strict";
  const canvas = document.getElementById("oceanCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, bubbles = [], plankton = [], sharks = [], raf = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }
  function seed() {
    const bubbleCount = Math.min(70, Math.floor(w / 18));
    bubbles = Array.from({ length: bubbleCount }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 1.5 + Math.random() * 5, speed: .25 + Math.random() * .9,
      drift: Math.random() * Math.PI * 2,
    }));
    plankton = Array.from({ length: 90 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.8 + .4, tw: Math.random() * Math.PI * 2,
    }));
    sharks = Array.from({ length: 3 }, (_, i) => ({
      x: Math.random() * w, y: h * (.18 + i * .26) + Math.random() * 60,
      size: 34 + i * 16, speed: .35 + i * .18, dir: i % 2 ? -1 : 1,
      phase: Math.random() * Math.PI * 2,
    }));
  }
  function drawShark(s, t) {
    const bob = Math.sin(t / 700 + s.phase) * 8;
    ctx.save();
    ctx.translate(s.x, s.y + bob);
    ctx.scale(s.dir, 1);
    ctx.fillStyle = "rgba(125,211,252,0.16)";
    ctx.beginPath(); // Körper
    ctx.ellipse(0, 0, s.size, s.size * .34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); // Schwanz
    const wag = Math.sin(t / 180 + s.phase) * s.size * .18;
    ctx.moveTo(-s.size * .92, 0);
    ctx.lineTo(-s.size * 1.45, -s.size * .55 + wag);
    ctx.lineTo(-s.size * 1.45, s.size * .55 + wag);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); // Rückenflosse
    ctx.moveTo(-s.size * .15, -s.size * .3);
    ctx.quadraticCurveTo(s.size * .1, -s.size * .95, s.size * .42, -s.size * .28);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const p of plankton) {
      const a = .25 + Math.abs(Math.sin(t / 900 + p.tw)) * .55;
      ctx.fillStyle = `rgba(165,243,252,${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    for (const s of sharks) {
      drawShark(s, t);
      s.x += s.speed * s.dir;
      if (s.x > w + 140) s.x = -140;
      if (s.x < -140) s.x = w + 140;
    }
    for (const b of bubbles) {
      b.y -= b.speed;
      b.x += Math.sin(t / 600 + b.drift) * .35;
      if (b.y < -12) { b.y = h + 12; b.x = Math.random() * w; }
      ctx.strokeStyle = "rgba(186,230,253,0.55)";
      ctx.fillStyle = "rgba(186,230,253,0.10)";
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath(); ctx.arc(b.x - b.r * .35, b.y - b.r * .35, Math.max(1, b.r * .22), 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  if (reduced) { frame(0); cancelAnimationFrame(raf); }
  else raf = requestAnimationFrame(frame);
  document.addEventListener("visibilitychange", () => {
    if (reduced) return;
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(frame);
  });
})();
