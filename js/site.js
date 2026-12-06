/* ==========================================================================
   SITE BEHAVIOUR
   --------------------------------------------------------------------------
   Mobile menu, copy-email, and a small same-document router.
   Navigation fades the content after the destination is ready.
   No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var body = document.body;
  var routeLayer = document.querySelector(".route-content");
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  var desktopQuery = window.matchMedia("(min-width: 861px)");
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var root = document.documentElement;
  var lastFocused = null;

  var themeToggle = document.createElement("button");
  themeToggle.className = "theme-toggle";
  themeToggle.type = "button";
  themeToggle.innerHTML =
    '<svg viewBox="0 0 24 24" class="theme-toggle__sun" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>' +
    '<svg viewBox="0 0 24 24" class="theme-toggle__moon" aria-hidden="true"><path d="M20.5 15.5A8.7 8.7 0 0 1 8.5 3.5a9 9 0 1 0 12 12Z"/></svg>';
  toggle.before(themeToggle);

  var themeTransition;
  var themeWork;
  var requestedTheme = root.dataset.theme || "dark";
  var themeOrigin;

  function syncThemeControl() {
    themeToggle.setAttribute("aria-label", root.dataset.theme === "light"
      ? "Switch to Midnight Dark" : "Switch to Editorial Light");
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    window.portfolioDust?.setTheme(theme);
    document.querySelector('meta[name="theme-color"]').content = theme === "light" ? "#F5F4F0" : "#080D17";
    syncThemeControl();
  }

  function rememberTheme(theme) {
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (error) {
      // The selected palette still applies to the current document.
    }
  }

  function themeWaveFrames(x, y, width, height) {
    var acrossX = (x > width / 2 ? 0 : width) - x;
    var acrossY = (y > height / 2 ? 0 : height) - y;
    var length = Math.hypot(acrossX, acrossY);
    var dx = acrossX / length;
    var dy = acrossY / length;
    var corners = [[0, 0], [width, 0], [width, height], [0, height]];
    var along = corners.map(function (point) {
      return (point[0] - x) * dx + (point[1] - y) * dy;
    });
    var sideways = corners.map(function (point) {
      return -(point[0] - x) * dy + (point[1] - y) * dx;
    });
    var start = Math.min(...along) - 2;
    var end = Math.max(...along) + 2;
    var left = Math.min(...sideways) - 2;
    var right = Math.max(...sideways) + 2;
    var amplitude = Math.min(width, height) * 0.072;
    var frequency = 4 * Math.PI / (right - left);
    var segmentWidth = (right - left) / 16;

    function point(forward, side) {
      return (x + dx * forward - dy * side).toFixed(1) + " " +
        (y + dy * forward + dx * side).toFixed(1);
    }

    return Array.from({ length: 25 }, function (_, index) {
      var progress = index / 24;
      var eased = progress * progress * (3 - 2 * progress);
      var front = start + (end - start) * eased;
      var strength = amplitude * Math.sin(Math.PI * eased);
      var phase = eased * 1.55 * Math.PI;

      function wave(side) {
        return frequency * (side - left) - phase;
      }

      function edge(side) {
        return front + strength * Math.sin(wave(side));
      }

      var outline = "M " + point(edge(left), left);
      for (var segment = 0; segment < 16; segment += 1) {
        var from = left + segment * segmentWidth;
        var to = from + segmentWidth;
        var control = strength * frequency * segmentWidth / 3;
        outline += " C " + point(edge(from) + control * Math.cos(wave(from)), from + segmentWidth / 3) +
          " " + point(edge(to) - control * Math.cos(wave(to)), to - segmentWidth / 3) +
          " " + point(edge(to), to);
      }
      // Keep the old theme on the unrevealed side of the same contour.
      outline += " L " + point(end + 1, right) + " L " + point(end + 1, left) + " Z";
      return { offset: progress, clipPath: 'path("' + outline + '")' };
    });
  }

  async function revealTheme(theme, origin) {
    if (reducedMotion.matches) {
      applyTheme(theme);
      return;
    }

    if (typeof document.startViewTransition === "function" &&
        CSS.supports("clip-path", 'path("M 0 0 L 1 0 L 1 1 Z")')) {
      var bounds = themeToggle.getBoundingClientRect();
      var x = origin ? origin.x : bounds.left + bounds.width / 2;
      var y = origin ? origin.y : bounds.top + bounds.height / 2;
      var frames = themeWaveFrames(x, y, innerWidth, innerHeight);
      root.style.setProperty("--wave-start", frames[0].clipPath);
      root.style.setProperty("--wave-end", frames[frames.length - 1].clipPath);
      root.classList.add("theme-reveal");
      try {
        themeTransition = document.startViewTransition(function () {
          root.classList.add("theme-reveal-live");
          applyTheme(theme);
        });
        themeTransition.ready.then(function () {
          var wave = document.getAnimations().find(function (animation) {
            return animation.animationName === "theme-wave";
          });
          // Reuse the compositor timeline and let the contour evolve between samples.
          wave?.effect?.setKeyframes(frames);
          document.dispatchEvent(new Event("portfolio:theme-ready"));
        }).catch(function () {});
        await themeTransition.finished;
        return;
      } catch (error) {
        // Use the live palette transition if snapshot setup fails.
      } finally {
        themeTransition = null;
        root.classList.remove("theme-reveal", "theme-reveal-live");
        root.style.removeProperty("--wave-start");
        root.style.removeProperty("--wave-end");
      }
    }

    root.classList.add("theme-colors");
    var previousColor = getComputedStyle(root).backgroundColor;
    applyTheme(theme);
    if (getComputedStyle(root).backgroundColor === previousColor) {
      await Promise.allSettled(root.getAnimations({ subtree: true })
        .filter(function (animation) { return animation.transitionProperty; })
        .map(function (animation) { return animation.finished; }));
    }
    root.classList.remove("theme-colors");
  }

  function flushTheme() {
    if (busy || themeWork || requestedTheme === (root.dataset.theme || "dark")) {
      return;
    }
    window.portfolioDust?.hold("theme", true);
    themeWork = revealTheme(requestedTheme, themeOrigin).finally(function () {
      window.portfolioDust?.hold("theme", false);
      themeWork = null;
      flushTheme();
    });
  }

  syncThemeControl();
  themeToggle.addEventListener("click", function (event) {
    themeOrigin = event.detail ? { x: event.clientX, y: event.clientY } : null;
    requestedTheme = requestedTheme === "light" ? "dark" : "light";
    rememberTheme(requestedTheme);
    flushTheme();
  });

  reducedMotion.addEventListener("change", function (event) {
    if (event.matches) {
      themeTransition?.skipTransition();
      artTransition?.skipTransition();
      routeAnimation?.finish();
    }
  });

  /* ------------------------------------------------------------------------
     Mobile menu
     ---------------------------------------------------------------------- */

  function menuIsOpen() {
    return body.classList.contains("nav-open");
  }

  function setMenu(open, restoreFocus) {
    if (!toggle || !menu) {
      return;
    }

    body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));

    if (open) {
      lastFocused = document.activeElement;
      var firstLink = menu.querySelector("a[href]");
      if (firstLink) {
        firstLink.focus();
      }
      document.addEventListener("keydown", onMenuKeydown);
    } else {
      document.removeEventListener("keydown", onMenuKeydown);
      if (restoreFocus !== false && lastFocused && lastFocused.focus) {
        lastFocused.focus();
      }
    }
  }

  function onMenuKeydown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      setMenu(false);
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    var focusable = [themeToggle, toggle].concat(
      Array.prototype.slice.call(menu.querySelectorAll("a[href]"))
    );
    focusable.push(menu.querySelector(".mobile-menu__mail"));
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(!menuIsOpen());
    });

    Array.prototype.forEach.call(menu.querySelectorAll("a[href]"), function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("click", function (event) {
      if (!menuIsOpen()) {
        return;
      }
      if (!header.contains(event.target) && !menu.contains(event.target)) {
        setMenu(false);
      }
    });

    desktopQuery.addEventListener("change", function (event) {
      if (event.matches && menuIsOpen()) {
        setMenu(false, false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Copy email (delegated so it survives page swaps)
     ---------------------------------------------------------------------- */

  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) {
      return;
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function legacyCopy(value) {
    var field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-9999px";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    field.remove();
    return copied;
  }

  document.addEventListener("click", function (event) {
    var target = event.target instanceof Element ? event.target : null;
    var button = target ? target.closest("[data-copy-email]") : null;
    if (!button) {
      return;
    }

    var email = button.getAttribute("data-copy-email");
    if (!email) {
      return;
    }

    var iconOnly = button.hasAttribute("data-copy-icon");
    var tooltip = button.querySelector("[data-copy-tip]");
    var originalLabel = button.getAttribute("data-original-label");
    if (!iconOnly && !originalLabel) {
      originalLabel = button.textContent;
      button.setAttribute("data-original-label", originalLabel);
    }
    var originalTooltip = tooltip
      ? button.getAttribute("data-original-tip") || tooltip.textContent
      : "";
    if (tooltip && !button.hasAttribute("data-original-tip")) {
      button.setAttribute("data-original-tip", originalTooltip);
    }

    var finish = function (copied) {
      if (copied) {
        if (iconOnly) {
          button.setAttribute("data-copied", "");
          if (tooltip) {
            tooltip.textContent = "Email copied";
          }
        } else {
          button.textContent = "Copied";
        }
        showToast("Email copied");
        window.clearTimeout(button._copyResetTimer);
        button._copyResetTimer = window.setTimeout(function () {
          if (iconOnly) {
            button.removeAttribute("data-copied");
            if (tooltip) {
              tooltip.textContent = originalTooltip;
            }
          } else {
            button.textContent = originalLabel;
          }
        }, 2000);
      } else {
        showToast("Copy failed. Select the email address to copy it.");
      }
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(
        function () {
          finish(true);
        },
        function () {
          finish(legacyCopy(email));
        }
      );
    } else {
      finish(legacyCopy(email));
    }
  });

  /* ------------------------------------------------------------------------
     Router
     ---------------------------------------------------------------------- */

  var cache = new Map();
  var scrollPositions = new Map();
  var busy = false;
  var pending = null;
  var routeRequest;
  var lastUrl = window.location.href;
  var historyRevision = 0;
  var filePreview = location.protocol === "file:";
  var routeAnimation;
  var activeTarget;
  var galleryScroll = 0;
  var siteRoot = new URL("./", window.location.href).pathname;
  var primaryPages = ["index.html", "projects.html", "about.html", "contact.html"];
  var currentIndex =
    window.history.state && typeof window.history.state.index === "number"
      ? window.history.state.index
      : 0;

  var rippleSelector = ".btn, .project__cta, .theme-toggle, .menu-toggle, .detail-nav__link--back, .detail-hero__bar .text-link, .nav-link";
  var presses = new WeakMap();

  function rippleControl(target) {
    return target.closest?.(rippleSelector);
  }

  function setRippleOrigin(control, event) {
    var rect = control.getBoundingClientRect();
    var x = event ? Math.max(0, Math.min(rect.width, event.clientX - rect.left)) : rect.width / 2;
    var y = event ? Math.max(0, Math.min(rect.height, event.clientY - rect.top)) : rect.height / 2;
    control.style.setProperty("--ripple-origin", x + "px " + y + "px");
    control.style.setProperty("--ripple-radius", Math.ceil(Math.hypot(
      Math.max(x, rect.width - x), Math.max(y, rect.height - y)
    )) + "px");
  }

  function pressRipple(control, event) {
    if (reducedMotion.matches || !control.animate) { return; }
    presses.get(control)?.cancel();
    setRippleOrigin(control, event);
    control.setAttribute("data-ripple-press", "");
    var pulse = control.animate([
      { scale: 0.98 }, { scale: 1 }
    ], { duration: control.matches(".nav-link") ? 180 : 230, easing: "ease-out", id: "ripple-press" });
    presses.set(control, pulse);
    pulse.finished.catch(function () {}).finally(function () {
      if (presses.get(control) === pulse) {
        control.removeAttribute("data-ripple-press");
        presses.delete(control);
      }
    });
  }

  document.addEventListener("pointerover", function (event) {
    var control = rippleControl(event.target);
    if (control && event.pointerType === "mouse" && !control.contains(event.relatedTarget)) {
      setRippleOrigin(control, event);
    }
  });

  document.addEventListener("pointerdown", function (event) {
    if (event.button !== 0 || event.target.closest?.(".project__description")) { return; }
    var control = rippleControl(event.target) ||
      event.target.closest?.(".project__link")?.querySelector(".project__cta");
    if (control) { pressRipple(control, event); }
  });

  document.addEventListener("click", function (event) {
    if (event.detail !== 0) { return; }
    var control = rippleControl(event.target) ||
      event.target.closest?.(".project__link")?.querySelector(".project__cta");
    if (control) { pressRipple(control); }
  }, true);

  try {
    window.history.scrollRestoration = "manual";
  } catch (error) {
    /* Older browsers can ignore this. */
  }

  function pageFile(pathname) {
    return pathname === siteRoot ? "index.html" : pathname.slice(siteRoot.length);
  }

  function sectionFor(pathname) {
    var file = pageFile(pathname);
    return file === "project.html" ? "projects.html" : file;
  }

  function setActiveNav(pathname) {
    var active = sectionFor(pathname);
    Array.prototype.forEach.call(
      document.querySelectorAll(".site-nav a[href], #mobile-menu a[href]"),
      function (link) {
        if (link.getAttribute("href") === active) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    );
  }

  function slugFromUrl(value) {
    try {
      return new URL(value, window.location.href).searchParams.get("p") || "";
    } catch (error) {
      return "";
    }
  }

  function focusMain() {
    var main = document.querySelector("main#main");
    if (!main) {
      return;
    }
    try {
      main.focus({ preventScroll: true });
    } catch (error) {
      main.focus();
    }
  }

  document.querySelector(".skip-link").addEventListener("click", function (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    focusMain();
    document.getElementById("main").scrollIntoView({ behavior: "instant" });
  });

  function scrollToInstant(top) {
    var y = top || 0;
    try {
      /* `behavior: instant` bypasses the global `scroll-behavior: smooth`.
         Toggling the CSS property in the same tick is ignored by Chrome. */
      window.scrollTo({ top: y, left: 0, behavior: "instant" });
    } catch (error) {
      var root = document.documentElement;
      var previous = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      try {
        window.scrollTo(0, y);
      } finally {
        root.style.scrollBehavior = previous;
      }
    }
  }

  function saveScroll() {
    if (window.location.href !== lastUrl) {
      return;
    }
    scrollPositions.set(currentIndex, window.scrollY);
    try {
      window.history.replaceState(
        Object.assign({}, window.history.state, {
          index: currentIndex,
          scroll: window.scrollY
        }),
        ""
      );
    } catch (error) {
      /* Ignore state limits. */
    }
  }

  function fetchDocument(target, signal) {
    var key = pageFile(target.pathname);
    if (cache.has(key)) {
      return Promise.resolve(cache.get(key));
    }

    return fetch(new URL(key, target), {
      credentials: "same-origin",
      signal: signal
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        if (!doc.querySelector("main#main")) {
          throw new Error("No main element");
        }
        cache.set(key, doc);
        return doc;
      });
  }

  function preloadTarget(doc, target) {
    var hero = doc.querySelector('main img[fetchpriority="high"]');
    var source = hero && hero.getAttribute("src");
    if (pageFile(target.pathname) === "project.html") {
      var project = projectFor(target);
      source = project?.hero?.src;
    }
    if (reducedMotion.matches) {
      return Promise.resolve();
    }

    var assets = [];
    if (source) {
      var image = new Image();
      image.src = new URL(source, target);
      assets.push(image.decode());
    }
    if (pageFile(target.pathname) === "index.html" && document.fonts) {
      assets.push(document.fonts.load('italic 400 32px "Instrument Serif"'));
    }
    if (!assets.length) { return Promise.resolve(); }
    var timer;
    var deadline = new Promise(function (resolve) {
      timer = window.setTimeout(resolve, 450);
    });
    return Promise.race([Promise.allSettled(assets), deadline])
      .finally(function () { window.clearTimeout(timer); });
  }

  function swapDocument(doc, target, scrollY) {
    var nextMain = doc.querySelector("main#main");
    var currentMain = document.querySelector("main#main");
    if (!nextMain || !currentMain) {
      throw new Error("Missing main");
    }

    var imported = document.importNode(nextMain, true);
    currentMain.replaceWith(imported);

    document.title = doc.title;
    var nextDescription = doc.querySelector('meta[name="description"]');
    var currentDescription = document.querySelector('meta[name="description"]');
    if (nextDescription && currentDescription) {
      currentDescription.setAttribute(
        "content",
        nextDescription.getAttribute("content") || ""
      );
    }

    setActiveNav(target.pathname);

    document.dispatchEvent(
      new CustomEvent("site:navigated", {
        detail: {
          url: target.href,
          slug: slugFromUrl(target.href),
          from: lastUrl
        }
      })
    );

    scrollToInstant(scrollY || 0);
    focusMain();
    return imported;
  }

  function projectFor(url) {
    return (window.PORTFOLIO_PROJECTS || []).find(function (project) {
      return project.id === slugFromUrl(url.href);
    });
  }

  function fadeOutPage() {
    return routeLayer.animate([
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0.14, transform: "translateY(-7px)" }
    ], { duration: 330, easing: "cubic-bezier(0.45, 0, 0.25, 1)", fill: "forwards", id: "route-exit" });
  }

  var artTransition;
  var fileFlightPrefix = "portfolio-art:";
  function artworkPair(target) {
    var from = new URL(lastUrl);
    var opening = pageFile(from.pathname) === "projects.html" && pageFile(target.pathname) === "project.html";
    var returning = pageFile(from.pathname) === "project.html" && pageFile(target.pathname) === "projects.html";
    if (!opening && !returning) { return; }
    var project = projectFor(opening ? target : from);
    if (!project) { return; }
    var card = '.project__link[data-project="' + project.id + '"] .project__media img';
    var hero = ".detail-hero__media img";
    var image = document.querySelector(opening ? card : hero);
    if (!image || !image.complete || !image.naturalWidth) { return; }
    var rect = image.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) { return; }
    return { image: image, destination: opening ? hero : card, rect: rect };
  }

  async function transferArtwork(pair, commit, canCommit) {
    var destination;
    root.classList.add("project-flight", "route-transition");
    pair.image.style.viewTransitionName = "project-art";
    try {
      artTransition = document.startViewTransition(function () {
        if (!canCommit()) { return; }
        commit();
        destination = document.querySelector(pair.destination);
        if (destination) { destination.style.viewTransitionName = "project-art"; }
      });
      await artTransition.finished;
    } finally {
      pair.image.style.removeProperty("view-transition-name");
      destination?.style.removeProperty("view-transition-name");
      artTransition = null;
      root.classList.remove("project-flight", "route-transition");
    }
  }

  // Local HTML opens a new document. Pass only the source rectangle to that visit.
  function resumeFileFlight() {
    if (!filePreview || !window.name.startsWith(fileFlightPrefix)) { return; }
    var record = window.name.slice(fileFlightPrefix.length);
    window.name = "";
    try {
      var flight = JSON.parse(record);
      if (flight.url !== location.href || Date.now() - flight.time > 5000 || reducedMotion.matches) { return; }
      var project = projectFor(new URL(location.href));
      if (!project) { return; }
      var image = document.querySelector(".detail-hero__media img");
      if (!image || !image.animate) { return; }
      var end = image.getBoundingClientRect();
      if (!end.width || !end.height) { return; }
      var scale = Math.min(flight.width / end.width, flight.height / end.height);
      var x = flight.x + flight.width / 2 - end.left - end.width / 2;
      var y = flight.y + flight.height / 2 - end.top - end.height / 2;
      // The hero figure normally clips artwork at its rounded corners.
      var figure = image.closest("figure");
      figure.classList.add("file-art-flight");
      var motion = image.animate([
        { transform: "translate(" + x + "px," + y + "px) scale(" + scale + ")" },
        { transform: "none" }
      ], { duration: 1100, easing: "cubic-bezier(0.65,0,0.15,1)", id: "project-art" });
      motion.finished.catch(function () {}).finally(function () { figure.classList.remove("file-art-flight"); });
    } catch (error) { /* Ignore stale local navigation data. */ }
  }

  async function runTransition(commit, canCommit, target) {
    if (reducedMotion.matches || document.visibilityState !== "visible" || !routeLayer.animate) {
      commit();
      return;
    }

    var pair = artworkPair(target);
    if (pair && typeof document.startViewTransition === "function") {
      await transferArtwork(pair, commit, canCommit);
      return;
    }

    var rest = { opacity: 1, transform: "translateY(0)" };
    var handoff = { opacity: 0.14, transform: "translateY(-7px)" };
    var exit = fadeOutPage();
    routeAnimation = exit;
    root.classList.add("route-transition");
    try {
      await exit.finished;
      if (!canCommit()) {
        if (!reducedMotion.matches) {
          exit.reverse();
          await exit.finished;
        }
        return;
      }

      commit();
      if (reducedMotion.matches || routeLayer.querySelector("main.home")) { return; }
      routeAnimation = routeLayer.animate([handoff, rest], {
        duration: 570, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "backwards", id: "route-enter"
      });
      exit.cancel();
      await routeAnimation.finished;
    } finally {
      routeAnimation.cancel();
      exit.cancel();
      routeAnimation = null;
      root.classList.remove("route-transition");
    }
  }

  function navigate(url, options) {
    options = options || {};
    var target = new URL(url, window.location.href);
    var isPop = Boolean(options.pop);

    if (busy) {
      if (!isPop && !pending && activeTarget === target.href) { return; }
      pending = { url: target.href, options: options };
      artTransition?.skipTransition();
      routeRequest?.abort();
      return;
    }

    var displayed = new URL(lastUrl);
    var isCurrentPage = target.origin === displayed.origin &&
      pageFile(target.pathname) === pageFile(displayed.pathname) &&
      target.search === displayed.search;
    if (window.location.href === lastUrl && (isPop ? target.href === lastUrl : isCurrentPage)) {
      return;
    }
    busy = true;
    root.setAttribute("data-route-busy", "");
    activeTarget = target.href;
    themeTransition?.skipTransition();
    document.dispatchEvent(new Event("portfolio:route-start"));
    window.portfolioDust?.hold("route", true);
    var revision = historyRevision;
    function canCommit() {
      return revision === historyRevision && !pending;
    }

    var deadline;
    var arrival = routeLayer.getAnimations?.().find(function (animation) {
      return animation.animationName === "page-arrival";
    });
    Promise.allSettled([themeWork, arrival?.finished]).then(async function () {
      if (filePreview) {
        var filePair = artworkPair(target);
        if (!reducedMotion.matches && routeLayer.animate) {
          routeAnimation = fadeOutPage();
          await routeAnimation.finished;
        }
        window.addEventListener("pageshow", function () {
          root.removeAttribute("data-route-busy");
          document.dispatchEvent(new Event("portfolio:route-idle"));
          routeAnimation?.cancel();
          routeAnimation = null;
          window.portfolioDust?.hold("route", false);
        }, { once: true });
        if (filePair && !pending && !window.name && !reducedMotion.matches &&
            pageFile(target.pathname) === "project.html") {
          window.name = fileFlightPrefix + JSON.stringify({
            url: target.href, time: Date.now(), x: filePair.rect.x, y: filePair.rect.y,
            width: filePair.rect.width, height: filePair.rect.height
          });
        }
        window.location.assign(pending?.url || target.href);
        pending = null;
        return;
      }
      if (!canCommit()) { return; }
      routeRequest = new AbortController();
      deadline = window.setTimeout(function () { routeRequest?.abort(); }, 8000);
      var finishLoading = window.portfolioLoading?.begin();
      if (finishLoading) {
        routeRequest.signal.addEventListener("abort", finishLoading, { once: true });
      }
      var ready = fetchDocument(target, routeRequest.signal).then(function (doc) {
        return preloadTarget(doc, target).then(function () { return doc; });
      }).finally(function () {
        finishLoading?.();
      });
      return ready.then(function (doc) {
        if (!canCommit()) { return; }
        return runTransition(function () {
          if (!canCommit()) { return; }
          var fromPage = pageFile(new URL(lastUrl).pathname);
          if (!isPop) {
            if (fromPage === "projects.html") { galleryScroll = window.scrollY; }
            saveScroll();
            currentIndex = (window.history.state?.index ?? currentIndex) + 1;
            scrollPositions.delete(currentIndex);
            window.history.pushState({ index: currentIndex, scroll: 0 }, "", target.href);
          } else {
            currentIndex = options.index;
          }
          var restoreGallery = fromPage === "project.html" && pageFile(target.pathname) === "projects.html";
          swapDocument(doc, target, isPop ? options.scroll : restoreGallery ? galleryScroll : 0);
          lastUrl = target.href;
          scrollPositions.set(currentIndex, window.scrollY);
        }, canCommit, target);
      });
    })
      .catch(function () {
        if (!canCommit()) {
          return;
        }
        if (isPop || window.location.href === target.href) {
          window.location.reload();
        } else {
          window.location.assign(target.href);
        }
      })
      .finally(function () {
        window.clearTimeout(deadline);
        routeRequest = null;
        busy = false;
        activeTarget = null;

        if (pending) {
          var next = pending;
          pending = null;
          navigate(next.url, next.options);
        }
        if (!busy) {
          root.removeAttribute("data-route-busy");
          document.dispatchEvent(new Event("portfolio:route-idle"));
          window.portfolioDust?.hold("route", false);
        }
        flushTheme();
      });
  }

  function linkFromEvent(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return null;
    }

    var target = event.target instanceof Element ? event.target : null;
    var link = target ? target.closest("a[href]") : null;
    if (!link) {
      return null;
    }

    if (link.target && link.target !== "_self") {
      return null;
    }
    if (link.hasAttribute("download")) {
      return null;
    }

    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(href)) {
      return null;
    }

    var url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (error) {
      return null;
    }

    if (url.protocol !== location.protocol || (!filePreview && url.origin !== location.origin) ||
        !url.pathname.startsWith(siteRoot)) {
      return null;
    }
    if (!primaryPages.includes(sectionFor(url.pathname))) {
      return null;
    }
    if (url.hash) {
      return null;
    }
    return url;
  }

  document.addEventListener("click", function (event) {
    var card = event.target.closest?.(".project__link");
    var selection = card && window.getSelection();
    if (event.detail > 0 && selection && !selection.isCollapsed &&
        card.querySelector(".project__description")?.contains(selection.anchorNode)) {
      event.preventDefault();
      return;
    }

    var url = linkFromEvent(event);
    if (!url) {
      return;
    }
    event.preventDefault();
    navigate(url.href);
  });

  window.addEventListener("scroll", function () {
    if (window.location.href === lastUrl) {
      scrollPositions.set(currentIndex, window.scrollY);
    }
  }, { passive: true });

  window.addEventListener("popstate", function (event) {
    if (filePreview) { return; }
    var state = event.state || {};
    var targetIndex = typeof state.index === "number" ? state.index : 0;
    var scroll = scrollPositions.get(targetIndex) ?? state.scroll ?? 0;
    historyRevision += 1;

    navigate(window.location.href, {
      pop: true,
      index: targetIndex,
      scroll: scroll
    });
  });

  /* Seed the current history entry so scroll restoration works from load. */
  try {
    window.history.replaceState(
      Object.assign({}, window.history.state, {
        index: currentIndex,
        scroll: window.scrollY
      }),
      ""
    );
  } catch (error) {
    /* Ignore. */
  }

  setActiveNav(window.location.pathname);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", resumeFileFlight, { once: true });
  } else { resumeFileFlight(); }

})();
