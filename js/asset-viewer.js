(function () {
  "use strict";

  if (location.protocol === "file:") { return; }

  var library;
  const pending = new Map();
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) { return; }
      observer.unobserve(entry.target);
      mount(entry.target);
    });
  }, { rootMargin: "180px 0px" });

  async function mount(stage, button) {
    var status = button ? stage.querySelector("[data-model-status]") : null;
    const finishLoading = window.portfolioLoading?.begin(stage);
    function finish() {
      finishLoading?.();
      if (pending.get(stage) === finish) pending.delete(stage);
    }
    pending.set(stage, finish);
    if (button) {
      button.setAttribute("aria-disabled", "true");
      button.textContent = "Loading 3D…";
      status.textContent = "Loading Factory Stage.";
    }

    function showRetry() {
      if (!button) { return; }
      button.removeAttribute("aria-disabled");
      button.textContent = "Retry 3D";
      button.dataset.retry = String(Date.now());
      status.textContent = "The model could not load. The preview is still available.";
    }

    try {
      library ||= import("./model-viewer.min.js").catch(function (error) {
        library = null;
        throw error;
      });
      await library;
    } catch {
      finish();
      showRetry();
      return;
    }

    if (!stage.isConnected) { finish(); return; }
    var model = document.createElement("model-viewer");
    model.alt = stage.dataset.modelName + ". Drag or use the arrow keys to rotate.";
    model.setAttribute("camera-controls", "");
    model.setAttribute("touch-action", "pan-y");
    model.setAttribute("interaction-prompt", "none");
    model.setAttribute("loading", button ? "eager" : "lazy");
    model.addEventListener("load", function () {
      stage.setAttribute("data-ready", "");
      finish();
      if (button) {
        const hadFocus = document.activeElement === button;
        button.hidden = true;
        status.textContent = "Interactive 3D ready.";
        if (hadFocus) {
          model.tabIndex = 0;
          model.focus({ preventScroll: true });
        }
      }
    }, { once: true });
    model.addEventListener("error", function () {
      stage.removeAttribute("data-ready");
      model.remove();
      finish();
      showRetry();
    }, { once: true });
    var source = new URL(stage.dataset.modelSrc, document.baseURI);
    if (button && button.dataset.retry) {
      source.searchParams.set("retry", button.dataset.retry);
    }
    model.src = source.href;
    stage.append(model);
  }

  function observeGallery() {
    observer.disconnect();
    for (const [stage, finish] of pending) {
      if (!stage.isConnected) finish();
    }
    document.querySelectorAll("[data-model-src]").forEach(function (stage) {
      if (stage.hasAttribute("data-model-on-demand")) {
        if (!stage.hasAttribute("data-ready")) { stage.querySelector(".model-load").hidden = false; }
      } else if (!stage.querySelector("model-viewer")) {
        observer.observe(stage);
      }
    });
  }
  document.addEventListener("click", function (event) {
    var button = event.target.closest(".model-load");
    if (button && !button.hasAttribute("aria-disabled")) {
      mount(button.closest("[data-model-src]"), button);
    }
  });

  document.addEventListener("site:navigated", observeGallery);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", observeGallery);
  } else {
    observeGallery();
  }
})();
