(function () {
  const fineQuery = window.matchMedia("(pointer: fine)");
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mascot = document.getElementById("mascot");
  const pupils = document.getElementById("mascot-pupils");
  const hero = document.getElementById("inicio");
  const toggle = document.getElementById("mascotToggle");
  const label = document.getElementById("mascotLabel");
  if (!mascot || !toggle) return;

  let enabled = true;
  try {
    enabled = localStorage.getItem("mascot") !== "off";
  } catch (err) {
    enabled = true;
  }

  const pointer = { x: 0, y: 0, seen: false };
  const pos = { x: 0, y: 0 };
  let glad = false;
  let card = null;
  let cardRx = 0;
  let cardRy = 0;
  let magEl = null;
  let magX = 0;
  let magY = 0;
  let raf = 0;

  function fine() {
    return fineQuery.matches && !reduceQuery.matches;
  }

  function textFor(on) {
    const lang = localStorage.getItem("lang") || "pt";
    if (lang === "en") return on ? "Hide mascot" : "Show mascot";
    return on ? "Esconder mascote" : "Mostrar mascote";
  }

  function paintToggle() {
    const show = enabled && !reduceQuery.matches;
    const text = textFor(show);
    if (label) label.textContent = text;
    toggle.setAttribute("aria-label", text);
    toggle.setAttribute("aria-pressed", show ? "true" : "false");
  }

  function paintMascot() {
    const reduce = reduceQuery.matches;
    const live = enabled && fine();
    const parked = enabled && !fineQuery.matches && !reduce;
    mascot.classList.toggle("is-live", live);
    mascot.classList.toggle("is-parked", parked);
    if (!live) mascot.classList.remove("is-awake", "is-glad");
    document.documentElement.dataset.pointer = fine() ? "fine" : "coarse";
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function resetCard() {
    if (!card) return;
    card.classList.remove("is-tilting");
    card.style.transform = "";
    card = null;
  }

  function releaseMagnet() {
    if (!magEl) return;
    magEl.style.transform = "";
    magEl = null;
    magX = 0;
    magY = 0;
  }

  function step() {
    let again = false;

    if (mascot.classList.contains("is-live") && pointer.seen) {
      const size = mascot.offsetWidth || 84;
      const tx = pointer.x - size * 0.15;
      const ty = pointer.y + 14;
      pos.x += (tx - pos.x) * 0.14;
      pos.y += (ty - pos.y) * 0.14;
      mascot.style.transform = "translate3d(" + pos.x.toFixed(2) + "px," + pos.y.toFixed(2) + "px,0)";
      if (Math.hypot(tx - pos.x, ty - pos.y) > 0.4) again = true;

      if (pupils) {
        const cx = pos.x + size * 0.5;
        const cy = pos.y + size * 0.48;
        const dx = pointer.x - cx;
        const dy = pointer.y - cy;
        const len = Math.hypot(dx, dy) || 1;
        const px = (dx / len) * 4.2;
        const py = (dy / len) * 4.2;
        pupils.style.transform = "translate(" + px.toFixed(2) + "px," + py.toFixed(2) + "px)";
      }
    }

    if (magEl && fine()) {
      const rect = magEl.getBoundingClientRect();
      const dx = clamp((pointer.x - (rect.left + rect.width / 2)) * 0.22, -8, 8);
      const dy = clamp((pointer.y - (rect.top + rect.height / 2)) * 0.22, -6, 6);
      magX += (dx - magX) * 0.35;
      magY += (dy - magY) * 0.35;
      magEl.style.transform = "translate3d(" + magX.toFixed(2) + "px," + magY.toFixed(2) + "px,0)";
      if (Math.hypot(dx - magX, dy - magY) > 0.3) again = true;
    }

    if (hero && fine() && pointer.seen) {
      const rect = hero.getBoundingClientRect();
      if (pointer.y >= rect.top - 40 && pointer.y <= rect.bottom + 40) {
        hero.style.setProperty("--spot-x", pointer.x - rect.left + "px");
        hero.style.setProperty("--spot-y", pointer.y - rect.top + "px");
      }
    }

    return again;
  }

  function poke() {
    if (!fine()) return;
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    raf = 0;
    if (step()) poke();
  }

  function onMove(event) {
    if (!fine()) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (!pointer.seen) {
      pointer.seen = true;
      const size = mascot.offsetWidth || 84;
      pos.x = pointer.x - size * 0.15;
      pos.y = pointer.y + 14;
      mascot.classList.add("is-awake");
    }

    const target = event.target;
    const hot = target && target.closest ? target.closest("a, button, .filter") : null;
    const nextGlad = Boolean(hot) && mascot.classList.contains("is-live");
    if (nextGlad !== glad) {
      glad = nextGlad;
      mascot.classList.toggle("is-glad", glad);
    }

    const nextCard = target && target.closest ? target.closest(".projects-grid .project-card") : null;
    if (nextCard !== card) {
      resetCard();
      card = nextCard;
      if (card) card.classList.add("is-tilting");
    }
    if (card) {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      cardRx = clamp(-py * 7, -7, 7);
      cardRy = clamp(px * 8, -8, 8);
      card.style.transform = "translateY(-4px) rotateX(" + cardRx.toFixed(2) + "deg) rotateY(" + cardRy.toFixed(2) + "deg)";
    }

    const nextMag = target && target.closest ? target.closest("a.btn, button.btn") : null;
    if (nextMag !== magEl) {
      releaseMagnet();
      magEl = nextMag;
    }

    poke();
  }

  toggle.addEventListener("click", () => {
    enabled = !enabled;
    try {
      localStorage.setItem("mascot", enabled ? "on" : "off");
    } catch (err) { /* modo privado */ }
    if (!enabled) {
      mascot.style.transform = "";
      if (pupils) pupils.style.transform = "";
    }
    paintMascot();
    paintToggle();
  });

  document.addEventListener("langChanged", paintToggle);
  fineQuery.addEventListener("change", () => {
    paintMascot();
    paintToggle();
  });
  reduceQuery.addEventListener("change", () => {
    if (reduceQuery.matches) {
      resetCard();
      releaseMagnet();
      if (hero) {
        hero.style.removeProperty("--spot-x");
        hero.style.removeProperty("--spot-y");
      }
    }
    paintMascot();
    paintToggle();
  });

  window.addEventListener("pointermove", onMove, { passive: true });

  paintMascot();
  paintToggle();
})();
