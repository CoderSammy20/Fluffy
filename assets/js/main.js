/* Fluffy — Haupt-Logik: Theme, Typewriter, Pet-Zähler, Wordle, Easter Eggs */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toast = $("#toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }
  function burst(x, y, emojis = ["🫧", "💙", "🦈", "✨"]) {
    if (reduced) return;
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.className = "bubble-burst";
      s.textContent = emojis[i % emojis.length];
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.setProperty("--dx", (Math.random() - .5) * 260 + "px");
      s.style.setProperty("--dy", (-40 - Math.random() * 200) + "px");
      s.style.setProperty("--rot", (Math.random() - .5) * 160 + "deg");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1150);
    }
  }

  /* Jahr */
  $("#year").textContent = new Date().getFullYear();

  /* Theme */
  const themeBtn = $("#themeToggle");
  const savedTheme = localStorage.getItem("fluffy-theme");
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;
  function syncThemeIcon() {
    themeBtn.textContent = document.documentElement.dataset.theme === "lagoon" ? "🌑" : "🌊";
  }
  syncThemeIcon();
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "lagoon" ? "abyss" : "lagoon";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("fluffy-theme", next);
    syncThemeIcon();
    showToast(next === "lagoon" ? "🏝️ Lagunen-Modus: hell & tropisch" : "🌊 Tiefsee-Modus: dunkel & krass");
  });

  /* Mobil-Menü */
  const menuBtn = $("#menuButton"), nav = $(".main-nav");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "✕" : "☰";
  });
  $$(".main-nav a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open"); menuBtn.textContent = "☰";
    menuBtn.setAttribute("aria-expanded", "false");
  }));

  /* Scroll: Progress, Back-to-top, Reveal, Skill-Bars, Counter */
  const progress = $("#scrollProgress"), backTop = $("#backToTop");
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
    backTop.classList.toggle("is-visible", scrollY > 700);
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  backTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-visible");
      $$(".bar i", e.target).forEach(bar => bar.style.width = bar.dataset.width + "%");
      io.unobserve(e.target);
    }
  }, { threshold: 0.16 });
  $$(".reveal").forEach(el => io.observe(el));

  const counterIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const target = Number(e.target.dataset.count);
      if (reduced || target === 0) { e.target.textContent = target; }
      else {
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / 1100);
          e.target.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
      counterIO.unobserve(e.target);
    }
  }, { threshold: 0.6 });
  $$("[data-count]").forEach(el => counterIO.observe(el));

  /* Typewriter */
  const phrases = [
    "FNAF überleben 🐻", "Wordle lösen 🟩", "Code schreiben 💻",
    "Server starten ⛏️", "Gruben graben 🕳️", "Samuel helfen ✨",
    "als Geldsack in Tresore 💰", "Fische fangen 🐟",
  ];
  const typeEl = $("#typewriter");
  if (reduced) typeEl.textContent = phrases[0];
  else {
    let pi = 0, ci = 0, deleting = false;
    (function type() {
      const word = phrases[pi];
      ci += deleting ? -1 : 1;
      typeEl.textContent = word.slice(0, ci);
      let delay = deleting ? 34 : 68;
      if (!deleting && ci === word.length) { delay = 1600; deleting = true; }
      else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 320; }
      setTimeout(type, delay);
    })();
  }

  /* 3D-Tilt */
  if (!reduced && matchMedia("(pointer:fine)").matches) {
    $$(".tilt").forEach(card => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => card.style.transform = "");
    });
    /* Cursor-Blasen */
    let lastBubble = 0;
    addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - lastBubble < 90) return;
      lastBubble = now;
      const b = document.createElement("span");
      const size = 6 + Math.random() * 12;
      b.className = "cursor-bubble";
      b.style.cssText = `left:${e.clientX - size / 2}px;top:${e.clientY - size / 2}px;width:${size}px;height:${size}px`;
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 1000);
    }, { passive: true });
  }

  /* Hai streicheln */
  const petCountEl = $("#petCount"), petMsg = $("#petMessage");
  let pets = Number(localStorage.getItem("fluffy-pets") || 0);
  petCountEl.textContent = pets;
  const petLines = [
    "🦈 *schnurrt wie ein Hai*", "🦈 Danke! Jetzt bin ich noch fluffiger.",
    "🦈 Vorsicht, ich beiße nur in Browser-Spiele.",
    "🦈 Samuel hat mich gestreichelt, ich bin glücklich.",
    "🦈 Grube > Haus. Für immer.", "🦈 Noch einmal! Noch einmal!",
    "🦈 Das kitzelt an der Rückenflosse.",
  ];
  function pet(e) {
    pets++;
    localStorage.setItem("fluffy-pets", String(pets));
    petCountEl.textContent = pets;
    if (pets === 10) { petMsg.textContent = "🏆 10× gestreichelt! Offiziell Hai-Freund."; showToast("🏆 Achievement: Hai-Freund (10×)"); }
    else if (pets === 50) { petMsg.textContent = "👑 50×! Du bist Hai-König."; showToast("👑 Achievement: Hai-König (50×)"); }
    else if (pets === 100) { petMsg.textContent = "🌊 100×! Der Ozean verbeugt sich."; showToast("🌊 Achievement: Ozean-Legende (100×)"); }
    else petMsg.textContent = petLines[pets % petLines.length];
    const x = e && e.clientX ? e.clientX : innerWidth / 2;
    const y = e && e.clientY ? e.clientY : innerHeight / 2;
    burst(x, y);
  }
  $("#heroPet").addEventListener("click", pet);
  $("#heroCard").addEventListener("click", pet);

  /* Spiele-Filter */
  $$(".filter").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter").forEach(b => b.classList.toggle("is-active", b === btn));
    const f = btn.dataset.filter;
    $$(".game-card").forEach(card => {
      card.classList.toggle("is-hidden", f !== "all" && card.dataset.kind !== f);
    });
  }));

  /* Server-Adresse kopieren */
  $("#copyServer").addEventListener("click", async (e) => {
    const addr = $("#serverAddress").textContent.trim();
    try {
      await navigator.clipboard.writeText(addr);
      showToast("📋 Kopiert: " + addr);
    } catch {
      showToast("Adresse: " + addr);
    }
    burst(e.clientX, e.clientY, ["⛏️", "🫧", "✨"]);
  });

  /* Mini-Wordle */
  const WORDS = ["VISTA", "SHARK", "OCEAN", "FLUFF", "WELLE", "FISCH", "GRUBE", "SAMMY"];
  const board = $("#wordleBoard"), form = $("#wordleForm"),
        input = $("#wordleInput"), msg = $("#wordleMessage");
  let answer = "VISTA", guesses = [], wordleDone = false;
  function renderBoard() {
    board.innerHTML = "";
    for (let r = 0; r < 6; r++) {
      const row = document.createElement("div");
      row.className = "wordle-row";
      const guess = guesses[r] || "";
      for (let c = 0; c < 5; c++) {
        const tile = document.createElement("div");
        tile.className = "wordle-tile";
        const ch = guess[c] || "";
        tile.textContent = ch;
        if (ch) {
          tile.classList.add("filled");
          if (ch === answer[c]) tile.classList.add("correct");
          else if (answer.includes(ch)) tile.classList.add("present");
          else tile.classList.add("absent");
        }
        row.appendChild(tile);
      }
      board.appendChild(row);
    }
  }
  function newWordle(first) {
    answer = first ? "VISTA" : WORDS[Math.floor(Math.random() * WORDS.length)];
    guesses = []; wordleDone = false; input.value = "";
    msg.textContent = "Grün = richtig, Gelb = falsche Stelle. Viel Glück!";
    renderBoard();
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (wordleDone) return;
    const guess = input.value.trim().toUpperCase();
    if (!/^[A-ZÄÖÜ]{5}$/.test(guess)) { msg.textContent = "Bitte genau fünf Buchstaben eingeben."; return; }
    guesses.push(guess); input.value = ""; renderBoard();
    if (guess === answer) {
      wordleDone = true;
      msg.textContent = `🏆 Gelöst in ${guesses.length}/6! ${answer} – wie Samuel und Fluffy.`;
      showToast("🏆 Wordle gelöst: " + answer);
      burst(innerWidth / 2, innerHeight / 2, ["🟩", "🏆", "🦈", "✨"]);
    } else if (guesses.length >= 6) {
      wordleDone = true;
      msg.textContent = `💥 Vorbei! Das Wort war ${answer}. Neues Wort gefällig?`;
    } else {
      msg.textContent = `Versuch ${guesses.length}/6 – weiter geht's!`;
    }
    input.focus();
  });
  $("#wordleNew").addEventListener("click", () => newWordle(false));
  newWordle(true);

  /* Easter Eggs: Konami + Logo-Klicks */
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let konamiAt = 0;
  addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konamiAt = key === KONAMI[konamiAt] ? konamiAt + 1 : (key === KONAMI[0] ? 1 : 0);
    if (konamiAt === KONAMI.length) {
      konamiAt = 0;
      document.body.classList.add("party-mode");
      showToast("🎉 KONAMI! Party-Modus für 8 Sekunden!");
      for (let i = 0; i < 5; i++)
        setTimeout(() => burst(Math.random() * innerWidth, Math.random() * innerHeight * .7,
          ["🦈", "🎉", "🌊", "⭐", "💙"]), i * 220);
      setTimeout(() => document.body.classList.remove("party-mode"), 8000);
    }
  });
  let logoClicks = 0, logoTimer = null;
  $("#logo").addEventListener("click", (e) => {
    logoClicks++;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => logoClicks = 0, 1600);
    if (logoClicks >= 5) {
      logoClicks = 0;
      showToast("🦈 Du hast das Logo-Easter-Egg gefunden!");
      burst(e.clientX, e.clientY, ["🦈", "🦈", "🫧", "💙"]);
    }
  });
})();
