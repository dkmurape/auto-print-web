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
     resolves to the newest build. Nothing here is version-pinned: the
     /latest/ alias is what makes a new release show up with no edits. */
  var RELEASE_REPO = "dkmurape/auto-print-release";
  var DOWNLOAD_URL =
    "https://github.com/" + RELEASE_REPO + "/releases/latest/download/KioskPrintAgent-Setup.exe";

  var downloadBtn = document.getElementById("downloadBtn");
  if (downloadBtn) {
    downloadBtn.setAttribute("href", DOWNLOAD_URL);
    downloadBtn.removeAttribute("download"); // cross-origin download attribute is ignored anyway; let GitHub serve it
  }

  /* ---------- Version label ----------
     The tag shown next to the download is read from the release itself, so
     the page never advertises a stale version number. If the API call fails
     (offline, rate-limited) the labels keep their "latest build" fallback. */
  var versionEls = document.querySelectorAll("[data-agent-version]");
  if (versionEls.length && window.fetch) {
    fetch("https://api.github.com/repos/" + RELEASE_REPO + "/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then(function (res) {
        if (!res.ok) throw new Error("release lookup failed");
        return res.json();
      })
      .then(function (release) {
        var tag = String(release.tag_name || "").replace(/^v/, "");
        if (!tag) return;
        Array.prototype.forEach.call(versionEls, function (el) {
          el.textContent = tag;
        });
      })
      .catch(function () {
        /* fallback text already in the markup */
      });
  }
})();
