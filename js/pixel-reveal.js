(function () {
  "use strict";

  const canAnimate = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");

  function create() {
    if (!canAnimate.matches || document.visibilityState !== "visible") return null;

    const element = document.createElement("canvas");
    const context = element.getContext("2d");
    if (!context) return null;

    const cellSize = Math.max(36, Math.round(innerWidth / 26), Math.ceil(innerHeight / 48));
    const columns = Math.ceil(innerWidth / cellSize);
    const rows = Math.ceil(innerHeight / cellSize);
    const tileResolution = 12;
    element.width = columns * tileResolution;
    element.height = rows * tileResolution;
    context.scale(tileResolution, tileResolution);
    const centerX = (columns - 1) / 2;
    const centerY = (rows - 1) / 2;
    const edgeDepth = 2.4;
    const maxRadius = Math.hypot(centerX, centerY) + edgeDepth + 0.65;
    const palette = getComputedStyle(document.documentElement);
    const cover = palette.getPropertyValue("--color-surface").trim();
    const edge = palette.getPropertyValue("--color-secondary").trim();
    element.className = "page-pixel-reveal";
    element.setAttribute("aria-hidden", "true");
    document.body.append(element);

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let frame = 0;
    let done;
    const finished = new Promise(resolve => { done = resolve; });

    function finish() {
      cancelAnimationFrame(frame);
      listeners.abort();
      element.remove();
      done();
    }

    window.addEventListener("pagehide", finish, options);
    canAnimate.addEventListener("change", finish, options);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) finish();
    }, options);

    function reveal(start, now) {
      const progress = (now - start) / 1300;
      if (progress >= 1) {
        finish();
        return;
      }

      const eased = progress * progress * (3 - 2 * progress);
      const radius = maxRadius * (0.25 * progress + 0.75 * eased);
      context.globalAlpha = 1;
      context.fillStyle = cover;
      context.fillRect(0, 0, columns, rows);
      context.fillStyle = edge;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          const distance = Math.hypot(x - centerX, y - centerY);
          const offset = ((x * 17 + y * 31) % 11) / 18;
          const strength = (radius - distance - offset) / edgeDepth;
          if (strength <= 0) continue;
          if (strength >= 1) {
            context.clearRect(x, y, 1, 1);
          } else {
            // Grow the opening in whole raster pixels to keep the corners sharp.
            const size = Math.ceil(strength * tileResolution / 2) * 2 / tileResolution;
            const inset = (1 - size) / 2;
            context.clearRect(x + inset, y + inset, size, size);
            context.globalAlpha = 0.84 * (1 - strength);
            context.fillRect(x + inset, y + inset, size, size);
          }
        }
      }
      frame = requestAnimationFrame(next => reveal(start, next));
    }

    function play() {
      if (!element.isConnected || frame) return finished;
      context.fillStyle = cover;
      context.fillRect(0, 0, columns, rows);
      // Give the solid cover one paint before opening the first tiles.
      frame = requestAnimationFrame(start => {
        frame = requestAnimationFrame(now => reveal(start, now));
      });
      return finished;
    }

    return { play, finish, finished };
  }

  function playEntry() {
    if (performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;
    const entry = create();
    if (!entry) return;
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    document.addEventListener("focusin", entry.finish, options);
    document.addEventListener("portfolio:route-start", entry.finish, options);
    entry.play().then(() => listeners.abort());
  }

  window.portfolioPixelReveal = { create, playEntry };
})();
