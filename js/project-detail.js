/* ==========================================================================
   PROJECT DETAIL RENDERER
   --------------------------------------------------------------------------
   Renders the reusable case-study template from window.PORTFOLIO_PROJECTS.
   The page shell stays in project.html so direct links and refreshes work.
   ========================================================================== */

(function () {
  "use strict";

  var allProjects = window.PORTFOLIO_PROJECTS || [];
  var projects = allProjects.filter(function (project) { return project.id !== "personal-project"; });
  var byId = new Map(allProjects.map(function (project) {
    return [project.id, project];
  }));

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugFromSearch(search) {
    var slug = new URLSearchParams(search ?? window.location.search).get("p") || "";
    return slug === "trail-bound" ? "track-bound" : slug;
  }

  function setMeta(description) {
    var meta = document.querySelector('meta[name="description"]');
    if (meta && description) {
      meta.setAttribute("content", description);
    }
  }

  function factRows(facts) {
    if (!facts || !facts.length) {
      return "";
    }
    return facts
      .map(function (fact) {
        return (
          "<div><dt>" +
          esc(fact.label) +
          "</dt><dd>" +
          esc(fact.value) +
          "</dd></div>"
        );
      })
      .join("");
  }

  function contributionItems(items) {
    return items
      .map(function (item, index) {
        return (
          '<li class="contribution">' +
          '<span class="contribution__num">' +
          String(index + 1).padStart(2, "0") +
          "</span>" +
          '<h3 class="contribution__title">' +
          esc(item.title) +
          "</h3>" +
          '<p class="contribution__body">' +
          esc(item.body) +
          "</p>" +
          "</li>"
        );
      })
      .join("");
  }

  function galleryItems(items, fallbackCredit, personal) {
    return items
      .map(function (item) {
        var ratio = item.width / item.height;
        var fitClass = ratio >= 2.15 || item.featured ? " detail-gallery__item--wide" :
          ratio < 1.4 ? " detail-gallery__item--compact" : "";
        return (
          '<figure class="detail-gallery__item' +
          fitClass +
          (personal ? '" data-personal-item>' : '">') +
          '<a class="artwork-link" href="' + esc(item.original || item.src) + '" target="_blank" rel="noopener">' +
          '<img src="' +
          esc(item.src) +
          '" alt="' +
          esc(item.alt) +
          '" width="' +
          esc(item.width) +
          '" height="' +
          esc(item.height) +
          '" loading="lazy" decoding="async"><span class="sr-only">Open original image in a new tab</span></a>' +
          "<figcaption><span>" +
          esc(item.caption) +
          '</span><span class="detail-gallery__credit">' +
          esc(item.credit || fallbackCredit) +
          "</span></figcaption>" +
          "</figure>"
        );
      })
      .join("");
  }

  function gallerySection(items, id, title, credit, personal) {
    if (!items || !items.length) {
      return "";
    }
    return `<section class="detail-section container" aria-labelledby="${id}"${personal ? " data-personal-section" : ""}>
      <h2 class="detail-section__title" id="${id}">${title}</h2>
      <div class="detail-gallery">${galleryItems(items, credit, personal)}</div>
    </section>`;
  }

  function assetPath(path, directory, project, extensions) {
    var folder = directory === "previews" ? "contributions" : directory;
    var assetFolder = project.assetFolder ?? project.id;
    var prefixes = ["assets/projects/" + assetFolder + "/" + folder + "/",
      "assets/" + directory + "/" + assetFolder + "/"];
    return typeof path === "string" && prefixes.some(function (prefix) {
      return path.startsWith(prefix) &&
        new RegExp("^(?:[a-z0-9_-]+/)*[a-z0-9_-]+\\.(" + extensions + ")$", "i").test(path.slice(prefix.length));
    });
  }

  function personalImages(items, directory, project) {
    return (items || []).filter(function (item) {
      return assetPath(item.src, directory, project, "webp|png|jpe?g");
    });
  }

  function projectAssets(project) {
    return (project.assets || []).filter(function (asset) {
      return (asset.projectId ?? project.id) === project.id && asset.id && asset.name &&
        assetPath(asset.preview, "previews", project, "webp|png|jpe?g");
    });
  }

  function personalGallery(project, listing) {
    var assets = projectAssets(project);
    var legacyWork = personalImages(project.work, "previews", project);
    var populated = assets.length || legacyWork.length;

    var emptyMessage = listing ? "No personal 3D work published yet." :
      "Personal work samples for " + esc(project.title) + " are currently unavailable.";
    var content = `      <p class="asset-intro" data-gallery-intro${populated && !listing ? "" : " hidden"}>My original work for this project.</p>
      <p class="asset-empty"${populated ? " hidden" : ""}>${emptyMessage}</p>
      ${assets.length ? `<ul class="asset-grid">${assets.map(function (asset) {
        var details = [
          { label: "Software", value: Array.isArray(asset.software) ? asset.software.join(", ") : asset.software },
          { label: "Triangles", value: asset.triangles },
          { label: "Texture resolution", value: asset.textureResolution }
        ].filter(function (fact) { return fact.value; });
        var images = personalImages(asset.images, "previews", project);
        var dimensions = asset.width > 0 && asset.height > 0
          ? ` width="${esc(asset.width)}" height="${esc(asset.height)}"` : "";
        var version = asset.revision ? "?v=" + encodeURIComponent(asset.revision) : "";
        var model = assetPath(asset.model, "models", project, "glb|gltf");
        return `<li data-personal-item>
          ${model ? `<div class="inline-model" data-model-src="${esc(asset.model + version)}" data-model-name="${esc(asset.name)}"${asset.loadOnDemand ? " data-model-on-demand" : ""}>
            <img src="${esc(asset.preview + version)}" alt="${esc(asset.previewAlt || asset.name)}"${dimensions} loading="lazy" decoding="async">
          ${asset.loadOnDemand ? `<button class="btn btn--ghost model-load" type="button" hidden>View 3D</button>
            <span class="sr-only" role="status" data-model-status></span>` : ""}
          </div>
          <span class="model-hint"><span class="model-hint__live">Interactive 3D · Drag to rotate</span><span class="model-hint__preview">3D preview</span></span>` : `<a class="artwork-link" href="${esc(asset.preview + version)}" target="_blank" rel="noopener">
            <img src="${esc(asset.preview + version)}" alt="${esc(asset.previewAlt || asset.name)}"${dimensions} loading="lazy" decoding="async">
            <span class="sr-only">Open original image in a new tab</span>
          </a>`}
          <h3>${esc(asset.name)}</h3>
          ${asset.category ? `<p class="asset-category">${esc(asset.category)}</p>` : ""}
          ${asset.description ? `<p>${esc(asset.description)}</p>` : ""}
          ${details.length ? `<dl class="asset-facts">${factRows(details)}</dl>` : ""}
          ${images.length ? `<details class="asset-images" data-personal-section><summary>Additional images</summary>
            <div class="detail-gallery">${galleryItems(images, "Reyhan Rahmadani", true)}</div></details>` : ""}
        </li>`;
      }).join("")}</ul>` : ""}
      ${legacyWork.length ? `<div class="detail-gallery">${galleryItems(legacyWork, "Reyhan Rahmadani", true)}</div>` : ""}
    `;
    return listing ? content : `<section class="detail-section container" aria-labelledby="assets-title" data-personal-section>
      <h2 class="detail-section__title" id="assets-title">What I created<span class="gold">.</span></h2>${content}</section>`;
  }

  // Image errors do not bubble. Capture them for direct loads and routed pages.
  document.addEventListener("error", function (event) {
    if (!(event.target instanceof HTMLImageElement)) { return; }
    var item = event.target.closest("[data-personal-item]");
    if (!item) { return; }
    var section = item.closest("[data-personal-section]");
    item.remove();
    if (section.querySelector("[data-personal-item]")) { return; }
    var empty = section.querySelector(".asset-empty");
    if (empty) {
      section.querySelector("[data-gallery-intro]").hidden = true;
      empty.hidden = false;
    } else {
      section.hidden = true;
    }
  }, true);

  function projectTemplate(project) {
    var index = projects.indexOf(project);
    var previous = projects[(index - 1 + projects.length) % projects.length];
    var next = projects[(index + 1) % projects.length];
    var total = String(projects.length).padStart(2, "0");
    var heroFitClass =
      project.hero && project.hero.width / project.hero.height < 1.4 ? " detail-hero__media--compact" : "";

    var contributionList = project.contributions && project.contributions.length
      ? '<ol class="contribution-list">' + contributionItems(project.contributions) + '</ol>'
      : '';
    var gallery = gallerySection(project.gallery, "gallery-title", "Official game images", "itch.io");
    var breakdowns = personalImages((project.breakdowns || []).concat((project.assets || [])
      .filter(function (asset) { return (asset.projectId ?? project.id) === project.id; })
      .flatMap(function (asset) { return (asset.breakdowns || []).concat(asset.wireframes || []); })),
      "breakdowns", project);

    var publishedNote = project.publishedTitle
      ? '<div><dt>itch.io title</dt><dd>' + esc(project.publishedTitle) + "</dd></div>"
      : "";

    return (
      '<header class="detail-hero container">' +
      '<div class="detail-hero__bar">' +
      '<a class="text-link" href="projects.html"><span aria-hidden="true">&larr;</span> All projects</a>' +
      '<p class="detail-hero__index">Project ' +
      esc(project.number) +
      ' <span aria-hidden="true">/</span> ' +
      total +
      "</p>" +
      "</div>" +
      '<div class="detail-hero__head">' +
      "<div>" +
      '<h1 class="detail-hero__title">' +
      esc(project.title) +
      '<span class="gold">.</span></h1>' +
      "</div>" +
      '<p class="detail-hero__role">' +
      esc(project.role) +
      "</p>" +
      '<p class="detail-hero__overview">' + esc(project.overview) + '</p>' +
      "</div>" +
      (project.hero ? '<figure class="detail-hero__media' +
      heroFitClass +
      '">' +
      '<a class="artwork-link" href="' + esc(project.hero.original || project.hero.src) +
      '" target="_blank" rel="noopener"><img src="' +
      esc(project.hero.src) +
      '" alt="' +
      esc(project.hero.alt) +
      '" width="' +
      esc(project.hero.width) +
      '" height="' +
      esc(project.hero.height) +
      '" fetchpriority="high"><span class="sr-only">Open original image in a new tab</span></a>' +
      (project.award ? '<figcaption class="project-award">' + esc(project.award) + '</figcaption>' : '') +
      "</figure>" : "") +
      `<section class="detail-feature" aria-labelledby="contributions-title">
        <div class="detail-contributions">
          <h2 class="detail-section__title" id="contributions-title">My contributions</h2>
          <p class="detail-contributions__summary">${esc(project.roleSummary)}</p>
        </div>
        ${contributionList}
      </section></header>` +
      personalGallery(project, false) +
      gallerySection(breakdowns, "breakdown-title", "Development breakdown", "Reyhan Rahmadani", true) +
      `<section class="detail-hero__meta container" aria-labelledby="game-overview-title">
        <div>
          <h2 class="detail-overview__title" id="game-overview-title">Project details</h2>
        </div>
        <dl class="detail-facts">${factRows(project.facts)}${publishedNote}</dl>
      </section>` +
      gallery +
      (project.url ? '<div class="detail-cta container">' +
      '<a class="btn btn--gold detail-cta__btn" href="' +
      esc(project.url) +
      '" target="_blank" rel="noopener noreferrer">View on itch.io <span class="arrow" aria-hidden="true">&#8599;</span><span class="sr-only">(opens in a new tab)</span></a>' +
      "</div>" : "") +
      '<nav class="detail-nav container" aria-label="Project navigation">' +
      '<a class="detail-nav__link detail-nav__link--prev" href="project.html?p=' +
      esc(previous.id) +
      '" data-project="' +
      esc(previous.id) +
      '">' +
      '<span class="detail-nav__label">Previous project</span>' +
      '<span class="detail-nav__title">' +
      esc(previous.title) +
      "</span></a>" +
      '<a class="detail-nav__link detail-nav__link--back" href="projects.html">' +
      '<span class="detail-nav__label">All work</span>' +
      '<span class="detail-nav__title">Back to projects</span>' +
      "</a>" +
      '<a class="detail-nav__link detail-nav__link--next" href="project.html?p=' +
      esc(next.id) +
      '" data-project="' +
      esc(next.id) +
      '">' +
      '<span class="detail-nav__label">Next project</span>' +
      '<span class="detail-nav__title">' +
      esc(next.title) +
      "</span></a>" +
      "</nav>"
    );
  }

  function missingTemplate() {
    var links = projects
      .map(function (project) {
        return (
          "<li><a href=\"project.html?p=" +
          esc(project.id) +
          '">' +
          esc(project.title) +
          "<span>" +
          esc(project.role) +
          "</span></a></li>"
        );
      })
      .join("");

    return (
      '<div class="container detail-missing">' +
      '<p class="eyebrow">Project</p>' +
      '<h1 class="detail-missing__title">Project not found<span class="gold">.</span></h1>' +
      "<p>Choose a project below.</p>" +
      "<ul>" +
      links +
      "</ul>" +
      '<a class="btn btn--gold" href="projects.html">Back to projects <span class="arrow" aria-hidden="true">&rarr;</span></a>' +
      "</div>"
    );
  }

  function render(slug) {
    var mount = document.querySelector("[data-project-detail]");
    if (!mount) {
      return;
    }

    if (slug === "personal-project") {
      location.replace("projects.html#personal-project");
      return;
    }

    var fallback = document.querySelector("[data-project-fallback]");
    if (fallback) {
      fallback.remove();
    }

    var project = byId.get(slug);
    mount.hidden = false;

    if (!project) {
      mount.innerHTML = missingTemplate();
      document.title = "Project not found | Reyhan Rahmadani";
      setMeta("The requested project could not be found. Browse the selected projects by Reyhan Rahmadani.");
      return;
    }

    mount.innerHTML = projectTemplate(project);
    document.title = project.title + " | Reyhan Rahmadani";
    setMeta(project.overview);
  }

  window.PortfolioProjectDetail = {
    render: render,
    getSlug: slugFromSearch
  };

  function init(event) {
    var gallery = document.querySelector("[data-personal-gallery]");
    if (gallery && byId.has("personal-project")) {
      gallery.innerHTML = personalGallery(byId.get("personal-project"), true);
    }
    if (document.querySelector("[data-project-detail]")) {
      render(event?.detail?.slug || slugFromSearch());
    }
  }

  document.addEventListener("site:navigated", init);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
