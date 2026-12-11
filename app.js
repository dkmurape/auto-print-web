/* Kiosk Print Agent — landing page interactions.
   No dependencies, no build step. Everything degrades gracefully. */

(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
      var label = menuBtn.querySelector(".visually-hidden");
      if (label) label.textContent = open ? "Close menu" : "Open menu";
    });
    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        mobileNav.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add("visible");
            io.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("visible");
    });
  }

  /* ---------- Dynamic year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Download button ----------
     Latest Windows installer is published by the GitHub Action in the
     auto-print-release repo under a stable name, so this URL always
     resolves to the newest build. */
  var DOWNLOAD_URL = "https://github.com/dkmurape/auto-print-release/releases/latest/download/KioskPrintAgent-Setup.exe";
  var downloadBtn = document.getElementById("downloadBtn");
  if (downloadBtn && DOWNLOAD_URL) {
    downloadBtn.setAttribute("href", DOWNLOAD_URL);
    downloadBtn.removeAttribute("download"); // cross-origin download attribute is ignored anyway; let GitHub serve it
  }
})();
