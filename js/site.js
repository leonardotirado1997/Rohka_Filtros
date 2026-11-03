(function () {
  var header = document.querySelector(".header");
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".nav-links");
  function syncHeaderOffset() {
    if (!header) return;
    document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  }

  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    document.body.classList.toggle("nav-open", open);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setMenu(!nav.classList.contains("open"));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("open")) return;
      if (header && header.contains(event.target)) return;
      setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", function () {
      syncHeaderOffset();
      if (window.innerWidth > 1180) setMenu(false);
    });
  }

  syncHeaderOffset();

  document.querySelectorAll(".product-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var id = tab.getAttribute("data-product");
      document.querySelectorAll(".product-tab").forEach(function (item) {
        var selected = item === tab;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", selected ? "true" : "false");
      });
      document.querySelectorAll(".product-panel").forEach(function (panel) {
        var selected = panel.id === id;
        panel.classList.toggle("active", selected);
        panel.setAttribute("aria-hidden", selected ? "false" : "true");
      });
    });
  });

  document.querySelectorAll(".product-panel").forEach(function (panel) {
    if (!panel.classList.contains("active")) panel.setAttribute("aria-hidden", "true");
  });

  document.querySelectorAll(".product-thumb").forEach(function (button) {
    var img = button.querySelector("img");
    if (img && img.alt && !button.getAttribute("aria-label")) {
      button.setAttribute("aria-label", "Ampliar imagem: " + img.alt);
    }
  });

  document.querySelectorAll(".product-thumbs").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var button = event.target.closest(".product-thumb");
      if (!button || !group.contains(button)) return;
      var thumb = button.querySelector("img");
      var gallery = button.closest(".product-panel-gallery");
      var main = gallery && gallery.querySelector(".product-main-image img");
      if (thumb && main) {
        main.src = thumb.getAttribute("src");
        main.alt = thumb.alt;
      }
      group.querySelectorAll(".product-thumb").forEach(function (item) {
        var selected = item === button;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-pressed", selected ? "true" : "false");
      });
    });
  });

  document.querySelectorAll(".production-media-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var view = tab.getAttribute("data-production-view");
      document.querySelectorAll(".production-media-tab").forEach(function (item) {
        var selected = item === tab;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", selected ? "true" : "false");
      });
      document.querySelectorAll(".production-view").forEach(function (panel) {
        var selected = panel.id === "production-" + view;
        panel.classList.toggle("active", selected);
        panel.setAttribute("aria-hidden", selected ? "false" : "true");
        if (!selected) {
          panel.querySelectorAll("video").forEach(function (video) {
            video.pause();
          });
        }
      });
    });
  });

  var sectionLinks = Array.prototype.slice.call(nav ? nav.querySelectorAll("a[href^='#']") : []).filter(function (link) {
    return link.getAttribute("href") !== "#inicio";
  });

  var sections = sectionLinks.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);

  function updateActiveSection() {
    if (!sections.length) return;
    var marker = (header ? header.offsetHeight : 80) + 32;
    var current = null;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= marker) current = section.id;
    });
    sectionLinks.forEach(function (link) {
      var selected = current !== null && link.getAttribute("href") === "#" + current;
      link.classList.toggle("is-active", selected);
      if (selected) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  updateActiveSection();
  window.addEventListener("scroll", updateActiveSection, { passive: true });

  var carousel = document.querySelector("[data-production-carousel]");
  var lightbox = document.querySelector(".media-lightbox");
  var lightboxItems = [];
  var lightboxIndex = 0;
  var lightboxTrigger = null;

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    var image = lightbox.querySelector("img");
    if (image) image.removeAttribute("src");
    if (lightboxTrigger && lightboxTrigger.focus) lightboxTrigger.focus();
  }

  function renderLightbox() {
    var item = lightboxItems[lightboxIndex];
    if (!item || !lightbox) return;
    var image = lightbox.querySelector("img");
    var caption = lightbox.querySelector("figcaption");
    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = item.caption;
  }

  function openLightbox(index, trigger) {
    if (!lightbox || !lightboxItems.length) return;
    lightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
    lightboxTrigger = trigger || null;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    var closeButton = lightbox.querySelector(".media-lightbox-close");
    if (closeButton) closeButton.focus();
  }

  function stepLightbox(direction) {
    if (!lightbox || lightbox.hidden) return;
    lightboxIndex = (lightboxIndex + direction + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
  }

  if (carousel && lightbox) {
    var viewport = carousel.querySelector(".production-carousel-viewport");
    var track = carousel.querySelector(".production-carousel-track");
    var slides = Array.prototype.slice.call(track.children);
    var prev = carousel.querySelector("[data-carousel-prev]");
    var next = carousel.querySelector("[data-carousel-next]");
    var dotsWrap = carousel.querySelector(".production-carousel-dots");
    var index = 0;
    var gap = 16;
    var dotCount = -1;
    var suppressClick = false;

    lightboxItems = slides.map(function (slide) {
      var image = slide.querySelector("img");
      var caption = slide.querySelector("figcaption");
      return {
        src: image.getAttribute("src"),
        alt: image.alt || "",
        caption: caption ? caption.textContent.trim() : ""
      };
    });

    function viewCount() {
      var width = viewport.clientWidth;
      if (width < 640) return 1;
      if (width < 1040) return 2;
      return 3;
    }

    function maxIndex() {
      return Math.max(0, slides.length - viewCount());
    }

    function syncDots() {
      var stops = maxIndex() + 1;
      if (dotCount !== stops) {
        dotCount = stops;
        dotsWrap.replaceChildren();
        for (var i = 0; i < stops; i++) {
          var button = document.createElement("button");
          button.type = "button";
          button.className = "production-carousel-dot";
          button.setAttribute("data-index", String(i));
          button.setAttribute("aria-label", "Mostrar fotos a partir da imagem " + (i + 1));
          button.addEventListener("click", function (event) {
            go(Number(event.currentTarget.getAttribute("data-index")));
          });
          dotsWrap.appendChild(button);
        }
      }
      Array.prototype.forEach.call(dotsWrap.children, function (dot, dotIndex) {
        var active = dotIndex === index;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    function apply(animate) {
      var size = slides[0].getBoundingClientRect().width;
      track.style.transition = animate ? "" : "none";
      track.style.transform = "translate3d(" + (-index * (size + gap)) + "px,0,0)";
      prev.disabled = index <= 0;
      next.disabled = index >= maxIndex();
      syncDots();
    }

    function layout() {
      if (!viewport.clientWidth) return;
      var view = viewCount();
      var size = (viewport.clientWidth - gap * (view - 1)) / view;
      slides.forEach(function (slide) {
        slide.style.flexBasis = size + "px";
      });
      if (index > maxIndex()) index = maxIndex();
      apply(false);
    }

    function go(nextIndex) {
      index = Math.max(0, Math.min(maxIndex(), nextIndex));
      apply(true);
    }

    prev.addEventListener("click", function () { go(index - 1); });
    next.addEventListener("click", function () { go(index + 1); });

    var startX = 0;
    var delta = 0;
    var dragging = false;
    var pointerId = null;

    track.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      pointerId = event.pointerId;
      startX = event.clientX;
      delta = 0;
      try { track.setPointerCapture(event.pointerId); } catch (error) {}
      track.style.transition = "none";
    });

    track.addEventListener("pointermove", function (event) {
      if (!dragging || event.pointerId !== pointerId) return;
      delta = event.clientX - startX;
      var size = slides[0].getBoundingClientRect().width;
      track.style.transform = "translate3d(" + (-index * (size + gap) + delta) + "px,0,0)";
    });

    function endDrag(event) {
      if (!dragging || event.pointerId !== pointerId) return;
      dragging = false;
      if (Math.abs(delta) > 8) suppressClick = true;
      if (Math.abs(delta) > 48) go(index + (delta < 0 ? 1 : -1));
      else apply(true);
      delta = 0;
    }

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("click", function (event) {
      if (suppressClick) {
        suppressClick = false;
        event.preventDefault();
        return;
      }
      var opener = event.target.closest("[data-lightbox-index]");
      if (!opener) return;
      openLightbox(Number(opener.getAttribute("data-lightbox-index")), opener);
    });

    if (window.ResizeObserver) new ResizeObserver(layout).observe(viewport);
    else window.addEventListener("resize", layout);
    layout();

    lightbox.addEventListener("click", function (event) {
      if (event.target.closest("[data-lightbox-prev], [data-lightbox-next], .media-lightbox-figure img")) return;
      closeLightbox();
    });
    lightbox.querySelector("[data-lightbox-prev]").addEventListener("click", function () { stepLightbox(-1); });
    lightbox.querySelector("[data-lightbox-next]").addEventListener("click", function () { stepLightbox(1); });
  }

  document.addEventListener("keydown", function (event) {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowRight") stepLightbox(1);
    if (event.key === "ArrowLeft") stepLightbox(-1);
  });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
