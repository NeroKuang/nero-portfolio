(function (global) {
  "use strict";

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      if (k.slice(0, 2) === "on") return;
      if (k === "className") node.className = attrs[k];
      else if (k === "text") node.textContent = attrs[k];
      else if (k === "html") return;
      else if (attrs[k] === false || attrs[k] == null) return;
      else if (attrs[k] === true) node.setAttribute(k, "");
      else node.setAttribute(k, String(attrs[k]));
    });
    (children || []).forEach(function (c) {
      if (c == null) return;
      if (typeof c === "string" || typeof c === "number") {
        node.appendChild(document.createTextNode(String(c)));
      } else {
        node.appendChild(c);
      }
    });
    return node;
  }

  function memoryStore() {
    var map = {};
    return {
      getItem: function (k) {
        return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null;
      },
      setItem: function (k, v) {
        map[k] = String(v);
      },
      removeItem: function (k) {
        delete map[k];
      },
    };
  }

  var storageBackend;
  try {
    var probe = "__nero_demo_probe__";
    global.localStorage.setItem(probe, "1");
    global.localStorage.removeItem(probe);
    storageBackend = global.localStorage;
  } catch (e) {
    storageBackend = memoryStore();
  }

  var storage = {
    key: function (slug) {
      return "nero-demo:" + slug + ":v1";
    },
    load: function (slug, version, factory) {
      var raw = null;
      try {
        raw = storageBackend.getItem(storage.key(slug));
      } catch (e) {
        raw = null;
      }
      var today = dates.today();
      if (!raw) return factory(today);
      try {
        var data = JSON.parse(raw);
        if (!data || data.version !== version || data.createdDay !== today) {
          return factory(today);
        }
        return data;
      } catch (e2) {
        return factory(today);
      }
    },
    save: function (slug, data) {
      try {
        storageBackend.setItem(storage.key(slug), JSON.stringify(data));
      } catch (e) {
        /* memory fallback already active if localStorage failed at boot */
      }
    },
    clear: function (slug) {
      try {
        storageBackend.removeItem(storage.key(slug));
      } catch (e) {}
    },
  };

  var dates = {
    today: function (d) {
      d = d || new Date();
      return dates.ymd(d);
    },
    ymd: function (d) {
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, "0");
      var day = String(d.getDate()).padStart(2, "0");
      return y + "-" + m + "-" + day;
    },
    offset: function (now, n) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
      return dates.ymd(d);
    },
    seed: function (iso) {
      var h = 0;
      for (var i = 0; i < iso.length; i++) h = (h * 31 + iso.charCodeAt(i)) >>> 0;
      return h;
    },
  };

  var router = {
    parse: function (hash, routes, fallback) {
      var path = (hash || "").replace(/^#\/?/, "");
      if (!path) return { name: fallback, params: {}, unknown: false };
      var parts = path.split("/");
      for (var i = 0; i < routes.length; i++) {
        var r = routes[i];
        var rp = r.path.replace(/^\//, "").split("/");
        if (rp.length !== parts.length) continue;
        var params = {};
        var ok = true;
        for (var j = 0; j < rp.length; j++) {
          if (rp[j].charAt(0) === ":") params[rp[j].slice(1)] = decodeURIComponent(parts[j]);
          else if (rp[j] !== parts[j]) {
            ok = false;
            break;
          }
        }
        if (ok) return { name: r.name, params: params, unknown: false };
      }
      return { name: fallback, params: {}, unknown: true };
    },
    go: function (name, params, routes) {
      params = params || {};
      for (var i = 0; i < routes.length; i++) {
        if (routes[i].name !== name) continue;
        var out = routes[i].path.replace(/^\//, "").split("/").map(function (p) {
          return p.charAt(0) === ":" ? encodeURIComponent(params[p.slice(1)] || "") : p;
        });
        global.location.hash = "#/" + out.join("/");
        return;
      }
    },
  };

  function validate(values, rules) {
    var errors = [];
    Object.keys(rules).forEach(function (name) {
      var rule = rules[name];
      var v = (values[name] == null ? "" : String(values[name])).trim();
      if (rule.required && !v) {
        errors.push({ name: name, message: "請填寫此欄" });
        return;
      }
      if (!v) return;
      if (rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        errors.push({ name: name, message: "Email 格式不正確" });
      }
      if (rule.phone && !/^[0-9+\-\s]{8,}$/.test(v)) {
        errors.push({ name: name, message: "電話格式不正確" });
      }
      if (rule.intRange) {
        var n = Number(v);
        if (!Number.isInteger(n) || n < rule.intRange[0] || n > rule.intRange[1]) {
          errors.push({
            name: name,
            message: "請輸入 " + rule.intRange[0] + " 到 " + rule.intRange[1] + " 的整數",
          });
        }
      }
    });
    return { ok: errors.length === 0, errors: errors };
  }

  var tour = {
    DEFAULT_REQUIRED: ["cart2", "paid", "fail_retry", "merchant"],
    mark: function (state, id, required) {
      required = required || tour.DEFAULT_REQUIRED;
      state.tour = state.tour || {};
      if (!state.tour[id]) state.tour[id] = true;
      var done = 0;
      for (var i = 0; i < required.length; i++) {
        if (state.tour[required[i]]) done += 1;
      }
      return { count: done, allDone: done >= required.length, required: required };
    },
  };

  function toast(host, message, actionLabel, onAction) {
    if (!host) return;
    var box = el("div", { className: "dk-toast", role: "status" }, [message]);
    if (actionLabel && onAction) {
      var b = el("button", { type: "button" }, [actionLabel]);
      b.addEventListener("click", function () {
        host.removeChild(box);
        onAction();
      });
      box.appendChild(b);
    }
    host.appendChild(box);
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 6000);
  }


  function icon(name, opts) {
    opts = opts || {};
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", opts.className || "icon");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("width", String(opts.size || 16));
    svg.setAttribute("height", String(opts.size || 16));
    var use = document.createElementNS(ns, "use");
    var href = (opts.hrefBase || "../assets/icons/nero-icons.svg") + "#i-" + name;
    use.setAttributeNS("http://www.w3.org/1999/xlink", "href", href);
    use.setAttribute("href", href);
    svg.appendChild(use);
    return svg;
  }

  function ensureIconSprite(href) {
    if (document.getElementById("nero-icon-sprite-link")) return;
    var link = document.createElement("link");
    link.id = "nero-icon-sprite-link";
    link.rel = "preload";
    link.as = "image";
    link.href = href || "../assets/icons/nero-icons.svg";
    link.type = "image/svg+xml";
    document.head.appendChild(link);
  }

  function boot(opts) {
    ensureIconSprite(opts && opts.iconSprite);
    var root = document.querySelector("[data-demo-root]");
    if (!root) return null;
    document.body.classList.add("dk-body");

    var stateVersion = opts.stateVersion || 1;
    var state = storage.load(opts.slug, stateVersion, function (day) {
      var s = opts.factory(day);
      s.version = stateVersion;
      s.createdDay = day;
      s.tour = {};
      s.view = opts.views && opts.views[0] ? opts.views[0].id : "customer";
      s.scenario = "default";
      return s;
    });
    var lastAnnouncedKey = "";

    var toastHost = el("div", { className: "dk-toast-host", "data-toast-host": "" });
    document.body.appendChild(toastHost);
    var live = el("div", { className: "dk-sr-only", "aria-live": "polite", id: "dk-live" });
    document.body.appendChild(live);

    function save() {
      storage.save(opts.slug, state);
    }

    function routeExists(name) {
      for (var i = 0; i < opts.routes.length; i++) {
        if (opts.routes[i].name === name) return true;
      }
      return false;
    }

    function setView(id) {
      state.view = id;
      save();
      // If a top-level route shares the view id (e.g. merchant/host/phone), navigate there.
      if (routeExists(id)) {
        router.go(id, {}, opts.routes);
        return;
      }
      var route = router.parse(global.location.hash, opts.routes, opts.routes[0].name);
      var primary = opts.views && opts.views[0] ? opts.views[0].id : "customer";
      // Leaving a view-named route → home of primary view.
      if (routeExists(route.name) && route.name !== primary && id === primary) {
        router.go(opts.routes[0].name, {}, opts.routes);
        return;
      }
      render();
    }

    function announce(text) {
      live.textContent = text;
    }

    function renderBar() {
      var bar = document.querySelector("[data-demo-bar]");
      if (!bar) return;
      while (bar.firstChild) bar.removeChild(bar.firstChild);
      bar.appendChild(
        el("a", { className: "dk-btn", href: "../work/" + opts.slug + ".html" }, ["回案例說明"])
      );
      bar.appendChild(
        el("span", { className: "dk-bar-brand" }, [
          "合成示意・虛構品牌「" + opts.brand + "」",
        ])
      );
      if (opts.views && opts.views.length > 1) {
        var wrap = el("span", { "data-view-switch": "" });
        opts.views.forEach(function (v) {
          var btn = el(
            "button",
            {
              type: "button",
              className: "dk-btn" + (state.view === v.id ? " is-active" : ""),
              "aria-pressed": state.view === v.id ? "true" : "false",
            },
            [v.label]
          );
          var badgeView = opts.badgeViewId || "merchant";
          if (v.id === badgeView && state.merchantBadge) {
            btn.appendChild(el("span", { className: "dk-badge" }, [String(state.merchantBadge)]));
          }
          btn.addEventListener("click", function () {
            if (v.id === badgeView) state.merchantBadge = 0;
            setView(v.id);
          });
          wrap.appendChild(btn);
        });
        bar.appendChild(wrap);
      }
      if (opts.scenarios && opts.scenarios.length) {
        var sel = el("select", { "data-scenario-menu": "", className: "dk-btn", "aria-label": "情境" });
        opts.scenarios.forEach(function (s) {
          var o = el("option", { value: s.id }, [s.label]);
          if (state.scenario === s.id) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener("change", function () {
          state.scenario = sel.value;
          save();
          render();
        });
        bar.appendChild(sel);
      }
      var required = opts.tourRequired || tour.DEFAULT_REQUIRED;
      var done = 0;
      for (var ti = 0; ti < required.length; ti++) {
        if (state.tour && state.tour[required[ti]]) done += 1;
      }
      bar.appendChild(
        el("span", { className: "dk-bar-muted", "data-tour-progress": "" }, [
          "試玩 " + done + "/" + required.length,
        ])
      );
      bar.appendChild(el("span", { className: "dk-bar-spacer dk-bar-hide-sm" }, []));
      var reset = el("button", { type: "button", className: "dk-btn", "data-demo-reset": "" }, [
        "重置",
      ]);
      reset.addEventListener("click", function () {
        if (global.confirm("確定重置這個示意？進度會清除。")) {
          storage.clear(opts.slug);
          global.location.hash = "";
          global.location.reload();
        }
      });
      bar.appendChild(reset);
    }

    function markTour(id) {
      var r = tour.mark(state, id, opts.tourRequired || tour.DEFAULT_REQUIRED);
      save();
      var finish = document.querySelector("[data-demo-finish]");
      if (finish) finish.hidden = !r.allDone;
      renderBar();
      return r;
    }

    function notifyMerchant(msg) {
      state.merchantBadge = (state.merchantBadge || 0) + 1;
      save();
      toast(toastHost, msg, "去店家端看看", function () {
        state.merchantBadge = 0;
        setView("merchant");
      });
      renderBar();
    }

    function render() {
      renderBar();
      var route = router.parse(global.location.hash, opts.routes, opts.routes[0].name);
      var announceKey = state.view + ":" + route.name + ":" + JSON.stringify(route.params || {});
      opts.render({
        state: state,
        route: route,
        view: state.view,
        scenario: state.scenario,
        el: el,
        save: save,
        render: render,
        go: function (name, params) {
          router.go(name, params, opts.routes);
        },
        markTour: markTour,
        notifyMerchant: notifyMerchant,
        validate: validate,
        announce: announce,
        toast: function (m, a, fn) {
          toast(toastHost, m, a, fn);
        },
      });
      // Only announce on route/view change — never steal focus on every re-render
      // (focus-stealing broke add-to-cart / cart drawer clicks).
      if (announceKey !== lastAnnouncedKey) {
        lastAnnouncedKey = announceKey;
        var title = document.querySelector("[data-view-title]");
        if (title) announce(title.textContent || route.name);
      }
    }

    global.addEventListener("hashchange", render);
    render();
    // The toolbar wraps on smaller screens; never assume a fixed 44px offset.
    var measuredBar = document.querySelector("[data-demo-bar]");
    function updateBarMetrics() {
      if (!measuredBar || typeof measuredBar.getBoundingClientRect !== "function") return;
      document.documentElement.style.setProperty(
        "--dk-bar-height",
        Math.ceil(measuredBar.getBoundingClientRect().height) + "px"
      );
    }
    updateBarMetrics();
    if (measuredBar && typeof global.ResizeObserver === "function") {
      var barObserver = new global.ResizeObserver(updateBarMetrics);
      barObserver.observe(measuredBar);
    } else {
      global.addEventListener("resize", updateBarMetrics);
    }
    return { state: state, render: render, save: save, markTour: markTour };
  }

  global.NeroDemoKit = {
    el: el,
    icon: icon,
    ensureIconSprite: ensureIconSprite,
    storage: storage,
    dates: dates,
    router: router,
    validate: validate,
    tour: tour,
    toast: toast,
    boot: boot,
  };
})(typeof window !== "undefined" ? window : globalThis);
