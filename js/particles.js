(function () {
  "use strict";

  var canvas = document.createElement("canvas");
  var context = canvas.getContext("2d");
  if (!context) { return; }

  var root = document.documentElement;
  var motion = matchMedia("(prefers-reduced-motion: reduce)");
  var paused = false;
  var holds = new Set();
  var dust = [];
  var width = 0;
  var height = 0;
  var density = 0;
  var dpr = 1;
  var raf = 0;
  var last = 0;
  var interval = 1000 / 30;
  var pixelBudget = 1300000;
  var colors = {
    dark: ["#DEE8F4", "#86A4C5", "#F9B80C"],
    light: ["#273B56", "#535C69", "#916900"]
  };
  var palette = colors[root.dataset.theme] || colors.dark;
  var prominence = document.querySelector("main.home") ? 1 : 0.36;
  var targetProminence = prominence;

  try { paused = localStorage.getItem("portfolio-motion-paused") === "true"; } catch (error) {}
  canvas.className = "ambient-dust";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  root.classList.add("has-ambient-dust");

  function draw() {
    context.clearRect(0, 0, width, height);
    if (paused || motion.matches) { return; }
    for (var i = 0; i < density; i += 1) {
      var mote = dust[i];
      context.globalAlpha = mote.alpha * prominence;
      context.fillStyle = palette[mote.color];
      context.beginPath();
      context.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function resize() {
    var nextWidth = canvas.clientWidth;
    var nextHeight = canvas.clientHeight;
    if (!nextWidth || !nextHeight) { return; }
    // Keep the faint background's buffer small on large high-DPI displays.
    var resolutionLimit = Math.max(1, Math.sqrt(pixelBudget / (nextWidth * nextHeight)));
    var nextDpr = Math.min(window.devicePixelRatio || 1, 1.5, resolutionLimit);
    if (width === nextWidth && height === nextHeight && dpr === nextDpr) { return; }
    if (width && height) {
      dust.forEach(function (mote) {
        mote.x *= nextWidth / width;
        mote.y *= nextHeight / height;
      });
    }
    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    density = width < 600 ? 12 : width < 1024 ? 20 : 30;
    while (dust.length < density) {
      dust.push({
        x: Math.random() * width, y: Math.random() * height,
        dx: Math.random() * 4 - 2, dy: -1.5 - Math.random() * 4,
        radius: 0.55 + Math.random() * 1.2, alpha: 0.1 + Math.random() * 0.15,
        color: dust.length % 13 === 0 ? 2 : dust.length % 2
      });
    }
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function running() {
    return !holds.size && !motion.matches && !paused && !document.hidden;
  }

  function tick(now) {
    raf = 0;
    if (!running()) { last = 0; return; }
    if (!last) { last = now; }
    var elapsed = now - last;
    if (elapsed >= interval - 0.5) {
      var dt = Math.min(elapsed, 67) / 1000;
      last = now - Math.max(0, elapsed - interval) % interval;
      prominence += (targetProminence - prominence) * Math.min(1, dt * 5);
      for (var i = 0; i < density; i += 1) {
        var mote = dust[i];
        mote.x += mote.dx * dt;
        mote.y += mote.dy * dt;
        if (mote.x < -3) { mote.x = width + 3; }
        if (mote.x > width + 3) { mote.x = -3; }
        if (mote.y < -3) { mote.y = height + 3; }
      }
      draw();
    }
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    if (running()) {
      if (!raf) { raf = requestAnimationFrame(tick); }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    }
  }

  motion.addEventListener("change", function () { draw(); sync(); });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", function () { window.portfolioDust.hold("pagehide", true); });
  window.addEventListener("pageshow", function () { window.portfolioDust.hold("pagehide", false); });
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("site:navigated", function () {
    targetProminence = document.querySelector("main.home") ? 1 : 0.36;
  });

  window.portfolioDust = {
    hold: function (source, active) {
      if (active) { holds.add(source); } else { holds.delete(source); }
      sync();
    },
    setTheme: function (theme) { palette = colors[theme] || colors.dark; draw(); }
  };
  resize();
  sync();
})();
