(function (global) {
  "use strict";

  function factory() {
    return {
      filter: "全部",
      selectedWork: "",
      inquiry: null,
    };
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    var root = global.document && document.querySelector("[data-demo-root]");
    if (!Kit || !root) return;

    Kit.boot({
      slug: "onepager-studio",
      brand: "北窗工作室",
      stateVersion: 1,
      views: [{ id: "site", label: "網站" }],
      routes: [{ name: "home", path: "/" }],
      factory: factory,
      tourRequired: ["nav", "work", "faq", "inquire"],
      render: function (ctx) {
        enhance(ctx, root);
        applyFilter(ctx, root);
        renderInquiry(ctx, root);
      },
    });
  }

  function enhance(ctx, root) {
    if (root.getAttribute("data-enhanced") === "true") return;
    root.setAttribute("data-enhanced", "true");

    root.querySelectorAll(".studio-nav a, .studio-actions a, .studio-footer a").forEach(function (link) {
      link.addEventListener("click", function () {
        if ((link.getAttribute("href") || "").charAt(0) === "#") ctx.markTour("nav");
      });
    });

    root.querySelectorAll("[data-filter]").forEach(function (button) {
      button.addEventListener("click", function () {
        ctx.state.filter = button.getAttribute("data-filter") || "全部";
        ctx.save();
        applyFilter(ctx, root);
      });
    });

    root.querySelectorAll("[data-work] button").forEach(function (button) {
      button.addEventListener("click", function () {
        openWork(ctx, root, button.closest("[data-work]"));
      });
    });

    root.querySelectorAll("[data-close-layer]").forEach(function (button) {
      button.addEventListener("click", function () {
        closeWork(root);
      });
    });

    root.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeWork(root);
    });

    root.querySelectorAll(".studio-faq details").forEach(function (details) {
      details.addEventListener("toggle", function () {
        if (details.open) ctx.markTour("faq");
      });
    });

    var form = root.querySelector("[data-inquiry-form]");
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        submitInquiry(ctx, root, form);
      });
    }

    setupScrollSpy(root);
  }

  function applyFilter(ctx, root) {
    var active = ctx.state.filter || "全部";
    root.querySelectorAll("[data-filter]").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-filter") === active ? "true" : "false");
    });
    root.querySelectorAll("[data-work]").forEach(function (work) {
      var visible = active === "全部" || work.getAttribute("data-category") === active;
      work.hidden = !visible;
    });
  }

  function openWork(ctx, root, work) {
    if (!work) return;
    var layer = root.querySelector("[data-work-layer]");
    if (!layer) return;
    root.querySelector("[data-work-category]").textContent = work.getAttribute("data-category") || "";
    root.querySelector("[data-work-title]").textContent = work.getAttribute("data-title") || "";
    root.querySelector("[data-work-description]").textContent = work.getAttribute("data-description") || "";
    layer.hidden = false;
    ctx.state.selectedWork = work.getAttribute("data-title") || "";
    ctx.markTour("work");
    ctx.save();
    var close = layer.querySelector(".studio-layer-close");
    if (close) close.focus();
  }

  function closeWork(root) {
    var layer = root.querySelector("[data-work-layer]");
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    var selected = root.querySelector('[data-work][data-title="' + cssEscape(root.querySelector("[data-work-title]").textContent) + '"] button');
    if (selected) selected.focus();
  }

  function cssEscape(value) {
    if (global.CSS && typeof global.CSS.escape === "function") return global.CSS.escape(value);
    return String(value).replace(/["\\]/g, "\\$&");
  }

  function submitInquiry(ctx, root, form) {
    var values = {
      name: form.elements.name.value,
      email: form.elements.email.value,
      type: form.elements.type.value,
      message: form.elements.message.value,
    };
    var validation = ctx.validate(values, {
      name: { required: true },
      email: { required: true, email: true },
      type: { required: true },
      message: { required: true },
    });
    form.querySelectorAll("[data-error]").forEach(function (slot) {
      slot.textContent = "";
    });
    if (!validation.ok) {
      validation.errors.forEach(function (error) {
        var slot = form.querySelector('[data-error="' + error.name + '"]');
        if (slot) slot.textContent = error.message;
      });
      form.elements[validation.errors[0].name].focus();
      return;
    }
    ctx.state.inquiry = {
      name: values.name.trim(),
      email: values.email.trim(),
      type: values.type.trim(),
      message: values.message.trim(),
    };
    ctx.markTour("inquire");
    ctx.save();
    renderInquiry(ctx, root);
    ctx.toast("已建立詢問預覽，不會真的送出。");
  }

  function renderInquiry(ctx, root) {
    var preview = root.querySelector("[data-inquiry-preview]");
    if (!preview) return;
    while (preview.firstChild) preview.removeChild(preview.firstChild);
    if (!ctx.state.inquiry) {
      preview.hidden = true;
      return;
    }
    var inquiry = ctx.state.inquiry;
    preview.hidden = false;
    preview.appendChild(ctx.el("strong", {}, ["詢問預覽"]));
    preview.appendChild(ctx.el("p", {}, [inquiry.name + "・" + inquiry.email]));
    preview.appendChild(ctx.el("p", {}, ["項目：" + inquiry.type]));
    preview.appendChild(ctx.el("p", {}, [inquiry.message]));
    preview.appendChild(ctx.el("small", {}, ["這份內容只儲存在本機瀏覽器，沒有寄出。"]));
  }

  function setupScrollSpy(root) {
    var links = Array.prototype.slice.call(root.querySelectorAll(".studio-nav-links a"));
    var sections = Array.prototype.slice.call(root.querySelectorAll("[data-section]"));
    function setActive(id) {
      links.forEach(function (link) {
        var active = link.getAttribute("href") === "#" + id;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
    if (!("IntersectionObserver" in global)) {
      if (sections[0]) setActive(sections[0].id);
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 0.6] });
    sections.forEach(function (section) { observer.observe(section); });
  }

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", mount);
    } else {
      mount();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
