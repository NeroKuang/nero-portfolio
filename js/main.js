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
})();
