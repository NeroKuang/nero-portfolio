(function (global) {
  "use strict";

  var CAT_IMG = {
    "清潔": "../assets/visuals/shop-soap.jpg",
    "廚用": "../assets/visuals/shop-salt-jar.jpg",
    "禮盒": "../assets/visuals/shop-giftbox.jpg",
    "居家": "../assets/visuals/shop-candle.jpg",
    "飲品": "../assets/visuals/shop-tea.jpg",
  };
  var CATALOG = [
    { id: "soap", name: "海鹽皂", price: 280, cat: "清潔", stock: 12, tags: ["入門", "熱賣"] },
    { id: "scrub", name: "鹽砂磨砂", price: 340, cat: "清潔", stock: 9, tags: ["熱賣"] },
    { id: "jar", name: "香料鹽罐", price: 420, cat: "廚用", stock: 8, tags: ["廚具"] },
    { id: "flake", name: "薄鹽片", price: 260, cat: "廚用", stock: 15, tags: ["入門"] },
    { id: "box", name: "禮盒組", price: 890, cat: "禮盒", stock: 5, tags: ["送禮"] },
    { id: "set", name: "入門組", price: 1280, cat: "禮盒", stock: 4, tags: ["送禮", "熱賣"] },
    { id: "oil", name: "橄欖油小品", price: 360, cat: "廚用", stock: 0, tags: ["售完"] },
    { id: "candle", name: "鹽味蠟燭", price: 450, cat: "居家", stock: 6, tags: ["氛圍"] },
    { id: "towel", name: "亞麻擦巾", price: 320, cat: "居家", stock: 10, tags: ["入門"] },
    { id: "diffuser", name: "海風擴香", price: 680, cat: "居家", stock: 3, tags: ["氛圍"] },
    { id: "tea", name: "焙茶鹽方", price: 390, cat: "飲品", stock: 7, tags: ["熱賣"] },
    { id: "tonic", name: "鹽氣蘇打", price: 180, cat: "飲品", stock: 20, tags: ["入門"] },
  ];
  var CATEGORIES = ["全部", "清潔", "廚用", "居家", "禮盒", "飲品"];
  var SHIP = 80;
  var THEMES = [
    { id: "salt-warm", label: "鹽線琥珀" },
    { id: "ink-night", label: "墨夜" },
    { id: "coastal", label: "海岸青" },
    { id: "paper-minimal", label: "石墨極簡" },
  ];
  var LAYOUTS = [
    { id: "grid", label: "網格" },
    { id: "list", label: "列表" },
    { id: "compact", label: "緊湊" },
  ];
  var SORTS = [
    { id: "featured", label: "推薦" },
    { id: "price-asc", label: "價格低→高" },
    { id: "price-desc", label: "價格高→低" },
    { id: "name", label: "名稱" },
    { id: "stock", label: "庫存多→少" },
  ];

  function findItem(id) {
    for (var i = 0; i < CATALOG.length; i++) if (CATALOG[i].id === id) return CATALOG[i];
    return null;
  }

  function cartAdd(cart, itemId, qty) {
    qty = qty || 1;
    var item = findItem(itemId);
    if (!item) return { ok: false, error: "NOT_FOUND" };
    if (item.stock <= 0) return { ok: false, error: "SOLD_OUT" };
    var line = cart[itemId] || { id: itemId, name: item.name, price: item.price, qty: 0 };
    var next = line.qty + qty;
    if (next < 1 || next > 10) return { ok: false, error: "QTY" };
    if (next > item.stock) return { ok: false, error: "STOCK" };
    line.qty = next;
    cart[itemId] = line;
    return { ok: true, cart: cart };
  }

  function cartSetQty(cart, itemId, qty) {
    if (qty <= 0) {
      delete cart[itemId];
      return { ok: true, cart: cart };
    }
    var item = findItem(itemId);
    if (!item) return { ok: false, error: "NOT_FOUND" };
    if (qty > item.stock) return { ok: false, error: "STOCK" };
    if (qty > 10) return { ok: false, error: "QTY" };
    var line = cart[itemId] || { id: itemId, name: item.name, price: item.price, qty: 0 };
    line.qty = qty;
    cart[itemId] = line;
    return { ok: true, cart: cart };
  }

  function cartCount(cart) {
    return Object.keys(cart).reduce(function (n, k) {
      return n + cart[k].qty;
    }, 0);
  }

  function cartTotal(cart) {
    var sub = 0;
    Object.keys(cart).forEach(function (k) {
      sub += cart[k].price * cart[k].qty;
    });
    var ship = sub > 0 ? SHIP : 0;
    return { subtotal: sub, shipping: ship, total: sub + ship };
  }

  function createOrder(cart, contact) {
    var id = "SL" + Date.now().toString().slice(-8);
    return {
      id: id,
      items: JSON.parse(JSON.stringify(cart)),
      contact: contact,
      totals: cartTotal(cart),
      status: "pending_payment",
      timeline: [{ type: "created", at: new Date().toISOString() }],
    };
  }

  function transition(order, event, reason) {
    if (order.status === "paid" && String(event).indexOf("PAY_") === 0) {
      return { order: order, rejected: "already_paid" };
    }
    var next = order.status;
    if (order.status === "pending_payment" && event === "PAY_SUCCESS") next = "paid";
    else if (order.status === "pending_payment" && event === "PAY_FAIL") next = "payment_failed";
    else if (order.status === "pending_payment" && event === "PAY_TIMEOUT") next = "pending_payment";
    else if (order.status === "payment_failed" && event === "RETRY") next = "pending_payment";
    else return { order: order, rejected: "invalid" };
    order.status = next;
    order.timeline.push({
      type: event.toLowerCase(),
      at: new Date().toISOString(),
      reason: reason || "",
    });
    return { order: order };
  }

  function filterCatalog(state) {
    var q = (state.search || "").trim().toLowerCase();
    var list = CATALOG.filter(function (item) {
      if (state.filter !== "全部" && item.cat !== state.filter) return false;
      if (state.inStockOnly && item.stock <= 0) return false;
      if (state.tag && item.tags.indexOf(state.tag) < 0) return false;
      if (state.priceMin != null && item.price < state.priceMin) return false;
      if (state.priceMax != null && item.price > state.priceMax) return false;
      if (q) {
        var hay = (item.name + " " + item.cat + " " + item.tags.join(" ")).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    list = list.slice();
    if (state.sort === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name, "zh-Hant"); });
    else if (state.sort === "stock") list.sort(function (a, b) { return b.stock - a.stock; });
    return list;
  }

  function catCounts() {
    var map = { 全部: CATALOG.length };
    CATEGORIES.forEach(function (c) {
      if (c === "全部") return;
      map[c] = CATALOG.filter(function (i) { return i.cat === c; }).length;
    });
    return map;
  }

  global.NeroDemos = global.NeroDemos || {};
  global.NeroDemos["shop-checkout"] = {
    CATALOG: CATALOG,
    CATEGORIES: CATEGORIES,
    SHIP: SHIP,
    THEMES: THEMES,
    LAYOUTS: LAYOUTS,
    SORTS: SORTS,
    cartAdd: cartAdd,
    cartSetQty: cartSetQty,
    cartCount: cartCount,
    cartTotal: cartTotal,
    createOrder: createOrder,
    transition: transition,
    findItem: findItem,
    filterCatalog: filterCatalog,
  };

  function factory() {
    return {
      cart: {},
      orders: [],
      filter: "全部",
      tag: "",
      search: "",
      sort: "featured",
      inStockOnly: false,
      priceMin: null,
      priceMax: null,
      layout: "grid",
      theme: "salt-warm",
      drawer: false,
      productId: null,
    };
  }

  function mount() {
    var Kit = global.NeroDemoKit;
    var Logic = global.NeroDemos["shop-checkout"];
    if (!Kit || !document.querySelector("[data-demo-root]")) return;

    var routes = [
      { name: "home", path: "/" },
      { name: "product", path: "/product/:id" },
      { name: "checkout", path: "/checkout" },
      { name: "pay", path: "/pay/:id" },
      { name: "order", path: "/order/:id" },
      { name: "merchant", path: "/merchant" },
      { name: "merchantOrder", path: "/merchant/order/:id" },
    ];

    Kit.boot({
      slug: "shop-checkout",
      brand: "鹽線",
      stateVersion: 2,
      views: [
        { id: "customer", label: "顧客面" },
        { id: "merchant", label: "店家面" },
      ],
      scenarios: [
        { id: "default", label: "情境：正常流程" },
        { id: "pay_fail", label: "如果付款失敗會怎樣？" },
        { id: "timeout", label: "如果逾時未付會怎樣？" },
      ],
      routes: routes,
      factory: factory,
      tour: [],
      render: function (ctx) {
        var root = document.querySelector("[data-demo-root]");
        while (root.firstChild) root.removeChild(root.firstChild);

        if (ctx.view === "merchant") {
          renderMerchant(ctx, root);
          return;
        }
        if (ctx.route.name === "pay") {
          renderPay(ctx, root);
          return;
        }
        renderCustomerShell(ctx, root);
      },
    });

    function orderById(state, id) {
      for (var i = 0; i < state.orders.length; i++) if (state.orders[i].id === id) return state.orders[i];
      return null;
    }

    function maybeCart2(ctx) {
      if (Logic.cartCount(ctx.state.cart) >= 2) ctx.markTour("cart2");
    }

    function applyTheme(app, state) {
      app.setAttribute("data-theme", state.theme || "salt-warm");
      app.setAttribute("data-layout", state.layout || "grid");
    }

    function renderCustomerShell(ctx, root) {
      var app = ctx.el("div", { className: "shop-app" });
      applyTheme(app, ctx.state);
      var wrap = ctx.el("div", { className: "shop-wrap" });
      app.appendChild(wrap);
      root.appendChild(app);

      if (ctx.route.name === "product") renderProduct(ctx, wrap);
      else if (ctx.route.name === "checkout") renderCheckout(ctx, wrap);
      else if (ctx.route.name === "order") renderOrder(ctx, wrap);
      else renderHome(ctx, wrap);

      if (ctx.state.drawer) renderDrawer(ctx, app);
    }

    function storeChrome(ctx, wrap, title) {
      var hero = ctx.el("div", { className: "shop-hero" });
      var left = ctx.el("div");
      left.appendChild(ctx.el("h1", { "data-view-title": "" }, [title || "鹽線"]));
      left.appendChild(
        ctx.el("p", {}, ["選品店示意：分類、篩選、版型與風格模板都可在店面調整（合成）。"])
      );
      hero.appendChild(left);

      var cartBtn = ctx.el("button", { type: "button", className: "shop-cart-btn" }, [
        "購物車（" + Logic.cartCount(ctx.state.cart) + "）",
      ]);
      cartBtn.addEventListener("click", function () {
        ctx.state.drawer = true;
        ctx.save();
        ctx.render();
      });
      hero.appendChild(cartBtn);
      wrap.appendChild(hero);

      var studio = ctx.el("section", {
        className: "shop-studio",
        "aria-label": "店面外觀與版型（示意）",
      });
      studio.appendChild(ctx.el("h2", {}, ["店面設定（示意）"]));
      studio.appendChild(
        ctx.el("p", { className: "shop-studio-note" }, [
          "以下切換只影響這個示意頁的外觀，用來展示「色票／風格模板」與「版型」可調。",
        ])
      );

      var themeRow = ctx.el("div", { className: "shop-studio-row" });
      themeRow.appendChild(ctx.el("span", { className: "shop-studio-label" }, ["風格模板"]));
      var themeGroup = ctx.el("div", { className: "shop-seg", role: "group", "aria-label": "風格模板" });
      Logic.THEMES.forEach(function (t) {
        var b = ctx.el(
          "button",
          {
            type: "button",
            className: "shop-seg-btn" + (ctx.state.theme === t.id ? " is-on" : ""),
            "aria-pressed": ctx.state.theme === t.id ? "true" : "false",
            "data-theme-swatch": t.id,
          },
          [t.label]
        );
        b.addEventListener("click", function () {
          ctx.state.theme = t.id;
          ctx.save();
          ctx.render();
        });
        themeGroup.appendChild(b);
      });
      themeRow.appendChild(themeGroup);
      studio.appendChild(themeRow);

      var layoutRow = ctx.el("div", { className: "shop-studio-row" });
      layoutRow.appendChild(ctx.el("span", { className: "shop-studio-label" }, ["商品版型"]));
      var layoutGroup = ctx.el("div", { className: "shop-seg", role: "group", "aria-label": "商品版型" });
      Logic.LAYOUTS.forEach(function (l) {
        var b = ctx.el(
          "button",
          {
            type: "button",
            className: "shop-seg-btn" + (ctx.state.layout === l.id ? " is-on" : ""),
            "aria-pressed": ctx.state.layout === l.id ? "true" : "false",
          },
          [l.label]
        );
        b.addEventListener("click", function () {
          ctx.state.layout = l.id;
          ctx.save();
          ctx.render();
        });
        layoutGroup.appendChild(b);
      });
      layoutRow.appendChild(layoutGroup);
      studio.appendChild(layoutRow);
      wrap.appendChild(studio);
    }

    function renderHome(ctx, wrap) {
      storeChrome(ctx, wrap, "鹽線");

      var shell = ctx.el("div", { className: "shop-shell" });
      var aside = ctx.el("aside", { className: "shop-aside", "aria-label": "分類與篩選" });
      aside.appendChild(ctx.el("h2", {}, ["分類"]));
      var counts = catCounts();
      CATEGORIES.forEach(function (c) {
        var b = ctx.el(
          "button",
          {
            type: "button",
            className: "shop-cat" + (ctx.state.filter === c ? " is-on" : ""),
            "aria-pressed": ctx.state.filter === c ? "true" : "false",
          },
          [c + "（" + counts[c] + "）"]
        );
        b.addEventListener("click", function () {
          ctx.state.filter = c;
          ctx.save();
          ctx.render();
        });
        aside.appendChild(b);
      });

      aside.appendChild(ctx.el("h2", {}, ["標籤"]));
      ["", "熱賣", "入門", "送禮", "氛圍"].forEach(function (tag) {
        var label = tag || "不限";
        var b = ctx.el(
          "button",
          {
            type: "button",
            className: "shop-cat" + ((ctx.state.tag || "") === tag ? " is-on" : ""),
            "aria-pressed": (ctx.state.tag || "") === tag ? "true" : "false",
          },
          [label]
        );
        b.addEventListener("click", function () {
          ctx.state.tag = tag;
          ctx.save();
          ctx.render();
        });
        aside.appendChild(b);
      });

      aside.appendChild(ctx.el("h2", {}, ["條件"]));
      var stockLabel = ctx.el("label", { className: "shop-check" });
      var stockCb = ctx.el("input", { type: "checkbox" });
      stockCb.checked = !!ctx.state.inStockOnly;
      stockCb.addEventListener("change", function () {
        ctx.state.inStockOnly = !!stockCb.checked;
        ctx.save();
        ctx.render();
      });
      stockLabel.appendChild(stockCb);
      stockLabel.appendChild(document.createTextNode(" 只看有貨"));
      aside.appendChild(stockLabel);

      var priceBox = ctx.el("div", { className: "shop-price-filter" });
      priceBox.appendChild(ctx.el("div", { className: "shop-studio-label" }, ["價格區間"]));
      var min = ctx.el("input", {
        type: "number",
        min: "0",
        step: "10",
        placeholder: "最低",
        value: ctx.state.priceMin != null ? String(ctx.state.priceMin) : "",
        "aria-label": "最低價",
      });
      var max = ctx.el("input", {
        type: "number",
        min: "0",
        step: "10",
        placeholder: "最高",
        value: ctx.state.priceMax != null ? String(ctx.state.priceMax) : "",
        "aria-label": "最高價",
      });
      var applyPrice = ctx.el("button", { type: "button", className: "shop-btn" }, ["套用"]);
      applyPrice.addEventListener("click", function () {
        var a = min.value === "" ? null : Number(min.value);
        var b = max.value === "" ? null : Number(max.value);
        if (a != null && (!Number.isFinite(a) || a < 0)) {
          ctx.toast("最低價請輸入有效數字。");
          return;
        }
        if (b != null && (!Number.isFinite(b) || b < 0)) {
          ctx.toast("最高價請輸入有效數字。");
          return;
        }
        if (a != null && b != null && a > b) {
          ctx.toast("最低價不能高於最高價。");
          return;
        }
        ctx.state.priceMin = a;
        ctx.state.priceMax = b;
        ctx.save();
        ctx.render();
      });
      var clearPrice = ctx.el("button", { type: "button", className: "shop-btn" }, ["清除"]);
      clearPrice.addEventListener("click", function () {
        ctx.state.priceMin = null;
        ctx.state.priceMax = null;
        ctx.save();
        ctx.render();
      });
      priceBox.appendChild(min);
      priceBox.appendChild(max);
      priceBox.appendChild(applyPrice);
      priceBox.appendChild(clearPrice);
      aside.appendChild(priceBox);
      shell.appendChild(aside);

      var main = ctx.el("div", { className: "shop-main" });
      var tools = ctx.el("div", { className: "shop-tools" });
      var search = ctx.el("input", {
        type: "search",
        className: "shop-search",
        placeholder: "搜尋商品名稱、分類、標籤",
        value: ctx.state.search || "",
        "aria-label": "搜尋商品",
      });
      var searchBtn = ctx.el("button", { type: "button", className: "shop-btn shop-btn-primary" }, [
        "搜尋",
      ]);
      function runSearch() {
        ctx.state.search = search.value || "";
        ctx.save();
        ctx.render();
      }
      searchBtn.addEventListener("click", runSearch);
      search.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          runSearch();
        }
      });
      tools.appendChild(search);
      tools.appendChild(searchBtn);

      var sortWrap = ctx.el("label", { className: "shop-sort" });
      sortWrap.appendChild(document.createTextNode("排序 "));
      var sortSel = ctx.el("select", { "aria-label": "排序" });
      Logic.SORTS.forEach(function (s) {
        var o = ctx.el("option", { value: s.id }, [s.label]);
        if (ctx.state.sort === s.id) o.selected = true;
        sortSel.appendChild(o);
      });
      sortSel.addEventListener("change", function () {
        ctx.state.sort = sortSel.value;
        ctx.save();
        ctx.render();
      });
      sortWrap.appendChild(sortSel);
      tools.appendChild(sortWrap);
      main.appendChild(tools);

      var items = Logic.filterCatalog(ctx.state);
      var meta = ctx.el("p", { className: "shop-result-meta" }, [
        "共 " + items.length + " 件" +
          (ctx.state.filter !== "全部" ? "・分類「" + ctx.state.filter + "」" : "") +
          (ctx.state.tag ? "・標籤「" + ctx.state.tag + "」" : "") +
          (ctx.state.search ? "・搜尋「" + ctx.state.search + "」" : ""),
      ]);
      main.appendChild(meta);

      if (!items.length) {
        var empty = ctx.el("div", { className: "shop-panel" });
        empty.appendChild(ctx.el("p", {}, ["沒有符合條件的商品。試著放寬篩選或清除搜尋。"]));
        var resetFilters = ctx.el("button", { type: "button", className: "shop-btn shop-btn-primary" }, [
          "重設篩選",
        ]);
        resetFilters.addEventListener("click", function () {
          ctx.state.filter = "全部";
          ctx.state.tag = "";
          ctx.state.search = "";
          ctx.state.inStockOnly = false;
          ctx.state.priceMin = null;
          ctx.state.priceMax = null;
          ctx.state.sort = "featured";
          ctx.save();
          ctx.render();
        });
        empty.appendChild(resetFilters);
        main.appendChild(empty);
      } else {
        var grid = ctx.el("div", { className: "shop-grid" });
        items.forEach(function (item) {
          grid.appendChild(productCard(ctx, item));
        });
        main.appendChild(grid);
      }
      shell.appendChild(main);
      wrap.appendChild(shell);
    }

    function productCard(ctx, item) {
      var card = ctx.el("article", { className: "shop-card" });
      var thumb = ctx.el("div", { className: "shop-thumb" });
      thumb.appendChild(ctx.el("img", {
        src: CAT_IMG[item.cat] || "../assets/visuals/demo-salt-line.jpg",
        alt: item.name,
        loading: "lazy",
        decoding: "async",
      }));
      card.appendChild(thumb);
      var body = ctx.el("div", { className: "shop-card-body" });
      body.appendChild(ctx.el("div", { className: "shop-card-cat" }, [item.cat]));
      body.appendChild(ctx.el("h2", {}, [item.name]));
      body.appendChild(ctx.el("div", { className: "shop-price" }, ["NT$" + item.price]));
      if (item.tags && item.tags.length) {
        var tags = ctx.el("div", { className: "shop-tags" });
        item.tags.forEach(function (t) {
          tags.appendChild(ctx.el("span", { className: "shop-tag" }, [t]));
        });
        body.appendChild(tags);
      }
      if (item.stock <= 0) body.appendChild(ctx.el("div", { className: "shop-sold" }, ["售完"]));
      else body.appendChild(ctx.el("div", { className: "shop-stock" }, ["庫存 " + item.stock]));

      var actions = ctx.el("div", { className: "shop-actions" });
      var detail = ctx.el("button", { type: "button", className: "shop-btn" }, ["詳情"]);
      detail.addEventListener("click", function () {
        ctx.state.drawer = false;
        ctx.save();
        ctx.go("product", { id: item.id });
      });
      var add = ctx.el(
        "button",
        { type: "button", className: "shop-btn shop-btn-primary", disabled: item.stock <= 0 },
        [item.stock <= 0 ? "售完" : "加入"]
      );
      add.addEventListener("click", function () {
        var r = Logic.cartAdd(ctx.state.cart, item.id, 1);
        if (!r.ok) {
          ctx.toast(r.error === "SOLD_OUT" ? "此商品已售完。" : "無法加入購物車。");
          return;
        }
        ctx.state.cart = r.cart;
        maybeCart2(ctx);
        ctx.save();
        ctx.toast("已加入「" + item.name + "」", "看購物車", function () {
          ctx.state.drawer = true;
          ctx.save();
          ctx.render();
        });
        ctx.render();
      });
      actions.appendChild(detail);
      actions.appendChild(add);
      body.appendChild(actions);
      card.appendChild(body);
      return card;
    }

    function renderProduct(ctx, wrap) {
      storeChrome(ctx, wrap, "商品詳情");
      var item = Logic.findItem(ctx.route.params.id);
      var panel = ctx.el("div", { className: "shop-panel" });
      if (!item) {
        panel.appendChild(ctx.el("p", {}, ["沒有這個商品。"]));
        var back = ctx.el("button", { type: "button", className: "shop-btn shop-btn-primary" }, [
          "回列表",
        ]);
        back.addEventListener("click", function () {
          ctx.go("home");
        });
        panel.appendChild(back);
        wrap.appendChild(panel);
        return;
      }
      var lgThumb = ctx.el("div", { className: "shop-thumb shop-thumb-lg" });
      lgThumb.appendChild(ctx.el("img", {
        src: CAT_IMG[item.cat] || "../assets/visuals/demo-salt-line.jpg",
        alt: item.name,
        decoding: "async",
      }));
      panel.appendChild(lgThumb);
      panel.appendChild(ctx.el("p", {}, [item.cat + "・庫存 " + item.stock]));
      panel.appendChild(ctx.el("h2", { "data-view-title": "" }, [item.name]));
      panel.appendChild(ctx.el("div", { className: "shop-price" }, ["NT$" + item.price]));
      var add = ctx.el(
        "button",
        { type: "button", className: "shop-btn shop-btn-primary", disabled: item.stock <= 0 },
        [item.stock <= 0 ? "售完，無法加入" : "加入購物車"]
      );
      add.addEventListener("click", function () {
        var r = Logic.cartAdd(ctx.state.cart, item.id, 1);
        if (!r.ok) {
          ctx.toast("無法加入購物車。");
          return;
        }
        ctx.state.cart = r.cart;
        ctx.state.drawer = true;
        maybeCart2(ctx);
        ctx.save();
        ctx.render();
      });
      var back2 = ctx.el("button", { type: "button", className: "shop-btn" }, ["回列表"]);
      back2.addEventListener("click", function () {
        ctx.go("home");
      });
      var row = ctx.el("div", { className: "shop-actions" });
      row.appendChild(back2);
      row.appendChild(add);
      panel.appendChild(row);
      wrap.appendChild(panel);
    }

    function renderDrawer(ctx, app) {
      var backdrop = ctx.el("button", {
        type: "button",
        className: "shop-drawer-backdrop",
        "aria-label": "關閉購物車",
      });
      backdrop.addEventListener("click", function () {
        ctx.state.drawer = false;
        ctx.save();
        ctx.render();
      });
      app.appendChild(backdrop);

      var d = ctx.el("aside", {
        className: "shop-drawer",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": "購物車",
      });
      d.appendChild(ctx.el("h2", {}, ["購物車"]));
      var keys = Object.keys(ctx.state.cart);
      if (!keys.length) {
        d.appendChild(ctx.el("p", {}, ["購物車是空的。"]));
      } else {
        keys.forEach(function (k) {
          var line = ctx.state.cart[k];
          var row = ctx.el("div", { className: "shop-line" });
          row.appendChild(ctx.el("div", {}, [line.name]));
          var qtyRow = ctx.el("div", { className: "shop-qty" });
          var minus = ctx.el("button", { type: "button", className: "shop-btn" }, ["−"]);
          minus.addEventListener("click", function () {
            Logic.cartSetQty(ctx.state.cart, k, line.qty - 1);
            ctx.save();
            ctx.render();
          });
          qtyRow.appendChild(minus);
          qtyRow.appendChild(ctx.el("span", {}, [String(line.qty)]));
          var plus = ctx.el("button", { type: "button", className: "shop-btn" }, ["＋"]);
          plus.addEventListener("click", function () {
            var r = Logic.cartSetQty(ctx.state.cart, k, line.qty + 1);
            if (!r.ok) ctx.toast("已達庫存或數量上限。");
            ctx.save();
            ctx.render();
          });
          qtyRow.appendChild(plus);
          row.appendChild(qtyRow);
          row.appendChild(ctx.el("div", {}, ["NT$" + line.price * line.qty]));
          d.appendChild(row);
        });
        var tot = Logic.cartTotal(ctx.state.cart);
        d.appendChild(ctx.el("p", {}, ["小計 NT$" + tot.subtotal + "＋運費 NT$" + tot.shipping]));
        d.appendChild(ctx.el("p", { className: "shop-price" }, ["合計 NT$" + tot.total]));
      }
      var row = ctx.el("div", { className: "shop-actions" });
      var close = ctx.el("button", { type: "button", className: "shop-btn" }, ["關閉"]);
      close.addEventListener("click", function () {
        ctx.state.drawer = false;
        ctx.save();
        ctx.render();
      });
      var go = ctx.el("button", { type: "button", className: "shop-btn shop-btn-primary" }, [
        "去結帳",
      ]);
      go.addEventListener("click", function () {
        if (!Object.keys(ctx.state.cart).length) {
          ctx.toast("請先選購商品。");
          return;
        }
        ctx.state.drawer = false;
        ctx.save();
        ctx.go("checkout");
      });
      row.appendChild(close);
      row.appendChild(go);
      d.appendChild(row);
      app.appendChild(d);
      close.focus();
    }

    function renderCheckout(ctx, wrap) {
      storeChrome(ctx, wrap, "結帳");
      if (!Object.keys(ctx.state.cart).length) {
        var empty = ctx.el("div", { className: "shop-panel" });
        empty.appendChild(ctx.el("p", {}, ["購物車是空的，請先去逛逛。"]));
        var b = ctx.el("button", { type: "button", className: "shop-btn shop-btn-primary" }, [
          "去逛逛",
        ]);
        b.addEventListener("click", function () {
          ctx.go("home");
        });
        empty.appendChild(b);
        wrap.appendChild(empty);
        return;
      }
      var panel = ctx.el("div", { className: "shop-panel" });
      var tot = Logic.cartTotal(ctx.state.cart);
      panel.appendChild(ctx.el("p", {}, ["應付 NT$" + tot.total + "（含運費）"]));
      var fill = ctx.el("button", { type: "button", className: "shop-btn" }, ["帶入示範資料"]);
      fill.addEventListener("click", function () {
        form.name.value = "林鹽語";
        form.email.value = "demo@example.com";
        form.phone.value = "0912-345-678";
        form.addr.value = "台南市中西區示意路 8 號";
      });
      panel.appendChild(fill);
      var form = ctx.el("form");
      function field(name, label, type) {
        var w = ctx.el("div", { className: "shop-field" });
        w.appendChild(ctx.el("label", { for: "f-" + name }, [label]));
        var input = ctx.el("input", {
          id: "f-" + name,
          name: name,
          type: type || "text",
          required: true,
          autocomplete: name === "email" ? "email" : name === "phone" ? "tel" : "name",
        });
        form[name] = input;
        w.appendChild(input);
        w.appendChild(ctx.el("div", { className: "err", "data-err": name }));
        panel.appendChild(w);
      }
      field("name", "收件人");
      field("email", "Email", "email");
      field("phone", "電話", "tel");
      field("addr", "地址");
      panel.appendChild(
        ctx.el("p", { "data-consequence-note": "" }, [
          "個資只存在你的瀏覽器；送出後會建立待付款訂單。",
        ])
      );
      var submit = ctx.el("button", { type: "submit", className: "shop-btn shop-btn-primary" }, [
        "前往付款",
      ]);
      form.appendChild(submit);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var values = {
          name: form.name.value,
          email: form.email.value,
          phone: form.phone.value,
          addr: form.addr.value,
        };
        var v = ctx.validate(values, {
          name: { required: true },
          email: { required: true, email: true },
          phone: { required: true, phone: true },
          addr: { required: true },
        });
        ["name", "email", "phone", "addr"].forEach(function (n) {
          var slot = panel.querySelector('[data-err="' + n + '"]');
          while (slot.firstChild) slot.removeChild(slot.firstChild);
        });
        if (!v.ok) {
          v.errors.forEach(function (err) {
            var slot = panel.querySelector('[data-err="' + err.name + '"]');
            slot.appendChild(document.createTextNode(err.message));
          });
          form[v.errors[0].name].focus();
          return;
        }
        var order = Logic.createOrder(ctx.state.cart, values);
        ctx.state.orders.unshift(order);
        ctx.state.cart = {};
        ctx.save();
        ctx.notifyMerchant("店家端收到 1 筆新訂單・去看看");
        ctx.go("pay", { id: order.id });
      });
      panel.appendChild(form);
      wrap.appendChild(panel);
    }

    function renderPay(ctx, root) {
      var order = orderById(ctx.state, ctx.route.params.id);
      var skin = ctx.el("div", { className: "pay-skin" });
      var box = ctx.el("div", { className: "pay-box" });
      box.appendChild(ctx.el("h1", { "data-view-title": "" }, ["示意金流頁"]));
      if (!order) {
        box.appendChild(ctx.el("p", {}, ["找不到訂單。"]));
        skin.appendChild(box);
        root.appendChild(skin);
        return;
      }
      if (order.status === "paid") {
        box.appendChild(ctx.el("p", {}, ["這筆已付款。"]));
        var go = ctx.el("button", { type: "button", className: "dk-btn" }, ["查看訂單狀態"]);
        go.addEventListener("click", function () {
          ctx.state.view = "customer";
          ctx.save();
          ctx.go("order", { id: order.id });
        });
        box.appendChild(go);
        skin.appendChild(box);
        root.appendChild(skin);
        return;
      }
      box.appendChild(
        ctx.el("p", {}, ["訂單 " + order.id + "・金額 NT$" + order.totals.total])
      );
      box.appendChild(
        ctx.el("div", { className: "pay-note", "data-consequence-note": "" }, [
          "示意環境：不會真的扣款。請選一個測試結果。",
        ])
      );
      function payBtn(label, event, reason) {
        var b = ctx.el(
          "button",
          { type: "button", className: "dk-btn", style: "width:100%;margin:0.35rem 0" },
          [label]
        );
        b.addEventListener("click", function () {
          var ev = event;
          if (ctx.scenario === "pay_fail" && event === "PAY_SUCCESS") ev = "PAY_FAIL";
          if (ctx.scenario === "timeout" && event === "PAY_SUCCESS") ev = "PAY_TIMEOUT";
          var r = Logic.transition(order, ev, reason || "");
          ctx.save();
          if (r.rejected === "already_paid") {
            ctx.go("order", { id: order.id });
            return;
          }
          if (ev === "PAY_SUCCESS") {
            ctx.markTour("paid");
            var hadFail = false;
            for (var ti = 0; ti < order.timeline.length; ti++) {
              if (order.timeline[ti].type === "pay_fail") hadFail = true;
            }
            if (hadFail) ctx.markTour("fail_retry");
          }
          ctx.notifyMerchant("訂單 " + order.id + " 狀態更新");
          ctx.go("order", { id: order.id });
        });
        box.appendChild(b);
      }
      payBtn("付款成功", "PAY_SUCCESS");
      payBtn("付款失敗", "PAY_FAIL", "銀行拒絕（示意）");
      payBtn("模擬逾時", "PAY_TIMEOUT", "逾時未完成");
      skin.appendChild(box);
      root.appendChild(skin);
    }

    function renderOrder(ctx, wrap) {
      storeChrome(ctx, wrap, "訂單狀態");
      var order = orderById(ctx.state, ctx.route.params.id);
      var panel = ctx.el("div", { className: "shop-panel" });
      if (!order) {
        panel.appendChild(ctx.el("p", {}, ["沒有這筆訂單。可先回列表選購。"]));
        wrap.appendChild(panel);
        return;
      }
      var pillClass =
        order.status === "paid"
          ? "status-pill status-paid"
          : order.status === "payment_failed"
            ? "status-pill status-fail"
            : "status-pill status-pending";
      panel.appendChild(ctx.el("h2", { "data-view-title": "" }, ["訂單 " + order.id]));
      panel.appendChild(ctx.el("span", { className: pillClass }, [order.status]));
      panel.appendChild(
        ctx.el("p", {}, ["金額 NT$" + order.totals.total + "・" + order.contact.name])
      );
      var ul = ctx.el("ul", { className: "timeline" });
      order.timeline.forEach(function (t) {
        ul.appendChild(ctx.el("li", {}, [t.type + "・" + t.at + (t.reason ? "・" + t.reason : "")]));
      });
      panel.appendChild(ul);
      if (order.status === "payment_failed" || order.status === "pending_payment") {
        var retry = ctx.el("button", { type: "button", className: "shop-btn shop-btn-primary" }, [
          "重新付款",
        ]);
        retry.addEventListener("click", function () {
          if (order.status === "payment_failed") Logic.transition(order, "RETRY");
          ctx.save();
          ctx.go("pay", { id: order.id });
        });
        panel.appendChild(retry);
      }
      wrap.appendChild(panel);
    }

    function renderMerchant(ctx, root) {
      var app = ctx.el("div", { className: "merchant shop-app" });
      applyTheme(app, ctx.state);
      app.setAttribute("data-theme", "ink-night");
      var wrap = ctx.el("div", { className: "shop-wrap" });
      wrap.appendChild(ctx.el("h1", { "data-view-title": "" }, ["鹽線・店家後台"]));
      wrap.appendChild(ctx.el("p", { className: "shop-hero" }, ["訂單通知匣（示意）"]));
      if (ctx.route.name === "merchantOrder") {
        var order = orderById(ctx.state, ctx.route.params.id);
        var panel = ctx.el("div", { className: "shop-panel" });
        if (!order) panel.appendChild(ctx.el("p", {}, ["找不到訂單"]));
        else {
          panel.appendChild(ctx.el("h2", {}, [order.id + "・" + order.status]));
          panel.appendChild(
            ctx.el("p", {}, [
              order.contact.name +
                "・" +
                order.contact.phone +
                "・NT$" +
                order.totals.total,
            ])
          );
          var ul = ctx.el("ul", { className: "timeline" });
          order.timeline.forEach(function (t) {
            ul.appendChild(ctx.el("li", {}, [t.type + "・" + t.at]));
          });
          panel.appendChild(ul);
          ctx.markTour("merchant");
        }
        var back = ctx.el("button", { type: "button", className: "shop-btn" }, ["回通知匣"]);
        back.addEventListener("click", function () {
          ctx.go("merchant");
        });
        panel.appendChild(back);
        wrap.appendChild(panel);
      } else {
        if (!ctx.state.orders.length) {
          wrap.appendChild(ctx.el("div", { className: "shop-panel" }, ["尚無訂單。"]));
        } else {
          ctx.state.orders.forEach(function (o) {
            var row = ctx.el("div", { className: "shop-panel", style: "margin-bottom:0.6rem" });
            row.appendChild(ctx.el("strong", {}, [o.id + "・" + o.status]));
            row.appendChild(ctx.el("p", {}, ["NT$" + o.totals.total + "・" + o.contact.name]));
            var open = ctx.el("button", { type: "button", className: "shop-btn shop-btn-primary" }, [
              "查看",
            ]);
            open.addEventListener("click", function () {
              ctx.go("merchantOrder", { id: o.id });
            });
            row.appendChild(open);
            wrap.appendChild(row);
          });
        }
      }
      app.appendChild(wrap);
      root.appendChild(app);
    }
  }

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", mount);
    } else {
      mount();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
