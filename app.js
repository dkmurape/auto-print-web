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
     Point this at your hosted .exe when the installer is published.
     Until then the button scrolls to #download (already there) and the
     href="#" placeholder is replaced below once configured. */
  var DOWNLOAD_URL = ""; // e.g. "https://your-site.vercel.app/downloads/Kiosk-Print-Agent-Setup.exe"
  var downloadBtn = document.getElementById("downloadBtn");
  if (downloadBtn && DOWNLOAD_URL) {
    downloadBtn.setAttribute("href", DOWNLOAD_URL);
  }
})();
