/* Fluffy fängt Fische — Mini-Game (Canvas, Maus/Touch/Tastatur) */
(() => {
  "use strict";
  const canvas = document.getElementById("gameCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const el = (id) => document.getElementById(id);
  const scoreEl = el("gameScore"), timeEl = el("gameTime"), bestEl = el("gameBest"),
        caughtEl = el("gameCaught"), statusEl = el("gameStatus"),
        startBtn = el("gameStart"), pauseBtn = el("gamePause"), resetBtn = el("gameReset");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let best = Number(localStorage.getItem("fluffy-game-best") || 0);
  bestEl.textContent = best;

  const shark = { x: W / 2, y: H / 2, tx: W / 2, ty: H / 2, size: 46, dir: 1 };
  let fish = [], jellies = [], bubbles = [], particles = [];
  let score = 0, caught = 0, timeLeft = 60, running = false, paused = false;
  let last = 0, spawnTimer = 0, jellyTimer = 0, raf = null, keys = {};

  const FISH = ["🐟", "🐠", "🐡", "🦐", "🦑"];
  function spawnFish() {
    const gold = Math.random() < 0.12;
    const fromLeft = Math.random() < 0.5;
    fish.push({
      x: fromLeft ? -40 : W + 40, y: 50 + Math.random() * (H - 110),
      vx: (fromLeft ? 1 : -1) * (1.4 + Math.random() * 2.2),
      emoji: gold ? "⭐" : FISH[Math.floor(Math.random() * FISH.length)],
      gold, size: gold ? 34 : 30 + Math.random() * 14, phase: Math.random() * 6.28,
    });
  }
  function spawnJelly() {
    jellies.push({ x: 60 + Math.random() * (W - 120), y: H + 40,
      vy: -(0.7 + Math.random() * 0.8), size: 38, phase: Math.random() * 6.28 });
  }
  function burst(x, y, emoji) {
    for (let i = 0; i < (reduced ? 3 : 10); i++) {
      particles.push({ x, y, vx: (Math.random() - .5) * 5, vy: (Math.random() - .7) * 5,
        life: 1, emoji: i === 0 ? emoji : "🫧", size: 16 + Math.random() * 14 });
    }
  }
  function hud() {
    scoreEl.textContent = score; caughtEl.textContent = caught;
    timeEl.textContent = Math.max(0, Math.ceil(timeLeft)); bestEl.textContent = best;
  }
  function drawBackground(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0a4d7a"); g.addColorStop(.7, "#04263f"); g.addColorStop(1, "#02182a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.06)"; // Lichtstrahlen
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.translate(120 + i * 240, 0); ctx.rotate(.28);
      ctx.fillRect(-26, 0, 52, H * 1.1); ctx.restore();
    }
    ctx.font = "34px serif"; // Boden-Deko
    ctx.fillText("🪸", 30, H - 18); ctx.fillText("🌿", 120, H - 14);
    ctx.fillText("🪸", W - 90, H - 18); ctx.fillText("🐚", W - 170, H - 14);
    if (Math.random() < .25) bubbles.push({ x: Math.random() * W, y: H + 8, r: 2 + Math.random() * 5, s: .8 + Math.random() });
    bubbles = bubbles.filter(b => b.y > -12);
    for (const b of bubbles) {
      b.y -= b.s;
      ctx.strokeStyle = "rgba(186,230,253,.6)"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(b.x + Math.sin(t / 500 + b.r) * 4, b.y, b.r, 0, 6.29); ctx.stroke();
    }
  }
  function drawEmoji(emoji, x, y, size, flip) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(emoji, 0, 0); ctx.restore();
  }
  function frame(t) {
    if (!running) return;
    const dt = Math.min(50, t - (last || t)); last = t;
    if (!paused) {
      timeLeft -= dt / 1000;
      if (timeLeft <= 0) return endGame();
      spawnTimer -= dt; jellyTimer -= dt;
      if (spawnTimer <= 0) { spawnFish(); spawnTimer = 650 + Math.random() * 650; }
      if (jellyTimer <= 0) { spawnJelly(); jellyTimer = 2600 + Math.random() * 2200; }

      // Tastatur
      const step = 6;
      if (keys.ArrowLeft) shark.tx -= step;
      if (keys.ArrowRight) shark.tx += step;
      if (keys.ArrowUp) shark.ty -= step;
      if (keys.ArrowDown) shark.ty += step;
      shark.tx = Math.max(40, Math.min(W - 40, shark.tx));
      shark.ty = Math.max(40, Math.min(H - 40, shark.ty));
      const dx = shark.tx - shark.x;
      if (Math.abs(dx) > 2) shark.dir = dx > 0 ? -1 : 1; // 🦈 schaut nach links
      shark.x += dx * .12; shark.y += (shark.ty - shark.y) * .12;

      for (const f of fish) { f.x += f.vx; f.y += Math.sin(t / 300 + f.phase) * .8; }
      fish = fish.filter(f => {
        if (f.x < -70 || f.x > W + 70) return false;
        if (Math.hypot(f.x - shark.x, f.y - shark.y) < shark.size * .85) {
          const pts = f.gold ? 5 : 1;
          score += pts; caught++; burst(f.x, f.y, f.gold ? "⭐" : "💙");
          statusEl.textContent = f.gold ? "⭐ Goldfisch! +5 Punkte!" : `🐟 Gefangen! +${pts}`;
          hud(); return false;
        }
        return true;
      });
      for (const j of jellies) { j.y += j.vy; j.x += Math.sin(t / 400 + j.phase) * .7; }
      jellies = jellies.filter(j => {
        if (j.y < -60) return false;
        if (Math.hypot(j.x - shark.x, j.y - shark.y) < shark.size * .8) {
          score = Math.max(0, score - 3); burst(j.x, j.y, "⚡");
          statusEl.textContent = "🪼 Aua! Qualle! −3 Punkte."; hud(); return false;
        }
        return true;
      });
      particles = particles.filter(p => p.life > 0);
      for (const p of particles) { p.x += p.vx; p.y += p.vy; p.vy -= .04; p.life -= .022; }
      hud();
    }
    drawBackground(t);
    for (const f of fish) drawEmoji(f.emoji, f.x, f.y, f.size, f.vx > 0);
    for (const j of jellies) drawEmoji("🪼", j.x, j.y, j.size, false);
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      drawEmoji(p.emoji, p.x, p.y, p.size, false);
      ctx.globalAlpha = 1;
    }
    drawEmoji("🦈", shark.x, shark.y + Math.sin(t / 350) * 4, shark.size * 1.7, shark.dir < 0);
    if (paused) {
      ctx.fillStyle = "rgba(2,24,42,.55)"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.font = "800 44px system-ui"; ctx.textAlign = "center";
      ctx.fillText("⏸ Pause", W / 2, H / 2);
    }
    raf = requestAnimationFrame(frame);
  }
  function idleScreen() {
    drawBackground(0);
    drawEmoji("🦈", W / 2, H / 2 - 30, 110, false);
    ctx.fillStyle = "#eef7ff"; ctx.font = "800 34px system-ui"; ctx.textAlign = "center";
    ctx.fillText("Fluffy fängt Fische", W / 2, H / 2 + 60);
    ctx.font = "600 19px system-ui"; ctx.fillStyle = "#b9d6ee";
    ctx.fillText("Start drücken · Maus, Finger oder Pfeiltasten · Quallen meiden", W / 2, H / 2 + 95);
    drawEmoji("🐟", W / 2 - 190, H / 2 - 20, 44, true);
    drawEmoji("🐠", W / 2 + 190, H / 2 - 50, 44, false);
    drawEmoji("🪼", W / 2 + 250, H / 2 + 40, 40, false);
  }
  function start() {
    score = 0; caught = 0; timeLeft = 60; fish = []; jellies = []; particles = [];
    shark.x = shark.tx = W / 2; shark.y = shark.ty = H / 2;
    running = true; paused = false; last = 0; spawnTimer = 0; jellyTimer = 2200;
    startBtn.disabled = true; pauseBtn.disabled = false; pauseBtn.textContent = "⏸ Pause";
    statusEl.textContent = "Los! Fang die Fische, Fluffy! 🦈";
    hud(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    canvas.focus({ preventScroll: true });
  }
  function endGame() {
    running = false; timeLeft = 0; hud();
    const isRecord = score > best;
    if (isRecord) { best = score; localStorage.setItem("fluffy-game-best", String(best)); }
    startBtn.disabled = false; startBtn.textContent = "▶ Nochmal spielen";
    pauseBtn.disabled = true;
    statusEl.textContent = isRecord
      ? `🏆 Neuer Rekord! ${score} Punkte, ${caught} Fische!`
      : `⏱️ Zeit um! ${score} Punkte, ${caught} Fische gefangen.`;
    drawBackground(0);
    drawEmoji("🦈", W / 2, H / 2 - 50, 120, false);
    ctx.fillStyle = "#fff"; ctx.font = "800 40px system-ui"; ctx.textAlign = "center";
    ctx.fillText(isRecord ? "🏆 Neuer Rekord!" : "Zeit um!", W / 2, H / 2 + 45);
    ctx.font = "700 24px system-ui"; ctx.fillStyle = "#b9d6ee";
    ctx.fillText(`${score} Punkte · ${caught} Fische · Rekord ${best}`, W / 2, H / 2 + 85);
    hud();
  }
  function reset() {
    running = false; paused = false; score = 0; caught = 0; timeLeft = 60;
    fish = []; jellies = []; particles = [];
    startBtn.disabled = false; startBtn.textContent = "▶ Start"; pauseBtn.disabled = true;
    statusEl.textContent = "Bereit? Der Ozean wartet."; hud(); idleScreen();
  }
  function pointerPos(e) {
    const r = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    shark.tx = (src.clientX - r.left) / r.width * W;
    shark.ty = (src.clientY - r.top) / r.height * H;
  }
  canvas.addEventListener("pointermove", pointerPos);
  canvas.addEventListener("pointerdown", pointerPos);
  canvas.addEventListener("touchmove", (e) => { e.preventDefault(); pointerPos(e); }, { passive: false });
  canvas.addEventListener("keydown", (e) => {
    if (e.key.startsWith("Arrow")) { e.preventDefault(); keys[e.key] = true; }
    if (e.key === " " && !running) { e.preventDefault(); start(); }
  });
  canvas.addEventListener("keyup", (e) => { keys[e.key] = false; });
  startBtn.addEventListener("click", start);
  pauseBtn.addEventListener("click", () => {
    if (!running) return;
    paused = !paused; last = 0;
    pauseBtn.textContent = paused ? "▶ Weiter" : "⏸ Pause";
    statusEl.textContent = paused ? "Pause. Fluffy ruht sich aus." : "Weiter geht's! 🦈";
  });
  resetBtn.addEventListener("click", reset);
  hud(); idleScreen();
})();
