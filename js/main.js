(function () {
  "use strict";
  var toggle = document.querySelector("[data-menu-toggle]");
  var links = document.querySelector("[data-nav-links]");

  if (toggle && links) {
    var closeMenu = function (restoreFocus) {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "選單";
      if (restoreFocus) toggle.focus();
    };
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "關閉" : "選單";
    });
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && links.classList.contains("is-open")) closeMenu(true);
    });
    document.addEventListener("click", function (event) {
      if (!event.target.closest(".site-header")) closeMenu(false);
    });
    var desktop = window.matchMedia("(min-width: 801px)");
    desktop.addEventListener("change", function (event) {
      if (event.matches) closeMenu(false);
    });
  }

  var filters = document.querySelectorAll("[data-filter]");
  var cards = document.querySelectorAll("[data-column]");
  var summary = document.querySelector("[data-filter-summary]");
  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-filter");
      var count = 0;
      filters.forEach(function (item) {
        item.setAttribute("aria-pressed", item === button ? "true" : "false");
      });
      cards.forEach(function (card) {
        var show = value === "all" || card.getAttribute("data-column") === value;
        card.classList.toggle("is-hidden", !show);
        if (show) count += 1;
      });
      if (summary) summary.textContent = button.textContent + " · " + count + " 項服務";
    });
  });

  /* Fine-tune hero slogan to one line using Range width (CSS cqw is the baseline) */
  (function fitHeroBrand() {
    var el = document.getElementById("hero-title");
    if (!el) return;
    var parent = el.closest(".hero-copy") || el.parentElement;
    if (!parent) return;
    var fitting = false;

    function measure() {
      var range = document.createRange();
      range.selectNodeContents(el);
      var width = range.getBoundingClientRect().width;
      range.detach();
      return width;
    }

    function fit() {
      if (fitting) return;
      fitting = true;
      el.style.whiteSpace = "nowrap";
      el.style.fontSize = "";
      var available = parent.clientWidth - 2;
      if (available <= 0) {
        fitting = false;
        return;
      }
      var base = parseFloat(window.getComputedStyle(el).fontSize) || 32;
      el.style.fontSize = base + "px";
      var width = measure();
      if (width <= available) {
        fitting = false;
        return;
      }
      var next = Math.max(16, Math.floor(base * (available / width) * 100) / 100);
      el.style.fontSize = next + "px";
      if (measure() > available) {
        el.style.fontSize = Math.max(15, next - 0.5) + "px";
      }
      fitting = false;
    }

    fit();
    window.addEventListener("resize", fit);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fit).catch(function () {});
    }
  })();

  /* Copy prompt drafts / contact values without relying on mailto UX */
  (function initCopy() {
    var toast = document.querySelector("[data-copy-toast]");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "copy-toast";
      toast.setAttribute("data-copy-toast", "");
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    var hideTimer = null;

    function showToast(message) {
      toast.textContent = message;
      toast.classList.add("is-on");
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () {
        toast.classList.remove("is-on");
      }, 1800);
    }

    function writeClipboard(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try {
          if (!document.execCommand("copy")) reject(new Error("copy failed"));
          else resolve();
        } catch (err) {
          reject(err);
        } finally {
          document.body.removeChild(area);
        }
      });
    }

    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-copy-text]");
      if (!trigger) return;
      var text = trigger.getAttribute("data-copy-text");
      if (!text) return;
      writeClipboard(text)
        .then(function () {
          if (trigger.classList.contains("prompt-card")) {
            trigger.classList.add("is-copied");
            var hint = trigger.querySelector(".prompt-hint");
            if (hint) hint.textContent = "已複製，可貼到 Email／Discord";
            setTimeout(function () {
              trigger.classList.remove("is-copied");
              if (hint) hint.textContent = "點一下複製草稿";
            }, 2200);
          }
          showToast("已複製");
        })
        .catch(function () {
          showToast("複製失敗，請手動選取文字");
        });
    });
  })();
})();
