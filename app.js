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

  /* ---------- Latest release (version + download + size) ----------
     Landing page always points to the newest release. We resolve the actual
     .exe asset from the GitHub API so the release can use a versioned file
     name (no fixed/stable asset name required). Fallback href in markup
     points to the latest release page. */
  var RELEASE_REPO = "dkmurape/auto-print-release";
  var LATEST_PAGE = "https://github.com/" + RELEASE_REPO + "/releases/latest";

  function formatMb(bytes) {
    var n = Number(bytes);
    if (!isFinite(n) || n <= 0) return "";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }

  function pickExeAsset(release) {
    var assets = (release && release.assets) || [];
    for (var i = 0; i < assets.length; i++) {
      var name = String(assets[i].name || "");
      if (/\.exe$/i.test(name)) return assets[i];
    }
    return assets[0] || null;
  }

  var downloadBtns = document.querySelectorAll("[data-download-btn]");
  var versionEls = document.querySelectorAll("[data-agent-version]");
  var sizeEls = document.querySelectorAll("[data-download-size]");
  var nameEls = document.querySelectorAll("[data-download-name]");

  Array.prototype.forEach.call(downloadBtns, function (btn) {
    if (!btn.getAttribute("href")) btn.setAttribute("href", LATEST_PAGE);
  });

  if (window.fetch) {
    fetch("https://api.github.com/repos/" + RELEASE_REPO + "/releases/latest", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then(function (res) {
        if (!res.ok) throw new Error("release lookup failed");
        return res.json();
      })
      .then(function (release) {
        var tag = String(release.tag_name || "").replace(/^v/, "");
        var asset = pickExeAsset(release);
        var url = (asset && asset.browser_download_url) || LATEST_PAGE;
        var size = asset ? formatMb(asset.size) : "";
        var name = asset ? String(asset.name || "") : "Windows installer";

        Array.prototype.forEach.call(downloadBtns, function (btn) {
          btn.setAttribute("href", url);
          btn.removeAttribute("download");
        });
        if (tag) {
          Array.prototype.forEach.call(versionEls, function (el) { el.textContent = tag; });
        }
        if (size) {
          Array.prototype.forEach.call(sizeEls, function (el) { el.textContent = size; });
        }
        if (name) {
          Array.prototype.forEach.call(nameEls, function (el) {
            el.textContent = name;
            if (el.tagName === "A") el.setAttribute("href", url);
          });
        }
      })
      .catch(function () {
        /* fallback text/href already in the markup */
      });
  }
})();
