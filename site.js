(function () {
  var header = document.querySelector(".header");
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".nav-links");
  var WHATSAPP = "5541984840404";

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

  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nome = document.getElementById("nome").value.trim();
      var empresa = document.getElementById("empresaForm").value.trim();
      var email = document.getElementById("email").value.trim();
      var mensagem = document.getElementById("mensagem").value.trim().slice(0, 1200);
      var lines = [
        "Olá, ROHKA! Gostaria de solicitar um orçamento.",
        "Nome: " + nome,
        empresa ? "Empresa: " + empresa : "",
        "E-mail: " + email,
        "Mensagem: " + mensagem
      ].filter(Boolean);
      var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
      var opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) window.location.href = url;
    });
  }

  var sectionLinks = Array.prototype.slice.call(nav ? nav.querySelectorAll("a[href^='#']") : []).filter(function (link) {
    return link.getAttribute("href") !== "#inicio" && !link.classList.contains("nav-cta");
  });

  var sections = sectionLinks.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);
  var contato = document.getElementById("contato");
  if (contato) sections.push(contato);
  var cta = nav ? nav.querySelector(".nav-cta") : null;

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
    if (cta) {
      var onContact = current === "contato";
      cta.classList.toggle("is-active", onContact);
      if (onContact) cta.setAttribute("aria-current", "true");
      else cta.removeAttribute("aria-current");
    }
  }

  updateActiveSection();
  window.addEventListener("scroll", updateActiveSection, { passive: true });

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
