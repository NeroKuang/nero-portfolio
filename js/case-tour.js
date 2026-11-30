(function () {
  document.querySelectorAll("[data-case-tour]").forEach(function (root) {
    root.querySelectorAll("[data-tour-step]").forEach(function (step, idx) {
      var btn = step.querySelector("[data-tour-toggle]");
      var panel = step.querySelector("[data-tour-panel]");
      if (!btn || !panel) return;
      var open = idx === 0;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      btn.addEventListener("click", function () {
        var next = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", next ? "true" : "false");
        panel.hidden = !next;
      });
    });
  });
})();
