// Chrono-Fracture — Agent Rook site
(function () {
  "use strict";

  /* ---------- Trailer theme music ---------- */
  var audio = document.getElementById("trailerAudio");
  var toggle = document.getElementById("musicToggle");
  var fab = document.getElementById("musicFab");
  var bigBtn = document.getElementById("musicPlayBig");

  if (audio) audio.volume = 0.55;

  function setMusicUI(playing) {
    [toggle, fab].forEach(function (btn) {
      if (!btn) return;
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
      btn.title = playing ? "Trailer theme: playing — click to pause" : "Play the Agent Rook trailer theme";
    });
    if (fab) fab.setAttribute("aria-label", playing ? "Pause the trailer theme" : "Play the trailer theme");
    if (bigBtn) {
      bigBtn.classList.toggle("playing", playing);
      bigBtn.innerHTML = playing ? "&#10074;&#10074;&nbsp; Pause the Trailer Theme" : "&#9654;&nbsp; Play the Trailer Theme";
    }
  }

  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { setMusicUI(false); });
    } else {
      audio.pause();
    }
  }

  if (audio) {
    audio.addEventListener("play", function () { setMusicUI(true); });
    audio.addEventListener("pause", function () { setMusicUI(false); });
  }
  [toggle, fab, bigBtn].forEach(function (btn) {
    if (btn) btn.addEventListener("click", toggleMusic);
  });

  /* Hide the floating music button while the music section or footer is on screen */
  if (fab && "IntersectionObserver" in window) {
    var fabHiddenBy = new Set();
    var fabIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) fabHiddenBy.add(entry.target.id || entry.target.tagName);
        else fabHiddenBy.delete(entry.target.id || entry.target.tagName);
      });
      fab.classList.toggle("fab-hidden", fabHiddenBy.size > 0);
    }, { threshold: 0.08 });
    var musicSection = document.getElementById("music");
    if (musicSection) fabIO.observe(musicSection);
    var footerEl = document.querySelector(".footer");
    if (footerEl) fabIO.observe(footerEl);
  }

  /* ---------- Mobile nav ---------- */
  var burger = document.getElementById("navBurger");
  var links = document.querySelector(".nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Lightbox with prev/next ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var lbCount = document.getElementById("lbCount");
  var lastTrigger = null;

  var slides = Array.prototype.map.call(document.querySelectorAll(".shot"), function (btn) {
    var img = btn.querySelector("img");
    return { full: btn.getAttribute("data-full"), alt: img ? img.alt : "" };
  });

  function showSlide(i) {
    var s = slides[i];
    if (!s) return;
    lbImg.src = s.full;
    lbImg.alt = s.alt;
    lightbox.setAttribute("data-index", String(i));
    if (lbCount) lbCount.textContent = (i + 1) + " / " + slides.length;
    var many = slides.length > 1;
    if (lbPrev) lbPrev.style.display = many ? "" : "none";
    if (lbNext) lbNext.style.display = many ? "" : "none";
    if (lbCount) lbCount.style.display = many ? "" : "none";
  }

  function openLightbox(index, single) {
    if (!lightbox) return;
    if (single) {
      slides = [single];
      showSlide(0);
    } else {
      showSlide(index);
    }
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lbImg.removeAttribute("src");
    lbImg.alt = "";
    document.body.style.overflow = "";
    if (lastTrigger && lastTrigger.focus) lastTrigger.focus();
    lastTrigger = null;
  }

  function stepSlide(delta) {
    var i = parseInt(lightbox.getAttribute("data-index") || "0", 10);
    var n = (i + delta + slides.length) % slides.length;
    showSlide(n);
  }

  document.querySelectorAll(".shot").forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      lastTrigger = btn;
      openLightbox(i, null);
    });
  });

  document.querySelectorAll(".zoomable").forEach(function (el) {
    var single = {
      full: el.getAttribute("data-full"),
      alt: el.alt || ""
    };
    el.addEventListener("click", function () {
      lastTrigger = el;
      openLightbox(0, single);
    });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        lastTrigger = el;
        openLightbox(0, single);
      }
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", function () { stepSlide(-1); });
  if (lbNext) lbNext.addEventListener("click", function () { stepSlide(1); });
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") stepSlide(-1);
    else if (e.key === "ArrowRight") stepSlide(1);
    else if (e.key === "Tab") {
      /* simple focus trap across the dialog's buttons */
      var focusables = [lbClose, lbPrev, lbNext].filter(function (b) {
        return b && b.style.display !== "none";
      });
      if (!focusables.length) return;
      var idx = focusables.indexOf(document.activeElement);
      if (e.shiftKey) {
        if (idx <= 0) { e.preventDefault(); focusables[focusables.length - 1].focus(); }
      } else if (idx === focusables.length - 1 || idx === -1) {
        e.preventDefault();
        focusables[0].focus();
      }
    }
  });

  /* ---------- Reveal on scroll ---------- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealTargets = document.querySelectorAll(
    ".feature-card, .era-card, .shot, .fact-panel, .story-copy, .story-art, .trailer-panel, .music-panel, .press-grid > div, .contact-panel"
  );
  if ("IntersectionObserver" in window && !reduceMotion) {
    revealTargets.forEach(function (el) { el.classList.add("reveal"); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
